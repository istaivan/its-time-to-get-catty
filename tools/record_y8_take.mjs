// Organic Y8 gameplay take of It's Time To Get Catty! v5.55 (output names bumped from v4.56).
// Serves live/, forces the NP flags, steps a 60 Hz clock, pipes frames to ffmpeg.
//   SMOKE=1  node tools/record_y8_take.mjs   pixel check, ~2 s, no encode
//   PROBE=1  node tools/record_y8_take.mjs   10 s of combat after a 20 s warmup, no encode
//            node tools/record_y8_take.mjs   full 162 s take plus both mp4s
//   STAGE=encode                             mix and encode the capture already in TEMP
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = path.join(ROOT, 'live');
const SMOKE = process.env.SMOKE === '1';
const PROBE = process.env.PROBE === '1';
const STAGE = process.env.STAGE || 'all';
const WARM = SMOKE ? 20 : 600;
const RECORD = SMOKE ? 45 : PROBE ? 300 : 4860; // 162 s at 30 fps
const CHUNK = 45;
const OUT16 = path.join(ROOT, 'Catty_Gameplay v5.55 - Y8 1280 x 720.mp4');
const OUT43 = path.join(ROOT, 'Catty_Gameplay v5.55 - Y8 960 x 720.mp4');
const TMP = process.env.CATTY_CAPTURE_DIR || path.join(ROOT, 'tools', '_capture_v555');
const SHEET = path.join(TMP, 'sheet');
fs.mkdirSync(SHEET, { recursive: true });

const statusPath = path.join(TMP, 'STATUS.txt');
function status(msg) {
  fs.writeFileSync(statusPath, msg + '\n');
  console.log(msg);
}

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.wav': 'audio/wav',
  '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.opus': 'audio/ogg'
};

function serve() {
  return new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      let u = decodeURIComponent(req.url.split('?')[0]);
      if (u === '/') u = '/index.html';
      const fp = path.normalize(path.join(LIVE, u.replace(/\//g, path.sep)));
      if (!fp.startsWith(LIVE) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.writeHead(404); res.end('no'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => resolve(s));
  });
}

const SFX = {
  shootSound: { file: 'shotsound.ogg', volume: 0.11 },
  enemyExplosionSound: { file: 'enemyexplosion.ogg', volume: 0.4 },
  playerHitSound: { file: 'playerhit.ogg', volume: 0.28 },
  bossSpawnSound: { file: 'bossspawn.ogg', volume: 0.75 },
  gameOverSound: { file: 'gameover.ogg', volume: 0.75 },
  sfx_vulcan: { file: 'sfx_vulcan.ogg', volume: 0.12 },
  sfx_laser: { file: 'sfx_laser.ogg', volume: 0.13 },
  sfx_ripple: { file: 'sfx_ripple.ogg', volume: 0.13 },
  sfx_pink_whip: { file: 'sfx_pink_whip.ogg', volume: 0.13 },
  sfx_pink_fork: { file: 'sfx_pink_fork.ogg', volume: 0.14 },
  sfx_pink_coil: { file: 'sfx_pink_coil.ogg', volume: 0.13 },
  sfx_loom: { file: 'sfx_loom.ogg', volume: 0.14 },
  sfx_gyre: { file: 'sfx_gyre.ogg', volume: 0.13 },
  sfx_msl_hound: { file: 'sfx_msl_hound.ogg', volume: 0.20 },
  sfx_msl_torpedo: { file: 'sfx_msl_torpedo.ogg', volume: 0.22 },
  sfx_msl_mortar: { file: 'sfx_msl_mortar.ogg', volume: 0.21 },
  sfx_msl_pink: { file: 'sfx_msl_pink.ogg', volume: 0.20 },
  sfx_msl_net: { file: 'sfx_msl_net.ogg', volume: 0.19 },
  sfx_msl_pendulum: { file: 'sfx_msl_pendulum.ogg', volume: 0.20 },
  sfx_blast_t0: { file: 'sfx_blast_t0.ogg', volume: 0.28 },
  sfx_blast_t1: { file: 'sfx_blast_t1.ogg', volume: 0.34 },
  sfx_blast_t2: { file: 'sfx_blast_t2.ogg', volume: 0.39 },
  sfx_blast_t3: { file: 'sfx_blast_t3.ogg', volume: 0.44 },
  sfx_rps_crit: { file: 'sfx_rps_crit.ogg', volume: 0.24 },
  sfx_rps_plink: { file: 'sfx_rps_plink.ogg', volume: 0.22 }
};

const SAMPLE_AT = new Set([1, 90, 150, 300, 450, 900, 1800, 2700, 3600, 4500]);

function musicFile(file) {
  for (const ext of ['.ogg', '.mp3', '.wav']) {
    const p = path.join(LIVE, 'assets', 'music', file + ext);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    let lastBeat = 0;
    p.stderr.on('data', (d) => {
      err = (err + d.toString()).slice(-12000);
      const m = err.match(/time=(\S+)\s/g);
      const now = Date.now();
      if (m && now - lastBeat > 2000) {
        lastBeat = now;
        fs.writeFileSync(statusPath, 'ffmpeg ' + m[m.length - 1] + '\n');
      }
    });
    p.on('exit', (code) => code === 0 ? resolve() : reject(new Error(err.slice(-800))));
  });
}

async function mixAudio(log, sfx, seconds, recAt) {
  const bed = path.join(TMP, 'bed.wav');
  const origin = Number.isFinite(recAt) ? recAt : (log[0] ? log[0].at : 0);
  const clips = [];
  for (const row of log) {
    const file = musicFile(row.file || row.key);
    if (!file) continue;
    clips.push({ file, at: row.at, rate: row.rate || 1 });
  }
  clips.sort((a, b) => a.at - b.at);
  if (!clips.length) {
    status('mix: no music log, silent bed');
    await runFfmpeg(['-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(seconds), bed]);
  } else {
    const args = ['-y'];
    clips.forEach((c) => args.push('-i', c.file));
    const filters = clips.map((c, i) => {
      const videoStart = (c.at - origin) / 1000;
      const next = clips[i + 1];
      const videoEnd = next ? (next.at - origin) / 1000 : seconds;
      const rate = Math.max(0.5, Math.min(2, c.rate));
      let seek = 0;
      let delay = Math.max(0, videoStart);
      let span = Math.max(0.3, videoEnd - Math.max(0, videoStart));
      if (videoStart < 0) {
        seek = -videoStart;
        delay = 0;
        span = Math.max(0.3, videoEnd);
      }
      const fadeIn = seek > 0.05 ? '' : `,afade=t=in:st=0:d=0.4`;
      const fadeOutAt = Math.max(0, span - 2);
      const fadeOut = (next || videoEnd >= seconds - 0.5) ? `,afade=t=out:st=${fadeOutAt.toFixed(3)}:d=${Math.min(2, span).toFixed(3)}` : '';
      return `[${i}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,asetrate=${Math.round(48000 * rate)},aresample=48000,atrim=${seek.toFixed(3)}:${(seek + span + 2).toFixed(3)},asetpts=PTS-STARTPTS${fadeIn}${fadeOut},adelay=${Math.round(delay * 1000)}|${Math.round(delay * 1000)},volume=0.85[m${i}]`;
    }).join(';');
    const mixIn = clips.map((_, i) => `[m${i}]`).join('');
    args.push('-filter_complex', `${filters};${mixIn}amix=inputs=${clips.length}:duration=longest:dropout_transition=2:normalize=0,atrim=0:${seconds},apad=whole_dur=${seconds}[a]`,
      '-map', '[a]', '-t', String(seconds), '-c:a', 'pcm_f32le', bed);
    await runFfmpeg(args);
  }

  const seenCue = new Set();
  const events = sfx.filter((ev) => {
    if (!SFX[ev[1]]) return false;
    const tag = `${ev[0]}:${ev[1]}`;
    if (seenCue.has(tag)) return false;
    seenCue.add(tag);
    return true;
  });
  status('mix sfx ' + events.length);
  let current = path.join(TMP, 'sfxbus.wav');
  await runFfmpeg(['-y', '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', String(seconds), '-c:a', 'pcm_f32le', current]);
  for (let g = 0, i0 = 0; i0 < events.length; g++, i0 += 40) {
    const group = events.slice(i0, i0 + 40);
    const next = path.join(TMP, `mix${g}.wav`);
    const args = ['-y', '-i', current];
    const filters = ['[0:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo[base]'];
    const labels = ['[base]'];
    let input = 1;
    for (const ev of group) {
      const spec = SFX[ev[1]];
      const fp = path.join(LIVE, 'assets', 'sfx', spec.file);
      if (!fs.existsSync(fp)) continue;
      args.push('-i', fp);
      const ms = Math.max(0, Math.round(ev[0] * 1000 / 30));
      filters.push(`[${input}:a]aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo,adelay=${ms}|${ms},volume=${spec.volume}[s${input}]`);
      labels.push(`[s${input}]`);
      input++;
    }
    if (labels.length === 1) continue;
    status(`mix batch ${g + 1} (${labels.length - 1} cues)`);
    args.push('-filter_complex', `${filters.join(';')};${labels.join('')}amix=inputs=${labels.length}:duration=first:normalize=0,atrim=0:${seconds}[a]`,
      '-map', '[a]', '-t', String(seconds), '-c:a', 'pcm_f32le', next);
    await runFfmpeg(args);
    current = next;
  }
  const ducked = path.join(TMP, 'ducked.wav');
  // Gunfire is the sidechained bus. It sits under a loud bed and rises where the music drops.
  await runFfmpeg(['-y', '-i', bed, '-i', current,
    '-filter_complex', '[1:a][0:a]sidechaincompress=threshold=0.03:ratio=4:attack=20:release=300:makeup=1.5[sfx];[0:a][sfx]amix=inputs=2:duration=first:normalize=0[a]',
    '-map', '[a]', '-t', String(seconds), '-c:a', 'pcm_f32le', ducked]);
  const norm = path.join(TMP, 'norm.wav');
  await runFfmpeg(['-y', '-i', ducked, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'pcm_s16le', '-ar', '48000', norm]);
  return norm;
}

async function encode(audio, seconds) {
  const silent = path.join(TMP, 'silent.mp4');
  const blur = '[0:v]split[fg][bg];[bg]scale=1280:720:flags=lanczos,boxblur=28:1,eq=brightness=-0.06[b];[fg]scale=960:720:flags=lanczos[f];[b][f]overlay=(W-w)/2:(H-h)/2,setsar=1[v]';
  status('encode pass 1');
  await runFfmpeg(['-y', '-i', silent, '-i', audio, '-filter_complex', blur, '-map', '[v]', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p',
    '-b:v', '2100k', '-pass', '1', '-passlogfile', path.join(TMP, 'p'), '-an', '-f', 'null', 'NUL']);
  status('encode pass 2');
  await runFfmpeg(['-y', '-i', silent, '-i', audio, '-filter_complex', blur, '-map', '[v]', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-level', '4.0', '-pix_fmt', 'yuv420p',
    '-b:v', '2100k', '-pass', '2', '-passlogfile', path.join(TMP, 'p'),
    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-movflags', '+faststart', OUT16]);
  status('encode 4:3');
  await runFfmpeg(['-y', '-i', silent, '-i', audio, '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-b:v', '1800k',
    '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-movflags', '+faststart', OUT43]);
  console.log('WROTE', OUT16, fs.statSync(OUT16).size);
  console.log('WROTE', OUT43, fs.statSync(OUT43).size);
  if (fs.statSync(OUT16).size > 50000000) throw new Error('16:9 file is over 50 MB');
}

async function capture() {
  const server = await serve();
  const port = server.address().port;
  const np = fs.readFileSync(path.join(LIVE, 'catty-build.js'), 'utf8')
    .replace('noPromo: false', 'noPromo: true')
    .replace('noTestControls: false', 'noTestControls: true');
  let browser;
  try {
  browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--mute-audio', '--disable-audio-output', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling']
  });
  const page = await browser.newPage({ viewport: { width: 960, height: 720 }, deviceScaleFactor: 1 });
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, attrs) {
      if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
        attrs = Object.assign({}, attrs || {}, { preserveDrawingBuffer: true });
      }
      return orig.call(this, type, attrs);
    };
    try {
      Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => false });
      Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => 'visible' });
    } catch (e) {}
  });
  await page.route('**/catty-build.js', (route) => route.fulfill({ contentType: 'text/javascript', body: np }));
  await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => window.phaserGame && window.phaserGame.scene && window.phaserGame.scene.getScene('SplashScreen'), null, { timeout: 60000 });
  await page.waitForTimeout(1200);
  await page.evaluate(() => {
    window.__music = [];
    const m = window.CattyMusic;
    if (m) {
      const orig = m.play.bind(m);
      m.play = (track, rate, gameTime) => {
        window.__music.push({ key: track.key, file: track.file, rate, at: gameTime });
        return orig(track, rate, gameTime);
      };
    }
  });
  // Use the real title input. SceneManager.start alone does not stop the
  // attract scene: its parade kept evicting the playing scene's atlas.
  await page.keyboard.press('Enter', { delay: 100 });
  await page.waitForFunction(() => {
    const s = window.phaserGame.scene.getScene('GameScene');
    return s && s.player && s.player.active && s.physics && s.physics.world && !s.physics.world.isPaused;
  }, null, { timeout: 30000 });
  await page.evaluate(() => {
    const game = window.phaserGame;
    const scene = game.scene.getScene('GameScene');
    game.loop.stop();
    if (scene.scene.isPaused()) scene.scene.resume();
    scene.focusHeld = false;
    scene.holdForFocus = () => {};
    scene.mode = 'arcade';
    if (scene.instructionsText) scene.instructionsText.destroy();
    scene.player.setImmovable(true);
    // Existing invulnerable flag so the 162 s take completes under hard balance.
    scene.invulnerable = true;
    // v5.55 showcase: jump to a late wave with a charged loadout and stop just
    // short of the quota so the heavy 1.1^N boss arrives near the start of record.
    // Capture-harness only — no gameplay/balance code changes.
    // Wave 22: still a heavy 1.1^N boss, but finishes sooner than 26 so post-boss
    // play gets roughly equal time in the continuous 162 s window.
    const START_WAVE = 22;
    scene.wave = START_WAVE;
    if (window.CATTY_MARCHES?.ensure) window.CATTY_MARCHES.ensure(scene, START_WAVE);
    scene.drawInitialTerrain(false);
    scene.updateWaveText?.();
    scene.airTargetsToDefeat = 200 + (START_WAVE - 1) * 50;
    scene.airTargetsDefeated = Math.max(0, scene.airTargetsToDefeat - 8);
    scene.updateTargetsRemainingText?.();
    scene.wideShotLevel = 8;
    scene.homingMissileLevel = 7;
    scene.fireRateLevel = 8;
    scene.shieldLevel = 6;
    scene.updateWeaponIndicator?.();
    scene.updateHomingMissileIndicator?.();
    scene.updateFireRateIndicator?.();
    scene.updateShieldIcons?.();
    for (let i = 0; i < 7; i++) window.CATTY_OPTIONS?.addOptionEscort?.(scene);
    for (let i = 0; i < 5; i++) window.CATTY_OPTIONS?.collectArmor?.(scene);
    window.CATTY_OPTIONS?.cycleFormation?.(scene, 2);
    scene.score = 72000; // near next growing-gap extend so a 1UP can appear mid-take
    scene.updateHighScoreText?.();
    window.__captureStartWave = START_WAVE;
    window.__rebound = 0;
    window.__sfx = [];
    window.__frame = 0;
    window.__rec = false;
    window.__census = [];
    window.__sim = scene.time.now;
    window.__cap = document.createElement('canvas');
    const play = scene.sound.play.bind(scene.sound);
    scene.sound.play = (key) => {
      if (window.__rec) window.__sfx.push([window.__frame, String(key)]);
      try { return play(key); } catch (e) { return null; }
    };
    const note = (sprite) => {
      const px = sprite.getData('__px');
      const vx = px == null ? 0 : sprite.x - px;
      const py = sprite.getData('__py');
      const vy = py == null ? 0 : sprite.y - py;
      sprite.setData('__px', sprite.x);
      sprite.setData('__py', sprite.y);
      return { x: sprite.x + vx * 10, y: sprite.y + vy * 6 };
    };
    window.__pilot = () => {
      const s = scene;
      // Fonts finish after physics resumes, so the hint line is created late. Clear it whenever it appears.
      if (s.instructionsText && s.instructionsText.active) s.instructionsText.destroy();
      if (!s.player || !s.player.active || s.gameOver) return;
      const W = s.sys.game.config.width;
      const H = s.sys.game.config.height;
      let best = 1e9;
      let aim = null;
      const want = (o, extra) => {
        if (!o || !o.active || o.y < 24 || o.y > H - 8) return;
        const lead = note(o);
        const d = Math.abs(lead.x - s.player.x) + Math.abs(o.y - H * 0.38) * 0.12 + extra;
        if (d < best) { best = d; aim = lead; }
      };
      s.enemies.getChildren().forEach((e) => want(e, (e.health || 1) * 6));
      s.groundTargets.getChildren().forEach((g) => want(g, 36));
      if (s.ordnance) {
        s.ordnance.getChildren().forEach((m) => {
          if (m.active && m.y < s.player.y - 36) want(m, -18);
        });
      }
      if (s.bossSpawned && s.boss && s.boss.active && s.boss.visible) want(s.boss, -8);
      if (s.powerUps) {
        s.powerUps.getChildren().forEach((p) => {
          if (!p.active) return;
          const pt = p.getData('type');
          const cyc = pt === 'T' || pt === 'G';
          const range = cyc ? 230 : 165;
          if ((!s.bossSpawned || p.y > H * 0.45) && Math.hypot(p.x - s.player.x, p.y - s.player.y) < range) {
            want(p, cyc ? -92 : -52);
          }
        });
      }
      const stepPx = 10; // two 60 Hz ticks are presented in each 30 fps frame
      if (aim) {
        const dx = aim.x - s.player.x;
        s.player.x = Phaser.Math.Clamp(s.player.x + Math.max(-stepPx, Math.min(stepPx, dx)), 24, W - 24);
      }
      const wantY = (s.bossSpawned && s.boss && s.boss.active && s.boss.visible) ? H * 0.72 : H * 0.78;
      s.player.y = Phaser.Math.Clamp(s.player.y + Math.max(-stepPx, Math.min(stepPx, wantY - s.player.y)), 80, H - 30);
      const fort = s.groundTargets.getChildren().some((g) => g.active && (g.getData('job') === 'fortress' || g.getData('job') === 'castle' || g.getData('job') === 'silo' || g.getData('boat')));
      const hasCombat = fort || s.bossSpawned || s.enemies.countActive(true) >= 2;
      s.xKey.isDown = hasCombat && Math.floor(window.__sim / 650) % 4 === 0;
      // Showcase beats during the recorded window only (continuous take — no cuts).
      if (window.__rec) {
        const f = window.__frame | 0;
        // Capture-only HP cap: late-wave 1.1^N bosses otherwise eat ~100 s; keep the
        // fight spectacular but finish near mid-take so post-boss gets equal time.
        if (s.bossSpawned && s.boss && s.boss.active && !window.__bossCapped) {
          window.__bossCapped = true;
          if (typeof s.boss.health === 'number' && s.boss.health > 1600) s.boss.health = 1600;
        }
        if (f === 900 || f === 2700) {
          try { s.playRandomBackgroundMusic?.(); } catch (_) {}
        }
        if (f > 0 && f % 450 === 0) {
          try { window.CATTY_OPTIONS?.cycleFormation?.(s, 1); } catch (_) {}
        }
        // Keep Wingcat escorts visible: boss fire eats them; top up + drop capsules.
        if (f > 0 && f % 240 === 0) {
          try {
            let n = s.optionSprites ? s.optionSprites.countActive(true) : 0;
            while (n < 6) {
              window.CATTY_OPTIONS?.addOptionEscort?.(s);
              n++;
            }
          } catch (_) {}
        }
        if (f === 600 || f === 1200 || f === 2100 || f === 3000 || f === 3900) {
          try {
            const px = s.player.x, py = s.player.y;
            s.spawnPowerUp?.(px - 48, py - 110, 'O');
            s.spawnPowerUp?.(px + 48, py - 110, 'D');
            s.spawnPowerUp?.(px, py - 150, 'W');
            s.spawnPowerUp?.(px - 24, py - 170, 'H');
            s.spawnPowerUp?.(px + 24, py - 170, 'F');
            s.spawnPowerUp?.(px, py - 190, 'S');
            s.spawnPowerUp?.(px + 60, py - 130, 'O');
          } catch (_) {}
        }
      }
    };
    const entries = (g) => (g && g.getChildren) ? g.getChildren() : [];
    window.__look = () => {
      const s = scene;
      const jobs = {};
      entries(s.groundTargets).forEach((g) => {
        if (!g.active) return;
        const j = g.getData('job') || '?';
        jobs[j] = (jobs[j] || 0) + 1;
      });
      const activeCount = (g) => entries(g).filter((c) => c.active).length;
      const opts = s.optionSprites ? s.optionSprites.countActive(true) : (s.optionLevel || 0);
      return {
        f: window.__frame,
        air: activeCount(s.enemies),
        ground: activeCount(s.groundTargets),
        jobs,
        boss: !!(s.bossSpawned && s.boss && s.boss.active && s.boss.visible),
        miniboss: entries(s.enemies).some((e) => e.active && e.getData && e.getData('isMiniBoss')),
        tokens: activeCount(s.powerUps),
        left: (s.airTargetsToDefeat || 0) - (s.airTargetsDefeated || 0),
        killed: s.airTargetsDefeated || 0,
        score: s.score || 0,
        wave: s.wave,
        lives: s.lives,
        over: !!s.gameOver,
        song: s.songNameText && s.songNameText.text,
        options: opts,
        armor: s.optionArmorLevel || 0,
        formation: s.optionFormation || 0,
        wide: s.wideShotLevel || 0,
        homing: s.homingMissileLevel || 0,
        rapid: s.fireRateLevel || 0,
        shield: s.shieldLevel || 0,
        startWave: window.__captureStartWave || null
      };
    };
    return window.__rebound;
  });
  // Hold the actual gun input: the retired recorder's hand-called 250 ms
  // burst bypassed the player's accelerating hold cadence and misrepresented it.
  await page.keyboard.down('Space');

  async function chunk(n, record) {
    let bytes = 0;
    let lumaMin = 255;
    const samples = [];
    for (let done = 0; done < n; done += CHUNK) {
      const k = Math.min(CHUNK, n - done);
      const got = await page.evaluate(async ({ k, record }) => {
        const game = window.phaserGame;
        const cap = window.__cap;
        const ctx = cap.getContext('2d', { willReadFrequently: true });
        const out = [];
        let luma = 0;
        for (let i = 0; i < k; i++) {
          window.__sim += 1000 / 30;
          window.__frame++;
          try {
            window.__pilot();
            game.step(window.__sim, 1000 / 30);
          } catch (err) {
            window.__stepErr = String(err && err.stack || err);
            break;
          }
          if (!record) continue;
          const src = game.canvas;
          if (cap.width !== src.width || cap.height !== src.height) {
            cap.width = src.width;
            cap.height = src.height;
          }
          ctx.drawImage(src, 0, 0);
          if (i === k - 1) {
            const w = cap.width;
            const h = cap.height;
            const data = ctx.getImageData(0, 0, w, h).data;
            let sum = 0;
            let c = 0;
            const stride = Math.max(4, (w * h / 4000) | 0) * 4;
            for (let p = 0; p < data.length; p += stride) {
              sum += data[p] + data[p + 1] + data[p + 2];
              c++;
            }
            luma = sum / c / 3;
          }
          const keep = window.__frame === 1 || window.__frame % 150 === 0;
          if (keep) out.push([window.__frame, cap.toDataURL('image/jpeg', 0.9).split(',')[1]]);
          else out.push(cap.toDataURL('image/jpeg', 0.9).split(',')[1]);
        }
        if (record && window.__frame % 150 < k) window.__census.push(window.__look());
        return { out, luma, look: window.__look(), stepErr: window.__stepErr || '' };
      }, { k, record });
      if (got.stepErr) throw new Error(got.stepErr);
      if (!record) status(`warmup ${Math.min(done + k, n)}/${n} air ${got.look.air} ground ${got.look.ground} tokens ${got.look.tokens}`);
      if (record) {
        lumaMin = Math.min(lumaMin, got.luma);
        if (got.luma < 3) {
          throw new Error('black frame, luma ' + got.luma.toFixed(2));
        }
        for (const item of got.out) {
          const b64 = Array.isArray(item) ? item[1] : item;
          const frameNo = Array.isArray(item) ? item[0] : 0;
          const buf = Buffer.from(b64, 'base64');
          bytes += buf.length;
          if (frameNo && SAMPLE_AT.has(frameNo)) {
            const fp = path.join(SHEET, `f${String(frameNo).padStart(5, '0')}.jpg`);
            fs.writeFileSync(fp, buf);
            samples.push(fp);
          }
          if (!enc.stdin.write(buf)) {
            await new Promise((r) => enc.stdin.once('drain', r));
          }
        }
        status(`record ${Math.min(done + k, n)}/${n} luma ${got.luma.toFixed(1)} air ${got.look.air} ground ${got.look.ground} tokens ${got.look.tokens} killed ${got.look.killed} left ${got.look.left} boss ${got.look.boss} wave ${got.look.wave}`);
      }
    }
    return { bytes, lumaMin, samples };
  }

  status('rebound ' + await page.evaluate(() => window.__rebound));
  status('warmup ' + WARM);
  let enc = null;
  await chunk(WARM, false);
  const warmed = await page.evaluate(() => window.__look());
  status('warmup-census ' + JSON.stringify(warmed));
  if (warmed.over || warmed.lives < 1) throw new Error('run ended during warmup ' + JSON.stringify(warmed));
  await page.evaluate(() => {
    window.__rec = true;
    window.__frame = 0;
    window.__recAt = window.__sim;
    window.__sfx = [];
  });
  status('record ' + RECORD);
  const silent = path.join(TMP, 'silent.mp4');
  enc = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-', '-an',
    '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-vf', 'scale=960:720:flags=lanczos', silent],
    { stdio: ['pipe', 'ignore', 'pipe'] });
  let encErr = '';
  enc.stderr.on('data', (d) => { encErr = (encErr + d.toString()).slice(-4000); });
  const shot = await chunk(RECORD, true);
  enc.stdin.end();
  await new Promise((resolve, reject) => enc.on('exit', (c) => c === 0 ? resolve() : reject(new Error(encErr.slice(-600)))));
  const logs = await page.evaluate(() => ({
    music: window.__music || [],
    sfx: window.__sfx || [],
    recAt: window.__recAt,
    census: window.__census || [],
    end: window.__look()
  }));
  fs.writeFileSync(path.join(TMP, 'logs.json'), JSON.stringify({ music: logs.music, sfx: logs.sfx, recAt: logs.recAt, census: logs.census, end: logs.end }));
  status(`CAPTURE-OK frames-bytes ${shot.bytes} lumaMin ${shot.lumaMin.toFixed(1)} music ${logs.music.length} sfx ${logs.sfx.length} end ${JSON.stringify(logs.end)}`);
  return logs;
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.close();
  }
}

async function main() {
  try {
    status('starting');
    if (STAGE === 'encode') {
      const logs = JSON.parse(fs.readFileSync(path.join(TMP, 'logs.json'), 'utf8'));
      const seconds = RECORD / 30;
      status('mix ' + logs.music.length + ' ' + logs.sfx.length);
      const audio = await mixAudio(logs.music, logs.sfx, seconds, logs.recAt);
      await encode(audio, seconds);
      status('TAKE-OK');
      return;
    }
    const logs = await capture();
    if (SMOKE || PROBE || STAGE === 'capture') {
      status((SMOKE ? 'SMOKE-OK' : PROBE ? 'PROBE-OK' : 'CAPTURE-OK'));
      return;
    }
    const seconds = RECORD / 30;
    status('mix ' + logs.music.length + ' ' + logs.sfx.length);
    const audio = await mixAudio(logs.music, logs.sfx, seconds, logs.recAt);
    await encode(audio, seconds);
    status('TAKE-OK');
  } catch (e) {
    status('TAKE-FAIL ' + (e && e.stack ? e.stack : e));
    process.exitCode = 1;
  }
}

await main();
