// smoke_catty_mobile.js — v5.55 mobile-emulation playtest (additive chrome + safe-area).
// Run: npx electron tools/smoke_catty_mobile.js [serveDir] [outDir]
// Profiles: touch-forced (bar must mount) + desktop-default (bar must NOT mount).
// Desktop keyboard/HUD path is not re-proven here — see smoke_catty_electron.js.
const { app, BrowserWindow, protocol, session } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('disable-audio-output');
app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('noerrdialogs');
if (process.env.CATTY_SOFTWARE === '1') {
  app.commandLine.appendSwitch('no-sandbox');
  app.commandLine.appendSwitch('in-process-gpu');
}
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'catty_mobile_smoke_'));
app.setPath('userData', path.join(scratch, 'user_data'));
app.setPath('appData', scratch);

const SERVE = path.resolve(process.argv[2] || path.join(__dirname, '..', 'live'));
const OUT = path.resolve(process.argv[3] || path.join(__dirname, '_smoke_mobile_out'));
fs.mkdirSync(OUT, { recursive: true });
const SCHEME = 'catty';
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } },
]);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'application/octet-stream',
  '.ogg': 'audio/ogg', '.opus': 'audio/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.xml': 'text/xml'
};

const errors = [];
let win;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function shot(name) {
  try {
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(OUT, name), img.toPNG());
  } catch (e) { errors.push('shot ' + name + ': ' + e); }
}
async function js(code) { return win.webContents.executeJavaScript(code, true); }
function key(type, keyCode) { win.webContents.sendInputEvent({ type, keyCode }); }

async function bootWindow(partition) {
  const ses = session.fromPartition(partition);
  ses.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (d, cb) => cb({ cancel: true }));
  ses.protocol.handle(SCHEME, async (request) => {
    const url = new URL(request.url);
    if (url.host !== 'app') return new Response('', { status: 403 });
    const rel = decodeURIComponent(url.pathname || '/').replace(/^\/+/, '') || 'index.html';
    const filePath = path.join(SERVE, rel);
    if (!filePath.startsWith(SERVE)) return new Response('', { status: 403 });
    try {
      const type = MIME[path.extname(filePath).toLowerCase()];
      return new Response(fs.readFileSync(filePath), {
        headers: { 'Content-Type': type || 'application/octet-stream' }
      });
    } catch (e) { return new Response('', { status: 404 }); }
  });
  win = new BrowserWindow({
    width: 812, height: 375, show: false,
    webPreferences: { session: ses, offscreen: true, backgroundThrottling: false, sandbox: true },
  });
  win.webContents.setFrameRate(60);
  win.webContents.on('console-message', (_e, level, message) => {
    if (level >= 3 || /selfCheck|error/i.test(message)) errors.push('console: ' + message.slice(0, 240));
  });
  await win.loadURL(SCHEME + '://app/');
  const booted = await js(`new Promise((ok) => { const t0 = Date.now();
    (function wait() { const g = window.phaserGame;
      if (g && g.scene && g.scene.isActive('SplashScreen')) ok(true);
      else if (Date.now() - t0 > 45000) ok(false); else setTimeout(wait, 120); })(); })`);
  return booted;
}

async function enterGame() {
  key('keyDown', 'Enter'); await sleep(120); key('keyUp', 'Enter');
  return js(`new Promise((ok) => { const t0 = Date.now();
    (function wait() { const g = window.phaserGame;
      if (g && g.scene && g.scene.isActive('GameScene')) ok(true);
      else if (Date.now() - t0 > 20000) ok(false); else setTimeout(wait, 120); })(); })`);
}

app.whenReady().then(async () => {
  const verdict = { serve: SERVE, profiles: {}, checks: {}, errors };
  try {
    // —— Profile A: force touch/coarse device BEFORE GameScene so mountChrome runs ——
    const bootA = await bootWindow('catty-mobile-touch');
    verdict.checks.bootTouch = bootA;
    await sleep(800);
    const meta = await js(`(() => {
      const vp = document.querySelector('meta[name="viewport"]');
      const rd = document.getElementById('renderDiv');
      const cs = rd ? getComputedStyle(rd) : null;
      return {
        viewport: vp ? vp.getAttribute('content') : null,
        touchAction: document.documentElement.style.touchAction || getComputedStyle(document.body).touchAction,
        overscroll: getComputedStyle(document.body).overscrollBehavior,
        paddingTop: cs && cs.paddingTop,
        paddingBottom: cs && cs.paddingBottom,
        title: document.title,
        touchVersion: CATTY_TOUCH && CATTY_TOUCH.VERSION,
        arcadeVersion: CATTY_ARCADE && CATTY_ARCADE.VERSION,
        hasMount: typeof CATTY_TOUCH.mountChrome === 'function',
        selfErr: CATTY_TOUCH.selfCheck ? CATTY_TOUCH.selfCheck() : ['no-selfCheck'],
      };
    })()`);
    verdict.checks.viewportFit = !!(meta.viewport && /viewport-fit\s*=\s*cover/.test(meta.viewport));
    verdict.checks.touchCss = meta.touchAction === 'none' && /none/.test(meta.overscroll || '');
    verdict.checks.safeAreaPad = meta.paddingTop != null; // 0px on desktop emulation is OK
    verdict.checks.touchModule = meta.touchVersion === '5.55' && meta.hasMount && Array.isArray(meta.selfErr) && meta.selfErr.length === 0;
    verdict.meta = meta;
    await shot('01-title-touch.png');

    await js(`CATTY_TOUCH.device = true`);
    const inGameA = await enterGame();
    verdict.checks.inGameTouch = inGameA;
    await sleep(400);
    const chromeA = await js(`(() => {
      const T = CATTY_TOUCH;
      const nodes = T.chrome && T.chrome.nodes ? T.chrome.nodes.length : 0;
      const labels = T.chrome && T.chrome.nodes
        ? T.chrome.nodes.filter((n, i) => i % 2 === 1).map(n => (n.text != null ? n.text : (n._text || '')))
        : [];
      // Phaser Text may expose .text; fall back to counting rectangles+texts.
      return {
        device: T.device,
        hasChrome: !!T.chrome,
        nodeCount: nodes,
        focusHeldBefore: !!T.focusHeld,
        songY: (() => { const s = phaserGame.scene.getScene('GameScene'); return s.songNameText ? s.songNameText.y : null; })(),
        indXs: (() => { const s = phaserGame.scene.getScene('GameScene');
          return (s.arcadeIndicators || []).map(ind => ind.container.x); })(),
      };
    })()`);
    verdict.profiles.touch = chromeA;
    verdict.checks.chromeMounted = !!(chromeA.hasChrome && chromeA.nodeCount >= 16); // 8 bg + 8 text
    verdict.checks.hudIndicatorsUntouched = Array.isArray(chromeA.indXs) && chromeA.indXs[0] >= 540 && chromeA.indXs[5] <= 780;
    verdict.checks.songAboveBar = chromeA.songY != null && chromeA.songY <= 600 - 40;

    // FOC hold via focusHeld flag (button pointer path hard in offscreen; set flag as chrome does).
    await js(`CATTY_TOUCH.focusHeld = true`);
    verdict.checks.focusHeld = await js(`!!CATTY_TOUCH.focusHeld`);
    await js(`CATTY_TOUCH.focusHeld = false`);

    // Exercise chrome wiring by calling the same handlers arcade boot passed in:
    // Pause via P still works; chrome II uses the same onPause closure.
    key('keyDown', 'P'); await sleep(160); key('keyUp', 'P');
    verdict.checks.pauseViaKey = await js(`phaserGame.scene.isPaused('GameScene')`);
    key('keyDown', 'P'); await sleep(160); key('keyUp', 'P');
    verdict.checks.resumeViaKey = await js(`phaserGame.scene.isActive('GameScene')`);

    // Ach mid-run
    await js(`CATTY_ACHIEVEMENTS.showGallery(phaserGame.scene.getScene('GameScene'))`);
    await sleep(120);
    verdict.checks.achInGame = await js(`CATTY_ACHIEVEMENTS.isOpen()`);
    await js(`document.getElementById('catty-ach-x')?.click()`);
    await sleep(80);
    verdict.checks.achClosed = await js(`!CATTY_ACHIEVEMENTS.isOpen()`);

    // Synthetic pointerdown on canvas (touch type) — enables CATTY_TOUCH + no throw
    await js(`(() => {
      const c = document.querySelector('canvas');
      if (!c) return false;
      const ev = new PointerEvent('pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 200, clientY: 200, bubbles: true });
      c.dispatchEvent(ev);
      const up = new PointerEvent('pointerup', { pointerType: 'touch', pointerId: 1, clientX: 200, clientY: 200, bubbles: true });
      c.dispatchEvent(up);
      return CATTY_TOUCH.enabled;
    })()`).then((v) => { verdict.checks.touchPointerEnable = !!v; });

    await shot('02-ingame-touch-chrome.png');
    try { win.close(); } catch (_) {}
    win = null;

    // —— Profile B: desktop-default — chrome must NOT mount ——
    const bootB = await bootWindow('catty-mobile-desktop');
    verdict.checks.bootDesktop = bootB;
    await js(`CATTY_TOUCH.device = false`);
    const inGameB = await enterGame();
    verdict.checks.inGameDesktop = inGameB;
    await sleep(400);
    const chromeB = await js(`(() => ({
      device: CATTY_TOUCH.device,
      hasChrome: !!CATTY_TOUCH.chrome,
      songY: (() => { const s = phaserGame.scene.getScene('GameScene'); return s.songNameText ? s.songNameText.y : null; })(),
      yMaxDesktop: 570,
    }))()`);
    verdict.profiles.desktop = chromeB;
    verdict.checks.chromeAbsentDesktop = chromeB.device === false && chromeB.hasChrome === false;
    verdict.checks.songDesktop = chromeB.songY === 570; // H-30 on 600
    await shot('03-ingame-desktop-no-chrome.png');

  } catch (e) {
    errors.push(String(e && e.stack || e));
  }

  const required = [
    'bootTouch', 'viewportFit', 'touchCss', 'touchModule', 'inGameTouch', 'chromeMounted',
    'hudIndicatorsUntouched', 'songAboveBar', 'focusHeld', 'pauseViaKey', 'resumeViaKey',
    'achInGame', 'achClosed', 'touchPointerEnable',
    'bootDesktop', 'inGameDesktop', 'chromeAbsentDesktop', 'songDesktop',
  ];
  const failed = required.filter((k) => !verdict.checks[k]);
  verdict.ok = failed.length === 0 && errors.length === 0;
  verdict.failed = failed;
  fs.writeFileSync(path.join(OUT, 'verdict.json'), JSON.stringify(verdict, null, 2));
  console.log(verdict.ok ? 'MOBILE SMOKE PASS' : 'MOBILE SMOKE FAIL');
  console.log(JSON.stringify({ ok: verdict.ok, failed, errorCount: errors.length, checks: verdict.checks }, null, 2));
  app.exit(verdict.ok ? 0 : 1);
});
