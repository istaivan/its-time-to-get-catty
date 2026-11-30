// Catty v4.86 â€” Original code-drawn boss hulls, 6 zoological mouse species, cold-launch pod salvos,

// two-stage subdividing missiles (a) dumbToHome & (b) homeToDumb, Wave 24+ hauler missile ramp,

// and destructible ordnance interception with catty-ordnance popups & 4-tier catty-missile-blasts.

// Species design references: docs/MOUSE_SPECIES_v4.86.md.

(function (g) {

  'use strict';

  const VERSION = '5.55', TAU = Math.PI * 2;



  const species = [

    { id: 'house', name: 'House mouse', latin: 'Mus musculus', fur: '#81766c', belly: '#b6aaa0', ears: 5, tail: 9 },

    { id: 'wood', name: 'Wood mouse', latin: 'Apodemus sylvaticus', fur: '#9f713e', belly: '#e9e2cd', ears: 7, tail: 11 },

    { id: 'harvest', name: 'Harvest mouse', latin: 'Micromys minutus', fur: '#c58b40', belly: '#f2e3bd', ears: 4, tail: 13 },

    { id: 'whitefoot', name: 'White-footed mouse', latin: 'Peromyscus leucopus', fur: '#a4663f', belly: '#fff0d5', ears: 6, tail: 9 },

    { id: 'striped', name: 'Striped grass mouse', latin: 'Lemniscomys striatus', fur: '#755a3a', belly: '#d8be84', ears: 5, tail: 11 },

    { id: 'spiny', name: 'Cairo spiny mouse', latin: 'Acomys cahirinus', fur: '#b69d77', belly: '#eee2c9', ears: 6, tail: 8 }

  ];



  const hulls = [

    ['Kite', [32, 3, 60, 43, 56, 58, 42, 53, 32, 62, 22, 53, 8, 58, 4, 43], '#847ba9'],

    ['Hammer', [12, 6, 52, 6, 52, 19, 62, 23, 62, 42, 44, 42, 40, 59, 24, 59, 20, 42, 2, 42, 2, 23, 12, 19], '#779a91'],

    ['Twin Fang', [9, 8, 22, 8, 25, 23, 39, 23, 42, 8, 55, 8, 61, 52, 50, 62, 41, 45, 23, 45, 14, 62, 3, 52], '#ae805d'],

    ['Manta', [32, 10, 47, 18, 62, 12, 57, 43, 40, 53, 32, 62, 24, 53, 7, 43, 2, 12, 17, 18], '#688fa6'],

    ['Crown', [6, 8, 18, 23, 26, 15, 32, 3, 38, 15, 46, 23, 58, 8, 61, 48, 47, 58, 17, 58, 3, 48], '#b29b65'],

    ['Trident', [4, 8, 15, 8, 20, 30, 26, 30, 28, 4, 36, 4, 38, 30, 44, 30, 49, 8, 60, 8, 58, 52, 44, 60, 20, 60, 6, 52], '#7a9b64'],

    ['Anvil', [17, 4, 47, 4, 43, 20, 59, 27, 59, 51, 46, 51, 42, 62, 22, 62, 18, 51, 5, 51, 5, 27, 21, 20], '#ad737c'],

    ['Crescent', [4, 8, 20, 19, 32, 23, 44, 19, 60, 8, 59, 39, 48, 55, 32, 62, 16, 55, 5, 39], '#7f9eab']

  ];



  function texture(s, key, w, h, draw) {

    if (s.textures.exists(key)) return;

    const t = s.textures.createCanvas(key, w, h);

    draw(t.getContext());

    t.refresh();

  }



  function polygon(c, p, fill, stroke = '#141d2b') {

    c.beginPath();

    for (let i = 0; i < p.length; i += 2) i ? c.lineTo(p[i], p[i + 1]) : c.moveTo(p[i], p[i + 1]);

    c.closePath();

    c.fillStyle = fill;

    c.fill();

    c.strokeStyle = stroke;

    c.lineWidth = 2;

    c.stroke();

  }



  function buildArt(s) {

    hulls.forEach(([name, points, color], i) => texture(s, 'boss-hull-' + i, 128, 128, c => {

      c.scale(2, 2);

      c.imageSmoothingEnabled = false;

      polygon(c, points, color);

      polygon(c, [25, 18, 39, 18, 43, 46, 32, 56, 21, 46], '#344351');

      c.fillStyle = '#c2d8c1'; c.fillRect(27, 21, 10, 8);

      c.fillStyle = '#142333'; c.fillRect(29, 23, 6, 4);

      for (const x of [12, 44]) {

        c.fillStyle = '#18202c'; c.fillRect(x, 31, 8, 16);

        c.fillStyle = '#e0bd6b'; c.fillRect(x + 2, 43, 4, 7);

        c.fillStyle = '#d2c6b0';

        for (let y = 33; y < 42; y += 4) c.fillRect(x + 2, y, 4, 1);

      }

      c.fillStyle = '#dfddd0';

      for (const [x, y] of [[22, 27], [41, 27], [24, 43], [39, 43]]) c.fillRect(x, y, 1, 1);

      c.fillStyle = '#72dcde'; c.fillRect(30, 35, 4, 6);

      c.fillStyle = '#20303c'; c.fillRect(25, 49, 3, 9); c.fillRect(36, 49, 3, 9);

      c.fillStyle = '#d9ae70'; c.fillRect(27, 12, 10, 2);

      c.fillStyle = '#fff0ac';

      for (let n = 0; n <= i % 4; n++) c.fillRect(27 + n * 3, 52, 2, 2);

    }));



    species.forEach(a => texture(s, 'boss-mouse-' + a.id, 40, 40, c => {

      const rect = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };

      rect(25, 28, a.tail, 2, '#654a46');

      rect(25 + a.tail - 2, 23, 2, 6, '#b38b81');

      if (a.id === 'harvest') {

        rect(25 + a.tail - 5, 22, 5, 2, '#b38b81');

        rect(25 + a.tail - 5, 23, 2, 3, '#b38b81');

      }

      rect(9, 14, 19, 17, '#202335');

      rect(11, 12, 14, 20, a.fur);

      rect(8, 9, a.ears + 2, a.ears + 3, '#252637');

      rect(22, 7, a.ears + 2, a.ears + 4, '#252637');

      rect(9, 10, a.ears, a.ears, a.fur);

      rect(23, 8, a.ears, a.ears, a.fur);

      rect(11, 11, Math.max(2, a.ears - 3), 3, '#c69b91');

      rect(24, 10, Math.max(2, a.ears - 3), 3, '#c69b91');

      rect(7, 18, 11, 8, a.fur);

      rect(5, 21, 5, 3, '#bd8c83');

      rect(11, 27, 14, 5, a.belly);

      rect(10, 32, 8, 3, a.id === 'whitefoot' ? '#fff6e8' : '#bea297');

      rect(22, 32, 7, 3, a.id === 'whitefoot' ? '#fff6e8' : '#bea297');

      rect(13, 18, 4, 5, '#171c2a');

      rect(13, 18, 2, 2, '#f2f5e9');

      rect(4, 21, 2, 2, '#422c39');

      rect(1, 24, 8, 1, '#b9b5a7');

      rect(2, 26, 7, 1, '#b9b5a7');

      if (a.id === 'striped') {

        rect(22, 17, 2, 11, '#342d24');

        for (let y = 17; y < 27; y += 4) { rect(19, y, 2, 2, '#e0cb8f'); rect(25, y, 2, 2, '#e0cb8f'); }

      }

      if (a.id === 'spiny') {

        for (let y = 17; y < 28; y += 3) { rect(27, y, 3, 1, '#62533f'); rect(26, y - 1, 2, 1, '#e4cd9b'); }

      }

      if (a.id === 'wood') rect(15, 26, 3, 2, '#d5ad54');

    }));



    texture(s, 'boss-missile', 16, 32, c => {

      polygon(c, [8, 1, 12, 8, 12, 21, 15, 27, 10, 25, 6, 25, 1, 27, 4, 21, 4, 8], '#e3b36c', '#172132');

      c.fillStyle = '#ff655b'; c.fillRect(5, 8, 6, 6);

      c.fillStyle = '#fff8c8'; c.fillRect(7, 7, 2, 13);

      c.fillStyle = '#ffb347'; c.fillRect(6, 25, 4, 6);

    });



    if (s.anims && s.textures.exists('catty-missile-blasts')) {

      for (let tier = 0; tier < 4; tier++) {

        const key = 'ordnance-blast-' + tier;

        if (!s.anims.exists(key)) {

          s.anims.create({

            key,

            frames: s.anims.generateFrameNumbers('catty-missile-blasts', { start: tier * 5, end: tier * 5 + 4 }),

            frameRate: tier === 3 ? 20 : 24,

            repeat: 0

          });

        }

      }

    }

  }



  function motion(wave, seconds) {

    const w = Math.max(1, wave);

    const tempo = 1 + (w - 1) * 0.008;

    const t = seconds * 0.72 * tempo, k = (w - 1) % 8;

    const paths = [

      [Math.sin(t), Math.sin(t * 2) * 0.55],

      [Math.sin(t * 1.1), Math.cos(t * 0.9) * 0.75],

      [Math.sin(t) * Math.cos(t * 0.5), Math.sin(t * 2) * 0.65],

      [Math.sin(t * 0.8) * 0.85 + Math.cos(t * 1.6) * 0.15, Math.sin(t * 1.6) * 0.85],

      [Math.sin(t) + Math.sin(t * 3) * 0.14, Math.cos(t * 2) * 0.60],

      [Math.sin(t * 0.7) * 0.9, Math.sin(t * 2.1) * 0.8],

      [Math.sin(t * 1.2) * 0.88, Math.sin(t * 2.4) * 0.5 + Math.cos(t * 0.6) * 0.25],

      [Math.sin(t * 0.9) * 0.82 + Math.sin(t * 1.8) * 0.18, Math.cos(t * 1.8) * 0.7]

    ];

    const [x, y] = paths[k], enter = Math.min(1, seconds / 1.4);

    return { x: 400 + Math.max(-1.1, Math.min(1.1, x)) * 195 * enter, y: 100 + (50 + Math.max(-1, Math.min(1, y)) * 44) * enter };

  }



  function missileSpec(wave) {

    const tier = wave < 5 ? 0 : wave < 12 ? 1 : wave < 24 ? 2 : wave < 36 ? 3 : 4;

    return {

      tier,

      count: tier + 1,

      openingPods: [2, 4, 6, 6, 8][tier],

      every: [5, 4, 4, 3, 3][tier],

      speed: 88 + tier * 17,

      turn: tier < 2 ? 0 : 0.12 + tier * 0.025,

      guide: 0.5 + tier * 0.12,

      spread: 18 + tier * 3,

      subdivideShare: wave < 8 ? 0 : wave < 14 ? 0.34 : wave < 28 ? 0.5 : 0.65

    };

  }



  // Two-stage subdividing ordnance specification:

  //   (a) 'dumbToHome': Stage 1 straight unguided ballistic -> subdivides into 2..3 bounded-homing seekers

  //   (b) 'homeToDumb': Stage 1 bounded-homing bus -> subdivides into 2..3 straight ballistic sub-rockets

  function subdivideSpec(kind, wave) {

    const tier = wave < 12 ? 1 : wave < 24 ? 2 : wave < 38 ? 3 : 4;

    const isA = kind === 'dumbToHome';

    return {

      kind: isA ? 'dumbToHome' : 'homeToDumb',

      splitKind: isA ? 'splitHome' : 'splitDumb',

      carrierFrame: isA ? 16 : 18,

      splitFrame: isA ? 17 : 19,

      stage1Speed: (isA ? 110 : 102) + tier * 11,

      stage1Turn: isA ? 0 : 0.14 + tier * 0.015,

      stage1Guide: isA ? 0 : 0.78,

      splitAfterMs: isA ? 760 : 800,

      splitCount: wave >= 30 ? 3 : 2,

      splitSpeed: (isA ? 128 : 148) + tier * 12,

      splitTurn: isA ? 0.145 : 0,

      splitGuide: isA ? 1.15 : 0,

      splitSpreadRad: isA ? 0.42 : 0.28

    };

  }



  // Halfway-game (Wave 24+) very gentle ramp for Milk-Run hauler (catty-bomber) subdividing discharges

  function bomberRate(wave) {

    if ((wave | 0) < 24) return 0;

    const progress = Math.min(1, ((wave | 0) - 24) / 26);

    return +(0.048 + 0.142 * progress).toFixed(4);

  }



  function interceptScore(ordKind, chain) {

    const base = (ordKind === 'dumbToHome' || ordKind === 'homeToDumb') ? 400

      : (ordKind === 'splitHome' || ordKind === 'splitDumb') ? 150

      : 250;

    const bonus = Math.min(500, Math.max(0, ((chain | 0) - 1) * 50));

    return base + bonus;

  }



  function boot(s) {

    buildArt(s);

    if (!s.ordnance || !s.ordnance.scene || !s.ordnance.children) s.ordnance = s.physics.add.group();

    if (!s.bossTrails || !s.bossTrails.scene || !s.bossTrails.active) s.bossTrails = s.add.graphics().setDepth(63);

    s.bossLaunches = 0;

    s.ordnanceChain = 0;

    s.ordnanceLastHitAt = 0;

    s.ordnanceIntercepts = 0;

    s.bomberOrdnanceTotal = 0;

    s.milkFlightOrdnance = 0;

  }



  function prepare(s) {

    const b = s.boss, k = (s.wave - 1) % hulls.length;

    b.setTexture('boss-hull-' + k).setAngle(0).setScale(1).setBlendMode(0);

    b.body.setSize(108, 106, true);

    b.setData('hullWidth', 108).setData('hullName', hulls[k][0]);

  }



  function createOrdnanceSprite(s, x, y, texKey, frame, scale, hitR, data) {

    if (!s.ordnance) s.ordnance = s.physics.add.group();

    const useFrame = texKey === 'catty-arsenal-shots' && s.textures.exists('catty-arsenal-shots');

    const m = useFrame

      ? s.ordnance.create(x, y, 'catty-arsenal-shots', frame)

      : s.ordnance.create(x, y, 'boss-missile');

    if (!m || !m.body) return null;

    m.setDepth(65).setScale(scale).clearTint().setAlpha(1);

    if (useFrame) {

      const r = Math.max(5, hitR / Math.max(0.3, scale));

      m.body.setCircle(r, 32 - r, 32 - r);

    } else {

      m.body.setCircle(6, 2, 10);

      if (data.tint) m.setTint(data.tint);

    }

    const now = s.time ? s.time.now : 0;

    m.setData('armAt', now + (data.armGraceMs != null ? data.armGraceMs : 180));

    m.setData('ordData', Object.assign({ born: now, trail: [] }, data));

    return m;

  }



  function spawnBossStandardMissile(s, x, y, angle, spec, aimX, coldDrop) {

    const now = s.time.now;

    const m = createOrdnanceSprite(s, x, y, 'boss-missile', 0, 0.88, 7, {

      kind: 'boss',

      owner: 'boss',

      blastTier: 1,

      angle,

      speed: spec.speed,

      turn: spec.turn,

      guide: spec.guide,

      tier: spec.tier,

      targetX: aimX,

      coldUntil: coldDrop ? now + 225 : 0,

      coldVx: coldDrop ? coldDrop.vx : 0,

      coldVy: coldDrop ? coldDrop.vy : 0,

      ignited: !coldDrop

    });

    if (!m) return null;

    if (coldDrop) {

      m.setVelocity(coldDrop.vx, coldDrop.vy).setRotation(Math.PI);

    } else {

      m.setVelocity(Math.cos(angle) * spec.speed, Math.sin(angle) * spec.speed).setRotation(angle + Math.PI / 2);

    }

    s.bossLaunches = (s.bossLaunches || 0) + 1;

    return m;

  }



  function spawnSubdividingMissile(s, x, y, kind, angle, owner, coldDrop) {

    const now = s.time ? s.time.now : 0;

    const sub = subdivideSpec(kind, s.wave || 1);

    const aimX = (s.player ? s.player.x : 400) + (Math.random() - 0.5) * 135;

    const m = createOrdnanceSprite(s, x, y, 'catty-arsenal-shots', sub.carrierFrame, 0.58, 9, {

      kind: sub.kind,

      owner: owner || 'boss',

      blastTier: 2,

      angle,

      speed: sub.stage1Speed,

      turn: sub.stage1Turn,

      guide: sub.stage1Guide,

      targetX: aimX,

      subSpec: sub,

      splitAt: now + sub.splitAfterMs + (coldDrop ? 225 : 0),

      coldUntil: coldDrop ? now + 225 : 0,

      coldVx: coldDrop ? coldDrop.vx : 0,

      coldVy: coldDrop ? coldDrop.vy : 0,

      ignited: !coldDrop

    });

    if (!m) return null;

    if (coldDrop) {

      m.setVelocity(coldDrop.vx, coldDrop.vy).setRotation(Math.PI);

    } else {

      m.setVelocity(Math.cos(angle) * sub.stage1Speed, Math.sin(angle) * sub.stage1Speed).setRotation(angle + Math.PI / 2);

    }

    if (owner === 'boss') s.bossLaunches = (s.bossLaunches || 0) + 1;

    return m;

  }



  function subdivideCarrier(s, carrier, d) {

    const sub = d.subSpec;

    if (!sub || !carrier?.active) return [];

    const x = carrier.x, y = carrier.y;

    const now = s.time ? s.time.now : 0;

    g.CATTY_ARCADE?.impact(s, x, y, false);

    const out = [];

    const n = sub.splitCount;

    const baseAngle = sub.splitKind === 'splitHome'

      ? Math.atan2((s.player ? s.player.y : 470) - y, ((s.player ? s.player.x : 400) + (Math.random() - 0.5) * 110) - x)

      : d.angle;

    for (let i = 0; i < n; i++) {

      const off = (i - (n - 1) / 2) * sub.splitSpreadRad;

      const ang = Math.max(0.28, Math.min(Math.PI - 0.28, baseAngle + off));

      const aimX = (s.player ? s.player.x : 400) + (i - (n - 1) / 2) * 58 + (Math.random() - 0.5) * 65;

      const child = createOrdnanceSprite(s, x + Math.cos(ang) * 8, y + Math.sin(ang) * 8, 'catty-arsenal-shots', sub.splitFrame, 0.48, 7, {

        kind: sub.splitKind,

        owner: d.owner,

        blastTier: 0,

        armGraceMs: 40,

        angle: ang,

        speed: sub.splitSpeed,

        turn: sub.splitTurn,

        guide: sub.splitGuide,

        targetX: aimX,

        ignited: true,

        born: now

      });

      if (child) {

        child.setVelocity(Math.cos(ang) * sub.splitSpeed, Math.sin(ang) * sub.splitSpeed).setRotation(ang + Math.PI / 2);

        out.push(child);

      }

    }

    carrier.destroy();

    return out;

  }



  // Impressive cold-launch multi-pod opening discharge when regular boss arrives on station

  function openingDischarge(s) {

    if (s.isDogShipWave || !s.boss?.active || !s.boss.visible) return;

    const boss = s.boss, epoch = boss.getData('encounter');

    const spec = missileSpec(s.wave);

    const pods = spec.openingPods;

    boss.setData('chargeUntil', s.time.now + 420);

    const aimX = (s.player ? s.player.x : 400) + (Math.random() - 0.5) * 120;

    for (let i = 0; i < pods; i++) {

      const side = i % 2 === 0 ? -1 : 1;

      const rank = Math.floor(i / 2);

      s.time.delayedCall(90 + rank * 115, () => {

        if (!boss.active || !boss.visible || s.gameOver || s.waitingForSector || epoch !== boss.getData('encounter')) return;

        const px = boss.x + side * (32 + (rank % 2) * 18);

        const py = boss.y + 22 + rank * 4;

        let angle = Math.atan2((s.player ? s.player.y : 470) - py, aimX - px) + side * (0.10 + rank * 0.08);

        angle = Math.max(0.36, Math.min(Math.PI - 0.36, angle));

        const cold = { vx: side * (64 + rank * 22), vy: 34 + rank * 8 };

        if (s.wave >= 12 && rank >= 1 && i >= pods - 2) {

          const kind = (s.wave + i) % 2 === 0 ? 'dumbToHome' : 'homeToDumb';

          spawnSubdividingMissile(s, px, py, kind, angle, 'boss', cold);

        } else {

          spawnBossStandardMissile(s, px, py, angle, spec, aimX, cold);

        }

      });

    }

  }



  function start(s) {

    const b = s.boss;

    b.setData('motionAt', s.time.now).setData('encounter', (b.getData('encounter') || 0) + 1);

    const mice = s.bossMice && s.bossMice.children && s.bossMice.getChildren ? s.bossMice.getChildren() : [];

    mice.forEach((m, i) => {

      const a = species[(s.wave - 1 + i) % species.length];

      m.setTexture('boss-mouse-' + a.id).clearTint().setScale(a.id === 'harvest' ? 0.8 : 0.9).setData('species', a.latin);

    });

    if (!s.isDogShipWave) openingDischarge(s);

  }



  function fire(s, beat) {

    if (s.isDogShipWave) return;

    const spec = missileSpec(s.wave);

    if (beat % spec.every) return;

    const boss = s.boss, epoch = boss.getData('encounter');

    const active = (s.ordnance && s.ordnance.children && s.ordnance.getChildren ? s.ordnance.getChildren() : []).filter(b => b.active && b.getData('ordData')?.owner === 'boss').length;

    const n = Math.min(spec.count, 14 - active - (s.missilesQueued || 0));

    if (n <= 0) return;

    boss.setData('chargeUntil', s.time.now + 260);

    s.missilesQueued = (s.missilesQueued || 0) + n;

    // Deliberately noisy target lock so boss missiles stay readable and dodgeable

    const aimX = s.player.x + (Math.random() - 0.5) * 150;

    for (let i = 0; i < n; i++) {

      s.time.delayedCall(220 + i * 110, () => {

        s.missilesQueued = Math.max(0, (s.missilesQueued || 0) - 1);

        if (!boss.active || !boss.visible || s.gameOver || s.waitingForSector || epoch !== boss.getData('encounter')) return;

        if (boss.y > s.player.y - 100) return;

        const side = i % 2 ? -1 : 1;

        const x = boss.x + side * 32, y = boss.y + 28;

        let angle = Math.atan2(s.player.y - y, aimX - x) + (i - (n - 1) / 2) * spec.spread * Math.PI / 180 + (Math.random() - 0.5) * 0.20;

        angle = Math.max(0.35, Math.min(Math.PI - 0.35, angle));

        const useSub = spec.subdivideShare > 0 && (i === 0 || Math.random() < spec.subdivideShare);

        if (useSub) {

          const kind = s.wave < 14 ? 'dumbToHome' : ((beat + i) % 2 === 0 ? 'dumbToHome' : 'homeToDumb');

          spawnSubdividingMissile(s, x, y, kind, angle, 'boss', { vx: side * 52, vy: 32 });

        } else {

          spawnBossStandardMissile(s, x, y, angle, spec, aimX, i < 2 ? { vx: side * 46, vy: 30 } : null);

        }

      });

    }

  }



  // Rare small subdividing missile discharge on milk-run haulers starting slowly at Wave 24..25 -> Wave 50+

  function maybeBomberMissile(s, bomber, force) {

    if (!s || !bomber || !bomber.active) return null;

    if (!force && (s.wave | 0) < 24) return null;

    if (!force && (bomber.getData('ordFired') | 0) >= 1) return null;

    const flightCap = (s.wave | 0) >= 40 ? 2 : 1;

    if (!force && (s.milkFlightOrdnance | 0) >= flightCap) return null;

    const liveOrd = s.ordnance ? s.ordnance.countActive(true) : 0;

    if (!force && liveOrd >= 18) return null;

    if (!force && Math.random() >= bomberRate(s.wave)) return null;



    bomber.setData('ordFired', (bomber.getData('ordFired') | 0) + 1);

    s.milkFlightOrdnance = (s.milkFlightOrdnance | 0) + 1;

    const seq = (s.bomberOrdnanceTotal = (s.bomberOrdnanceTotal | 0) + 1);

    const kind = seq % 2 === 1 ? 'dumbToHome' : 'homeToDumb';

    const px = s.player ? s.player.x : 400;

    const py = s.player ? s.player.y : 470;

    let angle = Math.atan2(py - (bomber.y + 12), (px + (Math.random() - 0.5) * 140) - bomber.x);

    angle = Math.max(0.38, Math.min(Math.PI - 0.38, angle));

    return spawnSubdividingMissile(s, bomber.x, bomber.y + 12, kind, angle, 'bomber', null);

  }



  // Destructible ground SCUD warhead in s.ordnance

  function spawnScud(s, x, y, speed, tint) {

    const m = createOrdnanceSprite(s, x, y, 'boss-missile', 0, 0.86, 7, {

      kind: 'scud',

      owner: 'ground',

      blastTier: 1,

      tint: tint || 0x7fd4ff,

      angle: -Math.PI / 2,

      speed: Math.max(125, Math.min(220, speed || 175)),

      ignited: true

    });

    if (!m) return null;

    m.isScudMissile = true;

    m.setVelocity(0, -m.getData('ordData').speed).setRotation(0);

    return m;

  }



  function clearBossOrdnance(s, all) {

    if (!s?.ordnance) return 0;

    let n = 0;

    for (const m of s.ordnance.getChildren().slice()) {

      if (!m.active) continue;

      if (all || m.getData('ordData')?.owner === 'boss') {

        g.CATTY_ARCADE?.impact(s, m.x, m.y, false);

        m.destroy();

        n++;

      }

    }

    return n;

  }



  function canHitOrdnance(a, b) {

    const ord = b?.getData?.('ordData') ? b : (a?.getData?.('ordData') ? a : null);

    const shot = ord === b ? a : b;

    if (!ord?.active || !shot?.active) return false;

    const now = ord.scene?.time?.now ?? 0;

    return now >= (ord.getData('armAt') || 0);

  }



  function showOrdnancePay(s, x, y, pts, tier) {

    const txt = '+' + pts;

    if (s.cache?.bitmapFont?.exists('catty-ordnance')) {

      const tex = s.textures.get('catty-ordnance');

      if (tex && tex.setFilter) tex.setFilter(0);

      const label = s.add.bitmapText(0, 0, 'catty-ordnance', txt, tier >= 2 ? 30 : 24).setOrigin(0.5);

      if (label.width > 0) {

        const w = label.width + 12, h = label.height + 8;

        const plate = s.add.graphics();

        const borderCol = tier >= 3 ? 0xffe066 : tier >= 2 ? 0xff7ae6 : 0x5ce6ff;

        plate.fillStyle(0x07111e, 0.92).fillRoundedRect(-w / 2, -h / 2, w, h, 3);

        plate.lineStyle(1.4, borderCol, 0.95).strokeRoundedRect(-w / 2, -h / 2, w, h, 3);

        const root = s.add.container(x, y, [plate, label]).setDepth(138);

        s.tweens.add({

          targets: root,

          y: y - 42,

          alpha: 0,

          duration: 880,

          ease: 'Cubic.easeOut',

          onComplete: () => root.destroy()

        });

        return root;

      }

      label.destroy();

    }

    return s.displayScore?.(x, y, pts, { fontSize: '20px', fill: '#66f2ff' });

  }



  function spawnMissileBlast(s, x, y, tier) {

    const t = Math.max(0, Math.min(3, tier | 0));

    const sfxKey = 'sfx_blast_t' + t;

    if (s.sound) {

      const use = s.cache?.audio?.exists(sfxKey) ? sfxKey : 'enemyExplosionSound';

      try { s.sound.play(use); } catch (_) {}

    }

    const animKey = 'ordnance-blast-' + t;

    if (s.textures?.exists('catty-missile-blasts') && s.anims?.exists(animKey)) {

      const spr = s.add.sprite(x, y, 'catty-missile-blasts', t * 5)

        .setDepth(126)

        .setScale(0.76 + t * 0.22);

      spr.play(animKey);

      spr.once('animationcomplete', () => spr.destroy());

      return spr;

    }

    g.CATTY_ARCADE?.impact(s, x, y, t >= 2);

    return null;

  }



  function hitOrdnance(a, b) {

    const ord = b?.getData?.('ordData') ? b : (a?.getData?.('ordData') ? a : null);

    const shot = ord === b ? a : b;

    if (!ord?.active || !shot?.active) return;

    const s = ord.scene;

    const d = ord.getData('ordData') || {};

    const x = ord.x, y = ord.y;

    const now = s?.time?.now ?? 0;



    shot.getData?.('fins')?.destroy?.();

    shot.destroy();

    ord.destroy();



    if (!s) return;

    if (now - (s.ordnanceLastHitAt || 0) <= 1850) s.ordnanceChain = (s.ordnanceChain || 0) + 1;

    else s.ordnanceChain = 1;

    s.ordnanceLastHitAt = now;

    s.ordnanceIntercepts = (s.ordnanceIntercepts || 0) + 1;



    const pts = interceptScore(d.kind, s.ordnanceChain);

    const blastTier = Math.min(3, (d.blastTier || 0) + (s.ordnanceChain >= 5 ? 2 : s.ordnanceChain >= 3 ? 1 : 0));

    s.score = (s.score || 0) + pts;

    s.updateHighScoreText?.();

    spawnMissileBlast(s, x, y, blastTier);

    showOrdnancePay(s, x, y, pts, blastTier);

  }



  function tick(s) {

    const now = s.time.now, boss = s.boss;

    if (!s.isDogShipWave && boss?.active && boss.visible && boss.body?.enable && boss.getData('motionAt') != null) {

      const p = motion(s.wave, (now - boss.getData('motionAt')) / 1000);

      boss.setPosition(p.x, p.y);

    }

    const trail = s.bossTrails;

    if (!trail) return;

    trail.clear();

    if (boss?.active && boss.visible && now < (boss.getData('chargeUntil') || 0)) {

      trail.lineStyle(2, 0xffcd78, 0.9)

        .strokeCircle(boss.x - 32, boss.y + 28, 10)

        .strokeCircle(boss.x + 32, boss.y + 28, 10);

    }

    if (!s.ordnance) return;

    for (const b of s.ordnance.getChildren().slice()) {

      const m = b.getData('ordData');

      if (!b.active || !m) continue;

      if (b.x < -80 || b.x > 880 || b.y < -110 || b.y > 680) { b.destroy(); continue; }

      const age = (now - m.born) / 1000;

      if (age > 8.5) { b.destroy(); continue; }



      // Cold-launch pod drop before main booster ignition!

      if (!m.ignited) {

        if (now < (m.coldUntil || 0)) {

          b.setVelocity(m.coldVx * 0.96, m.coldVy + 0.8);

          trail.lineStyle(1.5, 0xaad8ff, 0.45).strokeCircle(b.x, b.y, 6);

          continue;

        }

        m.ignited = true;

        m.born = now;

        g.CATTY_ARCADE?.impact(s, b.x, b.y - 6, false);

      }



      // Two-stage subdivision trigger for (a) dumbToHome & (b) homeToDumb

      if (m.splitAt && now >= m.splitAt) {

        subdivideCarrier(s, b, m);

        continue;

      }



      if (m.kind === 'scud') {

        if (s.player?.active) {

          const want = Math.atan2(s.player.y - b.y, s.player.x - b.x);

          let diff = Math.atan2(Math.sin(want - m.angle), Math.cos(want - m.angle));

          m.angle += Math.max(-0.0055, Math.min(0.0055, diff));

        }

        b.setVelocity(Math.cos(m.angle) * m.speed, Math.sin(m.angle) * m.speed).setRotation(m.angle + Math.PI / 2);

      } else {

        const flightAge = Math.max(0, (now - m.born) / 1000);

        if (m.guide > 0 && flightAge < m.guide && m.turn > 0 && s.player?.active && b.y < s.player.y - 105) {

          const target = Math.atan2(s.player.y - b.y, m.targetX - b.x);

          const diff = Math.atan2(Math.sin(target - m.angle), Math.cos(target - m.angle));

          m.angle += Math.max(-m.turn / 60, Math.min(m.turn / 60, diff));

        }

        const weave = (m.tier >= 3 || m.kind === 'splitHome') ? Math.sin(flightAge * 7 + m.born) * 0.08 : 0;

        const angle = m.angle + weave;

        const speed = m.speed * Math.min(1.26, 0.82 + flightAge * 0.24);

        b.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed).setRotation(angle + Math.PI / 2);

      }



      if (!m.trail.length || now - m.trail[m.trail.length - 1].t >= 45) m.trail.push({ x: b.x, y: b.y, t: now });

      if (m.trail.length > 8) m.trail.shift();

      const trailCol = (m.kind === 'dumbToHome' || m.kind === 'splitHome') ? 0x6ce8ff

        : (m.kind === 'homeToDumb' || m.kind === 'splitDumb') ? 0xff9a4d

        : m.kind === 'scud' ? 0x99ccff : 0xf8bb76;

      for (let i = 1; i < m.trail.length; i++) {

        const q = m.trail[i - 1], p = m.trail[i];

        trail.lineStyle(1 + i / 5, trailCol, 0.14 + i / 22).lineBetween(q.x, q.y, p.x, p.y);

      }

    }

  }



  function selfCheck() {

    const e = [];

    if (hulls.length !== 8 || species.length !== 6) e.push('roster');

    for (let w = 1; w <= 50; w++) {

      for (let t = 0; t < 30; t += 0.2) {

        const p = motion(w, t);

        if (!Number.isFinite(p.x + p.y) || p.x < 145 || p.x > 655 || p.y < 90 || p.y > 205) e.push('motion bounds');

      }

      const p = missileSpec(w);

      if (p.count > 5 || p.speed > 156 || p.guide > 1.15 || p.turn > 0.23) e.push('missile limits');

      if (w < 24 && bomberRate(w) !== 0) e.push('early bomber missile');

    }

    if (!(bomberRate(24) > 0 && bomberRate(25) < 0.08 && bomberRate(50) > bomberRate(25) && bomberRate(50) <= 0.22)) {

      e.push('bomber ramp');

    }

    const aSpec = subdivideSpec('dumbToHome', 26);

    const bSpec = subdivideSpec('homeToDumb', 26);

    if (aSpec.stage1Turn !== 0 || !(aSpec.splitTurn > 0)) e.push('subdivide a');

    if (!(bSpec.stage1Turn > 0) || bSpec.splitTurn !== 0) e.push('subdivide b');

    if (interceptScore('splitHome', 1) !== 150 || interceptScore('boss', 1) !== 250 ||

        interceptScore('dumbToHome', 1) !== 400 || interceptScore('dumbToHome', 3) !== 500) {

      e.push('intercept score');

    }

    if (missileSpec(1).count >= missileSpec(36).count || missileSpec(1).every <= missileSpec(36).every) e.push('progression');

    return e;

  }



  g.CATTY_BOSSES = {

    VERSION, species, hulls, motion, missileSpec, subdivideSpec, bomberRate, interceptScore,

    buildArt, boot, prepare, start, fire, tick,

    spawnSubdividingMissile, subdivideCarrier, maybeBomberMissile, spawnScud,

    clearBossOrdnance, canHitOrdnance, hitOrdnance, selfCheck

  };

})(typeof window !== 'undefined' ? window : globalThis);

