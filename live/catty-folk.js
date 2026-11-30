// catty-folk.js â€” raster townsfolk with somewhere to be (v4.86). They are not targets.
// Each civilian walks an itinerary of real places on the sector atlas (road, shore, field),
// rests there a while - waving, sitting, bobbing at anchor - then sets off for the next one.
// Boats sail between water places and stay on water; legs bob and the body rocks as they walk.
(function (g) {
  const FOLK = [
    { key: 'folk00', where: ['grass', 'plains', 'prairie', 'savanna', 'forest', 'grove'], move: 'wave' },
    { key: 'folk01', where: ['grass', 'plains', 'prairie', 'road', 'savanna'], move: 'walk' },
    { key: 'folk02', where: ['grass', 'plains', 'road', 'prairie'], move: 'walk' },
    { key: 'folk03', where: ['grass', 'road', 'plains', 'prairie'], move: 'walk' },
    { key: 'folk04', where: ['grass', 'plains', 'prairie', 'savanna'], move: 'sit' },
    { key: 'folk05', where: ['grass', 'plains', 'prairie'], move: 'sit' },
    { key: 'folk06', where: ['grass', 'plains', 'prairie', 'savanna'], move: 'sit' },
    { key: 'folk07', where: ['grass', 'plains', 'prairie', 'hills'], move: 'walk' },
    { key: 'folk08', where: ['grass', 'plains', 'grove', 'prairie'], move: 'sit' },
    { key: 'folk09', where: ['grass', 'forest', 'plains', 'prairie', 'jungle'], move: 'sit' },
    { key: 'folk10', where: ['grass', 'plains', 'hills', 'prairie'], move: 'walk' },
    { key: 'folk11', where: ['grass', 'plains', 'grove'], move: 'sit' },
    { key: 'folk12', where: ['lake', 'coast'], move: 'boat', need: 18 },
    { key: 'folk13', where: ['lake', 'coast'], move: 'boat', need: 14 },
    { key: 'folk14', where: ['lake', 'coast'], move: 'boat', need: 14 },
    { key: 'folk15', where: ['lake', 'river', 'coast'], move: 'boat', need: 7 },
    { key: 'folk16', where: ['lake', 'river', 'marsh'], move: 'boat', need: 6 },
    { key: 'folk17', where: ['lake', 'coast'], move: 'boat', need: 14 },
    { key: 'folk18', where: ['lake', 'coast'], move: 'boat', need: 16 },
    { key: 'folk19', where: ['road'], move: 'roll' },
    { key: 'folk20', where: ['road'], move: 'roll' },
    { key: 'folk21', where: ['lake', 'coast'], move: 'boat', need: 14 },
    { key: 'folk22', where: ['road', 'plains'], move: 'roll' },
    { key: 'folk23', where: ['lake', 'river', 'coast'], move: 'boat', need: 8 },
  ];
  const SPEED = { walk: 0.3, roll: 0.75, boat: 0.42, wave: 0.22, sit: 0.16 };
  const mod = (v, n) => ((v % n) + n) % n;

  function list() {
    return FOLK.map((f) => ({ key: f.key, url: 'assets/folk/' + f.key.replace('folk', 'folk-') + '.png' }));
  }

  function fits(folk, place) {
    if (folk.where.indexOf(place.kind) < 0) return false;
    if (folk.move === 'boat' && (place.r || 0) + 0.5 < (folk.need || 8)) return false;
    return true;
  }

  function pickDest(scene, folk, from, spec) {
    const H = spec.H;
    const lava = scene.currentBiome && scene.currentBiome.river === 0xFF4500;
    const pool = spec.places.filter((p) => {
      if (lava && p.kind === 'river') return false; // ducks do not paddle on lava
      if (!fits(folk, p)) return false;
      const dy = Math.abs(mod(p.y - from.y + H / 2, H) - H / 2);
      return dy > 60 && dy < 520 && Math.abs(p.x - from.x) < 420; // a real walk, not a teleport errand
    });
    if (!pool.length) return null;
    return pool[(Math.random() * pool.length) | 0];
  }

  function tick(scene) {
    const TR = g.CATTY_TERRAIN, spec = scene && scene._terrainSpec;
    if (!scene || !scene.add || !TR || !spec) return;
    if (!scene.folk || !scene.folk.scene || !scene.folk.children) scene.folk = scene.add.group();
    if (!scene.folkShadow || !scene.folkShadow.scene || !scene.folkShadow.active) scene.folkShadow = scene.add.graphics().setDepth(-2);
    const H = scene.sys.game.config.height, now = scene.time.now;
    const sh = scene.folkShadow;
    sh.clear();
    sh.fillStyle(0x101408, 0.3);
    if (scene.folk && scene.folk.children && scene.folk.getChildren) {
      scene.folk.getChildren().forEach((s) => {
      if (!s.active) return;
      let ax = s.getData('ax'), ay = s.getData('ay');
      const move = s.getData('move');
      let dest = s.getData('dest');
      const restUntil = s.getData('restUntil') || 0;
      let walking = false;
      if (dest && now >= restUntil) {
        const dy = mod(dest.y - ay + spec.H / 2, spec.H) - spec.H / 2;
        const dx = dest.x - ax, dist = Math.hypot(dx, dy);
        const sp = s.getData('speed') || 0.3;
        if (dist < 4) {
          s.setData('restUntil', now + 1800 + Math.random() * (move === 'sit' ? 5200 : 2600));
          s.setData('dest', null);
        } else {
          walking = true;
          ax += dx / dist * sp;
          ay = mod(ay + dy / dist * sp, spec.H);
          s.setData('heading', Math.atan2(dy, dx));
          s.setData('ax', ax); s.setData('ay', ay);
        }
      } else if (!dest && now >= restUntil) {
        const folk = FOLK[s.getData('folkIndex')] || FOLK[0];
        dest = pickDest(scene, folk, { x: ax, y: ay }, spec);
        if (dest) s.setData('dest', { x: dest.x + (Math.random() - 0.5) * 12, y: dest.y, kind: dest.kind });
        else s.setData('restUntil', now + 3000);
      }
      const sp2 = TR.toScreen(scene, ax, ay);
      const y = sp2.y > TR.AH - 220 ? sp2.y - TR.AH : sp2.y;
      const lastY = s.getData('lastY');
      if (lastY != null && lastY > H - 60 && y < 120) { s.destroy(); return; } // scrolled past: gone home
      s.setData('lastY', y);
      if (y > H + 40) { s.destroy(); return; }
      const heading = s.getData('heading') || 0;
      const bob = walking ? Math.abs(Math.sin(now / 95 + ax)) * 1.6 : 0;
      s.setPosition(sp2.x, y - bob);
      sh.fillEllipse(sp2.x + 2, y + 3, 11, 4);
      // Face the way you are going; rock with the stride; a boat yaws gently instead.
      if (Math.cos(heading) < -0.15) s.setFlipX(true); else if (Math.cos(heading) > 0.15) s.setFlipX(false);
      if (move === 'boat') {
        s.setAngle(Math.sin(now / 480 + ax) * 4);
        s.y += Math.sin(now / 420 + ax) * 0.5;
      } else if (move === 'wave' && !walking) {
        s.setAngle(Math.sin(now / 170) * 9); // waving at the cat, properly now they have stopped
      } else if (move === 'sit' && !walking) {
        s.setAngle(Math.sin(now / 900 + ax) * 2);
      } else if (walking) {
        s.setAngle(Math.sin(now / 130 + ax) * (move === 'roll' ? 3 : 6));
      } else s.setAngle(0);
      });
    }
    // Spawn at places scrolling in at the top, each with a first destination onward.
    if (!scene.folk || !scene.folk.children || scene.folk.countActive(true) >= 10) return;
    if ((now % 7) > 2) return;
    const spots = TR.ahead(scene, ['grass', 'plains', 'prairie', 'savanna', 'forest', 'grove', 'hills',
      'road', 'lake', 'river', 'coast', 'marsh', 'jungle'], -50, 24);
    if (!spots.length) return;
    const place = spots[(Math.random() * spots.length) | 0];
    if (scene.currentBiome && scene.currentBiome.river === 0xFF4500 && place.kind === 'river') return;
    const choices = [];
    FOLK.forEach((f, i) => { if (fits(f, { kind: place.kind, r: place.r }) && scene.textures.exists(f.key)) choices.push(i); });
    if (!choices.length) return;
    const fi = choices[(Math.random() * choices.length) | 0];
    const folk = FOLK[fi];
    const stamp = Math.round(place.ax) + ':' + Math.round(place.ay / 64) + ':' + folk.key;
    scene._folkSeen = scene._folkSeen || {};
    if (scene._folkSeen[stamp]) return;
    scene._folkSeen[stamp] = 1;
    let scale = 0.42;
    if (folk.move === 'boat') scale = Math.min(0.42, Math.max(0.13, ((place.r || 8) * 1.45) / 96));
    const s = scene.add.sprite(place.x, place.y, folk.key).setDepth(-1).setScale(scale);
    const first = pickDest(scene, folk, { x: place.ax, y: place.ay }, spec);
    s.setData({
      ax: place.ax, ay: place.ay, move: folk.move, folkIndex: fi,
      speed: (SPEED[folk.move] || 0.25) * (0.8 + Math.random() * 0.5),
      dest: first ? { x: first.x, y: first.y, kind: first.kind } : null,
      restUntil: 0, heading: Math.PI / 2, lastY: place.y,
    });
    scene.folk.add(s);
  }

  function selfCheck() {
    const err = [];
    const water = ['lake', 'river', 'coast', 'marsh'];
    const landOnly = FOLK.filter((f) => f.move !== 'boat');
    landOnly.forEach((f) => {
      f.where.forEach((w) => {
        if (water.indexOf(w) >= 0 && f.move !== 'boat') err.push('land on water ' + f.key);
      });
    });
    FOLK.filter((f) => f.move === 'boat').forEach((f) => {
      f.where.forEach((w) => {
        if (water.indexOf(w) < 0) err.push('boat on ' + w);
      });
      if (f.key === 'folk12' && (f.need || 0) < 16) err.push('sail creek');
      if (f.where.indexOf('river') >= 0 && (f.need || 0) >= 12) err.push('hull on creek ' + f.key);
    });
    if (FOLK.length < 20) err.push('few folk');
    for (const f of FOLK) if (!SPEED[f.move]) err.push('folk speed ' + f.key);
    return err;
  }

  g.CATTY_FOLK = { VERSION: '5.55', list: list, tick: tick, selfCheck: selfCheck };
})(typeof window !== 'undefined' ? window : globalThis);
