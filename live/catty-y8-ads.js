// catty-y8-ads.js — Y8 ad breaks for It's Time To Get Catty! v5.55
//
// NP (Y8 PORTAL) ZIP ONLY. The packager adds this file, and its <script> tag ahead of
// catty-y8.js, to catblaster-*-NP-itch.zip and to nothing else. live/index.html does not load it,
// the itch zip leaves it out, and electron-builder excludes it from the exe, so itch.io, Game Jolt
// and the desktop build carry no advertising code at all. Without this file every ad hook in
// main.js falls straight through to the game: no Play break, no NEXT SECTOR button, no WATCH AD
// offer. Doctrine: Y8_COMPLIANCE_PLAYBOOK §Ads ride only in the NP zip.
//
// SDK timing (cdn.y8.com/minimal-sdk/2-0/y8.min.js 2.18.0, read 2026-11-01): showAd() resolves
// as soon as the break is REQUESTED, before any ad shows. A break is over only when
// adBreakDone(info) fires; afterAd also fires when an ad really played. A frequency-capped or
// empty break fires adBreakDone alone. If an ad blocker stops Google's script nothing fires at
// all, so a watchdog lets the game go on when no callback has come.
// What was wrong before (v4.86-v5.30): the bridge treated the resolved promise as "break over".
// The Play break started the run under the ad (the hooks paused the title, which had already
// left), NEXT SECTOR advanced the wave before the ad appeared, and the +1 LIFE card's countdown
// could run out while a rewarded ad was still loading.
//
// Placement rules (docs.y8.com ad-placement-guidelines, single-player): an interstitial is
// requested only from a button the player pressed (Play, Next). Rewarded ads are optional,
// say what they give, and give it only after a full view. Never 'preroll'; Y8 runs that itself.
(function (g) {
  const VERSION = '5.55';
  const REQUEST_MS = 12000; // ceiling while showAd() itself is still pending (first-call setup)
  const WATCHDOG_MS = 5000; // after showAd() resolved: no beforeAd/beforeReward/adBreakDone -> blocked
  const ARM_MS = 650;       // ad buttons ignore input this long after they appear (touch players are mid-drag)
  let probeSdk = null;      // selfCheck stands a fake SDK in here

  const now = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
  function services() { return g.CATTY_Y8 || null; }
  function sdk() {
    if (probeSdk) return probeSdk;
    const b = services();
    return b && typeof b.sdk === 'function' ? b.sdk() : null;
  }
  function on() {
    if (probeSdk) return true;
    const b = services();
    const s = sdk();
    return !!(b && b.portal && b.portal() && b.adsReady && b.adsReady() && s && typeof s.showAd === 'function');
  }
  function call(obj, name, arg) {
    try { if (obj && typeof obj[name] === 'function') obj[name](arg); } catch (e) { /* a hook must not stall a break */ }
  }

  // One break, start to finish. Resolves { status, shown, granted } once the break is over.
  // hooks.pause / hooks.resume run as a pair, and only if an ad really began.
  function runBreak(type, name, hooks, onReward) {
    return new Promise((resolve) => {
      const s = sdk();
      if (type === 'preroll' || !s || typeof s.showAd !== 'function') {
        resolve({ status: 'unavailable', shown: false, granted: false });
        return;
      }
      let held = false, began = false, settled = false, granted = false, watchdog = null;
      const stopWatch = () => { if (watchdog) { clearTimeout(watchdog); watchdog = null; } };
      const watch = (ms) => { stopWatch(); watchdog = setTimeout(() => finish('noCallback'), ms); };
      const pause = () => { if (held) return; held = true; call(hooks, 'pause'); };
      const resume = () => { if (!held) return; held = false; call(hooks, 'resume'); };
      function finish(status) {
        stopWatch();
        resume();
        if (settled) return;
        settled = true;
        const st = typeof status === 'string' && status ? status : 'other';
        resolve({ status: st, shown: st === 'viewed' || st === 'dismissed', granted: granted });
      }
      const opts = {
        type: type,
        name: name,
        // a break that starts after the watchdog let the game go on still pauses whatever is in
        // front (cattyBreakHooks picks the scene at this moment) and resumes it afterwards
        beforeAd: () => { began = true; stopWatch(); pause(); },
        afterAd: () => { resume(); },
        adBreakDone: (info) => finish(info && info.breakStatus),
      };
      if (type === 'reward') {
        opts.beforeReward = (showAdFn) => {
          began = true;
          stopWatch();
          if (settled) return; // the card already moved on: do not start a rewarded ad now
          if (typeof showAdFn === 'function') showAdFn();
        };
        opts.adViewed = () => { if (!settled) { granted = true; call(onReward, 'viewed'); } };
        opts.adDismissed = () => call(onReward, 'dismissed');
      }
      watch(REQUEST_MS);
      let pending;
      try { pending = s.showAd(opts); } catch (e) { finish('error'); return; }
      Promise.resolve(pending).then(() => {
        if (settled || began) return;
        watch(WATCHDOG_MS);
      }, () => finish('error'));
    });
  }

  function hooksFor(scene) {
    return typeof g.cattyBreakHooks === 'function' ? g.cattyBreakHooks(scene.game) : {};
  }

  // A button that only listens once it is armed: ARM_MS after it appears, and only to a press
  // that also started on it. A finger already down (steering) when it appears cannot trigger it.
  function arm(scene, btn, press, enterKey) {
    let readyAt = now() + ARM_MS;
    let live = true;
    let downOnMe = false;
    let lit = null;
    const ready = () => live && now() >= readyAt;
    const onDown = () => { downOnMe = ready(); };
    const onUp = () => { const ok = downOnMe && ready(); downOnMe = false; if (ok) press(); };
    const onOut = () => { downOnMe = false; };
    const onKey = () => { if (ready()) press(); };
    const light = () => {
      btn.setAlpha(0.45);
      lit = scene.time.delayedCall(ARM_MS, () => { if (live && btn.active) btn.setAlpha(1); });
    };
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerdown', onDown);
    btn.on('pointerup', onUp);
    btn.on('pointerout', onOut);
    if (enterKey) scene.input.keyboard.on('keydown-ENTER', onKey);
    light();
    return {
      stop() {
        live = false;
        lit?.remove(false);
        if (btn.active) btn.disableInteractive().setAlpha(0.45);
        btn.off('pointerdown', onDown);
        btn.off('pointerup', onUp);
        btn.off('pointerout', onOut);
        if (enterKey) scene.input.keyboard.off('keydown-ENTER', onKey);
      },
      rearm() {
        if (!btn.active) return;
        live = true;
        downOnMe = false;
        readyAt = now() + ARM_MS;
        btn.setInteractive({ useHandCursor: true });
        btn.on('pointerdown', onDown);
        btn.on('pointerup', onUp);
        btn.on('pointerout', onOut);
        light();
      },
    };
  }

  // Play pressed: the 'start' break, then the run.
  function title(scene, go) {
    if (!on()) { go(); return Promise.resolve(null); }
    return runBreak('start', 'press-play', hooksFor(scene)).then((r) => { go(); return r; });
  }

  // Sector cleared: main.js has already held the field (waitingForSector, physics paused).
  // NEXT SECTOR requests the 'next' break; the wave advances when the break is over.
  function sector(scene, go) {
    if (!on()) { go(); return null; }
    const W = scene.sys.game.config.width, H = scene.sys.game.config.height;
    const btn = scene.add.text(W / 2, H / 2, 'NEXT SECTOR', {
      fontSize: '28px',
      fill: '#000000',
      backgroundColor: '#ffd700',
      padding: { x: 16, y: 12 },
      fontFamily: "'Press Start 2P'"
    }).setOrigin(0.5).setDepth(280);
    let pressed = false;
    const control = arm(scene, btn, () => {
      if (pressed) return;
      pressed = true;
      control.stop();
      runBreak('next', 'sector-clear', hooksFor(scene)).then(() => {
        if (btn.active) btn.destroy();
        go();
      });
    }, true);
    return btn;
  }

  // Game over: an optional rewarded continue. api = { live(), hold(), later(ms), revive() }.
  // Not offered on TIME UP: a life cannot bring back a spent Boss Attack clock.
  function extraLife(scene, api) {
    if (!on() || scene.timeUp) return null;
    const W = scene.sys.game.config.width, H = scene.sys.game.config.height;
    const btn = scene.add.text(W / 2, H - 70, 'WATCH AD: +1 LIFE', {
      fontSize: '16px',
      fill: '#000000',
      backgroundColor: '#7fffd4',
      padding: { x: 12, y: 8 },
      fontFamily: "'Press Start 2P'"
    }).setOrigin(0.5).setDepth(280);
    let busy = false;
    const control = arm(scene, btn, () => {
      if (busy || !api.live()) return;
      busy = true;
      control.stop();
      api.hold(); // the card waits for the whole break, however long the ad takes to load
      runBreak('reward', 'extra-life', hooksFor(scene)).then((r) => {
        if (!api.live()) return;
        if (r.granted) {
          if (btn.active) btn.destroy();
          api.revive();
          return;
        }
        if (r.status === 'dismissed') {
          // closed early: nothing given, the offer stands a little longer
          busy = false;
          control.rearm();
          api.later(2500);
          return;
        }
        // no ad came: say so plainly, then let the card finish
        if (btn.active) btn.setText('NO AD RIGHT NOW').setBackgroundColor('#9a9a9a').setAlpha(1);
        api.later(1500);
      });
    }, false);
    return {
      destroy() {
        control.stop();
        if (btn.active) btn.destroy();
      }
    };
  }

  function selfCheck() {
    const err = [];
    // this file exists only in the NP zip; anywhere else it is a packaging leak
    if (!(g.CATTY_BUILD && g.CATTY_BUILD.noPromo)) err.push('ads module outside NP build');
    const prev = probeSdk;
    try {
      const log = [];
      const hooks = { pause: () => log.push('pause'), resume: () => log.push('resume') };
      probeSdk = { showAd: () => { log.push('show'); } };
      runBreak('preroll', 'nope', hooks);
      if (log.length) err.push('preroll');
      // a shown interstitial pauses inside beforeAd and resumes once
      log.length = 0;
      probeSdk = {
        showAd(o) {
          log.push('show');
          o.beforeAd(); o.afterAd(); o.adBreakDone({ breakStatus: 'viewed' });
          return Promise.resolve();
        }
      };
      runBreak('next', 'probe', hooks);
      if (log.join(',') !== 'show,pause,resume') err.push('order');
      // a capped break never pauses
      log.length = 0;
      probeSdk = { showAd(o) { log.push('show'); o.adBreakDone({ breakStatus: 'frequencyCapped' }); return Promise.resolve(); } };
      runBreak('start', 'probe', hooks);
      if (log.join(',') !== 'show') err.push('capped paused');
      // a throwing provider never pauses, and never leaves a pause behind
      log.length = 0;
      probeSdk = { showAd() { log.push('show'); throw new Error('sync'); } };
      runBreak('start', 'probe', hooks);
      if (log.join(',') !== 'show') err.push('throw');
      // afterAd missing: adBreakDone still resumes
      log.length = 0;
      probeSdk = { showAd(o) { log.push('show'); o.beforeAd(); o.adBreakDone({ breakStatus: 'viewed' }); return Promise.resolve(); } };
      runBreak('next', 'probe', hooks);
      if (log.join(',') !== 'show,pause,resume') err.push('missing afterAd');
      // reward: beforeReward's function is called; dismissed grants nothing; viewed grants once
      let granted = 0;
      log.length = 0;
      probeSdk = {
        showAd(o) {
          o.beforeReward(() => log.push('offer'));
          o.beforeAd(); o.adDismissed(); o.afterAd(); o.adBreakDone({ breakStatus: 'dismissed' });
          return Promise.resolve();
        }
      };
      runBreak('reward', 'probe', hooks, { viewed: () => granted++ });
      if (granted !== 0 || log.join(',') !== 'offer,pause,resume') err.push('reward dismissed');
      probeSdk = {
        showAd(o) {
          o.beforeReward(() => {});
          o.beforeAd(); o.adViewed(); o.afterAd(); o.adBreakDone({ breakStatus: 'viewed' });
          return Promise.resolve();
        }
      };
      runBreak('reward', 'probe', {}, { viewed: () => granted++ });
      if (granted !== 1) err.push('reward viewed');
    } finally {
      probeSdk = prev;
    }
    return err;
  }

  g.CATTY_ADS = {
    VERSION: VERSION,
    REQUEST_MS: REQUEST_MS,
    WATCHDOG_MS: WATCHDOG_MS,
    ARM_MS: ARM_MS,
    on: on,
    runBreak: runBreak,
    title: title,
    sector: sector,
    extraLife: extraLife,
    selfCheck: selfCheck,
  };
})(typeof window !== 'undefined' ? window : globalThis);
