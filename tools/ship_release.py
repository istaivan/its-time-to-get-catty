"""Detached, sequential release owner. Every child has a deadline and heartbeat.

Does not upload. Never overwrites a packaged release. --resume reuses already
packaged bytes and verifies them; it does not silently rebuild those packages.

Modes:
  (default)        Full ship: 162 s capture, media, tests, smokes, zips, EXE, receipt.
  --resume         Skip capture when TAKE-OK; skip package/EXE rebuild when present.
  --fast-balance   Scalar-only balance path: skip capture; copy/rename the most recent
                   prior release's 2 MP4s + 15 Y8 JPGs to the current version stamp
                   (KEEP-FOREVER: never overwrite existing targets); still run every
                   validation step. Receipt records mode + mediaReusedFrom.
  --dry-run        Print the resolved plan and exit 0; write no artifacts/receipt.
"""
import hashlib
import ctypes
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time
import zipfile

ROOT = Path(__file__).resolve().parents[1]
LOGS = ROOT / 'tools/_perf'
LOGS.mkdir(exist_ok=True)
STATUS = LOGS / 'SHIP_STATUS.txt'
# Prefer a real Node/npm install. Cursor-agent's bundled node.exe has no npm sibling,
# which previously made ship smoke fail with MODULE_NOT_FOUND on npx-cli.js.
def _resolve_node_npx():
    candidates = [
        Path(r'C:\Program Files\nodejs\node.exe'),
        Path(shutil.which('node') or ''),
    ]
    for node in candidates:
        if not node or not node.is_file():
            continue
        npx = node.parent / 'node_modules' / 'npm' / 'bin' / 'npx-cli.js'
        if npx.is_file():
            return str(node), npx
    which_npx = shutil.which('npx')
    if which_npx:
        return shutil.which('node'), Path(which_npx)
    raise RuntimeError('Cannot resolve node + npx for Electron smoke/build')
NODE, NPX = _resolve_node_npx()
PYTHON = sys.executable

ARGV = set(sys.argv[1:])
RESUME = '--resume' in ARGV
FAST_BALANCE = '--fast-balance' in ARGV
DRY_RUN = '--dry-run' in ARGV
UNKNOWN = sorted(a for a in ARGV if a not in {'--resume', '--fast-balance', '--dry-run'})

VERSION = '5.55'
DESKTOP_VERSION = '5.55.0'
RECEIPT = {
    'version': VERSION,
    'desktopVersion': DESKTOP_VERSION,
    'state': 'running',
    'checks': {},
    'artifacts': [],
}
ENV = dict(os.environ)
for key in ('SMOKE', 'PROBE', 'STAGE', 'CATTY_PROBE'):
    ENV.pop(key, None)
ENV['CATTY_SOFTWARE'] = '1'
ENV['CATTY_CAPTURE_DIR'] = str(ROOT / 'tools/_capture_v555_final')
if os.name == 'nt':
    # Owned verification jobs must not put Windows crash dialogs on the user's desktop.
    ctypes.windll.kernel32.SetErrorMode(0x8003)

def status(message):
    STATUS.write_text(time.strftime('%Y-%m-%d %H:%M:%S ') + message + '\n', encoding='utf-8')
    print(message, flush=True)

def run(name, command, timeout=180, cwd=ROOT, env=None):
    if DRY_RUN:
        status('DRY-RUN would RUN ' + name)
        RECEIPT['checks'][name] = 'dry-run'
        return ''
    log = LOGS / (name + '.log')
    status('RUN ' + name)
    with log.open('w', encoding='utf-8') as output:
        child = subprocess.Popen([str(x) for x in command], cwd=cwd, env=env or ENV,
                                 stdout=output, stderr=subprocess.STDOUT,
                                 creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
        start = time.monotonic()
        while True:
            try:
                code = child.wait(timeout=5)
                break
            except subprocess.TimeoutExpired:
                elapsed = time.monotonic() - start
                STATUS.write_text(f'{name} owner={os.getpid()} child={child.pid} elapsed={elapsed:.0f}s log={log.name}\n', encoding='utf-8')
                if elapsed > timeout:
                    subprocess.run(['taskkill', '/F', '/T', '/PID', str(child.pid)], capture_output=True)
                    raise RuntimeError(name + ' exceeded its deadline; see ' + str(log))
    if code:
        raise RuntimeError(f'{name} exited {code}; see {log}')
    RECEIPT['checks'][name] = 'pass'
    return log.read_text(encoding='utf-8', errors='replace')

def artifact(path, **extra):
    if DRY_RUN:
        RECEIPT['artifacts'].append({'file': str(path), 'dryRun': True, **extra})
        return
    path = Path(path)
    if not path.is_file() or not path.stat().st_size:
        raise RuntimeError('Missing or empty artifact: ' + str(path))
    digest = hashlib.file_digest(path.open('rb'), 'sha256').hexdigest()
    RECEIPT['artifacts'].append({'file': path.relative_to(ROOT).as_posix(), 'bytes': path.stat().st_size,
                                 'sha256': digest, **extra})

def parse_ver(ver):
    return tuple(int(p) for p in ver.split('.'))

def media_manifest(ver):
    """2 gameplay MP4s + 12 play JPGs + 3 promo JPGs = 17 Y8 media files."""
    files = [
        f'Catty_Gameplay v{ver} - Y8 1280 x 720.mp4',
        f'Catty_Gameplay v{ver} - Y8 960 x 720.mp4',
    ]
    for i in range(1, 7):
        for dims in ('760 x 570', '1280 x 720'):
            files.append(f'Catty_v{ver}_Play{i:02} - Y8 {dims}.jpg')
    for label, dims in (
        ('Landscape', '1920 x 1080'),
        ('Portrait', '1080 x 1920'),
        ('GameCard', '760 x 570'),
    ):
        files.append(f'Catty_v{ver}_Promo{label} - Y8 {dims}.jpg')
    return files

def media_set_complete(ver):
    return all((ROOT / name).is_file() and (ROOT / name).stat().st_size > 0
               for name in media_manifest(ver))

def find_prior_media_version(current):
    """Newest complete media set strictly older than current version stamp."""
    pat = re.compile(r'^Catty_Gameplay v(\d+\.\d+) - Y8 1280 x 720\.mp4$')
    found = []
    for path in ROOT.glob('Catty_Gameplay v* - Y8 1280 x 720.mp4'):
        match = pat.match(path.name)
        if not match:
            continue
        ver = match.group(1)
        if parse_ver(ver) < parse_ver(current) and media_set_complete(ver):
            found.append(ver)
    if not found:
        raise RuntimeError(
            'fast-balance refused: no complete prior-release media set '
            f'(2 MP4 + 15 JPG) found under {ROOT} for a version < {current}'
        )
    return max(found, key=parse_ver)

def reuse_prior_media(current, prior):
    """Copy prior→current only when the destination is missing (KEEP-FOREVER)."""
    actions = []
    for src_name, dst_name in zip(media_manifest(prior), media_manifest(current)):
        src, dst = ROOT / src_name, ROOT / dst_name
        if not src.is_file() or not src.stat().st_size:
            raise RuntimeError('fast-balance missing prior media: ' + src_name)
        if dst.is_file() and dst.stat().st_size:
            actions.append({'src': src_name, 'dst': dst_name, 'action': 'keep-existing'})
        else:
            actions.append({'src': src_name, 'dst': dst_name, 'action': 'copy'})
            if not DRY_RUN:
                shutil.copy2(src, dst)
    return actions

def smoke(folder, label, wave, sdk_fixture=False):
    # The cwd is outside the project: Windows cryptography diagnostics on this
    # managed host otherwise create garbled Microsoft/ folders relative to cwd.
    # Wave-jump smoke under software GPU + temp cwd can flake (~1/3); retry once.
    if DRY_RUN:
        status('DRY-RUN would smoke ' + label + ' wave=' + str(wave))
        RECEIPT['checks'][label] = 'dry-run'
        return
    last_error = None
    for attempt in range(2):
        work = Path(tempfile.mkdtemp(prefix='catty-release-'))
        try:
            output = ROOT / ('tools/_release_' + label)
            if output.exists():
                shutil.rmtree(output, ignore_errors=True)
            env = dict(ENV)
            if sdk_fixture:
                env['CATTY_SDK_FIXTURE'] = '1'
            try:
                run('smoke-' + label + ('' if attempt == 0 else '-retry'),
                    [NODE, NPX, '--prefix', ROOT, '--no-install', 'electron',
                     ROOT / 'tools/smoke_catty_electron.js', folder, output, str(wave)],
                    120, work, env)
            except RuntimeError as err:
                last_error = err
                status('SMOKE RETRY ' + label + ' after ' + repr(err))
                continue
            verdict = json.loads((output / 'verdict.json').read_text(encoding='utf-8'))
            if verdict.get('pass') is not True:
                last_error = RuntimeError('Runtime verdict failed: ' + label)
                status('SMOKE RETRY ' + label + ' after verdict fail')
                continue
            RECEIPT['checks'][label] = verdict
            return
        finally:
            if work.resolve().parent == Path(tempfile.gettempdir()).resolve():
                shutil.rmtree(work, ignore_errors=True)
    raise last_error or RuntimeError('smoke failed: ' + label)

def verify_zip(path, prefix=''):
    if DRY_RUN:
        status('DRY-RUN would verify_zip ' + Path(path).name)
        artifact(path, entries='dry-run')
        return
    with zipfile.ZipFile(path) as archive:
        names = archive.namelist()
        assert len(names) == len(set(names)), 'duplicate zip entries'
        assert not any('\\' in name or name.startswith('/') or '..' in Path(name).parts for name in names)
        assert archive.testzip() is None, 'zip CRC'
        assert f"const CATTY_VERSION = '{VERSION}'" in archive.read(prefix + 'main.js').decode('utf-8')
        ids = archive.read(prefix + 'catty-y8-ids.js').decode('utf-8')
        assert '6ae41e8d10ebf5837d800a2f' in ids and '290301' in ids
        if not prefix:
            flags = archive.read('catty-build.js').decode('utf-8')
            index = archive.read('index.html').decode('utf-8')
            np = '-NP-' in path.name
            assert ('noPromo: true' in flags) == np
            assert ('noTestControls: true' in flags) == np
            assert ('cdn.y8.com/minimal-sdk' in index) == np
            # v5.55: Y8 advertising rides only in the NP zip (Y8_COMPLIANCE_PLAYBOOK)
            assert ('catty-y8-ads.js' in names) == np, 'ad module placement ' + path.name
            assert ('catty-y8-ads.js' in index) == np, 'ad module tag placement ' + path.name
            if np:
                assert index.index('catty-y8-ads.js') < index.index('src="catty-y8.js"'), 'ad module must load before catty-y8.js'
            else:
                for name in names:
                    if name.endswith(('.js', '.html')) and not name.startswith('vendor/'):
                        text = archive.read(name).decode('utf-8', 'replace')
                        for marker in ('showAd(', 'adBreakDone', 'beforeReward', 'cdn.y8.com/minimal-sdk'):
                            assert marker not in text, 'AD LEAK %s in %s' % (marker, name)
            assert len(names) <= 1000 and path.stat().st_size <= 500_000_000
            for name in names:
                if name not in ('index.html', 'catty-build.js'):
                    assert archive.read(name) == (ROOT / 'live' / name).read_bytes(), 'stale asset ' + name
        artifact(path, entries=len(names))

def extract(path, destination):
    if DRY_RUN:
        status('DRY-RUN would extract ' + Path(path).name)
        return
    destination.mkdir(exist_ok=True)
    with zipfile.ZipFile(path) as archive:
        for name in archive.namelist():
            if not (destination / name).resolve().is_relative_to(destination.resolve()):
                raise RuntimeError('Unsafe extraction path')
        archive.extractall(destination)

def validate_media_files():
    """ffprobe/decode the two MP4s and hash all 17 Y8 media files (no capture sheet)."""
    for dimensions in ('1280 x 720', '960 x 720'):
        path = ROOT / f'Catty_Gameplay v{VERSION} - Y8 {dimensions}.mp4'
        if DRY_RUN:
            status('DRY-RUN would ffprobe/decode ' + path.name)
            artifact(path, duration=162, width=int(dimensions.split(' x ')[0]),
                     height=int(dimensions.split(' x ')[1]), video='h264', audio='aac')
            continue
        result = json.loads(run('ffprobe-' + dimensions.replace(' ', '').replace('x', '-'),
            ['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]))
        video = next(s for s in result['streams'] if s['codec_type'] == 'video')
        audio = next(s for s in result['streams'] if s['codec_type'] == 'audio')
        assert video['codec_name'] == 'h264' and audio['codec_name'] == 'aac'
        assert abs(float(result['format']['duration']) - 162) < 0.1
        assert (video['width'], video['height']) == tuple(map(int, dimensions.split(' x ')))
        assert path.stat().st_size < 50_000_000
        decode = run('decode-' + dimensions.replace(' ', '').replace('x', '-'),
            ['ffmpeg', '-v', 'error', '-i', path, '-f', 'null', 'NUL'], 300)
        assert not decode.strip(), 'media decode diagnostics'
        artifact(path, duration=162, width=video['width'], height=video['height'], video='h264', audio='aac')
    for name in media_manifest(VERSION)[2:]:
        target = ROOT / name
        if DRY_RUN:
            status('DRY-RUN would artifact ' + name)
            artifact(target)
            continue
        if not target.is_file() or not target.stat().st_size:
            raise RuntimeError('Missing Y8 image: ' + name)
        # Width/height encoded in the filename after "Y8 ".
        dims = name.split(' - Y8 ', 1)[1].removesuffix('.jpg')
        width, height = map(int, dims.split(' x '))
        artifact(target, width=width, height=height)

def media_from_capture():
    """Full media path: validate MP4s then rebuild 15 JPGs from capture sheet frames."""
    for dimensions in ('1280 x 720', '960 x 720'):
        path = ROOT / f'Catty_Gameplay v{VERSION} - Y8 {dimensions}.mp4'
        result = json.loads(run('ffprobe-' + dimensions.replace(' ', '').replace('x', '-'),
            ['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', path]))
        video = next(s for s in result['streams'] if s['codec_type'] == 'video')
        audio = next(s for s in result['streams'] if s['codec_type'] == 'audio')
        assert video['codec_name'] == 'h264' and audio['codec_name'] == 'aac'
        assert abs(float(result['format']['duration']) - 162) < 0.1
        assert (video['width'], video['height']) == tuple(map(int, dimensions.split(' x ')))
        assert path.stat().st_size < 50_000_000
        decode = run('decode-' + dimensions.replace(' ', '').replace('x', '-'),
            ['ffmpeg', '-v', 'error', '-i', path, '-f', 'null', 'NUL'], 300)
        assert not decode.strip(), 'media decode diagnostics'
        artifact(path, duration=162, width=video['width'], height=video['height'], video='h264', audio='aac')
    sheet = Path(ENV['CATTY_CAPTURE_DIR']) / 'sheet'
    frames = [sheet / f'f{n:05}.jpg' for n in (150, 900, 1800, 2700, 3600, 4500)]
    for i, frame in enumerate(frames, 1):
        if not frame.is_file():
            raise RuntimeError('Missing capture frame: ' + str(frame))
        for width, height in ((760, 570), (1280, 720)):
            target = ROOT / f'Catty_v{VERSION}_Play{i:02} - Y8 {width} x {height}.jpg'
            if width == 760:
                args = ['-vf', 'scale=760:570:flags=lanczos']
            else:
                args = ['-filter_complex', '[0:v]split[fg][bg];[bg]scale=1280:720,boxblur=28:1[b];[fg]scale=960:720[f];[b][f]overlay=160:0[v]', '-map', '[v]']
            run(f'image-{i}-{width}', ['ffmpeg', '-y', '-v', 'error', '-i', frame, *args, '-frames:v', '1', '-q:v', '3', target])
            artifact(target, width=width, height=height)
    for label, width, height in [('Landscape', 1920, 1080), ('Portrait', 1080, 1920), ('GameCard', 760, 570)]:
        frame = frames[2]
        target = ROOT / f'Catty_v{VERSION}_Promo{label} - Y8 {width} x {height}.jpg'
        if label == 'Portrait':
            filt = '[0:v]split[fg][bg];[bg]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:1[b];[fg]scale=1080:810[f];[b][f]overlay=0:555[v]'
            args = ['-filter_complex', filt, '-map', '[v]']
        elif label == 'Landscape':
            args = ['-filter_complex', '[0:v]split[fg][bg];[bg]scale=1920:1080,boxblur=32:1[b];[fg]scale=1440:1080[f];[b][f]overlay=240:0[v]', '-map', '[v]']
        else:
            args = ['-vf', 'scale=760:570:flags=lanczos']
        run('promo-' + label, ['ffmpeg', '-y', '-v', 'error', '-i', frame, *args, '-frames:v', '1', '-q:v', '3', target])
        artifact(target, width=width, height=height)

def assert_exe_has_no_ads():
    """v5.55: the exe is not a Y8 build. Its app.asar must hold no ad module file, no ad API in any
    file, and its index.html must load neither the ad module nor the Y8 SDK. (Comments in
    main.js / catty-y8.js name the module to say where ads live; a bare-name byte scan is a false hit.)"""
    if DRY_RUN:
        RECEIPT['checks']['exe-no-ads'] = 'dry-run'
        return
    import struct
    asar = ROOT / 'dist-desktop/win-unpacked/resources/app.asar'
    data = asar.read_bytes()
    header_size = struct.unpack('<I', data[4:8])[0]
    json_len = struct.unpack('<I', data[12:16])[0]
    header = json.loads(data[16:16 + json_len])
    base = 8 + header_size
    def walk(node, prefix=''):
        for name, entry in node.get('files', {}).items():
            yield prefix + name, entry
            if 'files' in entry:
                yield from walk(entry, prefix + name + '/')
    files = dict(walk(header))
    leaked = [k for k in files if k.endswith('catty-y8-ads.js')]
    if leaked:
        raise RuntimeError('AD LEAK in exe app.asar: file ' + ', '.join(leaked))
    for marker in (b'showAd(', b'adBreakDone', b'beforeReward', b'cdn.y8.com/minimal-sdk'):
        if marker in data:
            raise RuntimeError('AD LEAK in exe app.asar: ad API ' + marker.decode())
    entry = files.get('live/index.html')
    if not entry or 'offset' not in entry:
        raise RuntimeError('exe app.asar has no packed live/index.html to inspect')
    start = base + int(entry['offset'])
    html = data[start:start + int(entry['size'])].decode('utf-8', 'replace')
    if '<html' not in html.lower():
        raise RuntimeError('exe app.asar index.html read back wrong (offset math)')
    if 'catty-y8-ads' in html or 'cdn.y8.com' in html:
        raise RuntimeError('AD LEAK in exe index.html')
    RECEIPT['checks']['exe-no-ads'] = {'asarBytes': len(data), 'liveFiles': sum(k.startswith('live/') for k in files),
                                       'adModule': False, 'adApi': False, 'adTags': False}

def desktop_probe(exe, label):
    if DRY_RUN:
        status('DRY-RUN would desktop_probe ' + label)
        RECEIPT['checks'][label] = 'dry-run'
        return
    report = LOGS / (label + '.receipt.txt')
    env = dict(ENV, CATTY_PROBE='1', CATTY_PROBE_REPORT=str(report))
    # This managed host adds a package-SID ACL to its C: TEMP. Electron refuses
    # that directory before boot (install_dir_access.cc:52). Isolate extraction
    # on the workspace volume; do not weaken the app sandbox or change OS ACLs.
    runtime = ROOT / 'tools/_runtime_portable_v555'
    runtime.mkdir(exist_ok=True)
    env.update(TEMP=str(runtime), TMP=str(runtime))
    work = Path(tempfile.mkdtemp(prefix='catty-exe-'))
    try:
        if report.exists():
            report.unlink()  # no stale success receipts
        run(label, [exe, '--noerrdialogs'], 180, work, env)
        run(label + '-receipt', [PYTHON, ROOT / 'tools/await_marker.py', report, '^PROBE ', '--deadline', '90'], 100)
        data = json.loads(report.read_text(encoding='utf-8').split('PROBE ', 1)[1])
        assert data['version'] == DESKTOP_VERSION and data['packaged'] is True
        assert data['theater'] == VERSION and data['origin'] == 'catty://app'
        assert data['online'] == 0 and data['sfx'] == 'decoded' and data['fonts'] is True
        assert data['musicOpus']['t'] > 0 and data['musicOpus']['err'] is None
        assert data['bootOverlayGone'] is True
        assert data.get('ads') is False, 'exe booted with Y8 ad code'
        RECEIPT['checks'][label] = data
    finally:
        if work.resolve().parent == Path(tempfile.gettempdir()).resolve():
            shutil.rmtree(work, ignore_errors=True)

def ship_mode_name():
    if FAST_BALANCE:
        return 'fast-balance'
    if RESUME:
        return 'resume'
    return 'full'

def dry_run_plan():
    plan = {
        'mode': ship_mode_name(),
        'version': VERSION,
        'desktopVersion': DESKTOP_VERSION,
        'dryRun': True,
        'wouldRun': [
            'test_catty_logic.mjs', 'test_release.mjs', 'offline', 'syntax-*',
            'media-validate' if FAST_BALANCE else ('media-from-capture' if RESUME else 'video-final + media-from-capture'),
            'smoke-source-wave6', 'smoke-source-wave40', 'code-inventory',
            'package (if needed)', 'verify zips', 'smoke-normal/np/sdk',
            'desktop-build (if needed)', 'desktop probes', 'receipt',
        ],
        'wouldSkip': [],
    }
    if FAST_BALANCE:
        prior = find_prior_media_version(VERSION)
        actions = reuse_prior_media(VERSION, prior)
        plan['mediaReusedFrom'] = prior
        plan['mediaActions'] = actions
        plan['wouldSkip'].append('162s capture (record_y8_take.mjs)')
        plan['wouldSkip'].append('capture-sheet JPG rebuild')
        plan['note'] = (
            'Scalar-only balance path. Use only when visuals/audio/HUD are unchanged. '
            'KEEP-FOREVER: existing current-version media is kept, not overwritten.'
        )
    elif RESUME:
        plan['wouldSkip'].append('162s capture when TAKE-OK')
        plan['wouldSkip'].append('package/EXE rebuild when artifacts present')
    else:
        plan['wouldSkip'].append('(nothing — full capture ship)')
    return plan

def write_receipt(path_extra=None):
    if DRY_RUN:
        return
    path = ROOT / f'docs/RELEASE_v{VERSION}.json'
    if path_extra:
        path = path_extra
    path.write_text(json.dumps(RECEIPT, indent=2) + '\n', encoding='utf-8')

def main():
    if UNKNOWN:
        raise RuntimeError('Unknown ship_release args: ' + ' '.join(UNKNOWN))
    if FAST_BALANCE and RESUME:
        raise RuntimeError('--fast-balance and --resume are mutually exclusive')

    mode = ship_mode_name()
    RECEIPT['mode'] = mode

    if DRY_RUN:
        status(f'DRY-RUN SHIP v{VERSION} mode={mode} owner=' + str(os.getpid()))
        plan = dry_run_plan()
        print(json.dumps(plan, indent=2), flush=True)
        status(f'DRY-RUN OK v{VERSION} mode={mode}')
        return

    status(f'SHIP v{VERSION} mode={mode} owner=' + str(os.getpid()))
    for script in ('test_catty_logic.mjs', 'test_release.mjs'):
        run(script, [NODE, ROOT / 'tools' / script])
    run('offline', [PYTHON, ROOT / 'tools/vendor_offline.py', '--check'])
    for path in list((ROOT / 'live').glob('*.js')) + list((ROOT / 'desktop').glob('*.js')):
        run('syntax-' + path.stem, [NODE, '--check', path])

    if FAST_BALANCE:
        prior = find_prior_media_version(VERSION)
        RECEIPT['mediaReusedFrom'] = prior
        status(f'FAST-BALANCE reuse media from v{prior}')
        RECEIPT['mediaActions'] = reuse_prior_media(VERSION, prior)
        validate_media_files()
    else:
        if not RESUME:
            run('video-final', [NODE, ROOT / 'tools/record_y8_take.mjs'], 1800)
            assert (Path(ENV['CATTY_CAPTURE_DIR']) / 'STATUS.txt').read_text().strip() == 'TAKE-OK'
        media_from_capture()

    smoke(ROOT / 'live', 'source-wave6', 6)
    smoke(ROOT / 'live', 'source-wave40', 40)
    run('code-inventory', [PYTHON, ROOT / 'tools/code_inventory.py'])
    # Zip stem uses underscore: catblaster-v5_52
    base = ROOT / f"catblaster-v{VERSION.replace('.', '_')}"
    itch = Path(str(base) + '-itch.zip')
    np = Path(str(base) + '-NP-itch.zip')
    packaged = all(Path(str(base) + suf).is_file() for suf in
                   ('-itch.zip', '-NP-itch.zip', '_FULL.zip', '_ARCHIVE_FULL.zip'))
    # --resume may skip rebuild when packages exist; --fast-balance rebuilds only if missing.
    need_package = (not packaged) if (RESUME or FAST_BALANCE) else True
    if need_package:
        run('package', [PYTHON, ROOT / 'tools/package_catblaster_zips.py'], 600)
    for file, prefix in [(itch, ''), (np, ''), (Path(str(base) + '_FULL.zip'), 'live/'),
                         (Path(str(base) + '_ARCHIVE_FULL.zip'), 'live/')]:
        verify_zip(file, prefix)
    normal = ROOT / f'tools/_release_normal_v{VERSION.replace(".", "")}'
    portal = ROOT / f'tools/_release_np_v{VERSION.replace(".", "")}'
    extract(itch, normal)
    extract(np, portal)
    smoke(normal, 'normal-exact', 1)
    smoke(portal, 'np-exact', 1)
    smoke(portal, 'np-sdk-fixture', 1, sdk_fixture=True)
    exe = ROOT / f'dist-desktop/ItsTimeToGetCatty-v{DESKTOP_VERSION}-win64.exe'
    need_desktop = (not RESUME) or not exe.is_file()
    if FAST_BALANCE:
        need_desktop = not exe.is_file()
    if need_desktop:
        run('desktop-build', [NODE, NPX, '--prefix', ROOT, '--no-install', 'electron-builder',
                              '--win', 'portable', 'dir', '--config.win.signAndEditExecutable=false'], 900)
    if not exe.is_file():
        raise RuntimeError('Missing desktop portable EXE after electron-builder: ' + str(exe))
    portable = ROOT / exe.name
    if not portable.exists() or hashlib.file_digest(portable.open('rb'), 'sha256').digest() != hashlib.file_digest(exe.open('rb'), 'sha256').digest():
        shutil.copy2(exe, portable)
    assert hashlib.file_digest(portable.open('rb'), 'sha256').digest() == hashlib.file_digest(exe.open('rb'), 'sha256').digest()
    assert_exe_has_no_ads()
    desktop_probe(ROOT / 'dist-desktop/win-unpacked/ItsTimeToGetCatty.exe', 'desktop-unpacked')
    desktop_probe(portable, 'desktop-portable')
    artifact(portable)
    RECEIPT['state'] = 'verified'
    RECEIPT['completedAt'] = time.strftime('%Y-%m-%dT%H:%M:%S%z')
    write_receipt()
    status(f'SHIP PASS v{VERSION} mode={mode}')

try:
    main()
except BaseException as error:
    RECEIPT['state'] = 'failed'
    RECEIPT['failure'] = repr(error)
    if not DRY_RUN:
        write_receipt()
    status('SHIP FAIL ' + repr(error))
    raise
