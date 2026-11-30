// ============================================================================
// desktop/main.js - Electron wrap of live/. It's Time To Get Catty! (from v2.6x)
//
// Photograph of live/: no second art path, no second index.html, no game code
// here. The host adds a window that never paints black, a single instance,
// F11 fullscreen, and an ORIGIN (Cat Blaster II's wrap, pared down further).
//
// THE ORIGIN: loadFile() is file://, and Chromium refuses fetch()/XHR between
// file:// URLs, which Phaser's loader and the music prefetch both use. A
// privileged custom scheme with supportFetchAPI gives the page a real origin.
//
// Audio: the exe plays the 96 kbps Opus twins (unpacked from the asar, served
// as audio/ogg because libopus writes an Ogg page). Offline: live/ is fully
// vendored (tools/vendor_offline.py), so the wrap never needs the network.
// Saves: high scores stay in localStorage in a persistent partition.
// ============================================================================
const { app, BrowserWindow, Menu, shell, net, protocol, session } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const LIVE = path.join(__dirname, '..', 'live');
const SCHEME = 'catty';
const ORIGIN = `${SCHEME}://app`;
const PARTITION = 'persist:catty';
const PROBE = process.env.CATTY_PROBE === '1';
if (PROBE) {
  // agent runs: muted, and a throwaway userData of their own (plain ASCII names)
  app.commandLine.appendSwitch('mute-audio');
  app.commandLine.appendSwitch('disable-audio-output');
  if (process.env.CATTY_SOFTWARE === '1') {
    app.commandLine.appendSwitch('no-sandbox');
    app.commandLine.appendSwitch('in-process-gpu');
    app.commandLine.appendSwitch('disable-gpu');
  }
  const scratch = path.join(os.tmpdir(), `catty-agent-appdata-${process.pid}`);
  try { fs.mkdirSync(scratch, { recursive: true }); app.setPath('appData', scratch); } catch (_) { /* userData below still isolates */ }
  app.setPath('userData', path.join(os.tmpdir(), `catty-agent-userdata-${process.pid}`));
}

protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } },
]);

if (!PROBE && !app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const w = BrowserWindow.getAllWindows()[0];
    if (w) { if (w.isMinimized()) w.restore(); w.focus(); }
  });
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.opus': 'audio/ogg', // libopus writes an Ogg page
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

// the in-game Copy-URL buttons copy streaming links; any link the page tries to open goes to the real browser
const LISTEN_HOST = /(^|\.)(spotify\.com|soundcloud\.com|tidal\.com|apple\.com)$/i;

function resolveLive(pathname) {
  const requested = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const filePath = path.join(LIVE, requested);
  const rel = path.relative(LIVE, filePath);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
  return filePath;
}

async function handleScheme(request) {
  const url = new URL(request.url);
  if (url.host !== 'app') return new Response('', { status: 403 });
  const filePath = resolveLive(decodeURIComponent(url.pathname || '/'));
  if (!filePath) return new Response('', { status: 403 });
  try {
    const stat = fs.statSync(filePath);
    const resolved = stat.isDirectory() ? path.join(filePath, 'index.html') : filePath;
    // unpacked audio lives beside the asar, not inside it
    const onDisk = fs.existsSync(resolved) ? resolved : resolved.replace('app.asar', 'app.asar.unpacked');
    const res = await net.fetch(pathToFileURL(onDisk).toString());
    const type = MIME[path.extname(resolved).toLowerCase()];
    if (!type) return res;
    const headers = new Headers(res.headers);
    headers.set('Content-Type', type);
    return new Response(res.body, { status: res.status, headers });
  } catch (_e) {
    return new Response('', { status: 404 });
  }
}

function createWindow() {
  const ses = session.fromPartition(PROBE ? 'catty-probe' : PARTITION);
  ses.protocol.handle(SCHEME, handleScheme);
  const icon = path.join(__dirname, 'icon.png');
  const win = new BrowserWindow({
    width: 1280,
    height: 960,
    minWidth: 640,
    minHeight: 480,
    backgroundColor: '#000000',
    autoHideMenuBar: true,
    show: false,
    icon: fs.existsSync(icon) ? icon : undefined,
    title: "It's Time To Get Catty!",
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      session: ses,
      backgroundThrottling: false,
      offscreen: PROBE,
    },
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => { if (!PROBE) win.show(); });
  win.webContents.setWindowOpenHandler(({ url }) => {
    try { if (LISTEN_HOST.test(new URL(url).hostname)) shell.openExternal(url); } catch { /* ignore */ }
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (ev, url) => {
    if (!String(url).startsWith(ORIGIN)) ev.preventDefault();
  });
  win.webContents.on('before-input-event', (_e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') win.setFullScreen(!win.isFullScreen());
    if (input.key === 'F12' && !app.isPackaged) win.webContents.toggleDevTools();
  });

  if (PROBE) {
    // Probe mode (CATTY_PROBE=1): muted, offscreen, network refused; boots to the title, reports, exits.
    const online = [];
    ses.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (d, cb) => { online.push(d.url); cb({ cancel: true }); });
    win.webContents.setFrameRate(60);
    win.webContents.on('did-finish-load', async () => {
      const report = await win.webContents.executeJavaScript(`
        new Promise((ok) => {
          const t0 = Date.now();
          (function wait() {
            const g = window.phaserGame;
            if (g && g.scene && g.scene.isActive('SplashScreen') && g.cache.audio.exists('shootSound')) {
              ok({
                title: document.title,
                phaser: window.Phaser && window.Phaser.VERSION,
                theater: window.CAT_THEATER && window.CAT_THEATER.VERSION,
                kernel: window.CATTY_KERNEL && window.CATTY_KERNEL.VERSION,
                music: window.CattyMusic && window.CattyMusic.VERSION,
                origin: location.origin,
                desk: !!window.dpsDesktop,
                sfx: g.cache.audio.get('shootSound') ? 'decoded' : 'missing',
                fonts: document.fonts.check("12px 'Press Start 2P'"),
                bootOverlayGone: !document.getElementById('boot-overlay'),
                // the exe is not a Y8 build: no ad module, no Y8 SDK tag (v5.55)
                ads: !!window.CATTY_ADS || !!document.querySelector('script[src*="catty-y8-ads"], script[src*="cdn.y8.com"]'),
                ms: Date.now() - t0,
              });
            } else if (Date.now() - t0 > 30000) ok({ error: 'boot timeout' });
            else setTimeout(wait, 100);
          })();
        })`, true).catch((e) => ({ error: String(e) }));
      // one music track, end to end: the bundled Opus must stream under the catty:// origin
      report.musicOpus = await win.webContents.executeJavaScript(`
        new Promise((ok) => {
          const M = window.CattyMusic, t = M.pick('bgm');
          M.play(t, 1, 0);
          setTimeout(() => ok({ src: M.element.src.replace(/^.*\\/assets/, 'assets'), t: +M.element.currentTime.toFixed(2), err: M.element.error && M.element.error.code }), 2500);
        })`, true).catch((e) => String(e));
      report.version = app.getVersion();
      report.packaged = app.isPackaged;
      report.online = online.length;
      if (process.env.CATTY_PROBE_REPORT) {
        fs.writeFileSync(process.env.CATTY_PROBE_REPORT, 'PROBE ' + JSON.stringify(report) + '\n');
      }
      process.stdout.write('PROBE ' + JSON.stringify(report) + '\n');
      app.exit(report.error ? 1 : 0);
    });
  }

  win.loadURL(`${ORIGIN}/`);
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
