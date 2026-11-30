// Catty v5.55 — Dual 8-Style Cycling Shot-Weapon & Missile-Weapon Arsenals + Rock-Paper-Scissors Matchups.
// 100% original in-fiction weapon names, procedural geometry, and 2000s arcade projectile/DSP choreography.
(function (g) {
  'use strict';
  const VERSION = '5.55';
  const CYCLE_MS = 1350;
  const TAU = Math.PI * 2;

  // 8 Player Shot-Weapon Styles (Space / 1-finger touch, cycled by 'T' capsule, scaled by W0..W8 & F0..F8)
  const SHOT_STYLES = [
    {
      id: 'crimsonFan', idx: 0, name: 'CRIMSON FAN', color: 0xff3b5c, hex: '#ff5c77',
      frame: 0, bezel: 'octagon', glyph: 'fan', sfx: 'sfx_vulcan',
      strong: 'aerial', weak: 'boss', strongMsg: 'SWARM MULCH!', weakMsg: 'PAINT SCRATCH!'
    },
    {
      id: 'cobaltLance', idx: 1, name: 'COBALT LANCE', color: 0x2ea8ff, hex: '#5cc4ff',
      frame: 1, bezel: 'diamond', glyph: 'rails', sfx: 'sfx_laser',
      strong: 'boss', weak: 'aerial', strongMsg: 'CAN-OPENER!', weakMsg: 'SLIPSTREAMED!'
    },
    {
      id: 'jadeRipple', idx: 2, name: 'JADE RIPPLE', color: 0x1ee696, hex: '#4ff5b2',
      frame: 2, bezel: 'stadium', glyph: 'waves', sfx: 'sfx_ripple',
      strong: 'miniboss', weak: 'boss', strongMsg: 'ESCORT SHREDDER!', weakMsg: 'HULL DEFLECT!'
    },
    {
      id: 'roseRibbon', idx: 3, name: 'ROSE RIBBON', color: 0xff2ea6, hex: '#ff66c4',
      frame: 3, bezel: 'shield', glyph: 'ribbon', sfx: 'sfx_pink_whip',
      strong: 'boss', weak: 'miniboss', strongMsg: 'PLASMA CARVE!', weakMsg: 'GROUNDED OUT!'
    },
    {
      id: 'orchidFork', idx: 4, name: 'ORCHID FORK', color: 0xe44dff, hex: '#ee80ff',
      frame: 4, bezel: 'hex', glyph: 'bolt', sfx: 'sfx_pink_fork',
      strong: 'aerial', weak: 'miniboss', strongMsg: 'CHAIN FRY!', weakMsg: 'FARADAY CAGE!'
    },
    {
      id: 'fuchsiaCoil', idx: 5, name: 'FUCHSIA COIL', color: 0xff1cd8, hex: '#ff6be6',
      frame: 5, bezel: 'star', glyph: 'helix', sfx: 'sfx_pink_coil',
      strong: 'miniboss', weak: 'aerial', strongMsg: 'TESLA CRUSH!', weakMsg: 'OVER-COILED!'
    },
    {
      id: 'amberLoom', idx: 6, name: 'AMBER LOOM', color: 0xffb82e, hex: '#ffd166',
      frame: 6, bezel: 'crest', glyph: 'loom', sfx: 'sfx_loom',
      strong: 'aerial', weak: 'boss', strongMsg: 'LOOM SWEEP!', weakMsg: 'BOUNCED OFF!'
    },
    {
      id: 'violetGyre', idx: 7, name: 'VIOLET GYRE', color: 0x9e4bff, hex: '#bc85ff',
      frame: 7, bezel: 'ring', glyph: 'gyre', sfx: 'sfx_gyre',
      strong: 'miniboss', weak: 'aerial', strongMsg: 'GYRE SAW!', weakMsg: 'TOO NIMBLE!'
    }
  ];

  // 8 Player Missile-Weapon Styles (X / 2-finger touch, cycled by 'G' capsule, scaled by H0..H8 & F0..F8)
  const MISSILE_STYLES = [
    {
      id: 'scarletHound', idx: 0, name: 'SCARLET HOUND', color: 0xff4438, hex: '#ff6b61',
      frame: 8, bezel: 'warOct', glyph: 'fang', sfx: 'sfx_msl_hound',
      strong: 'aerial', weak: 'boss', strongMsg: 'HOUND PACK!', weakMsg: 'ARMOR FLEA!'
    },
    {
      id: 'sapphireTorpedo', idx: 1, name: 'SAPPHIRE TORPEDO', color: 0x2892ff, hex: '#5cb0ff',
      frame: 9, bezel: 'warFin', glyph: 'torpedo', sfx: 'sfx_msl_torpedo',
      strong: 'boss', weak: 'aerial', strongMsg: 'KEEL BREAKER!', weakMsg: 'TOO HEAVY!'
    },
    {
      id: 'verdantMortar', idx: 2, name: 'VERDANT MORTAR', color: 0x22e08a, hex: '#57f2ab',
      frame: 10, bezel: 'warDome', glyph: 'sonar', sfx: 'sfx_msl_mortar',
      strong: 'miniboss', weak: 'boss', strongMsg: 'SONAR QUASH!', weakMsg: 'DAMPENED!'
    },
    {
      id: 'roseLash', idx: 3, name: 'ROSE LASH SEEKER', color: 0xff33ad, hex: '#ff6ec5',
      frame: 11, bezel: 'warWing', glyph: 'whipMsl', sfx: 'sfx_msl_pink',
      strong: 'boss', weak: 'miniboss', strongMsg: 'LASH SEEKER!', weakMsg: 'INSULATED!'
    },
    {
      id: 'orchidMirv', idx: 4, name: 'ORCHID ARC MIRV', color: 0xe052ff, hex: '#eb85ff',
      frame: 12, bezel: 'warPod', glyph: 'mirvBolt', sfx: 'sfx_msl_pink',
      strong: 'aerial', weak: 'miniboss', strongMsg: 'ARC MIRV!', weakMsg: 'GROUNDED!'
    },
    {
      id: 'fuchsiaSwarm', idx: 5, name: 'FUCHSIA SWARM', color: 0xff20dc, hex: '#ff70e8',
      frame: 13, bezel: 'warCrown', glyph: 'orbPair', sfx: 'sfx_msl_pink',
      strong: 'miniboss', weak: 'aerial', strongMsg: 'PLASMA TWIN!', weakMsg: 'SLIPPED BY!'
    },
    {
      id: 'topazNet', idx: 6, name: 'TOPAZ NET', color: 0xffbf2e, hex: '#ffd56b',
      frame: 14, bezel: 'warHex', glyph: 'trigon', sfx: 'sfx_msl_net',
      strong: 'aerial', weak: 'boss', strongMsg: 'LASER SNARE!', weakMsg: 'TINSEL NET!'
    },
    {
      id: 'indigoPendulum', idx: 7, name: 'INDIGO PENDULUM', color: 0x9048ff, hex: '#b585ff',
      frame: 15, bezel: 'warCrescent', glyph: 'infinity', sfx: 'sfx_msl_pendulum',
      strong: 'miniboss', weak: 'aerial', strongMsg: 'FLANK SCYTHE!', weakMsg: 'WIDE SWING!'
    }
  ];

  function boot(scene) {
    if (typeof scene.shotStyle !== 'number') scene.shotStyle = 0;
    if (typeof scene.missileStyle !== 'number') scene.missileStyle = 0;
    scene.arsenalFx = scene.add.graphics().setDepth(11);
    scene.arsenalTopFx = scene.add.graphics().setDepth(115);
    scene._arsenalSeq = 0;
    scene._rpsLastCallAt = 0;
    scene._rpsLastSfxAt = 0;
    scene._arsenalRings = [];
  }

  function shotSpec(scene) {
    return SHOT_STYLES[((scene?.shotStyle | 0) % 8 + 8) % 8];
  }

  function missileSpec(scene) {
    return MISSILE_STYLES[((scene?.missileStyle | 0) % 8 + 8) % 8];
  }

  function shotColor(scene) {
    return shotSpec(scene).color;
  }

  function missileColor(scene) {
    return missileSpec(scene).color;
  }

  function playCue(scene, key, fallbackKey, throttleMs, stampProp) {
    if (!scene || !scene.sound) return;
    const now = scene.time ? scene.time.now : 0;
    if (throttleMs && stampProp) {
      if (now - (scene[stampProp] || 0) < throttleMs) return;
      scene[stampProp] = now;
    }
    const useKey = (scene.cache && scene.cache.audio && scene.cache.audio.exists(key)) ? key : fallbackKey;
    if (useKey) {
      try { scene.sound.play(useKey); } catch (_) {}
    }
  }

  // Acquire nearest valid combat targets across Aerials, Mini-Bosses, Wave Bosses, Ground Works & Navy Boats
  function gatherMissileTargets(scene, preferClass) {
    const px = scene.player ? scene.player.x : 400;
    const py = scene.player ? scene.player.y : 470;
    const out = [];
    const scoreTarget = (obj, baseBias) => {
      const d = Math.hypot(obj.x - px, obj.y - py);
      const flare = (obj.getData && obj.getData('job') === 'flare') ? 0.18 : 1.0;
      return d * flare * baseBias;
    };
    if (scene.enemies) {
      scene.enemies.getChildren().forEach(e => {
        if (!e.active || e.y < -20 || e.y > 590) return;
        const isMini = !!e.getData('isMiniBoss');
        const bias = preferClass === (isMini ? 'miniboss' : 'aerial') ? 0.62 : 0.92;
        out.push({ obj: e, weight: scoreTarget(e, bias) });
      });
    }
    if (scene.boss && scene.boss.active && scene.boss.visible && scene.boss.body?.enable) {
      const bias = preferClass === 'boss' ? 0.55 : 0.88;
      out.push({ obj: scene.boss, weight: scoreTarget(scene.boss, bias) });
    }
    if (scene.bossMice) {
      scene.bossMice.getChildren().forEach(m => {
        if (m.active && m.visible) out.push({ obj: m, weight: scoreTarget(m, 0.78) });
      });
    }
    if (scene.groundTargets) {
      scene.groundTargets.getChildren().forEach(gt => {
        if (!gt.active || gt.y < 0 || gt.y > 585) return;
        const boatBias = gt.getData('boat') ? 0.72 : 1.0;
        out.push({ obj: gt, weight: scoreTarget(gt, boatBias) });
      });
    }
    out.sort((a, b) => a.weight - b.weight);
    return out.map(e => e.obj);
  }

  function nearestAheadTarget(scene, x, y, maxDist) {
    let best = null, bestD = maxDist || 360;
    const check = obj => {
      if (!obj || !obj.active || !obj.visible || obj.y > y + 36 || obj.y < -16) return;
      const d = Math.hypot(obj.x - x, obj.y - y);
      if (d < bestD) { bestD = d; best = obj; }
    };
    scene.enemies?.getChildren().forEach(check);
    if (scene.boss?.active && scene.boss.visible && scene.boss.body?.enable) check(scene.boss);
    scene.bossMice?.getChildren().forEach(check);
    return best;
  }

  function makeBullet(scene, x, y, frame, scale, hitRadius, isMissile, spec, dmgBase) {
    const hasSheet = scene.textures && scene.textures.exists('catty-arsenal-shots');
    const b = hasSheet
      ? scene.bullets.create(x, y, 'catty-arsenal-shots', frame)
      : scene.bullets.create(x, y, 'bullet');
    if (!b || !b.body) return null;
    b.setData('arcadePlayer', true);
    b.setData('customArsenal', true);
    b.setData('arsenalDomain', isMissile ? 'missile' : 'shot');
    b.setData('styleIdx', spec.idx);
    b.setData('styleId', spec.id);
    b.setData('bornAt', scene.time.now);
    b.setData('baseDmg', dmgBase || 1.0);
    b.isHoming = !!isMissile;         // preserves boat-sinking authority in hitGroundTarget!
    b.customMissile = !!isMissile;    // lets CATTY_WEAPONS.tick drive custom guidance instead of legacy moveToObject
    b.setDepth(isMissile ? 12 : 10).setScale(scale).clearTint().setAlpha(1);
    if (hasSheet) {
      const r = Math.max(4, hitRadius / Math.max(0.25, scale));
      b.body.setCircle(r, 32 - r, 32 - r);
    } else {
      b.setTint(spec.color);
    }
    return b;
  }

  function orientToVelocity(b) {
    if (!b || !b.body) return;
    const vx = b.body.velocity.x, vy = b.body.velocity.y;
    if (vx * vx + vy * vy > 4) {
      // Sprites in catty-arsenal-shots point UP (0, -1), which is -90 deg in Phaser world angles
      b.setAngle(Math.atan2(vy, vx) * 180 / Math.PI + 90);
    }
  }

  // ---------------- 8 SHOT-WEAPON DISCHARGE PATTERNS ----------------

  function fireShot(scene, burstCount) {
    if (!scene?.player?.active) return;
    const spec = shotSpec(scene);
    const W = Math.max(0, Math.min(9, scene.wideShotLevel | 0));
    const F = Math.max(0, Math.min(8, scene.fireRateLevel | 0));
    const px = scene.player.x, py = scene.player.y - 34;
    const now = scene.time.now;

    playCue(scene, spec.sfx, 'shootSound', 52, 'lastShotSound');

    const pellets = Math.max(1, Math.min(burstCount | 0, W >= 6 ? 2 : 3));
    for (let k = 0; k < pellets; k++) {
      const y0 = py - k * 16;
      const seq = ++scene._arsenalSeq;

      if (spec.id === 'crimsonFan') {
        // 0. Crimson Fan: Ruby-gold wide vulcan curtain + wingtip cross-tracers at W>=4
        const n = 1 + W;
        const step = 8.5 + Math.min(W, 4) * 0.6;
        for (let i = 0; i < n; i++) {
          const deg = -90 + (i - (n - 1) / 2) * step;
          const b = makeBullet(scene, px, y0, 0, 0.50, 7, false, spec, 1.0);
          if (!b) continue;
          scene.physics.velocityFromAngle(deg, 640 + F * 14, b.body.velocity);
          b.setAngle(deg + 90);
        }
      } else if (spec.id === 'cobaltLance') {
        // 1. Cobalt Lance: Collimated high-velocity parallel sapphire prism rails
        const lanes = Math.min(5, 1 + Math.floor((W + 1) / 2));
        const dmg = (1 + W * 0.32) / lanes * 1.15;
        for (let i = 0; i < lanes; i++) {
          const offX = (i - (lanes - 1) / 2) * 13;
          const b = makeBullet(scene, px + offX, y0 - (i === Math.floor(lanes / 2) ? 6 : 0), 1, 0.56, 7, false, spec, dmg);
          if (!b) continue;
          b.setVelocity(0, -(780 + F * 18));
          b.setAngle(0);
          b.setData('motion', 'lance');
        }
      } else if (spec.id === 'jadeRipple') {
        // 2. Jade Ripple: Constructive-interference counter-phased acoustic wave crescents
        const pairs = 1 + Math.floor(W / 2);
        const dmg = (1 + W * 0.28) / (pairs * 2 - (W === 0 ? 1 : 0)) * 1.12;
        if (W === 0) {
          const b = makeBullet(scene, px, y0, 2, 0.56, 9, false, spec, 1.05);
          if (b) {
            b.setVelocity(0, -560);
            b.setData('motion', 'ripple').setData('x0', px).setData('amp', 22).setData('phase', seq * 0.9);
          }
        } else {
          for (let p = 0; p < pairs; p++) {
            for (const sgn of [-1, 1]) {
              const b = makeBullet(scene, px + sgn * p * 12, y0, 2, 0.54 + p * 0.04, 9, false, spec, dmg);
              if (!b) continue;
              b.setVelocity(sgn * p * 18, -(555 + F * 12));
              b.setData('motion', 'ripple')
               .setData('x0', px + sgn * p * 14)
               .setData('amp', 18 + p * 9 + W * 1.5)
               .setData('phase', (sgn > 0 ? 0 : Math.PI) + p * 0.7 + seq * 0.45);
            }
          }
        }
      } else if (spec.id === 'roseRibbon') {
        // 3. Rose Ribbon (Pink Electric I): Linked continuous bending plasma-whip nodes
        const strands = W >= 6 ? 3 : W >= 2 ? 2 : 1;
        const dmg = (1 + W * 0.34) / strands * 1.15;
        for (let s = 0; s < strands; s++) {
          const lane = s - (strands - 1) / 2;
          const b = makeBullet(scene, px + lane * 14, y0, 3, 0.52 + Math.min(W, 6) * 0.025, 9, false, spec, dmg);
          if (!b) continue;
          b.setVelocity(lane * 55, -(610 + F * 14));
          b.setData('motion', 'ribbon').setData('strand', s).setData('seq', seq);
          orientToVelocity(b);
        }
      } else if (spec.id === 'orchidFork') {
        // 4. Orchid Fork (Pink Electric II): Stepped-leader zig-zag lightning + on-hit chain fork!
        const bolts = Math.min(5, 1 + Math.floor((W + 1) / 2));
        const dmg = (1 + W * 0.28) / bolts * 1.05;
        for (let i = 0; i < bolts; i++) {
          const lane = i - (bolts - 1) / 2;
          const zig = ((seq + i) % 2 === 0 ? 1 : -1);
          const b = makeBullet(scene, px + lane * 15, y0, 4, 0.52, 8, false, spec, dmg);
          if (!b) continue;
          b.setVelocity(zig * 165 + lane * 38, -(620 + F * 14));
          b.setData('motion', 'fork')
           .setData('zig', zig)
           .setData('nextStepAt', now + 52)
           .setData('prevX', b.x).setData('prevY', b.y)
           .setData('forksLeft', 1 + Math.floor(W / 4));
          orientToVelocity(b);
        }
      } else if (spec.id === 'fuchsiaCoil') {
        // 5. Fuchsia Coil (Pink Electric III): Braided counter-rotating double helix + center ball-lightning plasmoid
        const dmg = (1 + W * 0.26) / 2.4;
        for (const sgn of [-1, 1]) {
          const b = makeBullet(scene, px + sgn * 10, y0, 5, 0.46, 8, false, spec, dmg);
          if (!b) continue;
          b.setVelocity(0, -(590 + F * 12));
          b.setData('motion', 'coil').setData('x0', px).setData('sgn', sgn)
           .setData('amp', 16 + W * 2.4).setData('seq', seq);
        }
        if (W >= 2 && seq % 2 === 0) {
          const core = makeBullet(scene, px, y0 - 4, 5, 0.64, 11, false, spec, dmg * 1.35);
          if (core) {
            core.setVelocity(0, -(470 + F * 10));
            core.setData('motion', 'plasmoid');
          }
        }
      } else if (spec.id === 'amberLoom') {
        // 6. Amber Loom: Rising weaver spindles plucking taut cross-thread golden harp rungs!
        const pairs = Math.min(3, 1 + Math.floor(W / 3));
        const dmg = (1 + W * 0.30) / (pairs * 2);
        for (let p = 0; p < pairs; p++) {
          const span = 18 + p * 18 + W * 2.2;
          let leftB = null;
          for (const sgn of [-1, 1]) {
            const b = makeBullet(scene, px + sgn * span * 0.45, y0, 6, 0.50, 8, false, spec, dmg);
            if (!b) continue;
            b.setVelocity(sgn * 42, -(575 + F * 12));
            b.setData('motion', 'loom').setData('targetX', px + sgn * span).setData('nextPluckAt', now + 115);
            if (sgn < 0) leftB = b;
            else if (leftB) b.setData('loomMate', leftB);
          }
        }
      } else if (spec.id === 'violetGyre') {
        // 7. Violet Gyre: Forward-marching epicycloid spirograph chakram loops
        const rings = Math.min(4, 1 + Math.floor((W + 1) / 2));
        const dmg = (1 + W * 0.30) / rings * 1.1;
        for (let i = 0; i < rings; i++) {
          const lane = i - (rings - 1) / 2;
          const b = makeBullet(scene, px + lane * 18, y0, 7, 0.54, 10, false, spec, dmg);
          if (!b) continue;
          b.setVelocity(0, -(500 + F * 12));
          b.setData('motion', 'gyre')
           .setData('cx', px + lane * 24)
           .setData('cy', y0)
           .setData('vx', lane * 26)
           .setData('vy', -(480 + F * 12))
           .setData('rad', 14 + W * 1.8)
           .setData('omega', (i % 2 === 0 ? 1 : -1) * 0.015)
           .setData('theta0', seq * 0.8 + i * 1.57);
        }
      }
    }
  }

  // ---------------- 8 PLAYER MISSILE-WEAPON DISCHARGE PATTERNS ----------------

  function fireMissile(scene, now) {
    if (!scene?.player?.active) return;
    const spec = missileSpec(scene);
    const H = Math.max(0, Math.min(9, scene.homingMissileLevel | 0));
    const px = scene.player.x, py = scene.player.y - 26;
    const targets = gatherMissileTargets(scene, spec.strong);
    const count = Math.min(9, 1 + Math.floor((H + 1) * 0.85));
    const pickTarget = i => targets.length ? targets[i % targets.length] : null;

    playCue(scene, spec.sfx, 'shootSound', 80, '_lastMslSfx');

    if (spec.id === 'scarletHound') {
      // 0. Scarlet Hound: Agile pack-pursuers from alternating wing pylons
      for (let i = 0; i < count; i++) {
        const sgn = i % 2 === 0 ? -1 : 1;
        const rank = Math.floor(i / 2);
        const b = makeBullet(scene, px + sgn * (16 + rank * 7), py + rank * 4, 8, 0.56, 9, true, spec, 1.25);
        if (!b) continue;
        b.target = pickTarget(i);
        b.setVelocity(sgn * (75 + rank * 24), -310);
        b.setData('msl', 'hound').setData('speed', 450 + H * 16).setData('turn', 0.14);
        orientToVelocity(b);
      }
    } else if (spec.id === 'sapphireTorpedo') {
      // 1. Sapphire Torpedo: Cold-launch pneumatic drop -> delayed Mach booster ignition!
      const torps = Math.max(1, Math.min(4, 1 + Math.floor(H / 2)));
      const dmg = 1.85 + H * 0.18;
      for (let i = 0; i < torps; i++) {
        const lane = i - (torps - 1) / 2;
        const b = makeBullet(scene, px + lane * 18, py + 8, 9, 0.64, 10, true, spec, dmg);
        if (!b) continue;
        b.target = pickTarget(i);
        b.setVelocity(lane * 68, 54); // pneumatic cold drop before booster ignites!
        b.setAngle(0);
        b.setData('msl', 'torpedo').setData('igniteAt', now + 155 + i * 28).setData('ignited', false);
      }
    } else if (spec.id === 'verdantMortar') {
      // 2. Verdant Mortar: Sonar shells detonating into expanding emerald shock-ripples!
      const shells = Math.max(1, Math.min(4, 1 + Math.floor((H + 1) / 3)));
      for (let i = 0; i < shells; i++) {
        const lane = i - (shells - 1) / 2;
        const b = makeBullet(scene, px + lane * 16, py, 10, 0.58, 10, true, spec, 1.35);
        if (!b) continue;
        b.target = pickTarget(i);
        b.setVelocity(lane * 60, -340);
        b.setData('msl', 'mortar').setData('fuseAt', now + 680).setData('ripplePow', 1.0 + H * 0.12);
        orientToVelocity(b);
      }
    } else if (spec.id === 'roseLash') {
      // 3. Rose Lash Seeker (Pink Electric Missile I): Corkscrewing hot-pink whip-tailed seekers
      for (let i = 0; i < count; i++) {
        const sgn = i % 2 === 0 ? -1 : 1;
        const b = makeBullet(scene, px + sgn * 14, py, 11, 0.58, 9, true, spec, 1.35);
        if (!b) continue;
        b.target = pickTarget(i);
        b.setVelocity(sgn * 110, -330);
        b.setData('msl', 'roseLash').setData('trail', [{ x: b.x, y: b.y }]).setData('phase', i * 1.7);
        orientToVelocity(b);
      }
    } else if (spec.id === 'orchidMirv') {
      // 4. Orchid Arc MIRV (Pink Electric Missile II): Subdivides mid-air into 3 stepped-arc sub-seekers!
      const buses = Math.max(1, Math.min(3, 1 + Math.floor(H / 3)));
      for (let i = 0; i < buses; i++) {
        const lane = i - (buses - 1) / 2;
        const b = makeBullet(scene, px + lane * 20, py, 12, 0.62, 10, true, spec, 1.3);
        if (!b) continue;
        b.target = pickTarget(i);
        b.setVelocity(lane * 55, -330);
        b.setData('msl', 'orchidBus').setData('splitAt', now + 225 + i * 35).setData('subCount', 3);
        orientToVelocity(b);
      }
    } else if (spec.id === 'fuchsiaSwarm') {
      // 5. Fuchsia Swarm (Pink Electric Missile III): Binary orbiting ball-lightning constellations
      const pairs = Math.max(1, Math.min(3, 1 + Math.floor(H / 3)));
      for (let p = 0; p < pairs; p++) {
        const lane = p - (pairs - 1) / 2;
        const tgt = pickTarget(p);
        let first = null;
        for (const sgn of [-1, 1]) {
          const b = makeBullet(scene, px + lane * 22 + sgn * 10, py, 13, 0.52, 9, true, spec, 1.15);
          if (!b) continue;
          b.target = tgt;
          b.setVelocity(lane * 40, -340);
          b.setData('msl', 'fuchsiaOrb')
           .setData('cx', px + lane * 22).setData('cy', py)
           .setData('sgn', sgn).setData('phase', p * 1.1);
          if (sgn < 0) first = b;
          else if (first) b.setData('orbMate', first);
        }
      }
    } else if (spec.id === 'topazNet') {
      // 6. Topaz Net: Hovering astrolabe star-drones triangulating golden laser-polygon nets!
      const drones = Math.max(2, Math.min(5, 2 + Math.floor(H / 2)));
      for (let i = 0; i < drones; i++) {
        const ang = -Math.PI / 2 + (i - (drones - 1) / 2) * 0.42;
        const b = makeBullet(scene, px, py, 14, 0.56, 10, true, spec, 1.25);
        if (!b) continue;
        b.target = pickTarget(i);
        b.setVelocity(Math.cos(ang) * 290, Math.sin(ang) * 290);
        b.setData('msl', 'topazDrone')
         .setData('hoverAt', now + 250 + (i % 2) * 60)
         .setData('diveAt', now + 1050 + i * 70)
         .setData('nextZapAt', now + 340);
      }
    } else if (spec.id === 'indigoPendulum') {
      // 7. Indigo Pendulum: Wide figure-eight flanking crescent boomerang gyres!
      const pairs = Math.max(1, Math.min(3, 1 + Math.floor(H / 3)));
      for (let p = 0; p < pairs; p++) {
        for (const sgn of [-1, 1]) {
          if (H === 0 && sgn > 0) continue;
          const b = makeBullet(scene, px + sgn * 16, py, 15, 0.58, 10, true, spec, 1.35);
          if (!b) continue;
          b.target = pickTarget(p + (sgn > 0 ? 1 : 0));
          b.setVelocity(sgn * 260, -280);
          b.setData('msl', 'pendulum').setData('sgn', sgn).setData('rank', p);
          orientToVelocity(b);
        }
      }
    }

    const baseGap = typeof scene.fireInterval === 'function' ? scene.fireInterval() : 220;
    const styleMul = spec.id === 'sapphireTorpedo' ? 1.25 : spec.id === 'topazNet' ? 1.3 : 1.05;
    scene.lastMissile = now + baseGap * styleMul;
  }

  function steerToward(b, tx, ty, speed, turnRate) {
    const cur = Math.atan2(b.body.velocity.y, b.body.velocity.x);
    const want = Math.atan2(ty - b.y, tx - b.x);
    let diff = want - cur;
    while (diff > Math.PI) diff -= TAU;
    while (diff < -Math.PI) diff += TAU;
    const next = cur + Math.max(-turnRate, Math.min(turnRate, diff));
    b.setVelocity(Math.cos(next) * speed, Math.sin(next) * speed);
    orientToVelocity(b);
  }

  function detonateMortarRipples(scene, x, y, power) {
    scene._arsenalRings.push({ x, y, born: scene.time.now, maxR: 68 * Math.min(1.45, power), color: 0x22e08a, hitIds: {} });
    playCue(scene, 'sfx_blast_t0', 'enemyExplosionSound', 90, '_lastMortarPop');
  }

  // Damage an enemy or boss gently from secondary field manifestations (Loom harp rungs, Mortar sonar ripples, Topaz laser net)
  function applyFieldPulse(scene, target, dmg, styleSpec, isBoss) {
    if (!target || !target.active) return;
    if (isBoss) {
      if (scene.bossShields > 0) return;
      target.health -= dmg;
      if (target.health <= 0 && typeof scene.hitBoss === 'function') {
        const probe = makeBullet(scene, target.x, target.y, styleSpec.frame, 0.3, 4, true, styleSpec, 0.1);
        if (probe) scene.hitBoss(target, probe);
      }
      return;
    }
    target.health -= dmg;
    if (target.health <= 0 && typeof scene.hitEnemy === 'function') {
      const probe = makeBullet(scene, target.x, target.y, styleSpec.frame, 0.3, 4, false, styleSpec, 0.1);
      if (probe) scene.hitEnemy(probe, target);
    } else {
      target.setTint(styleSpec.color);
      scene.time.delayedCall(65, () => {
        if (!target.active) return;
        const bt = target.getData('baseTint');
        bt ? target.setTint(bt) : target.clearTint();
      });
    }
  }

  // Per-frame choreography & vector FX renderer for all 16 Shot & Missile manifestations
  function tick(scene, now) {
    if (!scene?.arsenalFx) return;
    const fx = scene.arsenalFx;
    const topFx = scene.arsenalTopFx;
    fx.clear();
    topFx.clear();

    const ribbonGroups = [[], [], []];
    const topazDrones = [];

    scene.bullets.getChildren().slice().forEach(b => {
      if (!b.active || !b.body || !b.getData('customArsenal')) return;
      const age = Math.max(0, now - (b.getData('bornAt') || now));
      const motion = b.getData('motion');
      const msl = b.getData('msl');

      // ---- SHOT CHOREOGRAPHIES ----
      if (motion === 'lance') {
        fx.lineStyle(3, 0x2ea8ff, 0.42).lineBetween(b.x, b.y + 8, b.x, Math.min(scene.player.y - 18, b.y + 54));
        fx.lineStyle(1.4, 0xffffff, 0.75).lineBetween(b.x, b.y + 4, b.x, Math.min(scene.player.y - 20, b.y + 34));
      } else if (motion === 'ripple') {
        const x0 = b.getData('x0'), amp = b.getData('amp'), ph = b.getData('phase');
        const wave = Math.sin(age * 0.015 + ph);
        b.x = x0 + wave * amp;
        const pulse = 0.48 + 0.16 * (0.5 + 0.5 * Math.cos(age * 0.022 + ph));
        b.setScale(pulse * 1.35, pulse);
        b.setAngle(wave * 18);
        fx.lineStyle(1.6, 0x1ee696, 0.36).strokeEllipse(b.x, b.y + 10, 26 * pulse * 2, 10);
      } else if (motion === 'ribbon') {
        const tgt = nearestAheadTarget(scene, b.x, b.y, 290);
        if (tgt) {
          const dx = Math.max(-180, Math.min(180, (tgt.x - b.x) * 3.1));
          b.body.velocity.x = b.body.velocity.x * 0.84 + dx * 0.16;
        } else {
          b.body.velocity.x += Math.sin(age * 0.018 + b.getData('strand')) * 14;
        }
        orientToVelocity(b);
        const st = b.getData('strand') || 0;
        if (ribbonGroups[st]) ribbonGroups[st].push(b);
      } else if (motion === 'fork') {
        const px0 = b.getData('prevX'), py0 = b.getData('prevY');
        fx.lineStyle(3.2, 0xe44dff, 0.55).lineBetween(px0, py0, b.x, b.y);
        fx.lineStyle(1.3, 0xffffff, 0.9).lineBetween(px0, py0, b.x, b.y);
        if (now >= b.getData('nextStepAt')) {
          const zig = -b.getData('zig');
          b.setData('zig', zig).setData('nextStepAt', now + 48).setData('prevX', b.x).setData('prevY', b.y);
          const tgt = nearestAheadTarget(scene, b.x, b.y, 240);
          const bias = tgt ? Math.sign(tgt.x - b.x) * 55 : 0;
          b.body.velocity.x = zig * 175 + bias;
          orientToVelocity(b);
        }
      } else if (motion === 'coil') {
        const x0 = b.getData('x0'), sgn = b.getData('sgn'), amp = b.getData('amp'), seq = b.getData('seq');
        const ox = Math.sin(age * 0.021 + seq * 0.6) * amp * sgn;
        b.x = x0 + ox;
        b.setAngle(age * 0.35 * sgn);
        if (sgn > 0) {
          fx.lineStyle(1.6, 0xff5ce8, 0.52).lineBetween(x0 - ox, b.y, x0 + ox, b.y);
          fx.fillStyle(0xffffff, 0.75).fillCircle(x0, b.y, 2.2);
        }
      } else if (motion === 'plasmoid') {
        b.setAngle(age * 0.25);
        fx.lineStyle(1.8, 0xff1cd8, 0.45).strokeCircle(b.x, b.y, 13 + Math.sin(age * 0.03) * 3);
      } else if (motion === 'loom') {
        const tx = b.getData('targetX');
        b.x += (tx - b.x) * 0.12;
        b.setAngle(0);
        const mate = b.getData('loomMate');
        if (mate && mate.active) {
          const yMid = (b.y + mate.y) * 0.5;
          fx.lineStyle(2.4, 0xffb82e, 0.65).lineBetween(mate.x, mate.y, b.x, b.y);
          fx.lineStyle(1.1, 0xfff6cc, 0.92).lineBetween(mate.x, mate.y, b.x, b.y);
          if (now >= b.getData('nextPluckAt')) {
            b.setData('nextPluckAt', now + 115);
            const loX = Math.min(mate.x, b.x) - 6, hiX = Math.max(mate.x, b.x) + 6;
            scene.enemies?.getChildren().forEach(e => {
              if (e.active && e.x >= loX && e.x <= hiX && Math.abs(e.y - yMid) < 18) {
                applyFieldPulse(scene, e, 0.65, SHOT_STYLES[6], false);
              }
            });
          }
        }
      } else if (motion === 'gyre') {
        const dt = 0.016;
        const cx = b.getData('cx') + b.getData('vx') * dt;
        const cy = b.getData('cy') + b.getData('vy') * dt;
        b.setData('cx', cx).setData('cy', cy);
        const rad = b.getData('rad');
        const ang = b.getData('theta0') + age * b.getData('omega');
        b.x = cx + Math.cos(ang) * rad;
        b.y = cy + Math.sin(ang) * (rad * 0.72);
        b.setAngle(age * 0.55);
        fx.lineStyle(1.5, 0x9e4bff, 0.36).strokeCircle(cx, cy, rad * 0.86);
      }

      // ---- MISSILE CHOREOGRAPHIES ----
      if (!msl) return;
      if (!b.target || !b.target.active || !b.target.visible) {
        const fresh = gatherMissileTargets(scene, MISSILE_STYLES[b.getData('styleIdx') || 0].strong);
        if (fresh.length) b.target = fresh[0];
      }

      if (msl === 'hound') {
        if (b.target && b.target.active) steerToward(b, b.target.x, b.target.y, b.getData('speed'), b.getData('turn'));
        else orientToVelocity(b);
        fx.fillStyle(0xffaa88, 0.5).fillCircle(b.x, b.y + 8, 3);
      } else if (msl === 'torpedo') {
        if (!b.getData('ignited')) {
          if (now >= b.getData('igniteAt')) {
            b.setData('ignited', true);
            b.setVelocity(b.body.velocity.x * 0.25, -240);
            g.CATTY_ARCADE?.impact(scene, b.x, b.y + 10, false);
          }
        } else {
          const spd = Math.min(720, Math.hypot(b.body.velocity.x, b.body.velocity.y) + 26);
          if (b.target && b.target.active) steerToward(b, b.target.x, b.target.y, spd, 0.055);
          else { b.setVelocity(0, -spd); b.setAngle(0); }
          fx.lineStyle(4, 0x3aa6ff, 0.65).lineBetween(b.x, b.y + 10, b.x - b.body.velocity.x * 0.035, b.y - b.body.velocity.y * 0.035);
          fx.lineStyle(1.8, 0xffffff, 0.95).lineBetween(b.x, b.y + 8, b.x - b.body.velocity.x * 0.02, b.y - b.body.velocity.y * 0.02);
        }
      } else if (msl === 'mortar') {
        if (b.target && b.target.active) {
          steerToward(b, b.target.x, b.target.y, 350, 0.08);
          if (Math.hypot(b.target.x - b.x, b.target.y - b.y) < 34) {
            detonateMortarRipples(scene, b.x, b.y, b.getData('ripplePow'));
            b.destroy();
            return;
          }
        }
        if (now >= b.getData('fuseAt')) {
          detonateMortarRipples(scene, b.x, b.y, b.getData('ripplePow'));
          b.destroy();
          return;
        }
        fx.lineStyle(1.5, 0x22e08a, 0.45).strokeCircle(b.x, b.y, 8 + Math.sin(age * 0.03) * 2.5);
      } else if (msl === 'roseLash') {
        const trail = b.getData('trail');
        trail.push({ x: b.x, y: b.y });
        if (trail.length > 8) trail.shift();
        if (b.target && b.target.active) {
          const sway = Math.sin(age * 0.02 + b.getData('phase')) * 36;
          steerToward(b, b.target.x + sway, b.target.y, 440, 0.13);
        } else orientToVelocity(b);
        for (let i = 1; i < trail.length; i++) {
          fx.lineStyle(3.4 * (i / trail.length), 0xff33ad, 0.58).lineBetween(trail[i - 1].x, trail[i - 1].y, trail[i].x, trail[i].y);
          fx.lineStyle(1.3, 0xffffff, 0.85 * (i / trail.length)).lineBetween(trail[i - 1].x, trail[i - 1].y, trail[i].x, trail[i].y);
        }
      } else if (msl === 'orchidBus') {
        if (now >= b.getData('splitAt')) {
          const spec = MISSILE_STYLES[4];
          const tgts = gatherMissileTargets(scene, spec.strong);
          g.CATTY_ARCADE?.impact(scene, b.x, b.y, false);
          for (let k = -1; k <= 1; k++) {
            const sub = makeBullet(scene, b.x + k * 8, b.y, 4, 0.50, 8, true, spec, 0.95);
            if (!sub) continue;
            sub.target = tgts.length ? tgts[(k + 1) % tgts.length] : b.target;
            sub.setVelocity(k * 170, -390);
            sub.setData('msl', 'orchidSub').setData('nextZig', now + 50).setData('zig', k || 1);
            orientToVelocity(sub);
          }
          b.destroy();
          return;
        }
        orientToVelocity(b);
      } else if (msl === 'orchidSub') {
        if (now >= b.getData('nextZig')) {
          const z = -b.getData('zig');
          b.setData('zig', z).setData('nextZig', now + 52);
          if (b.target && b.target.active) steerToward(b, b.target.x + z * 42, b.target.y, 470, 0.24);
          else { b.body.velocity.x = z * 160; orientToVelocity(b); }
        }
      } else if (msl === 'fuchsiaOrb') {
        let cx = b.getData('cx'), cy = b.getData('cy');
        if (b.target && b.target.active) {
          const ang = Math.atan2(b.target.y - cy, b.target.x - cx);
          cx += Math.cos(ang) * 6.2;
          cy += Math.sin(ang) * 6.2;
        } else {
          cy -= 6.0;
        }
        b.setData('cx', cx).setData('cy', cy);
        const theta = age * 0.02 + b.getData('phase') + (b.getData('sgn') > 0 ? 0 : Math.PI);
        b.x = cx + Math.cos(theta) * 16;
        b.y = cy + Math.sin(theta) * 11;
        b.setAngle(age * 0.4);
        const mate = b.getData('orbMate');
        if (mate && mate.active) {
          fx.lineStyle(2.4, 0xff20dc, 0.65).lineBetween(mate.x, mate.y, b.x, b.y);
          fx.lineStyle(1.1, 0xffffff, 0.92).lineBetween(mate.x, mate.y, b.x, b.y);
        }
      } else if (msl === 'topazDrone') {
        if (now < b.getData('hoverAt')) {
          b.body.velocity.x *= 0.94;
          b.body.velocity.y *= 0.94;
        } else if (now < b.getData('diveAt')) {
          b.setVelocity(Math.sin(age * 0.01) * 24, Math.cos(age * 0.012) * 18);
          topazDrones.push(b);
        } else {
          if (b.target && b.target.active) steerToward(b, b.target.x, b.target.y, 500, 0.16);
          else b.setVelocity(0, -480);
        }
        b.setAngle(age * 0.28);
      } else if (msl === 'pendulum') {
        const sgn = b.getData('sgn');
        if (age < 380) {
          // Sweep wide out to the flanks in a grand boomerang pendulum arc
          const swing = Math.cos((age / 380) * Math.PI) * 320 * sgn;
          b.setVelocity(swing, -310 - b.getData('rank') * 25);
          orientToVelocity(b);
        } else if (b.target && b.target.active) {
          steerToward(b, b.target.x, b.target.y, 510, 0.15);
        } else {
          steerToward(b, 400 - sgn * 80, -40, 480, 0.08);
        }
        fx.lineStyle(2.0, 0x9048ff, 0.45).strokeCircle(b.x, b.y, 10);
      }
    });

    // Connect Rose Ribbon plasma nodes per strand so it reads as a continuous bending hot-pink laser ribbon!
    for (const grp of ribbonGroups) {
      if (grp.length < 2) continue;
      grp.sort((a, b) => b.y - a.y);
      for (let i = 1; i < grp.length; i++) {
        const a = grp[i - 1], b = grp[i];
        if (Math.hypot(a.x - b.x, a.y - b.y) < 110) {
          fx.lineStyle(8, 0xff2ea6, 0.34).lineBetween(a.x, a.y, b.x, b.y);
          fx.lineStyle(3.6, 0xff7ad1, 0.78).lineBetween(a.x, a.y, b.x, b.y);
          fx.lineStyle(1.5, 0xffffff, 0.96).lineBetween(a.x, a.y, b.x, b.y);
        }
      }
    }

    // Triangulate Topaz Net golden laser polygon between hovering drones!
    if (topazDrones.length >= 2) {
      for (let i = 0; i < topazDrones.length; i++) {
        const a = topazDrones[i], b = topazDrones[(i + 1) % topazDrones.length];
        if (a === b) continue;
        fx.lineStyle(3.2, 0xffbf2e, 0.55).lineBetween(a.x, a.y, b.x, b.y);
        fx.lineStyle(1.3, 0xfff8d6, 0.95).lineBetween(a.x, a.y, b.x, b.y);
        if (now >= a.getData('nextZapAt')) {
          a.setData('nextZapAt', now + 150);
          const mx = (a.x + b.x) * 0.5, my = (a.y + b.y) * 0.5;
          const span = Math.hypot(b.x - a.x, b.y - a.y) * 0.52;
          scene.enemies?.getChildren().forEach(e => {
            if (e.active && Math.hypot(e.x - mx, e.y - my) < Math.min(95, span)) {
              applyFieldPulse(scene, e, 0.6, MISSILE_STYLES[6], false);
            }
          });
        }
      }
    }

    // Expand Verdant Mortar sonar shock-ripples & RPS deflection ping-rings!
    scene._arsenalRings = scene._arsenalRings.filter(r => {
      const p = (now - r.born) / (r.rps ? 260 : 420);
      if (p >= 1) return false;
      const rad = 8 + p * r.maxR;
      if (r.rps) {
        topFx.lineStyle(2.2 * (1 - p), r.color, 0.9 * (1 - p)).strokeCircle(r.x, r.y, rad);
        return true;
      }
      for (let k = 0; k < 3; k++) {
        const subR = Math.max(3, rad - k * 11);
        fx.lineStyle((2.8 - k * 0.6) * (1 - p * 0.7), r.color, (0.78 - k * 0.18) * (1 - p)).strokeCircle(r.x, r.y, subR);
      }
      scene.enemies?.getChildren().forEach(e => {
        if (!e.active) return;
        const eid = e.x + ':' + Math.round(e.y);
        if (!r.hitIds[eid] && Math.hypot(e.x - r.x, e.y - r.y) <= rad + 10) {
          r.hitIds[eid] = true;
          applyFieldPulse(scene, e, 0.9, MISSILE_STYLES[2], false);
        }
      });
      if (scene.boss?.active && scene.boss.visible && !r.hitIds.boss &&
          Math.hypot(scene.boss.x - r.x, scene.boss.y - r.y) <= rad + 36) {
        r.hitIds.boss = true;
        applyFieldPulse(scene, scene.boss, 0.75, MISSILE_STYLES[2], true);
      }
      return true;
    });
  }

  // Chain-forking secondary lightning bolt when Orchid Fork hits an enemy!
  function onImpact(scene, bullet, hitTarget) {
    if (!bullet || !bullet.getData) return;
    if (bullet.getData('styleId') === 'orchidFork' && (bullet.getData('forksLeft') | 0) > 0) {
      let next = null, bestD = 165;
      scene.enemies?.getChildren().forEach(e => {
        if (e !== hitTarget && e.active) {
          const d = Math.hypot(e.x - hitTarget.x, e.y - hitTarget.y);
          if (d < bestD) { bestD = d; next = e; }
        }
      });
      if (next) {
        const spec = SHOT_STYLES[4];
        const fb = makeBullet(scene, hitTarget.x, hitTarget.y, 4, 0.46, 8, false, spec, 0.85);
        if (fb) {
          const ang = Math.atan2(next.y - hitTarget.y, next.x - hitTarget.x);
          fb.setVelocity(Math.cos(ang) * 620, Math.sin(ang) * 620);
          fb.setData('motion', 'fork').setData('zig', 1).setData('nextStepAt', scene.time.now + 45)
            .setData('prevX', hitTarget.x).setData('prevY', hitTarget.y)
            .setData('forksLeft', (bullet.getData('forksLeft') | 0) - 1);
          orientToVelocity(fb);
        }
      }
    } else if (bullet.getData('msl') === 'mortar') {
      detonateMortarRipples(scene, hitTarget.x, hitTarget.y, bullet.getData('ripplePow') || 1.1);
    }
  }

  // ---------------- ROCK-PAPER-SCISSORS TARGET MATCHUP ENGINE ----------------
  // targetKind: 'aerial' | 'miniboss' | 'boss'
  function matchupMultiplier(domain, styleIdx, targetKind) {
    const table = domain === 'missile' ? MISSILE_STYLES : SHOT_STYLES;
    const spec = table[((styleIdx | 0) % 8 + 8) % 8];
    if (spec.strong === targetKind) return targetKind === 'boss' ? 1.85 : 1.92;
    if (spec.weak === targetKind) return targetKind === 'boss' ? 0.50 : 0.54;
    return 1.0;
  }

  function damageAgainst(scene, bullet, targetKind, target) {
    const isCustom = !!(bullet && bullet.getData && bullet.getData('customArsenal'));
    const domain = isCustom ? bullet.getData('arsenalDomain') : (bullet?.isHoming ? 'missile' : 'shot');
    const idx = isCustom ? (bullet.getData('styleIdx') | 0) : (domain === 'missile' ? (scene?.missileStyle | 0) : (scene?.shotStyle | 0));
    const base = (isCustom ? bullet.getData('baseDmg') : 1.0) || 1.0;
    const table = domain === 'missile' ? MISSILE_STYLES : SHOT_STYLES;
    const spec = table[((idx % 8) + 8) % 8];
    const mult = matchupMultiplier(domain, idx, targetKind);
    const dmg = base * mult;

    if (scene && target) {
      onImpact(scene, bullet, target);
      const now = scene.time ? scene.time.now : 0;
      const tx = target.x, ty = target.y;
      if (mult > 1.3) {
        scene._arsenalRings?.push({ x: tx, y: ty, born: now, maxR: 26, color: 0xffe46b, rps: true });
        playCue(scene, 'sfx_rps_crit', null, 250, '_rpsLastSfxAt');
        if (now - (scene._rpsLastCallAt || 0) > 2700) {
          scene._rpsLastCallAt = now;
          g.CATTY_FIELD?.floatText?.(scene, tx, Math.max(88, ty - 22), spec.strongMsg, spec.hex);
        }
      } else if (mult < 0.75) {
        scene._arsenalRings?.push({ x: tx, y: ty, born: now, maxR: 20, color: 0xa8c6e8, rps: true });
        playCue(scene, 'sfx_rps_plink', null, 310, '_rpsLastSfxAt');
        if (now - (scene._rpsLastCallAt || 0) > 3200) {
          scene._rpsLastCallAt = now;
          g.CATTY_FIELD?.floatText?.(scene, tx, Math.max(88, ty - 22), spec.weakMsg, '#b8cde6');
        }
      }
    }
    return dmg;
  }

  // ---------------- CYCLING COLOR + BEZEL + GLYPH POWER-UP CAPSULES ('T' & 'G') ----------------

  function cycleIndexAt(pu, now) {
    const seed = (pu && pu.getData && pu.getData('cycleSeed')) || 0;
    return Math.floor((now + seed) / CYCLE_MS) % 8;
  }

  function strokeRegularPoly(gfx, sides, r, rot) {
    const pts = [];
    for (let i = 0; i < sides; i++) {
      const a = rot + (i * TAU) / sides;
      pts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    gfx.fillPoints(pts, true);
    gfx.strokePoints(pts, true);
  }

  function drawCyclingCapsule(scene, pu, now) {
    const type = pu.getData('type');
    if (type !== 'T' && type !== 'G') return false;
    const gfx = pu.getData('graphics');
    const label = pu.getData('label');
    if (!gfx) return false;
    const idx = cycleIndexAt(pu, now);
    const isMsl = type === 'G';
    const spec = isMsl ? MISSILE_STYLES[idx] : SHOT_STYLES[idx];
    if (label && label.visible) label.setVisible(false);

    const pulse = 1 + 0.06 * Math.sin(now / 130);
    const r = 19 * pulse;
    gfx.clear();

    // 1. Synchronized Outer Bezel Silhouette (8 distinct shapes per domain!)
    gfx.fillStyle(0x0b1322, 0.90);
    gfx.lineStyle(2.8, spec.color, 1);
    if (!isMsl) {
      if (idx === 0) strokeRegularPoly(gfx, 8, r, Math.PI / 8);               // Octagon
      else if (idx === 1) strokeRegularPoly(gfx, 4, r * 1.12, 0);             // Diamond
      else if (idx === 2) { gfx.fillRoundedRect(-r * 1.1, -r * 0.82, r * 2.2, r * 1.64, 9); gfx.strokeRoundedRect(-r * 1.1, -r * 0.82, r * 2.2, r * 1.64, 9); }
      else if (idx === 3) {
        const pts = [{ x: 0, y: -r * 1.1 }, { x: r, y: -r * 0.45 }, { x: r * 0.82, y: r * 0.72 }, { x: 0, y: r * 1.12 }, { x: -r * 0.82, y: r * 0.72 }, { x: -r, y: -r * 0.45 }];
        gfx.fillPoints(pts, true); gfx.strokePoints(pts, true);               // Plasma Shield
      } else if (idx === 4) strokeRegularPoly(gfx, 6, r * 1.04, Math.PI / 6); // Point-top Hex
      else if (idx === 5) {
        const pts = [];
        for (let i = 0; i < 12; i++) {
          const rr = i % 2 === 0 ? r * 1.12 : r * 0.78;
          pts.push({ x: Math.cos(i * TAU / 12) * rr, y: Math.sin(i * TAU / 12) * rr });
        }
        gfx.fillPoints(pts, true); gfx.strokePoints(pts, true);               // 6-Star Corona
      } else if (idx === 6) strokeRegularPoly(gfx, 5, r * 1.06, -Math.PI / 2);// Pentagon Crest
      else { gfx.fillCircle(0, 0, r); gfx.strokeCircle(0, 0, r); }            // Chakram Ring
    } else {
      // Flanged Warhead Ordnance Casing Bezels for Missile ('G') Capsule (with side pylon ears!)
      gfx.fillRect(-r * 1.16, -4, r * 2.32, 8);
      gfx.strokeRect(-r * 1.16, -4, r * 2.32, 8);
      if (idx % 4 === 0) strokeRegularPoly(gfx, 6, r, 0);
      else if (idx % 4 === 1) {
        const pts = [{ x: 0, y: -r * 1.18 }, { x: r * 0.85, y: -r * 0.35 }, { x: r * 0.85, y: r * 0.92 }, { x: -r * 0.85, y: r * 0.92 }, { x: -r * 0.85, y: -r * 0.35 }];
        gfx.fillPoints(pts, true); gfx.strokePoints(pts, true);               // Warhead Ogive Casing
      } else if (idx % 4 === 2) {
        gfx.fillRoundedRect(-r * 0.92, -r * 0.98, r * 1.84, r * 1.96, 7);
        gfx.strokeRoundedRect(-r * 0.92, -r * 0.98, r * 1.84, r * 1.96, 7);
      } else {
        strokeRegularPoly(gfx, 8, r * 1.02, 0);
      }
    }

    // Inner chromatic glow ring
    gfx.lineStyle(1.2, 0xffffff, 0.45).strokeCircle(0, 0, r * 0.72);

    // 2. Synchronized Distinct Inner Weapon Glyph (white-hot core + chromatic under-stroke!)
    const drawGlyphPass = (lw, col) => {
      gfx.lineStyle(lw, col, 1);
      if (!isMsl) {
        if (idx === 0) { // Fan trident
          gfx.lineBetween(0, 8, 0, -9);
          gfx.lineBetween(0, 7, -8, -7);
          gfx.lineBetween(0, 7, 8, -7);
        } else if (idx === 1) { // Collimated twin laser rails
          gfx.lineBetween(-4.5, 9, -4.5, -9);
          gfx.lineBetween(4.5, 9, 4.5, -9);
        } else if (idx === 2) { // Acoustic ripple wave arcs
          gfx.beginPath(); gfx.arc(0, 6, 6, -Math.PI * 0.82, -Math.PI * 0.18); gfx.strokePath();
          gfx.beginPath(); gfx.arc(0, 7, 11.5, -Math.PI * 0.82, -Math.PI * 0.18); gfx.strokePath();
        } else if (idx === 3) { // Bending S-ribbon whip
          const pts = [];
          for (let k = -4; k <= 4; k++) pts.push({ x: Math.sin(k * 0.75) * 6, y: k * 2.2 });
          gfx.strokePoints(pts, false);
        } else if (idx === 4) { // Stepped forked lightning bolt
          gfx.strokePoints([{ x: 3, y: -9 }, { x: -4, y: -1 }, { x: 3, y: 0 }, { x: -4, y: 9 }], false);
        } else if (idx === 5) { // Braided double helix
          const p1 = [], p2 = [];
          for (let k = -4; k <= 4; k++) {
            p1.push({ x: Math.sin(k * 0.8) * 5.5, y: k * 2.1 });
            p2.push({ x: -Math.sin(k * 0.8) * 5.5, y: k * 2.1 });
          }
          gfx.strokePoints(p1, false); gfx.strokePoints(p2, false);
        } else if (idx === 6) { // Golden harp loom rungs
          gfx.lineBetween(-6, -8, -6, 8);
          gfx.lineBetween(6, -8, 6, 8);
          gfx.lineBetween(-6, -4, 6, -4);
          gfx.lineBetween(-6, 1, 6, 1);
          gfx.lineBetween(-6, 6, 6, 6);
        } else { // Spirograph chakram gyre
          gfx.strokeCircle(0, 0, 6.8);
          for (let k = 0; k < 4; k++) {
            const a = k * Math.PI / 2 + Math.PI / 4;
            gfx.lineBetween(Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 10, Math.sin(a) * 10);
          }
        }
      } else {
        if (idx === 0) { // Hound seeker chevron + fins
          gfx.strokePoints([{ x: -7, y: 5 }, { x: 0, y: -9 }, { x: 7, y: 5 }, { x: 0, y: 1 }], true);
        } else if (idx === 1) { // Tandem torpedo silhouette
          gfx.strokeRect(-3, -6, 6, 13);
          gfx.strokePoints([{ x: -3, y: -6 }, { x: 0, y: -11 }, { x: 3, y: -6 }], false);
          gfx.lineBetween(-7, 6, 7, 6);
        } else if (idx === 2) { // Mortar sonar bullseye
          gfx.strokeCircle(0, 0, 3.2);
          gfx.strokeCircle(0, 0, 8.2);
        } else if (idx === 3) { // Winged plasma lash seeker
          gfx.strokePoints([{ x: -8, y: 2 }, { x: 0, y: -9 }, { x: 8, y: 2 }], false);
          gfx.strokePoints([{ x: 0, y: -4 }, { x: 3, y: 3 }, { x: -3, y: 9 }], false);
        } else if (idx === 4) { // 3-prong Arc MIRV fork
          gfx.lineBetween(0, 9, 0, -9);
          gfx.lineBetween(0, 1, -7, -7);
          gfx.lineBetween(0, 1, 7, -7);
        } else if (idx === 5) { // Binary tethered ball-lightning orbs
          gfx.strokeCircle(-5.5, -2, 3.2);
          gfx.strokeCircle(5.5, 2, 3.2);
          gfx.lineBetween(-2.5, -1, 2.5, 1);
        } else if (idx === 6) { // Triangulated laser net delta
          strokeRegularPoly(gfx, 3, 8.5, -Math.PI / 2);
        } else { // Figure-eight pendulum infinity loop
          gfx.strokeCircle(-4.6, 0, 4.2);
          gfx.strokeCircle(4.6, 0, 4.2);
        }
      }
    };
    drawGlyphPass(3.6, spec.color);
    drawGlyphPass(1.7, 0xffffff);
    return true;
  }

  function collectCapsule(scene, pu) {
    const type = pu.getData('type');
    if (type !== 'T' && type !== 'G') return false;
    const now = scene.time ? scene.time.now : 0;
    const idx = cycleIndexAt(pu, now);
    const isMsl = type === 'G';
    const spec = isMsl ? MISSILE_STYLES[idx] : SHOT_STYLES[idx];
    const prop = isMsl ? 'missileStyle' : 'shotStyle';
    const lvlProp = isMsl ? 'homingMissileLevel' : 'wideShotLevel';

    if ((scene[prop] | 0) !== idx) {
      scene[prop] = idx;
      if (isMsl && (scene.homingMissileLevel | 0) < 1) {
        scene.homingMissileLevel = 1;
        scene.updateHomingMissileIndicator?.();
      }
      // If switching flavor while at Tier 9 apex, drop back to 8 (Tier 9 is unlocked per-flavor)
      if ((scene[lvlProp] | 0) > 8) {
        scene[lvlProp] = 8;
        if (isMsl) scene.updateHomingMissileIndicator?.();
        else scene.updateWeaponIndicator?.();
      }
      playCue(scene, spec.sfx, 'shootSound', 0, null);
      g.CATTY_FIELD?.floatText?.(scene, pu.x, pu.y - 8, spec.name + '!', spec.hex);
    } else if ((scene[lvlProp] | 0) < 8) {
      // Matching flavor tier escalation: below Tier 8, increases tier by 1
      scene[lvlProp] = (scene[lvlProp] | 0) + 1;
      if (isMsl) scene.updateHomingMissileIndicator?.();
      else scene.updateWeaponIndicator?.();
      playCue(scene, spec.sfx, 'shootSound', 0, null);
      g.CATTY_FIELD?.floatText?.(scene, pu.x, pu.y - 8, spec.name + ' T' + scene[lvlProp] + ' +1!', spec.hex);
    } else if ((scene[lvlProp] | 0) === 8) {
      // Apex Tier 9: reached ONLY by a matching flavor capsule at Tier 8!
      scene[lvlProp] = 9;
      if (isMsl) scene.updateHomingMissileIndicator?.();
      else scene.updateWeaponIndicator?.();
      playCue(scene, spec.sfx, 'shootSound', 0, null);
      g.CATTY_FIELD?.floatText?.(scene, pu.x, pu.y - 8, 'APEX TIER IX: ' + spec.name + '!', '#ffd700');
    } else {
      // Already at Tier 9 Apex!
      const bonus = 2500 + Math.max(0, (scene.wave | 0) - 1) * 150;
      scene.score = (scene.score || 0) + bonus;
      scene.updateHighScoreText?.();
      g.CATTY_FIELD?.floatText?.(scene, pu.x, pu.y - 8, 'APEX MAX ' + bonus, '#ffd700');
    }

    pu.getData('container')?.destroy();
    pu.destroy();
    return true;
  }

  function selfCheck() {
    const errs = [];
    if (SHOT_STYLES.length !== 8) errs.push('shot count');
    if (MISSILE_STYLES.length !== 8) errs.push('missile count');
    const shotColors = new Set(SHOT_STYLES.map(s => s.color));
    const shotGlyphs = new Set(SHOT_STYLES.map(s => s.glyph));
    const mslColors = new Set(MISSILE_STYLES.map(s => s.color));
    const mslGlyphs = new Set(MISSILE_STYLES.map(s => s.glyph));
    if (shotColors.size !== 8 || shotGlyphs.size !== 8) errs.push('shot distinctness');
    if (mslColors.size !== 8 || mslGlyphs.size !== 8) errs.push('missile distinctness');
    for (const cls of ['aerial', 'miniboss', 'boss']) {
      if (!SHOT_STYLES.some(s => matchupMultiplier('shot', s.idx, cls) > 1.5)) errs.push('shot strong ' + cls);
      if (!SHOT_STYLES.some(s => matchupMultiplier('shot', s.idx, cls) < 0.7)) errs.push('shot weak ' + cls);
      if (!MISSILE_STYLES.some(s => matchupMultiplier('missile', s.idx, cls) > 1.5)) errs.push('msl strong ' + cls);
      if (!MISSILE_STYLES.some(s => matchupMultiplier('missile', s.idx, cls) < 0.7)) errs.push('msl weak ' + cls);
    }
    return errs;
  }

  g.CATTY_WEAPONS = {
    VERSION,
    CYCLE_MS,
    SHOT_STYLES,
    MISSILE_STYLES,
    boot,
    shotSpec,
    missileSpec,
    shotColor,
    missileColor,
    fireShot,
    fireMissile,
    tick,
    damageAgainst,
    matchupMultiplier,
    cycleIndexAt,
    drawCyclingCapsule,
    collectCapsule,
    selfCheck
  };
})(typeof window !== 'undefined' ? window : globalThis);
