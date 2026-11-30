// catty-touch.js — v5.55 touch layer for phones and tablets (additive; desktop unchanged).
// Drag anywhere (including the letterbox bars) to steer, hold to fire, a second finger adds homing
// missiles, a quick tap stands in for Enter. Mouse pointers are ignored, so desktop play is unchanged.
// On touch/coarse devices only: a compact bottom action bar mirrors Pause/Mute/Music/Form/Focus/Ach/Help/End.
(function (g) {
  const pts = new Map();
  let lead = null;
  const T = {
    VERSION: '5.55',
    device: (navigator.maxTouchPoints || 0) > 0 || 'ontouchstart' in g ||
      (g.matchMedia && g.matchMedia('(pointer: coarse)').matches),
    enabled: false, // set on the first touch
    down: false,
    fingers: 0,
    dx: 0,
    dy: 0,
    taps: 0,
    focusHeld: false, // on-screen Focus button (Shift / Precision Flight)
    chrome: null,
    consumeDelta() {
      const d = { dx: T.dx, dy: T.dy };
      T.dx = T.dy = 0;
      return d;
    },
    consumeTap() {
      const had = T.taps > 0;
      T.taps = 0;
      return had;
    },
  };
  const isTouch = (e) => e.pointerType === 'touch' || e.pointerType === 'pen';
  g.addEventListener('pointerdown', (e) => {
    if (!isTouch(e)) return;
    T.enabled = true;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: e.timeStamp });
    if (lead === null) lead = e.pointerId;
    T.fingers = pts.size;
    T.down = true;
  }, { passive: true });
  g.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    if (e.pointerId === lead) {
      T.dx += e.clientX - p.x;
      T.dy += e.clientY - p.y;
    }
    p.x = e.clientX;
    p.y = e.clientY;
  }, { passive: true });
  const up = (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    pts.delete(e.pointerId);
    if (e.type === 'pointerup' && e.timeStamp - p.t0 < 300 && Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 14) T.taps++;
    if (e.pointerId === lead) lead = pts.size ? pts.keys().next().value : null;
    T.fingers = pts.size;
    T.down = pts.size > 0;
  };
  g.addEventListener('pointerup', up, { passive: true });
  g.addEventListener('pointercancel', up, { passive: true });
  // keep the page still: no scrolling, pinch zoom, double-tap zoom or long-press menu under the thumbs
  const stop = (e) => e.preventDefault();
  g.addEventListener('touchmove', stop, { passive: false });
  g.addEventListener('touchstart', stop, { passive: false });
  g.addEventListener('gesturestart', stop, { passive: false });
  g.addEventListener('gesturechange', stop, { passive: false });
  g.addEventListener('contextmenu', (e) => { if (T.enabled || T.device) e.preventDefault(); });

  function btn(scene, x, y, label, w) {
    const bg = scene.add.rectangle(x, y, w, 22, 0x101820, 0.82)
      .setStrokeStyle(1, 0xffe08a, 0.85).setDepth(210).setScrollFactor(0);
    const tx = scene.add.text(x, y, label, {
      fontFamily: "'Press Start 2P'", fontSize: '8px', color: '#ffe08a',
      align: 'center'
    }).setOrigin(0.5).setDepth(211).setScrollFactor(0);
    bg.setInteractive({ useHandCursor: true });
    return { bg, tx, w };
  }

  function mountChrome(scene, api) {
    // Desktop mouse-only: never create. Touch/coarse devices get the bar even before first touch.
    if (!T.device || !scene || !scene.add) return null;
    destroyChrome();
    const W = scene.sys.game.config.width;
    const H = scene.sys.game.config.height;
    const y = H - 16;
    // Eight compact actions — stays below hull/HUD (top) and clear of ship spawn (~y 470).
    const specs = [
      { id: 'pause', label: 'II', run: () => api.onPause?.() },
      { id: 'mute', label: 'AUD', run: () => api.onMute?.() },
      { id: 'music', label: 'BGM', run: () => api.onMusic?.() },
      { id: 'form', label: 'FORM', run: () => api.onForm?.() },
      { id: 'focus', label: 'FOC', hold: true },
      { id: 'ach', label: 'ACH', run: () => api.onAch?.() },
      { id: 'help', label: '?', run: () => api.onHelp?.() },
      { id: 'end', label: 'END', run: () => api.onEnd?.() },
    ];
    const gap = 4;
    const widths = specs.map((s) => Math.max(36, s.label.length * 9 + 10));
    const total = widths.reduce((a, b) => a + b, 0) + gap * (specs.length - 1);
    let x = (W - total) / 2 + widths[0] / 2;
    const nodes = [];
    specs.forEach((s, i) => {
      const w = widths[i];
      const b = btn(scene, x, y, s.label, w);
      if (s.hold) {
        b.bg.on('pointerdown', (p) => {
          if (p.event) p.event.stopPropagation?.();
          T.focusHeld = true;
          scene.ignoreTap = true;
          b.bg.setFillStyle(0x3a2a10, 0.95);
        });
        const clear = (p) => {
          if (p?.event) p.event.stopPropagation?.();
          T.focusHeld = false;
          b.bg.setFillStyle(0x101820, 0.82);
        };
        b.bg.on('pointerup', clear);
        b.bg.on('pointerout', clear);
        b.bg.on('pointerupoutside', clear);
      } else {
        b.bg.on('pointerup', (p) => {
          if (p.event) p.event.stopPropagation?.();
          scene.ignoreTap = true;
          T.consumeTap();
          s.run?.();
        });
      }
      nodes.push(b.bg, b.tx);
      x += w / 2 + gap + (widths[i + 1] || 0) / 2;
    });
    T.chrome = { scene, nodes };
    scene.events.once('shutdown', destroyChrome);
    return T.chrome;
  }

  function destroyChrome() {
    T.focusHeld = false;
    if (!T.chrome) return;
    (T.chrome.nodes || []).forEach((n) => { try { n.destroy(); } catch (_) {} });
    T.chrome = null;
  }

  function selfCheck() {
    const err = [];
    if (typeof T.device !== 'boolean') err.push('device');
    if (typeof T.consumeDelta !== 'function' || typeof T.consumeTap !== 'function') err.push('api');
    if (typeof T.mountChrome !== 'function') err.push('mountChrome');
    return err;
  }

  T.mountChrome = mountChrome;
  T.destroyChrome = destroyChrome;
  T.selfCheck = selfCheck;
  g.CATTY_TOUCH = T;
})(window);
