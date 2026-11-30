// smoke_catty_electron.js - muted offscreen playtest for It's Time To Get Catty! v5.55
// Run: npx electron tools/smoke_catty_electron.js [serveDir] [outDir] [wave]
// Serves a build over catty:// (like the desktop wrap), plays with real key events,
// screenshots and asserts v5.55 HUD (W/H/O/D/S/F), 22-achievement, Wingcat Options + Defense, boss/ordnance, dual 8-style arsenal invariants.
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
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'catty_electron_smoke_'));
app.setPath('userData', path.join(scratch, 'user_data'));
app.setPath('appData', scratch);

const SERVE = path.resolve(process.argv[2] || path.join(__dirname, '..', 'live'));
const OUT = path.resolve(process.argv[3] || path.join(__dirname, '_smoke_out'));
const WAVE = parseInt(process.argv[4] || '1', 10);
fs.mkdirSync(OUT, { recursive: true });
const SCHEME = 'catty';
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } },
]);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css',
  '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg',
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

app.whenReady().then(async () => {
  const ses = session.fromPartition('catty-smoke');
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
    width: 1024, height: 768, show: false,
    webPreferences: { session: ses, offscreen: true, backgroundThrottling: false, sandbox: true },
  });
  win.webContents.setFrameRate(60);
  win.webContents.on('console-message', (_e, level, message) => {
    if (level >= 3 || /selfCheck|error/i.test(message)) errors.push('console: ' + message.slice(0, 240));
  });
  const verdict = { serve: SERVE, wave: WAVE, checks: {} };
  try {
    await win.loadURL(SCHEME + '://app/');
    const booted = await js(`new Promise((ok) => { const t0 = Date.now();
      (function wait() { const g = window.phaserGame;
        if (g && g.scene && g.scene.isActive('SplashScreen')) ok(true);
        else if (Date.now() - t0 > 45000) ok(false); else setTimeout(wait, 120); })(); })`);
    verdict.checks.boot = booted;
    await sleep(2200);
    await shot('01-title.png');
    verdict.checks.titleVersions = await js(`({
      title: document.title,
      theater: CAT_THEATER.VERSION, marches: CATTY_MARCHES.VERSION,
      terrain: CATTY_TERRAIN.VERSION, achievements: CATTY_ACHIEVEMENTS.VERSION,
      bosses: CATTY_BOSSES.VERSION, weapons: CATTY_WEAPONS.VERSION, options: CATTY_OPTIONS.VERSION,
      arcade: CATTY_ARCADE.VERSION, music: CattyMusic.VERSION,
      build: window.CATTY_BUILD,
      terrainErr: CATTY_TERRAIN.selfCheck(), theaterErr: CAT_THEATER.selfCheck(),
      arcadeErr: CATTY_ARCADE.selfCheck(), achievementsErr: CATTY_ACHIEVEMENTS.selfCheck(),
      bossesErr: CATTY_BOSSES.selfCheck(), weaponsErr: CATTY_WEAPONS.selfCheck(),
      optionsErr: CATTY_OPTIONS.selfCheck(),
      fieldErr: CATTY_FIELD.selfCheck(), folkErr: CATTY_FOLK.selfCheck(),
      y8Err: CATTY_Y8.selfCheck(), kernelErr: CATTY_KERNEL.selfCheck() })`);

    // Verify 22 achievement textures + Achievements Gallery modal red X close & SplashScreen isolation
    const modalOpened = await js(`(() => {
      const sp = phaserGame.scene.getScene('SplashScreen');
      const allTex = CATTY_ACHIEVEMENTS.catalogue.every(a => sp.textures.exists('achievement-' + a.id));
      CATTY_ACHIEVEMENTS.showGallery(sp);
      return {
        allTex,
        open: CATTY_ACHIEVEMENTS.isOpen(),
        hasRedX: !!document.getElementById('catty-ach-x'),
        hasCloseBtn: !!document.getElementById('catty-ach-close'),
        cards: document.querySelectorAll('#catty-achievements article').length
      };
    })()`);
    await sleep(160);
    await shot('01b-achievements.png');
    // Pressing Enter while modal is open must NOT start GameScene
    key('keyDown', 'Enter'); await sleep(90); key('keyUp', 'Enter'); await sleep(120);
    const modalClosed = await js(`(() => {
      const stillSplash = !phaserGame.scene.isActive('GameScene');
      document.getElementById('catty-ach-x')?.click();
      return { stillSplash, closedNow: !CATTY_ACHIEVEMENTS.isOpen() };
    })()`);
    verdict.checks.achievementsModal = !!(modalOpened.allTex && modalOpened.open && modalOpened.hasRedX &&
      modalOpened.hasCloseBtn && modalOpened.cards === 22 && modalClosed.stillSplash && modalClosed.closedNow);

    // v5.55: ad placement by flavour. Only the NP zip carries catty-y8-ads.js; itch, the exe and the
    // source tree must boot with no ad module and no Y8 SDK tag at all.
    verdict.checks.adPlacement = await js(`(() => {
      const np = !!(window.CATTY_BUILD && CATTY_BUILD.noPromo);
      const module = !!window.CATTY_ADS;
      const tags = !!document.querySelector('script[src*="catty-y8-ads"]');
      const sdkTag = !!document.querySelector('script[src*="cdn.y8.com"]');
      return np ? (module && tags && sdkTag) : (!module && !tags && !sdkTag);
    })()`);
    verdict.checks.titleVersions.adsErr = await js(`window.CATTY_ADS ? CATTY_ADS.selfCheck() : []`);

    if (process.env.CATTY_SDK_FIXTURE === '1') {
      // Mirrors y8.min.js 2.18.0: showAd() resolves at once, the ad (if any) begins later, and
      // adBreakDone reports the end. 'shown' plays an ad, 'capped' shows none, 'blocked' never calls back.
      await js(`(() => {
        window.__portalProbe = { calls: [], awards: [], mode: 'shown', adConfig: null };
        const later = (ms, fn) => setTimeout(fn, ms);
        const sdk = {
          init(app, ad) { __portalProbe.adConfig = ad || null; },
          onAuth(fn) { fn({ nickname: 'fixture' }); },
          showAd(o) {
            __portalProbe.calls.push(o.type);
            const mode = __portalProbe.mode;
            if (mode === 'capped') later(60, () => o.adBreakDone && o.adBreakDone({ breakStatus: 'frequencyCapped' }));
            else if (mode === 'shown') later(120, () => {
              const play = () => {
                o.beforeAd && o.beforeAd();
                later(1200, () => {
                  if (o.type === 'reward' && o.adViewed) o.adViewed();
                  o.afterAd && o.afterAd();
                  o.adBreakDone && o.adBreakDone({ breakStatus: 'viewed' });
                });
              };
              if (o.type === 'reward') o.beforeReward(play); else play();
            });
            return Promise.resolve();
          },
          saveLeaderboardScore() { return Promise.resolve(); },
          saveData() { return Promise.resolve(); },
          awardAchievement(opts) {
            __portalProbe.awards.push({
              achievement: opts && opts.achievement,
              achievementKey: opts && opts.achievementKey
            });
            return Promise.resolve();
          }
        };
        window.y8 = { sdk: () => sdk };
        window.dispatchEvent(new Event('y8sdk.ready'));
      })()`);
    }
    key('keyDown', 'Enter'); await sleep(120); key('keyUp', 'Enter');
    if (process.env.CATTY_SDK_FIXTURE === '1') {
      // v5.55: the run must not start under the Play ad (the old bridge started it on request)
      await sleep(400);
      verdict.portalStart = await js(`({ game: phaserGame.scene.isActive('GameScene'),
        titlePaused: phaserGame.scene.isPaused('SplashScreen'), muted: !!phaserGame.sound.mute,
        calls: __portalProbe.calls.slice(), adConfig: !!(__portalProbe.adConfig && __portalProbe.adConfig.gameId) })`);
      verdict.checks.portalStartHeld = !verdict.portalStart.game && verdict.portalStart.titlePaused &&
        verdict.portalStart.muted && verdict.portalStart.calls.join(',') === 'start' && verdict.portalStart.adConfig;
    } else verdict.checks.portalStartHeld = true;
    const inGame = await js(`new Promise((ok) => { const t0 = Date.now();
      (function wait() { const g = window.phaserGame;
        if (g && g.scene && g.scene.isActive('GameScene')) ok(true);
        else if (Date.now() - t0 > 20000) ok(false); else setTimeout(wait, 120); })(); })`);
    verdict.checks.inGame = inGame;
    if (verdict.checks.titleVersions.build.noTestControls) {
      const before = await js(`(() => { const s=phaserGame.scene.getScene('GameScene');
        return [s.wave,s.wideShotLevel,s.shieldLevel,s.homingMissileLevel,s.fireRateLevel,s.optionLevel||0,s.bossSpawned,s.invulnerable]; })()`);
      for (const code of ['W','S','H','F','O','L','F9','B','R','I','F7']) {
        key('keyDown',code); await sleep(70); key('keyUp',code);
      }
      const after = await js(`(() => { const s=phaserGame.scene.getScene('GameScene');
        return [s.wave,s.wideShotLevel,s.shieldLevel,s.homingMissileLevel,s.fireRateLevel,s.optionLevel||0,s.bossSpawned,s.invulnerable]; })()`);
      verdict.checks.debugKeysInert = JSON.stringify(before)===JSON.stringify(after);
    } else verdict.checks.debugKeysInert = true;

    key('keyDown', 'P'); await sleep(160); key('keyUp', 'P');
    verdict.checks.playerPause = await js(`phaserGame.scene.isPaused('GameScene')`);
    key('keyDown', 'P'); await sleep(160); key('keyUp', 'P');
    verdict.checks.playerResume = await js(`phaserGame.scene.isActive('GameScene')`);
    key('keyDown', 'V'); await sleep(100); key('keyUp', 'V');
    verdict.checks.playerMute = await js(`CattyMusic.isMuted() && CattyMusic.element.muted`);
    key('keyDown', 'V'); await sleep(100); key('keyUp', 'V');
    verdict.checks.playerUnmute = await js(`!CattyMusic.isMuted() && !CattyMusic.element.muted`);
    key('keyDown', 'P'); await sleep(120); key('keyUp', 'P');
    await js(`window.dispatchEvent(new Event('focus'))`); await sleep(120);
    verdict.checks.pauseSurvivesFocus = await js(`phaserGame.scene.isPaused('GameScene')`);
    key('keyDown', 'P'); await sleep(160); key('keyUp', 'P');

    // Measure upper-right indicator rotations at t0 and t0 + 420ms, plus upper-left non-overlapping HUD bounds
    const rot0 = await js(`phaserGame.scene.getScene('GameScene').arcadeIndicators.map(ind => ind.graphics.rotation)`);
    await sleep(420);
    const hudProbe = await js(`(() => {
      const s = phaserGame.scene.getScene('GameScene');
      const rot1 = s.arcadeIndicators.map(ind => ind.graphics.rotation);
      const sb = s.scoreText.getBounds();
      const hullTop = (s.hullBars?.y || 0) + 110;
      const hullBottom = (s.hullBars?.y || 0) + 124;
      const icons = s.livesIcons.getChildren();
      const ib = icons.length ? icons[0].getBounds() : { top: 57, bottom: 65 };
      const xs = s.arcadeIndicators.map(ind => ind.container.x);
      return {
        rot1,
        scoreBottom: sb.bottom,
        hullTop,
        hullBottom,
        livesTop: ib.top,
        livesBottom: ib.bottom,
        xs,
        indY: s.arcadeIndicators[0].container.y
      };
    })()`);
    verdict.checks.hudSeparation = hudProbe.scoreBottom <= hullProbeSafe(hudProbe) &&
      hudProbe.hullBottom < hudProbe.livesTop && hudProbe.livesBottom <= 72;
    // Six compact glyphs W/H/O/D/S/F at x = 548..738 (38 px pitch).
    verdict.checks.indicatorsRotate = rot0.length === 6 &&
      rot0.every((r, i) => Math.abs(hudProbe.rot1[i] - r) > 0.15) &&
      hudProbe.xs[0] >= 540 && hudProbe.xs[5] <= 780;

    if (WAVE > 1) {
      await js(`(() => {
        const s = phaserGame.scene.getScene('GameScene');
        s.wave = ${WAVE};
        // Re-ensure marches atlas for the jumped wave before redraw (avoids stale/half spec).
        if (window.CATTY_MARCHES && CATTY_MARCHES.ensure) CATTY_MARCHES.ensure(s, ${WAVE});
        s.drawInitialTerrain(false);
        return s.wave;
      })()`);
      await sleep(600);
    }
    // The harness pilot steers at targets and never dodges. Measured 2026-11-01 at wave 40: v5.30 lost
    // two of three lives in 12 s and lived on a score extend; v5.55 carries ~1.5-2x the shots. These
    // legs check movement, kills and terrain, not survival, so they fly invulnerable (as the video
    // harness does) and hand vulnerability back before the probes that need hits.
    await js(`phaserGame.scene.getScene('GameScene').invulnerable = true`);
    // Fly: track the nearest target with gun + missiles active
    key('keyDown', 'Space');
    key('keyDown', 'X');
    let n = 1;
    const watch = [];
    const held = { Left: false, Right: false, Up: false, Down: false };
    const setHeld = (dir, on) => { if (held[dir] !== on) { held[dir] = on; key(on ? 'keyDown' : 'keyUp', dir); } };
    for (let leg = 0; leg < 6; leg++) {
      if (leg === 2) {
        // Spawn both cycling capsules ('T' Shot & 'G' Missile) to exercise live rendering & collection
        await js(`(() => {
          const s = phaserGame.scene.getScene('GameScene');
          s.spawnPowerUp(Math.max(80, s.player.x - 46), Math.max(150, s.player.y - 120), 'T');
          s.spawnPowerUp(Math.min(720, s.player.x + 46), Math.max(150, s.player.y - 120), 'G');
          s.spawnPowerUp(s.player.x, Math.max(140, s.player.y - 150), 'O');
        })()`);
        await sleep(180);
        await shot('03b-capsules.png');
      }
      const until = Date.now() + 2500;
      while (Date.now() < until) {
        const aim = await js(`(() => { const s = phaserGame.scene.getScene('GameScene');
          if (!s.player) return null;
          let best = null, bd = 1e9;
          const tryO = (o) => { if (o.active && o.y > 0 && o.y < 620) {
            const d = Math.abs(o.x - s.player.x) + Math.abs(o.y - 220) * 0.2;
            if (d < bd) { bd = d; best = o.x; } } };
          s.enemies.getChildren().forEach(tryO);
          s.groundTargets.getChildren().forEach(tryO);
          return best; })()`);
        const px = await js(`phaserGame.scene.getScene('GameScene').player?.x ?? 400`);
        setHeld('Left', aim != null && aim < px - 14);
        setHeld('Right', aim != null && aim > px + 14);
        await sleep(240);
      }
      n++;
      await shot('0' + n + '-play.png');
      watch.push(await js(`(() => { const s = phaserGame.scene.getScene('GameScene');
        const grounds = s.groundTargets.getChildren().filter(g => g.active);
        const movers = grounds.filter(g => g.getData('motion') && g.getData('motion') !== 'fixed')
          .map(g => ({ job: g.getData('job'), motion: g.getData('motion'), s: Math.round(g.getData('motionS') || 0), x: Math.round(g.x), y: Math.round(g.y) }));
        const folk = s.folk ? s.folk.getChildren().filter(f => f.active).map(f => ({
          move: f.getData('move'), dest: !!f.getData('dest'), x: Math.round(f.x), y: Math.round(f.y) })) : [];
        return { score: s.score, wave: s.wave, enemies: s.enemies.countActive(true),
          grounds: grounds.length, movers, folk: folk.length, folkDest: folk.some(f => f.dest), folkSample: folk.slice(0, 3),
          player: s.player ? { x: Math.round(s.player.x), y: Math.round(s.player.y) } : null,
          bg: s.background1 ? { key: s.background1.texture.key, tileY: Math.round(s.background1.tilePositionY) } : null,
          clouds: (s.cloudLayers || []).map(c => ({ depth: c.depth, tileY: Math.round(c.tilePositionY), alpha: +c.alpha.toFixed(2) })),
          shadow: !!s.cloudShadow, spec: s._terrainSpec ? { rivers: s._terrainSpec.rivers.length,
            roads: s._terrainSpec.roads.length, bridges: s._terrainSpec.bridges.length, places: s._terrainSpec.places.length } : null }; })()`));
    }
    for (const d of Object.keys(held)) setHeld(d, false);
    key('keyUp', 'Space');
    key('keyUp', 'X');
    await js(`phaserGame.scene.getScene('GameScene').invulnerable = false`);
    verdict.watch = watch;
    verdict.checks.kills = await js(`(() => { const s = phaserGame.scene.getScene('GameScene');
      return { air: s.airTargetsDefeated || 0, ground: s.groundDown || 0, score: s.score || 0 }; })()`);
    verdict.checks.scoredKills = verdict.checks.kills.air + verdict.checks.kills.ground > 0;
    verdict.checks.atlas = await js(`(() => { const s = phaserGame.scene.getScene('GameScene');
      const t = s.textures.get(s.background1.texture.key); const img = t && t.getSourceImage();
      return { w: img && img.width, h: img && img.height, playerDepth: s.player && s.player.depth,
        cloudDepths: (s.cloudLayers || []).map(c => c.depth) }; })()`);
    verdict.checks.moved = watch.some((w) => w.movers && w.movers.length > 0);
    verdict.checks.boatOrConvoy = watch.some((w) => (w.movers || []).some((m) => /road|river|ram|anchor|cross|burrow/.test(m.motion)));
    verdict.checks.folkWalking = watch.some((w) => w.folk > 0 && w.folkDest);
    verdict.checks.cloudsOverCraft = verdict.checks.atlas.cloudDepths.every((d) => d > verdict.checks.atlas.playerDepth);
    verdict.checks.atlasSize = verdict.checks.atlas.w === 800 && verdict.checks.atlas.h === 2048;
    verdict.checks.arcadeEffects = await js(`(() => { const s = phaserGame.scene.getScene('GameScene');
      const p = s.player.body;
      const bg = s.textures.get(s.background1.texture.key).getSourceImage();
      const c = document.createElement('canvas'); c.width = bg.width; c.height = bg.height;
      const ctx = c.getContext('2d', {willReadFrequently:true}); ctx.drawImage(bg,0,0);
      const top = ctx.getImageData(0,0,c.width,1).data, bottom = ctx.getImageData(0,c.height-1,c.width,1).data;
      let seam = 0; for (let i=0;i<top.length;i++) if(i%4!==3) seam=Math.max(seam,Math.abs(top[i]-bottom[i]));
      return { core: Math.abs(p.width-10)<0.1 && Math.abs(p.height-10)<0.1,
        seam, hud: s.scoreText.y < 30 && s.targetsRemainingText.y < 50,
        noPromo: !CATTY_BUILD.noPromo || ['spotifyButton','soundCloudButton','appleButton','tidalButton'].every(k=>!s[k].visible && !s[k].input?.enabled),
        noDebug: !CATTY_BUILD.noTestControls || !s.bKey.enabled,
        projectiles: s.enemyBullets.getChildren().filter(b=>b.active).every(b=>b.texture.key==='arcade-hostile') }; })()`);
    verdict.checks.combatPresentation = verdict.checks.arcadeEffects.core && verdict.checks.arcadeEffects.seam <= 2 &&
      verdict.checks.arcadeEffects.hud && verdict.checks.arcadeEffects.noPromo && verdict.checks.arcadeEffects.noDebug && verdict.checks.arcadeEffects.projectiles;
    await shot('09-final.png');

    if (process.env.CATTY_SDK_FIXTURE === '1') {
      const S = `phaserGame.scene.getScene('GameScene')`;
      const wave = await js(`${S}.wave`);
      // window coordinates of a game-space point (the canvas is FIT-scaled and centred)
      const at = (gx, gy) => js(`(() => { const r = phaserGame.canvas.getBoundingClientRect();
        return { x: Math.round(r.left + ${gx} * r.width / phaserGame.config.width),
                 y: Math.round(r.top + ${gy} * r.height / phaserGame.config.height) }; })()`);
      const mouse = (type, p) => win.webContents.sendInputEvent({ type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
      const click = async (p) => { mouse('mouseDown', p); await sleep(60); mouse('mouseUp', p); };
      const sectorState = () => js(`(() => { const s = ${S}; return { wave: s.wave, active: s.sys.isActive(),
        paused: phaserGame.scene.isPaused('GameScene'), held: !!s.focusHeld, waiting: !!s.waitingForSector,
        physics: s.physics.world.isPaused, muted: !!phaserGame.sound.mute, calls: __portalProbe.calls.slice() }; })()`);
      // v5.55 (1) capped break. A press that began before NEXT SECTOR armed (a steering finger) and an
      // instant Enter are both ignored; an armed press advances once the SDK reports the break done.
      await js(`(() => { __portalProbe.mode = 'capped'; ${S}.beginNextSector(); })()`);
      const mid = await at(400, 300);
      mouse('mouseDown', mid);
      key('keyDown', 'Enter'); await sleep(60); key('keyUp', 'Enter');
      await sleep(800);
      mouse('mouseUp', mid);
      await sleep(200);
      const unarmed = await sectorState();
      await click(mid);
      await sleep(600);
      const capped = await sectorState();
      verdict.portalSector = { unarmed, capped };
      verdict.checks.portalNaturalBreak = unarmed.waiting && unarmed.wave === wave && unarmed.calls.join(',') === 'start' &&
        capped.wave === wave + 1 && capped.active && !capped.held && !capped.waiting && !capped.physics &&
        capped.calls.join(',') === 'start,next';
      // (2) shown break: the wave holds, the run is paused and muted while the ad plays, then resumes
      await js(`(() => { __portalProbe.mode = 'shown'; ${S}.beginNextSector(); })()`);
      await sleep(800);
      key('keyDown', 'Enter'); await sleep(60); key('keyUp', 'Enter');
      await sleep(500);
      const during = await sectorState();
      await sleep(1500);
      const shown = await sectorState();
      Object.assign(verdict.portalSector, { during, shown });
      verdict.checks.portalShownResume = during.wave === wave + 1 && during.paused && during.held && during.muted &&
        shown.wave === wave + 2 && shown.active && !shown.held && !shown.waiting && !shown.physics && !shown.muted &&
        shown.calls.join(',') === 'start,next,next';
      // (3) blocked: no callback ever comes (an ad blocker stopped Google's script). The watchdog
      // lets the sector go on; until then the field stays held.
      await js(`(() => { __portalProbe.mode = 'blocked'; ${S}.beginNextSector(); })()`);
      await sleep(800);
      key('keyDown', 'Enter'); await sleep(60); key('keyUp', 'Enter');
      await sleep(1500);
      const stalled = await sectorState();
      const watchdogMs = await js(`CATTY_ADS.WATCHDOG_MS`);
      await sleep(watchdogMs + 800);
      const released = await sectorState();
      Object.assign(verdict.portalSector, { stalled, released });
      verdict.checks.portalBlockedReleases = stalled.waiting && stalled.wave === wave + 2 &&
        released.wave === wave + 3 && released.active && !released.waiting && !released.physics && !released.held;
      // v5.55: issued keys must be non-empty 20-hex and awardAchievement must receive them.
      const keyProbe = await js(`(() => {
        const HEX20 = /^[0-9a-f]{20}$/;
        const ach = CATTY_Y8_IDS.achievements || {};
        const ids = CATTY_ACHIEVEMENTS.catalogue.map(a => a.id);
        const keys = ids.map(id => (ach[id] && ach[id].achievementKey) || '');
        const allFilled = keys.every(k => HEX20.test(k));
        const unique = new Set(keys).size === 22;
        __portalProbe.awards.length = 0;
        CATTY_Y8.onRunFinished({
          mode: 'arcade', score: 1000, wave: 8, mastery: 3, cleared: true,
          achievements: ['firstSortie', 'groundCrew', 'firstOption']
        });
        const awarded = __portalProbe.awards.slice();
        const wantIds = ['wave8', 'mastery', 'firstClear', 'firstSortie', 'groundCrew', 'firstOption'];
        const gotKeys = awarded.map(a => a.achievementKey);
        const expectedKeys = wantIds.map(id => ach[id].achievementKey);
        const sentAll = wantIds.every(id => awarded.some(a => a.achievementKey === ach[id].achievementKey));
        return { allFilled, unique, keyCount: keys.length, awarded: awarded.length, sentAll, gotKeys, expectedKeys };
      })()`);
      verdict.checks.y8AchievementKeys = !!(keyProbe.allFilled && keyProbe.unique && keyProbe.keyCount === 22);
      verdict.checks.y8AwardSendsKeys = !!(keyProbe.sentAll && keyProbe.awarded >= 6);
      verdict.y8KeyProbe = keyProbe;
      // (4) rewarded continue: WATCH AD holds the game-over countdown for the whole break and revives
      // only after adViewed; the run then plays on, unmuted.
      await js(`(() => { __portalProbe.mode = 'shown'; ${S}.endGame(); })()`);
      await sleep(800);
      await click(await at(400, 600 - 70));
      await sleep(500);
      const rDuring = await js(`(() => { const s = ${S}; return { over: s.gameOver, held: !s._gameOverCall,
        paused: phaserGame.scene.isPaused('GameScene'), muted: !!phaserGame.sound.mute }; })()`);
      await sleep(1500);
      const rAfter = await js(`(() => { const s = ${S}; return { over: s.gameOver, lives: s.lives,
        physics: s.physics.world.isPaused, active: s.sys.isActive(), muted: !!phaserGame.sound.mute,
        calls: __portalProbe.calls.slice() }; })()`);
      verdict.portalReward = { rDuring, rAfter };
      verdict.checks.portalRewardContinue = rDuring.over && rDuring.held && rDuring.paused && rDuring.muted &&
        !rAfter.over && rAfter.lives === 1 && !rAfter.physics && rAfter.active && !rAfter.muted &&
        rAfter.calls[rAfter.calls.length - 1] === 'reward';
      await js(`(() => { ${S}.lives = 3; })()`); // the later probes expect a normal stock of lives
    } else {
      verdict.checks.portalNaturalBreak = true;
      verdict.checks.portalShownResume = true;
      verdict.checks.portalBlockedReleases = true;
      verdict.checks.portalRewardContinue = true;
      verdict.checks.y8AchievementKeys = true;
      verdict.checks.y8AwardSendsKeys = true;
    }

    // Live runtime probe of dual 8x8 arsenals, RPS damage multipliers, (a)/(b) subdividing missiles,
    // Wave 25+ bomber missile discharge, and destructible ordnance interception + catty-ordnance font + blasts!
    const v486Probe = await js(`(() => {
      const s = phaserGame.scene.getScene('GameScene');
      const hasAssets = s.textures.exists('catty-arsenal-shots') &&
        s.textures.exists('catty-missile-blasts') &&
        s.cache.bitmapFont.exists('catty-ordnance') &&
        [0,1,2,3].every(t => s.anims.exists('ordnance-blast-' + t));

      // Exercise all 8 Shot styles and all 8 Missile styles in live Phaser physics
      s.wideShotLevel = 4;
      s.homingMissileLevel = 4;
      let firedShots = 0, firedMissiles = 0;
      for (let idx = 0; idx < 8; idx++) {
        s.shotStyle = idx;
        s.missileStyle = idx;
        const b0 = s.bullets.countActive(true);
        CATTY_WEAPONS.fireShot(s, 1);
        if (s.bullets.countActive(true) > b0) firedShots++;
        const m0 = s.bullets.countActive(true);
        CATTY_WEAPONS.fireMissile(s, s.time.now + idx * 500);
        if (s.bullets.countActive(true) > m0) firedMissiles++;
      }
      CATTY_WEAPONS.tick(s, s.time.now + 300);

      // Exercise (a) dumbToHome & (b) homeToDumb subdivision + bomber discharge + destructible interception
      const cA = CATTY_BOSSES.spawnSubdividingMissile(s, 320, 160, 'dumbToHome', Math.PI / 2, 'boss', null);
      const cB = CATTY_BOSSES.spawnSubdividingMissile(s, 480, 160, 'homeToDumb', Math.PI / 2, 'boss', null);
      const splitsA = CATTY_BOSSES.subdivideCarrier(s, cA, cA.getData('ordData'));
      const splitsB = CATTY_BOSSES.subdivideCarrier(s, cB, cB.getData('ordData'));

      const fakeBomber = { active: true, x: 400, y: 120, _d: {}, getData(k){ return this._d[k]; }, setData(k,v){ this._d[k]=v; } };
      const bomberOrd = CATTY_BOSSES.maybeBomberMissile(s, fakeBomber, true);
      bomberOrd.setData('armAt', 0);
      const interceptBullet = s.bullets.create(bomberOrd.x, bomberOrd.y, 'catty-arsenal-shots', 1);
      const scoreBefore = s.score;
      const canHit = CATTY_BOSSES.canHitOrdnance(interceptBullet, bomberOrd);
      CATTY_BOSSES.hitOrdnance(interceptBullet, bomberOrd);
      const scoreDelta = s.score - scoreBefore;

      // Exercise regular boss hull + mouse species assignment
      const prevWave = s.wave;
      s.wave = 14;
      s.isDogShipWave = false;
      CATTY_BOSSES.prepare(s);
      s.boss.setActive(true).setVisible(true).body.setEnable(true);
      s.boss.setPosition(400, 125);
      s.bossMice.clear(true, true);
      for (let i = 0; i < 3; i++) s.bossMice.create(400 + (i - 1) * 30, 105, 'mouse01').setDepth(5);
      CATTY_BOSSES.start(s);
      const mouseLatin = s.bossMice.getChildren().map(m => m.getData('species'));
      const hullKey = s.boss.texture.key;
      s.wave = prevWave;

      return {
        hasAssets,
        firedShots,
        firedMissiles,
        splitsOk: splitsA.length >= 2 && splitsB.length >= 2,
        canHit,
        scoreDelta,
        intercepts: s.ordnanceIntercepts,
        hullOk: /^boss-hull-[0-7]$/.test(hullKey),
        miceOk: mouseLatin.length === 3 && mouseLatin.every(Boolean)
      };
    })()`);
    await sleep(220);
    await shot('10-v486-arsenal-boss.png');
    verdict.checks.v486Probe = v486Probe;
    verdict.checks.dualArsenalAndOrdnance = !!(v486Probe.hasAssets &&
      v486Probe.firedShots === 8 && v486Probe.firedMissiles === 8 &&
      v486Probe.splitsOk && v486Probe.canHit && v486Probe.scoreDelta >= 400 &&
      v486Probe.intercepts >= 1 && v486Probe.hullOk && v486Probe.miceOk);

    // Wingcat Options: breed art, escort recruit, formation cycle, secret nodes, Defense D, 6 HUD glyphs
    const optionsProbe = await js(`(() => {
      const s = phaserGame.scene.getScene('GameScene');
      const hasArt = s.textures.exists('catty-option-breeds') && s.textures.exists('catty-option-shots');
      const before = s.optionLevel || 0;
      CATTY_OPTIONS.collectPickup(s);
      CATTY_OPTIONS.collectPickup(s);
      CATTY_OPTIONS.collectArmor(s);
      CATTY_OPTIONS.cycleFormation(s, 1);
      CATTY_OPTIONS.tick(s, s.time.now + 16);
      const after = s.optionLevel || 0;
      const kids = s.optionSprites ? s.optionSprites.countActive(true) : 0;
      const secrets = s.optionSecretNodes ? s.optionSecretNodes.countActive(true) : 0;
      const hull0 = CATTY_OPTIONS.optionHullMax({ optionArmorLevel: 0 });
      const hull1 = CATTY_OPTIONS.optionHullMax(s);
      const kid = s.optionSprites ? s.optionSprites.getChildren().find(o => o.active) : null;
      return {
        hasArt,
        before,
        after,
        kids,
        secrets,
        formation: s.optionFormation | 0,
        indicators: (s.arcadeIndicators || []).length,
        armorLevel: s.optionArmorLevel | 0,
        hull0,
        hull1,
        kidMax: kid ? (kid.getData('maxHealth') | 0) : 0,
        letter: CATTY_OPTIONS.HARDENING_LETTER
      };
    })()`);
    await sleep(180);
    await shot('11-wingcat-options.png');
    verdict.checks.optionsProbe = optionsProbe;
    verdict.checks.wingcatOptions = !!(optionsProbe.hasArt && optionsProbe.after >= 2 &&
      optionsProbe.kids >= 2 && optionsProbe.indicators === 6 &&
      optionsProbe.letter === 'D' && optionsProbe.armorLevel >= 1 &&
      optionsProbe.hull0 === 32 && optionsProbe.hull1 >= 38 && optionsProbe.kidMax >= 38);

    // Lifecycle test: simulate Game Over / restarting a second game
    const restartProbe = await js(`(() => {
      const g = phaserGame;
      const s = g.scene.getScene('GameScene');
      try {
        s.scene.restart();
        return { ok: true };
      } catch (e) {
        return { ok: false, error: String(e) };
      }
    })()`);
    await sleep(400);
    const postRestart = await js(`(() => {
      const g = phaserGame;
      const s = g.scene.getScene('GameScene');
      return {
        isActive: s.sys.isActive(),
        wave: s.wave,
        folkSafe: !s.folk || !!s.folk.children
      };
    })()`);
    verdict.checks.consecutiveGameReboot = !!(restartProbe.ok && postRestart.isActive && postRestart.wave === 1 && postRestart.folkSafe);
  } catch (e) {
    errors.push('harness: ' + String(e).slice(0, 300));
  }
  verdict.errors = [...new Set(errors)].slice(0, 24);
  const fails = Object.entries(verdict.checks).filter(([k, v]) =>
    ['boot', 'inGame', 'moved', 'boatOrConvoy', 'folkWalking', 'cloudsOverCraft', 'atlasSize', 'scoredKills',
      'playerPause', 'playerResume', 'playerMute', 'playerUnmute', 'pauseSurvivesFocus', 'combatPresentation',
      'debugKeysInert', 'portalNaturalBreak', 'portalShownResume',
      'adPlacement', 'portalStartHeld', 'portalBlockedReleases', 'portalRewardContinue',
      'y8AchievementKeys', 'y8AwardSendsKeys',
      'achievementsModal', 'hudSeparation', 'indicatorsRotate', 'dualArsenalAndOrdnance', 'wingcatOptions', 'consecutiveGameReboot'].includes(k) && !v);
  const selfErrs = verdict.checks.titleVersions
    ? Object.entries(verdict.checks.titleVersions).filter(([key]) => key.endsWith('Err')).flatMap(([, value]) => value) : ['no-title'];
  verdict.selfCheckErrors = selfErrs;
  verdict.pass = !fails.length && !selfErrs.length && !verdict.errors.length;
  fs.writeFileSync(path.join(OUT, 'verdict.json'), JSON.stringify(verdict, null, 2));
  process.stdout.write('SMOKE ' + (verdict.pass ? 'PASS' : 'FAIL') + ' ' + JSON.stringify({
    checks: verdict.checks, fails, selfErrs, errors: verdict.errors.slice(0, 4) }) + '\n');
  try { win?.destroy(); } catch (_) {}
  try { fs.rmSync(scratch, { recursive: true, force: true }); } catch (_) {}
  app.exit(verdict.pass ? 0 : 1);
});

function hullProbeSafe(p) {
  return p.hullTop + 1;
}
