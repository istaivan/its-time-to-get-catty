// Catty v5.55 — Wingcat Option Squadron ('O' concentric double-ring pickups, 0..8 escort craft,

// 8 random 16-bit SNES pixel-art cat breeds cycling 10 frames @ 200 ms, per-kitten Lv.1..9 Pedigree

// combat leveling, 8 breed-exclusive regular-shots + 8 breed-exclusive later kitten-missiles with

// weird asymmetric rock-paper-scissors matchups, 8 [C]-cycled Option Array formations with Shift focus,

// option-hull HP pool + 'D' Defense hardening tiers 1..8 (hull table ×2 vs v5.27), protective escort interception,

// 6-bounce worldbounds shots, and 16 Hidden Option Codicils).

(function (g) {

  'use strict';



  const VERSION = '5.55';

  const MAX_OPTIONS = 8;

  // v5.28: option hull table doubled vs v5.27 (16→32 … 52→104); resist % unchanged.

  const OPTION_BASE_HP = 32;

  const OPTION_MAX_HP = OPTION_BASE_HP; // legacy alias = tier-0 max hull

  // 'D' = Defense plating. 'A' opens the achievements gallery; 'R' is repair/test.

  const HARDENING_LETTER = 'D';

  const HARDENING_MAX = 8;

  // Max option-hull HP at hardening tiers 0..8 (gently increasing gaps; ×2 vs v5.27).

  const OPTION_HULL_BY_TIER = [32, 38, 44, 52, 60, 70, 80, 92, 104];

  // Chance to fully soak one hit at tiers 0..8 (linear-ish resist climb).

  const OPTION_RESIST_BY_TIER = [0, 0.08, 0.14, 0.20, 0.26, 0.32, 0.38, 0.44, 0.50];

  const TAU = Math.PI * 2;



  const TARGET_CATEGORIES = ['aerial', 'miniboss', 'boss', 'ground', 'navy', 'milkrun', 'ordnance'];



  // 8 16-bit Super Nintendo pixel-art cat breeds (rows 0..7 in catty-option-breeds.png, 10 frames each)

  // shotFrame 0..7 & missileFrame 8..15 in catty-option-shots.png (64x64 cells).

  const BREEDS = [

    {

      idx: 0,

      id: 'siamese',

      name: 'SIAMESE',

      short: 'SIA',

      trim: 0x7de4ff,

      coatHex: '#efe2c8',

      sfx: 'sfx_opt_boomerang',

      shotName: 'Jade Boomerang Claw',

      missileName: 'Yo-Yo Tether Harpoon',

      shotFrame: 0,

      missileFrame: 8,

      fireCd: 255,

      missileCd: 1250,

      strong: ['miniboss', 'milkrun'],

      weak: ['ground', 'navy'],

      strongMult: 2.25,

      weakMult: 0.46,

      critTag: 'SIAMESE CLAW SLICE!',

      plinkTag: 'CLAW SKITTERS OFF STONE'

    },

    {

      idx: 1,

      id: 'calico',

      name: 'CALICO',

      short: 'CAL',

      trim: 0xffa85c,

      coatHex: '#fff5e8',

      sfx: 'sfx_opt_confetti',

      shotName: 'Tri-Bean Confetti',

      missileName: 'Yarn Cluster Bomb',

      shotFrame: 1,

      missileFrame: 9,

      fireCd: 280,

      missileCd: 1380,

      strong: ['ordnance', 'aerial'],

      weak: ['boss', 'miniboss'],

      strongMult: 2.20,

      weakMult: 0.48,

      critTag: 'CALICO FLAK SHRED!',

      plinkTag: 'CONFETTI BOUNCES OFF HULL'

    },

    {

      idx: 2,

      id: 'russian',

      name: 'RUSSIAN BLUE',

      short: 'RUS',

      trim: 0x8ec5ff,

      coatHex: '#7d92ad',

      sfx: 'sfx_opt_ricochet',

      shotName: '6-Bank Billiard Prism',

      missileName: 'Periscope Bank-Seeker',

      shotFrame: 2,

      missileFrame: 10,

      fireCd: 245,

      missileCd: 1300,

      strong: ['ground', 'ordnance'],

      weak: ['milkrun', 'aerial'],

      strongMult: 2.25,

      weakMult: 0.50,

      critTag: 'BANK-SHOT GEOMETRY!',

      plinkTag: 'SLIPS PAST BANK ANGLE'

    },

    {

      idx: 3,

      id: 'tabby',

      name: 'ORANGE TABBY',

      short: 'TAB',

      trim: 0xff9a3c,

      coatHex: '#f59238',

      sfx: 'sfx_opt_buzzsaw',

      shotName: 'Buzz-Biscuit Saw',

      missileName: 'Belly-Flop Anvil Rocket',

      shotFrame: 3,

      missileFrame: 11,

      fireCd: 310,

      missileCd: 1460,

      strong: ['boss', 'ground'],

      weak: ['aerial', 'ordnance'],

      strongMult: 2.30,

      weakMult: 0.45,

      critTag: 'TABBY BISCUIT GRIND!',

      plinkTag: 'TOO NIMBLE FOR BISCUIT'

    },

    {

      idx: 4,

      id: 'tuxedo',

      name: 'TUXEDO',

      short: 'TUX',

      trim: 0xe6ecff,

      coatHex: '#252936',

      sfx: 'sfx_opt_steplaser',

      shotName: 'Bowtie Step-Laser',

      missileName: 'Guillotine Cufflinks',

      shotFrame: 4,

      missileFrame: 12,

      fireCd: 250,

      missileCd: 1320,

      strong: ['boss', 'miniboss'],

      weak: ['navy', 'ground'],

      strongMult: 2.25,

      weakMult: 0.48,

      critTag: 'FORMAL BRIDGE PIERCE!',

      plinkTag: 'TUXEDO HATES MUD!'

    },

    {

      idx: 5,

      id: 'persian',

      name: 'PERSIAN',

      short: 'PER',

      trim: 0xf0b8ff,

      coatHex: '#f2ecf8',

      sfx: 'sfx_opt_staticpuff',

      shotName: 'Electro-Dander Cloud',

      missileName: 'Royal Cushion Vortex',

      shotFrame: 5,

      missileFrame: 13,

      fireCd: 295,

      missileCd: 1420,

      strong: ['ordnance', 'milkrun'],

      weak: ['ground', 'boss'],

      strongMult: 2.30,

      weakMult: 0.48,

      critTag: 'PERSIAN STATIC JAM!',

      plinkTag: 'GROUNDED AGAINST STATIC'

    },

    {

      idx: 6,

      id: 'bengal',

      name: 'BENGAL',

      short: 'BEN',

      trim: 0xffcc4d,

      coatHex: '#e6a444',

      sfx: 'sfx_opt_pounce',

      shotName: '45-Deg Pounce Fangs',

      missileName: 'River-Fisher Torpedo',

      shotFrame: 6,

      missileFrame: 14,

      fireCd: 235,

      missileCd: 1220,

      strong: ['navy', 'aerial'],

      weak: ['ordnance', 'ground'],

      strongMult: 2.40,

      weakMult: 0.48,

      critTag: 'BENGAL WATER POUNCE!',

      plinkTag: 'BENGAL IGNORES TIN'

    },

    {

      idx: 7,

      id: 'fold',

      name: 'SCOTTISH FOLD',

      short: 'FLD',

      trim: 0x9be7d8,

      coatHex: '#b4afa8',

      sfx: 'sfx_opt_purr',

      shotName: 'Concentric Purr-Halo',

      missileName: 'Echo-Chime Gyro Bell',

      shotFrame: 7,

      missileFrame: 15,

      fireCd: 270,

      missileCd: 1350,

      strong: ['ground', 'navy'],

      weak: ['milkrun', 'boss'],

      strongMult: 2.25,

      weakMult: 0.50,

      critTag: 'FOLD PURR QUAKE!',

      plinkTag: 'DAMPERS MUFFLE PURR'

    }

  ];



  // 8 [C]-cycled Option Array Formations (with Shift focus mechanics)

  const FORMATIONS = [

    { id: 'carousel', name: 'CAROUSEL ORBIT', color: 0x8ef6ff, hint: '360 ORBIT / SHIFT TIGHT' },

    { id: 'valkyrie', name: 'WIDE VALKYRIE', color: 0xffd166, hint: 'ABREAST LINE / SHIFT PHALANX' },

    { id: 'snake', name: 'SHADOW SNAKE', color: 0x9bf6a8, hint: 'PATH RIBBON / SHIFT LOCK' },

    { id: 'reverse', name: 'REVERSE THRUST', color: 0xff8fab, hint: 'COUNTER-GIMBAL / SHIFT HOLD' },

    { id: 'search', name: 'SEARCHLIGHT LOCK', color: 0x9ad1ff, hint: '360 AUTO-TURRET SWIVEL' },

    { id: 'canopy', name: 'CANOPY LOOM WEB', color: 0xd0a8ff, hint: 'DOME MULTI-LOCK (3+ BONUS)' },

    { id: 'prowl', name: 'FAMILIAR PROWL', color: 0xffb86c, hint: 'LEASHED PROWL + HALO SLOW' },

    { id: 'pinwheel', name: 'PINWHEEL ANCHOR', color: 0x72efdd, hint: 'DUAL RING / SHIFT PARK STATION' }

  ];



  // 16 Hidden Option Codicils — unlocked via invisible easter-egg playfield targets OR secret maneuvers

  const CODICILS = [

    { id: 'sundialSwivel', idx: 0, name: 'SUNDIAL SWIVEL', desc: 'SELF-DIRECTING +/-55 DEG GIMBALS' },

    { id: 'prowlerHound', idx: 1, name: 'PROWLER HOUNDING', desc: 'OPTIONS LOOSE-PROWL TOWARD PREY' },

    { id: 'horizonBroadside', idx: 2, name: 'HORIZON BROADSIDE', desc: '90-DEG FLANK CROSSFIRE SALVOS' },

    { id: 'tailgunnerAft', idx: 3, name: 'TAILGUNNER BACKFIRE', desc: 'REAR OPTIONS SWIVEL 180 AFT' },

    { id: 'starlingFlock', idx: 4, name: 'CASTLE STARLING FLOCK', desc: '7 ROSE-GOLD BIRDS (+150/TICK)' },

    { id: 'whiskerRadar', idx: 5, name: 'WHISKER-RADAR TOY', desc: 'CLOCKWORK TOY + 2X PEDIGREE XP' },

    { id: 'whiskerCleaver', idx: 6, name: 'WHISKER-CLEAVER ARC', desc: '3-CHORD NOSE BLADE EATS PINK SHOTS' },

    { id: 'solarLunar', idx: 7, name: 'SOLAR-LUNAR COAT', desc: 'DOUBLE-[C] POLARITY ABSORB VOLLEY' },

    { id: 'amberScarab', idx: 8, name: 'AMBER SCARAB FOCUS', desc: 'SHIFT UNEARTHS SCARABS + PIERCE' },

    { id: 'velvetHalo', idx: 9, name: 'VELVET HALO CANCEL', desc: '42% PELLET SLOW + KILL SPARK CANCEL' },

    { id: 'collarProximity', idx: 10, name: 'COLLAR PROXIMITY TAGS', desc: 'POINT-BLANK KILLS POP X2..X5 TAGS' },

    { id: 'purrScraper', idx: 11, name: 'PURR-STATIC SCRAPER', desc: 'CEASE-FIRE AURA SCRAPES +75 TICKS' },

    { id: 'featherCadence', idx: 12, name: 'FEATHER-TAP CADENCE', desc: 'CRISP TAP-SHOTS FIRE 2.1X SNIPERS' },

    { id: 'reboundCounter', idx: 13, name: 'REBOUND COUNTER-LANCE', desc: 'ESCORT HIT SLINGSHOTS 2.5X LANCE' },

    { id: 'overflowCandles', idx: 14, name: 'OVERFLOW CANDLE SURGE', desc: 'O8 SURPLUS DROPS 10X AZURE CANDLES' },

    { id: 'canopyDiscipline', idx: 15, name: 'CANOPY CLUSTER SPLIT', desc: '3+ CLUSTER MULTI-LOCK X1.75 FAN' }

  ];



  function breedByIdx(i) {

    return BREEDS[((i | 0) % BREEDS.length + BREEDS.length) % BREEDS.length];

  }



  function formationByIdx(i) {

    return FORMATIONS[((i | 0) % FORMATIONS.length + FORMATIONS.length) % FORMATIONS.length];

  }



  function codicilByIdx(i) {

    return CODICILS[((i | 0) % CODICILS.length + CODICILS.length) % CODICILS.length];

  }



  function hudColor(s, time) {

    if (s && s.optionPolarityMode) {

      return s.optionPolarity === 'lunar' ? 0x6ce8ff : 0xffbe55;

    }

    const f = formationByIdx(s ? s.optionFormation : 0);

    if (!time) return f.color;

    const pulse = (Math.sin(time / 420) + 1) * 0.5;

    return pulse > 0.78 ? 0xffffff : f.color;

  }



  function playSfx(s, key, cfg) {

    if (!s || !s.sound) return;

    try {

      if (s.cache && s.cache.audio && s.cache.audio.exists(key)) {

        s.sound.play(key, cfg || { volume: 0.42 });

      }

    } catch (_) {}

  }



  function popupBanner(s, x, y, msg, fill, fontSize) {

    if (!s || !s.add) return null;

    const cx = Math.max(88, Math.min(712, x || 400));

    const cy = Math.max(48, Math.min(548, y || 260));

    const t = s.add.text(cx, cy, msg, {

      fontFamily: "'Press Start 2P'",

      fontSize: fontSize || '11px',

      fill: fill || '#8ef6ff',

      stroke: '#06101c',

      strokeThickness: 4,

      align: 'center'

    }).setOrigin(0.5).setDepth(165);

    if (s.tweens) {

      s.tweens.add({

        targets: t,

        y: cy - 32,

        alpha: 0,

        duration: 1050,

        ease: 'Cubic.easeOut',

        onComplete: () => t.destroy()

      });

    }

    return t;

  }



  function classifyTarget(s, target) {

    if (!target) return 'aerial';

    if (target.getData) {

      if (target.getData('ordData') || target.isScudMissile) return 'ordnance';

      if (target.getData('boat') || target.getData('hull')) return 'navy';

      if (target.getData('tierKey') === 'milkrun') return 'milkrun';

      if (target.getData('isMiniBoss') || target.getData('tierKey') === 'miniboss') return 'miniboss';

    }

    if (s && target === s.boss) return 'boss';

    if (s && s.groundTargets && s.groundTargets.contains && s.groundTargets.contains(target)) return 'ground';

    return 'aerial';

  }



  function rpsMultiplier(breedIdx, category) {

    const b = breedByIdx(breedIdx);

    const cat = TARGET_CATEGORIES.includes(category) ? category : 'aerial';

    if (b.strong.includes(cat)) return b.strongMult;

    if (b.weak.includes(cat)) return b.weakMult;

    return 1.0;

  }



  function damageAgainst(s, proj, target, baseDamage) {

    const base = Math.max(0.25, Number(baseDamage) || 1);

    if (!proj || !proj.getData || !proj.getData('isOptionProj')) return base;

    const breedIdx = proj.getData('breedIdx') | 0;

    const b = breedByIdx(breedIdx);

    const cat = classifyTarget(s, target);

    let mult = rpsMultiplier(breedIdx, cat);



    // Pedigree Combat Rank scaling (+7% per kitten pedigree rank above Lv.1)

    const pedLv = Math.max(1, Math.min(9, proj.getData('pedigreeLv') | 0 || 1));

    mult *= 1 + (pedLv - 1) * 0.07;



    // Bank-bounce geometry bonus for Russian Blue / wall rebounds

    const bounces = proj.getData('bouncesUsed') | 0;

    if (bounces > 0) mult *= 1 + Math.min(6, bounces) * 0.12;



    // Special projectile modifiers (Feather-Tap Sniper, Canopy Cluster, Counter-Lance, Hyper Cleaver, Focus)

    const extraMult = Number(proj.getData('codicilMult')) || 1;

    mult *= extraMult;



    const now = s && s.time ? s.time.now : 0;

    if (s && now - (s._lastOptRpsAt || 0) > 1350) {

      if (b.strong.includes(cat)) {

        s._lastOptRpsAt = now;

        playSfx(s, 'sfx_rps_crit', { volume: 0.34 });

        popupBanner(s, target.x || 400, (target.y || 240) - 16, b.critTag, '#ffe66d', '9px');

      } else if (b.weak.includes(cat)) {

        s._lastOptRpsAt = now;

        playSfx(s, 'sfx_rps_plink', { volume: 0.28 });

        popupBanner(s, target.x || 400, (target.y || 240) - 16, b.plinkTag, '#b8c7d9', '9px');

      }

    }



    // Grant Pedigree XP to the firing Option

    const ownerOpt = proj.getData('ownerOpt');

    if (ownerOpt && ownerOpt.active) {

      awardPedigreeXp(s, ownerOpt, cat === 'boss' || cat === 'miniboss' ? 4 : 2);

    }



    return +(base * mult).toFixed(3);

  }



  function awardPedigreeXp(s, opt, amount) {

    if (!opt || !opt.active) return;

    const radarMult = hasCodicil(s, 'whiskerRadar') ? 2 : 1;

    const xp = (opt.getData('xp') || 0) + amount * radarMult;

    let lv = opt.getData('pedigreeLv') || 1;

    const need = 10 + lv * 8;

    if (lv < 9 && xp >= need) {

      lv++;

      opt.setData('xp', xp - need);

      opt.setData('pedigreeLv', lv);

      s.maxOptionPedigree = Math.max(s.maxOptionPedigree || 1, lv);

      const b = breedByIdx(opt.getData('breedIdx'));

      popupBanner(s, opt.x, opt.y - 18, b.short + ' LV.' + lv + '!', '#ffe66d', '9px');

    } else {

      opt.setData('xp', xp);

    }

  }



  function hasCodicil(s, id) {

    return !!(s && s.optionCodicils && s.optionCodicils.has(id));

  }



  function unlockCodicil(s, idOrNext, x, y) {

    if (!s) return null;

    if (!s.optionCodicils) s.optionCodicils = new Set();

    let spec = null;

    if (typeof idOrNext === 'string') {

      spec = CODICILS.find(c => c.id === idOrNext) || null;

      if (spec && s.optionCodicils.has(spec.id)) return null;

    } else {

      spec = CODICILS.find(c => !s.optionCodicils.has(c.id)) || null;

    }

    if (!spec) return null;

    s.optionCodicils.add(spec.id);

    s.optionCodicilCount = s.optionCodicils.size;

    if (spec.id === 'solarLunar') {

      s.optionPolarityMode = true;

      s.optionPolarity = s.optionPolarity || 'solar';

    }

    playSfx(s, 'sfx_opt_codicil', { volume: 0.52 });

    const bx = x != null ? x : (s.player ? s.player.x : 400);

    const by = y != null ? y : Math.max(90, (s.player ? s.player.y - 36 : 260));

    popupBanner(s, bx, by, 'CODICIL: ' + spec.name + '\n' + spec.desc, '#ffe66d', '10px');

    g.CATTY_ACHIEVEMENTS?.check?.(s);

    return spec;

  }



  // Draw the concentric double-ring 'O' Option pickup from Getting Even Cattier!

  // enhanced with 3 orbital pips so it reads unmistakably at 60 fps.

  function drawOptionPickup(graphics, color) {

    if (!graphics) return;

    graphics.lineStyle(4, color, 1);

    graphics.strokeCircle(0, 0, 22);

    graphics.lineStyle(2.5, color, 0.95);

    graphics.strokeCircle(0, 0, 11);

    graphics.fillStyle(color, 0.95);

    for (let k = 0; k < 3; k++) {

      const a = (TAU * k) / 3 - Math.PI / 2;

      graphics.fillCircle(Math.cos(a) * 16.5, Math.sin(a) * 16.5, 2.4);

    }

  }



  // Draw the compact upper-right rotating 'O' HUD emblem (W/H/O/A/S/F)

  function drawHudGlyph(graphics, color, r) {

    if (!graphics) return;

    graphics.lineStyle(2.4, color, 1);

    graphics.strokeCircle(0, 0, r);

    graphics.lineStyle(1.8, color, 0.92);

    graphics.strokeCircle(0, 0, r * 0.5);

    graphics.fillStyle(color, 1);

    for (let k = 0; k < 3; k++) {

      const a = (TAU * k) / 3;

      graphics.fillCircle(Math.cos(a) * r, Math.sin(a) * r, 2.2);

    }

  }



  // Defense 'D' world pickup — hexagon plate + triple mid bars (not a recolor of W/H/O/S/F/R/P).

  function drawArmorPickup(graphics, color) {

    if (!graphics) return;

    const r = 20;

    graphics.lineStyle(4, color, 1);

    graphics.strokePoints(Array.from({ length: 6 }, (_, i) => {

      const a = (i * Math.PI) / 3 - Math.PI / 6;

      return { x: Math.cos(a) * r, y: Math.sin(a) * r };

    }), true);

    graphics.lineStyle(3.2, color, 1);

    for (const y of [-5, 0, 5]) graphics.lineBetween(-r * 0.58, y, r * 0.58, y);

    graphics.lineStyle(2.4, color, 0.95);

    graphics.lineBetween(0, -r * 0.72, 0, r * 0.72);

  }



  // Compact rotating Defense HUD glyph — flat-top hex + spine (distinct from O double-ring / S pent / F diamond).

  function drawArmorHudGlyph(graphics, color, r) {

    if (!graphics) return;

    graphics.lineStyle(2.2, color, 1);

    graphics.strokePoints(Array.from({ length: 6 }, (_, i) => {

      const a = (i * Math.PI) / 3 - Math.PI / 6;

      return { x: Math.cos(a) * r, y: Math.sin(a) * r };

    }), true);

    graphics.lineStyle(1.9, color, 0.95);

    graphics.lineBetween(-r * 0.55, 0, r * 0.55, 0);

    graphics.lineBetween(-r * 0.55, -3.2, r * 0.55, -3.2);

    graphics.lineBetween(-r * 0.55, 3.2, r * 0.55, 3.2);

  }



  function hardeningTier(s) {

    return Math.max(0, Math.min(HARDENING_MAX, (s && s.optionArmorLevel) | 0));

  }



  function optionHullMax(s) {

    return OPTION_HULL_BY_TIER[hardeningTier(s)] || OPTION_BASE_HP;

  }



  function optionResistChance(s) {

    return OPTION_RESIST_BY_TIER[hardeningTier(s)] || 0;

  }



  function syncOptionHull(opt, s, opts) {

    if (!opt || !opt.active) return;

    const max = optionHullMax(s);

    const prevMax = opt.getData('maxHealth') || OPTION_BASE_HP;

    opt.setData('maxHealth', max);

    opt.setData('optionHull', true);

    if (opts && opts.refill) {

      opt.health = max;

    } else if (opts && opts.grow) {

      const gained = Math.max(0, max - prevMax);

      opt.health = Math.min(max, (opt.health || prevMax) + gained);

    } else {

      opt.health = Math.min(max, opt.health == null ? max : opt.health);

    }

    updateOptionDamageVisual(s, opt);

  }



  function refreshSquadronHull(s, opts) {

    if (!s || !s.optionSprites || typeof s.optionSprites.getChildren !== 'function') return;

    for (const opt of s.optionSprites.getChildren()) {

      if (opt.active) syncOptionHull(opt, s, opts);

    }

  }



  function collectArmor(s) {

    if (!s) return;

    const prev = hardeningTier(s);

    if (prev >= HARDENING_MAX) {

      const bonus = 1000 + Math.max(0, (s.wave | 0) - 1) * 80;

      s.score = (s.score || 0) + bonus;

      s.displayScore?.(s.player?.x || 400, (s.player?.y || 300) - 18, bonus, { fontSize: '24px', fill: '#d4c4ff' });

      s.updateHighScoreText?.();

      noteOtherCapsuleCollected(s, HARDENING_LETTER);

      g.CATTY_ACHIEVEMENTS?.check?.(s);

      return;

    }

    s.optionArmorLevel = prev + 1;

    refreshSquadronHull(s, { grow: true });

    const bannerMsg = (s.optionLevel | 0) > 0

      ? HARDENING_LETTER + s.optionArmorLevel + ' OPTION DEFENSE  HULL ' + optionHullMax(s)

      : HARDENING_LETTER + s.optionArmorLevel + ' OPTION DEFENSE ACCRUED';

    popupBanner(

      s,

      s.player?.x,

      (s.player?.y || 300) - 22,

      bannerMsg,

      '#d4c4ff',

      '10px'

    );

    playSfx(s, 'sfx_opt_pickup', { volume: 0.42 });

    noteOtherCapsuleCollected(s, HARDENING_LETTER);

    g.CATTY_ACHIEVEMENTS?.check?.(s);

  }



  function ensureNearestTextures(s) {

    if (!s || !s.textures) return;

    for (const key of ['catty-option-breeds', 'catty-option-shots']) {

      if (s.textures.exists(key)) {

        const tex = s.textures.get(key);

        if (tex && tex.setFilter && typeof Phaser !== 'undefined') {

          tex.setFilter(Phaser.Textures.FilterMode.NEAREST);

        }

      }

    }

  }



  function boot(s) {

    if (!s) return;

    ensureNearestTextures(s);

    s.optionLevel = s.optionLevel | 0;

    s.optionArmorLevel = 0; // A0..A8 option-hardening; resets on boot like W/H/S/F

    s.optionFormation = 0;

    s.optionAnchorPos = null;

    s.optionHistory = [];

    s.optionCodicils = new Set();

    s.optionCodicilCount = 0;

    s.optionBreedsSeen = new Set();

    s.optionBreedsCount = 0;

    s.maxOptionPedigree = 1;

    s.optionSternPasses = 0;

    s.optionConsecutiveO = 0;

    s.optionPolarityMode = false;

    s.optionPolarity = 'solar';

    s.optionAbsorbCount = 0;

    s.cleaverCharge = 0;

    s.optionHaloSlowedCount = 0;

    s.optionPointBlankKills = 0;

    s.optionTapStreak = 0;

    s._optionTapStart = 0;

    s._optionWasFiring = false;

    s._optionLastFireInputAt = s.time ? s.time.now : 0;

    s._optionLastCTapAt = 0;

    s._optionCTapStreak = 0;

    s._optionFocusHoverMs = 0;

    s._optionCleaverHoldMs = 0;
    s._optionNextSecretWave = 0;
    s._optionCollidersWired = false;

    if (s.physics && s.physics.add) {
      if (!s.optionSprites || !s.optionSprites.scene || !s.optionSprites.children) s.optionSprites = s.physics.add.group();
      if (!s.optionBullets || !s.optionBullets.scene || !s.optionBullets.children) s.optionBullets = s.physics.add.group();
      if (!s.optionSecretNodes || !s.optionSecretNodes.scene || !s.optionSecretNodes.children) s.optionSecretNodes = s.physics.add.group();
      if (!s.optionTokens || !s.optionTokens.scene || !s.optionTokens.children) s.optionTokens = s.physics.add.group();
      if (!s.starlingFlock || !s.starlingFlock.scene || !s.starlingFlock.children) s.starlingFlock = s.physics.add.group();
    }
    if (s.add && (!s.optionOverlayGraphics || !s.optionOverlayGraphics.scene || !s.optionOverlayGraphics.active)) {
      s.optionOverlayGraphics = s.add.graphics().setDepth(4);
    }



    wireColliders(s);

    seedWaveSecretNodes(s, s.wave || 1);

  }



  function wireColliders(s) {

    if (!s || !s.physics || s._optionCollidersWired) return;

    s._optionCollidersWired = true;



    // 6-bounce worldbounds reflection on Option projectiles (from Getting Even Cattier!)

    if (s.physics.world && !s._optionWorldBoundsHandler) {

      s._optionWorldBoundsHandler = function (body) {

        const go = body && body.gameObject;

        if (!go || !go.active || !go.getData || !go.getData('isOptionProj')) return;

        const maxB = go.getData('maxBounces') | 0;

        if (maxB <= 0) return;

        const used = (go.getData('bouncesUsed') | 0) + 1;

        go.setData('bouncesUsed', used);

        if (Math.hypot(body.velocity.x, body.velocity.y) > 1) {

          go.setRotation(Math.atan2(body.velocity.y, body.velocity.x) + Math.PI / 2);

        }

        if (used >= maxB) {

          go.destroy();

        }

      };

      s.physics.world.on('worldbounds', s._optionWorldBoundsHandler);

      s.events?.once?.('shutdown', () => {
        s.physics.world?.off?.('worldbounds', s._optionWorldBoundsHandler);
        s._optionWorldBoundsHandler = null;
        s._optionCollidersWired = false;
        s.optionSprites = null;
        s.optionBullets = null;
        s.optionSecretNodes = null;
        s.optionTokens = null;
        s.starlingFlock = null;
        s.optionOverlayGraphics = null;
      });

    }



    // Option projectiles vs enemies, groundTargets, boatTowers, ordnance, secret nodes, starlings

    if (s.enemies) {

      s.physics.add.overlap(s.optionBullets, s.enemies, (proj, enemy) => {

        onOptionProjHitEnemy(s, proj, enemy);

      });

    }

    if (s.groundTargets) {

      s.physics.add.overlap(s.optionBullets, s.groundTargets, (proj, ground) => {

        if (!proj?.active || !ground?.active) return;

        if (ground.getData('boat') && !proj.isHoming) return;

        onOptionProjHitGround(s, proj, ground);

      });

    }

    if (s.boatTowers) {

      s.physics.add.overlap(s.optionBullets, s.boatTowers, (proj, tower) => {

        if (!proj?.active || !tower?.active) return;

        s.hitBoatTower?.(tower, proj);

      });

    }

    if (s.ordnance && g.CATTY_BOSSES) {

      s.physics.add.overlap(s.optionBullets, s.ordnance, (a, b) => {

        g.CATTY_BOSSES.hitOrdnance(a, b);

      }, g.CATTY_BOSSES.canHitOrdnance);

    }



    // Player & Option shots vs invisible easter-egg secret nodes & Castle Starling Flock

    for (const grp of [s.bullets, s.optionBullets]) {

      if (!grp) continue;

      s.physics.add.overlap(grp, s.optionSecretNodes, (shot, node) => {

        hitSecretNode(s, node, shot);

      });

      s.physics.add.overlap(grp, s.starlingFlock, (shot, bird) => {

        hitStarling(s, bird, shot);

      });

    }



    // Player collecting special codicil tokens (Clockwork Terrier, Amber Scarab, Azure 10x Candle)

    if (s.player && s.optionTokens) {

      s.physics.add.overlap(s.player, s.optionTokens, (_p, tok) => {

        collectCodicilToken(s, tok);

      });

    }



    // 10 HP Option escorts intercepting hostile bullets, ordnance & enemy craft!

    for (const hGrp of [s.enemyBullets, s.groundTargetBullets, s.bossBullets]) {

      if (!hGrp) continue;

      s.physics.add.overlap(s.optionSprites, hGrp, (opt, eb) => {

        damageOption(s, opt, eb, false);

      });

    }

    if (s.ordnance) {

      s.physics.add.overlap(s.optionSprites, s.ordnance, (opt, ord) => {

        if (!ord?.active || (s.time?.now ?? 0) < (ord.getData('armAt') || 0)) return;

        damageOption(s, opt, ord, true);

      });

    }

    if (s.enemies) {

      s.physics.add.overlap(s.optionSprites, s.enemies, (opt, enemy) => {

        onOptionRamEnemy(s, opt, enemy);

      });

    }

  }



  function wireBossCollider(s) {

    if (!s || !s.boss || !s.optionBullets || s._optionBossColliderWired) return;

    s._optionBossColliderWired = true;

    s.physics.add.overlap(s.boss, s.optionBullets, (boss, proj) => {

      if (!boss?.active || !boss.visible || !proj?.active) return;

      onOptionProjHitBoss(s, boss, proj);

    });

    if (s.bossBullets) {

      s.physics.add.overlap(s.optionSprites, s.bossBullets, (opt, bb) => {

        damageOption(s, opt, bb, false);

      });

    }

  }



  function consumeProjectilePierce(s, proj) {

    if (!proj || !proj.active) return;

    // Yarn-Ball Cluster Bomb bursts into 4 calico micro-beans on impact!

    if (proj.getData('clusterBurst') && !proj.getData('clustered')) {

      proj.setData('clustered', true);

      spawnClusterSubBeans(s, proj);

    }

    const left = (proj.getData('pierce') | 0) - 1;

    if (left <= 0) {

      proj.destroy();

    } else {

      proj.setData('pierce', left);

    }

  }



  function onOptionProjHitEnemy(s, proj, enemy) {

    if (!proj?.active || !enemy?.active) return;

    const hitKey = 'hit_' + (proj.getData('uid') || 0);

    const now = s.time ? s.time.now : 0;

    if (now - (enemy.getData(hitKey) || -999) < 120) return;

    enemy.setData(hitKey, now);



    // Check point-blank distance for Codicil #10 Collar Proximity Tags

    if (s.player && s.player.active) {

      const dist = Math.hypot(enemy.x - s.player.x, enemy.y - s.player.y);

      if (dist <= 145 && enemy.health <= 2) {

        s.optionPointBlankKills = (s.optionPointBlankKills || 0) + 1;

        if (s.optionPointBlankKills >= 3 && !hasCodicil(s, 'collarProximity')) {

          unlockCodicil(s, 'collarProximity', enemy.x, enemy.y);

        }

        if (hasCodicil(s, 'collarProximity')) {

          const mult = dist < 72 ? 5 : dist < 105 ? 3 : 2;

          const bonus = 120 * mult;

          s.score = (s.score || 0) + bonus;

          popupBanner(s, enemy.x, enemy.y - 20, 'COLLAR X' + mult + ' +' + bonus, '#7fffd4', '9px');

        }

      }

    }



    // Delegate actual enemy HP/kill handling to GameScene.hitEnemy (which calls damageAgainst)

    // Preserve pierce if > 1 by cloning a dummy or letting hitEnemy handle non-destroying pierce

    const pierce = proj.getData('pierce') | 0;

    if (pierce > 1) {

      proj.setData('keepAliveOnce', true);

      proj.setData('pierce', pierce - 1);

    }

    if (proj.getData('clusterBurst') && !proj.getData('clustered')) {

      proj.setData('clustered', true);

      spawnClusterSubBeans(s, proj);

    }

    s.hitEnemy?.(proj, enemy);



    // Velvet Halo bullet-cancel spark on enemy kill!

    if (!enemy.active && (hasCodicil(s, 'velvetHalo') || s.optionFormation === 6)) {

      cancelHaloSlowedBullets(s, enemy.x, enemy.y);

    }

  }



  function onOptionProjHitGround(s, proj, ground) {

    if (!proj?.active || !ground?.active) return;

    const wasCastle = ground.tierKey === 'high' || ground.tierKey === 'mid' ||

      ground.getData('job') === 'castle' || ground.getData('job') === 'fortress';

    const gx = ground.x, gy = ground.y;

    const dmg = damageAgainst(s, proj, ground, proj.getData('baseDmg') || 1);

    const extra = Math.max(0, Math.round(dmg) - 1);

    if (extra > 0 && ground.health > 1) {

      ground.health = Math.max(1, ground.health - extra);

    }

    if (proj.getData('clusterBurst') && !proj.getData('clustered')) {

      proj.setData('clustered', true);

      spawnClusterSubBeans(s, proj);

    }

    s.hitGroundTarget?.(ground, proj);



    // Castle Starling Flock secret trigger when destroying a fortress/castle with Options active!

    if (!ground.active && wasCastle && (s.optionLevel | 0) >= 2) {

      if (!hasCodicil(s, 'starlingFlock')) {

        unlockCodicil(s, 'starlingFlock', gx, gy);

      }

      spawnStarlingFlock(s, gx, gy);

    }

  }



  function onOptionProjHitBoss(s, boss, proj) {

    if (!boss?.active || !proj?.active) return;

    const pierce = proj.getData('pierce') | 0;

    if (pierce > 1) {

      const now = s.time ? s.time.now : 0;

      if (now - (proj.getData('lastBossHitAt') || -999) < 150) return;

      proj.setData('lastBossHitAt', now);

      proj.setData('keepAliveOnce', true);

      proj.setData('pierce', pierce - 1);

    }

    s.hitBoss?.(boss, proj);

  }



  function pickRandomBreed(s) {

    const seen = s && s.optionBreedsSeen ? s.optionBreedsSeen : new Set();

    const unseen = BREEDS.filter(b => !seen.has(b.id));

    if (unseen.length > 0 && Math.random() < 0.78) {

      return unseen[Math.floor(Math.random() * unseen.length)];

    }

    return BREEDS[Math.floor(Math.random() * BREEDS.length)];

  }



  function addOptionEscort(s, forcedBreedIdx) {

    if (!s || !s.optionSprites || !s.player) return null;

    ensureNearestTextures(s);

    const breed = forcedBreedIdx != null ? breedByIdx(forcedBreedIdx) : pickRandomBreed(s);

    if (!s.optionBreedsSeen) s.optionBreedsSeen = new Set();

    s.optionBreedsSeen.add(breed.id);

    s.optionBreedsCount = s.optionBreedsSeen.size;



    const px = s.player.x, py = s.player.y;

    const opt = s.optionSprites.create(px, py, 'hero-ship1');

    opt.setScale(0.4).setDepth((s.player.depth || 1) + 0.2).setTint(breed.trim);

    if (opt.body) {

      const r = Math.max(12, Math.round((opt.width || 64) * 0.22));

      opt.body.setCircle(r, (opt.width || 64) / 2 - r, (opt.height || 64) / 2 - r);

    }

    const hullMax = optionHullMax(s);

    opt.health = hullMax;

    opt.setData('maxHealth', hullMax);

    opt.setData('optionHull', true);

    opt.setData('breedIdx', breed.idx);

    opt.setData('breedId', breed.id);

    opt.setData('pedigreeLv', 1);

    opt.setData('xp', 0);

    opt.setData('animPhase', Math.floor(Math.random() * 10));

    opt.setData('aimAngle', -Math.PI / 2);

    opt.setData('lastShotAt', 0);

    opt.setData('lastMissileAt', 0);

    opt.setData('prowlVx', 0);

    opt.setData('prowlVy', 0);



    // 16-bit SNES pixel-art cat breed pilot head at (x, y - 8) cycling 10 frames @ 200 ms!

    let head = null;

    if (s.textures && s.textures.exists('catty-option-breeds')) {

      head = s.add.sprite(px, py - 8, 'catty-option-breeds', breed.idx * 10)

        .setScale(0.92)

        .setDepth(opt.depth + 0.3);

    } else if (s.textures && s.textures.exists('pcat01k')) {

      head = s.add.sprite(px, py - 8, 'pcat01k').setScale(0.15).setDepth(opt.depth + 0.3);

    }

    opt.setData('headSprite', head);



    const dmgG = s.add ? s.add.graphics().setDepth(opt.depth + 0.4) : null;

    opt.setData('damageGraphics', dmgG);



    opt.once('destroy', () => {

      head?.destroy?.();

      dmgG?.destroy?.();

      opt.getData('smokeEmitter')?.destroy?.();

    });



    s.optionLevel = s.optionSprites.countActive(true);

    return opt;

  }



  function updateOptionDamageVisual(s, opt) {

    if (!opt || !opt.active) return;

    const gph = opt.getData('damageGraphics');

    if (!gph) return;

    gph.clear();

    const ratio = Math.max(0, opt.health / (opt.getData('maxHealth') || OPTION_MAX_HP));

    if (ratio < 1) {

      const specks = Math.floor((1 - ratio) * 7);

      gph.fillStyle(0xff2a2a, 0.85);

      for (let i = 0; i < specks; i++) {

        const ox = ((i * 17 + opt.health * 7) % 15) - 7;

        const oy = ((i * 11 + opt.health * 5) % 13) - 6;

        gph.fillCircle(opt.x + ox, opt.y + oy, 1.8 + (i % 2));

      }

      if (ratio <= 0.3 && !opt.getData('smokeEmitter') && s.add && s.textures?.exists('red')) {

        const em = s.add.particles(0, 0, 'red', {

          emitting: true,

          speed: { min: 10, max: 30 },

          scale: { start: 0.08, end: 0 },

          alpha: { start: 0.45, end: 0 },

          lifespan: 360,

          frequency: 140,

          tint: 0x333333

        });

        em.startFollow(opt, 0, 6);

        opt.setData('smokeEmitter', em);

      }

    }

  }



  function damageOption(s, opt, projectile, isOrdnance) {

    if (!opt?.active || !projectile?.active) return false;

    const hullCap = opt.getData('maxHealth') || optionHullMax(s);

    // Solar/Lunar Polarity Coat absorption!

    if (s.optionPolarityMode && !isOrdnance) {

      const tint = projectile.tintTopLeft ?? 0xffffff;

      const r = (tint >> 16) & 255, b = tint & 255;

      const bulletLunar = b > r + 25;

      const match = (s.optionPolarity === 'lunar' && bulletLunar) || (s.optionPolarity === 'solar' && !bulletLunar);

      if (match) {

        projectile.destroy();

        opt.health = Math.min(hullCap, opt.health + 1);

        updateOptionDamageVisual(s, opt);

        s.optionAbsorbCount = (s.optionAbsorbCount || 0) + 1;

        s.score = (s.score || 0) + 120;

        if (s.optionAbsorbCount % 3 === 0) {

          firePolarityReleaseVolley(s, opt);

        }

        return true;

      }

    }



    const px = projectile.x, py = projectile.y;

    projectile.destroy();

    if (isOrdnance) {

      s.ordnanceIntercepts = (s.ordnanceIntercepts || 0) + 1;

      g.CATTY_ARCADE?.impact?.(s, px, py, false);

    }



    // Option Armor resist: chance to soak the hit without spending hull.

    const resist = optionResistChance(s);

    if (resist > 0 && Math.random() < resist) {

      playSfx(s, 'playerHitSound', { volume: 0.18 });

      opt.setTint(0xd4c4ff);

      s.time?.delayedCall?.(90, () => {

        if (opt.active) opt.setTint(breedByIdx(opt.getData('breedIdx')).trim);

      });

      if (!hasCodicil(s, 'reboundCounter')) {

        unlockCodicil(s, 'reboundCounter', opt.x, opt.y);

      }

      fireReboundCounterLance(s, opt);

      g.CATTY_ACHIEVEMENTS?.check?.(s);

      return true;

    }



    opt.health = (opt.health || hullCap) - 1;

    playSfx(s, 'playerHitSound', { volume: 0.35 });



    // Codicil #13 Rebound Counter-Lance: unlock on first escort block & slingshot 2.5x lance back!

    if (!hasCodicil(s, 'reboundCounter')) {

      unlockCodicil(s, 'reboundCounter', opt.x, opt.y);

    }

    fireReboundCounterLance(s, opt);



    if (opt.health <= 0) {

      destroyOption(s, opt);

    } else {

      opt.setTint(0xff2222);

      updateOptionDamageVisual(s, opt);

      s.time?.delayedCall?.(100, () => {

        if (opt.active) opt.setTint(breedByIdx(opt.getData('breedIdx')).trim);

      });

    }

    g.CATTY_ACHIEVEMENTS?.check?.(s);

    return true;

  }



  function destroyOption(s, opt) {

    if (!opt || !opt.active) return;

    const x = opt.x, y = opt.y;

    g.CATTY_ARCADE?.impact?.(s, x, y, true);

    playSfx(s, 'enemyExplosionSound', { volume: 0.38 });

    opt.destroy();

    s.optionLevel = s.optionSprites ? s.optionSprites.countActive(true) : Math.max(0, (s.optionLevel | 0) - 1);

    if (s.optionLevel === 0) {

      s.optionAnchorPos = null;

      if ((s.optionArmorLevel | 0) > 0) {

        s.optionArmorLevel = 0;

        refreshSquadronHull(s);

        popupBanner(s, s.player?.x, (s.player?.y || 300) - 22, 'OPTION DEFENSE RESET', '#ff8888', '10px');

      }

    }

  }



  function onOptionRamEnemy(s, opt, enemy) {

    if (!opt?.active || !enemy?.active) return;

    const ramDmg = 8;

    if (enemy.health > ramDmg) {

      enemy.health -= ramDmg;

      g.CATTY_ARCADE?.impact?.(s, enemy.x, enemy.y, false);

    } else {

      const dummy = {

        active: true,

        x: opt.x,

        y: opt.y,

        destroy() {},

        getData: () => null

      };

      enemy.health = 1;

      s.hitEnemy?.(dummy, enemy);

    }

    destroyOption(s, opt);

  }



  // Last-line protective escort intercept right before player.loseLife triggers

  function interceptPlayerHit(s, threat) {

    if (!s || !s.optionSprites || !s.player?.active) return false;

    // Options physically absorb projectiles in their own sprite hitboxes via physics.add.overlap.

    // Sacrificial escort ram applies only when an enemy craft body collides with player.

    const isEnemyCraft = s.enemies && s.enemies.contains && s.enemies.contains(threat);

    if (!isEnemyCraft) return false;

    const kids = s.optionSprites.getChildren().filter(o => o.active);

    if (!kids.length) return false;

    let best = null, bestD = 42;

    for (const o of kids) {

      const d = Math.hypot(o.x - s.player.x, o.y - s.player.y);

      if (d <= bestD) {

        best = o;

        bestD = d;

      }

    }

    if (best) {

      onOptionRamEnemy(s, best, threat);

      return true;

    }

    return false;

  }



  function directionalFormationOnPickup(s) {

    const ck = s && s.cursorKeys;

    if (!ck) return null;

    if (ck.left?.isDown) return 1;      // WIDE VALKYRIE

    if (ck.down?.isDown) return 2;      // SHADOW SNAKE

    if (ck.right?.isDown) return 5;     // CANOPY LOOM WEB

    if (ck.up?.isDown) return 4;        // SEARCHLIGHT LOCK

    return null;

  }



  function collectPickup(s) {

    if (!s) return;

    ensureNearestTextures(s);

    playSfx(s, 'sfx_opt_pickup', { volume: 0.5 });



    // Track consecutive 'O' pickups for Codicil #2 Horizon Broadside!

    s.optionConsecutiveO = (s.optionConsecutiveO || 0) + 1;

    if (s.optionConsecutiveO >= 3 && !hasCodicil(s, 'horizonBroadside')) {

      unlockCodicil(s, 'horizonBroadside', s.player?.x, s.player?.y);

    }



    const dirForm = directionalFormationOnPickup(s);

    if (dirForm != null && dirForm !== s.optionFormation) {

      s.optionFormation = dirForm;

      popupBanner(s, s.player?.x, (s.player?.y || 300) - 34, formationByIdx(dirForm).name, '#8ef6ff', '10px');

    }



    const activeCount = s.optionSprites ? s.optionSprites.countActive(true) : (s.optionLevel | 0);

    if (activeCount < MAX_OPTIONS) {

      const opt = addOptionEscort(s);

      const breed = opt ? breedByIdx(opt.getData('breedIdx')) : BREEDS[0];

      popupBanner(s, s.player?.x, (s.player?.y || 300) - 22, 'O' + s.optionLevel + ' ' + breed.name, breed.coatHex, '10px');

    } else {

      // O8 Overflow: +2,000 bonus + Codicil #14 Overflow Candle Surge!

      const bonus = 2000;

      s.score = (s.score || 0) + bonus;

      s.displayScore?.(s.player?.x || 400, (s.player?.y || 300) - 18, bonus, { fontSize: '26px', fill: '#8ef6ff' });

      s.updateHighScoreText?.();

      if (!hasCodicil(s, 'overflowCandles')) {

        unlockCodicil(s, 'overflowCandles', s.player?.x, s.player?.y);

      }

      triggerOverflowNovaAndCandles(s);

    }

    g.CATTY_ACHIEVEMENTS?.check?.(s);

  }



  function noteOtherCapsuleCollected(s, type) {

    if (!s || type === 'O') return;

    s.optionConsecutiveO = 0;

  }



  function cycleFormation(s, step) {

    if (!s) return 0;

    const now = s.time ? s.time.now : 0;

    // Double-tap [C] detection for Codicil #7 Solar-Lunar Coat polarity toggle!

    if (now - (s._optionLastCTapAt || 0) <= 370) {

      s._optionCTapStreak = (s._optionCTapStreak || 0) + 1;

      if (s._optionCTapStreak >= 2 && !hasCodicil(s, 'solarLunar')) {

        unlockCodicil(s, 'solarLunar', s.player?.x, s.player?.y);

      }

      if (hasCodicil(s, 'solarLunar')) {

        s.optionPolarityMode = true;

        s.optionPolarity = s.optionPolarity === 'solar' ? 'lunar' : 'solar';

        popupBanner(

          s,

          s.player?.x || 400,

          (s.player?.y || 300) - 34,

          s.optionPolarity === 'lunar' ? 'LUNAR CYAN COAT' : 'SOLAR AMBER COAT',

          s.optionPolarity === 'lunar' ? '#6ce8ff' : '#ffbe55',

          '10px'

        );

      }

    } else {

      s._optionCTapStreak = 0;

    }

    s._optionLastCTapAt = now;



    const d = step == null ? 1 : step;

    s.optionFormation = ((s.optionFormation | 0) + d + FORMATIONS.length) % FORMATIONS.length;

    s.optionAnchorPos = null;

    playSfx(s, 'sfx_opt_form', { volume: 0.45 });

    const f = formationByIdx(s.optionFormation);

    popupBanner(s, s.player?.x || 400, (s.player?.y || 300) - 20, 'ARRAY: ' + f.name, '#8ef6ff', '10px');

    return s.optionFormation;

  }



  function findTargetsInField(s) {

    const out = [];

    if (s.boss && s.boss.active && s.boss.visible && s.boss.y > -20) out.push(s.boss);

    if (s.enemies) {

      for (const e of s.enemies.getChildren()) {

        if (e.active && e.y > -10 && e.y < 605 && e.x > -10 && e.x < 810) out.push(e);

      }

    }

    if (s.ordnance) {

      for (const m of s.ordnance.getChildren()) {

        if (m.active && m.y > 0 && m.y < 595) out.push(m);

      }

    }

    if (s.groundTargets) {

      for (const gt of s.groundTargets.getChildren()) {

        if (gt.active && gt.y > 10 && gt.y < 575) out.push(gt);

      }

    }

    return out;

  }



  function nearestTargetFrom(targets, x, y, filterFn) {

    let best = null, bestD = 1e9;

    for (const t of targets) {

      if (filterFn && !filterFn(t)) continue;

      const d = Math.hypot((t.x || 0) - x, (t.y || 0) - y);

      if (d < bestD) {

        best = t;

        bestD = d;

      }

    }

    return best;

  }



  // Compute ideal formation position & base aim angle for Option i of n

  function computeSlot(s, opt, idx, n, now, shiftHeld, targets) {

    const px = s.player ? s.player.x : 400;

    const py = s.player ? s.player.y : 480;

    const form = s.optionFormation | 0;

    let tx = px, ty = py, aim = -Math.PI / 2;



    if (form === 0) {

      // 0: CAROUSEL ORBIT (exact Getting Even Cattier! formula + Shift tight defense)

      const angle = (now / 1000) + (TAU * idx) / Math.max(1, n);

      const r = (shiftHeld ? 34 : 60) + Math.sin(now / 500 + idx) * 5;

      tx = px + Math.cos(angle) * r;

      ty = py + Math.sin(angle) * r;

      aim = -Math.PI / 2;

    } else if (form === 1) {

      // 1: WIDE VALKYRIE (broad wing line abreast / Shift twin-shoulder phalanx)

      const side = idx % 2 === 0 ? -1 : 1;

      const rank = Math.floor(idx / 2) + 1;

      const spreadX = shiftHeld ? 18 + rank * 11 : 34 + rank * 32;

      const spreadY = shiftHeld ? -8 + rank * 5 : 4 + rank * 6;

      tx = px + side * spreadX;

      ty = py + spreadY;

      aim = shiftHeld ? -Math.PI / 2 : -Math.PI / 2 + side * (0.04 * rank);

    } else if (form === 2) {

      // 2: SHADOW SNAKE (60 Hz path-history ribbon / Shift locks relative offsets)

      if (shiftHeld && opt.getData('lockedDx') != null) {

        tx = px + opt.getData('lockedDx');

        ty = py + opt.getData('lockedDy');

      } else {

        const hist = s.optionHistory || [];

        const step = Math.min(hist.length - 1, (idx + 1) * 7);

        const pt = step >= 0 && hist[step] ? hist[step] : { x: px, y: py + (idx + 1) * 18 };

        tx = pt.x;

        ty = pt.y;

        opt.setData('lockedDx', tx - px);

        opt.setData('lockedDy', ty - py);

      }

      aim = -Math.PI / 2;

    } else if (form === 3) {

      // 3: REVERSE THRUST (counter-steering gimbal array; Shift freezes gimbal angle!)

      const angle = -Math.PI / 2 + ((idx - (n - 1) / 2) * 0.42);

      const r = 48 + (idx % 2) * 12;

      tx = px + Math.cos(angle) * r;

      ty = py + Math.sin(angle) * r + 10;

      if (shiftHeld && opt.getData('lockedGimbal') != null) {

        aim = opt.getData('lockedGimbal');

      } else {

        const vx = s.player?.body?.velocity?.x || 0;

        const vy = s.player?.body?.velocity?.y || 0;

        if (Math.hypot(vx, vy) > 18) {

          aim = Math.atan2(-vy, -vx);

        } else {

          aim = -Math.PI / 2;

        }

        opt.setData('lockedGimbal', aim);

      }

    } else if (form === 4) {

      // 4: SEARCHLIGHT LOCK (V-chevron escorts with 360-deg target-tracking turrets)

      const side = idx % 2 === 0 ? -1 : 1;

      const rank = Math.floor(idx / 2) + 1;

      tx = px + side * (28 + rank * 20);

      ty = py - 14 + rank * 14;

      const tgt = shiftHeld

        ? (s.boss?.active && s.boss.visible ? s.boss : nearestTargetFrom(targets, tx, ty))

        : nearestTargetFrom(targets, tx, ty);

      if (tgt) aim = Math.atan2(tgt.y - ty, tgt.x - tx);

    } else if (form === 5) {

      // 5: CANOPY LOOM WEB (forward semicircle projecting geodesic lock dome ahead)

      const frac = n === 1 ? 0.5 : idx / (n - 1);

      const arc = -Math.PI + 0.35 + frac * (Math.PI - 0.70);

      const r = shiftHeld ? 44 : 62;

      tx = px + Math.cos(arc) * r;

      ty = py + Math.sin(arc) * r - 8;

      const domeY = py - 125;

      const domeTgt = nearestTargetFrom(targets, px, domeY, t => Math.hypot(t.x - px, t.y - domeY) <= 155);

      aim = domeTgt ? Math.atan2(domeTgt.y - ty, domeTgt.x - tx) : (-Math.PI / 2 + (frac - 0.5) * 0.45);

    } else if (form === 6) {

      // 6: FAMILIAR PROWL (spring-leashed prowlers that lunge toward nearby prey)

      const homeAng = (TAU * idx) / Math.max(1, n) - Math.PI / 2;

      let hx = px + Math.cos(homeAng) * 52;

      let hy = py + Math.sin(homeAng) * 44 - 12;

      const prey = nearestTargetFrom(targets, hx, hy, t => Math.hypot(t.x - px, t.y - py) < 250);

      if (prey && !shiftHeld) {

        hx += Math.max(-56, Math.min(56, (prey.x - hx) * 0.36));

        hy += Math.max(-56, Math.min(56, (prey.y - hy) * 0.36));

        aim = Math.atan2(prey.y - opt.y, prey.x - opt.x);

      }

      const vx = ((opt.getData('prowlVx') || 0) + (hx - opt.x) * 0.16) * 0.74;

      const vy = ((opt.getData('prowlVy') || 0) + (hy - opt.y) * 0.16) * 0.74;

      opt.setData('prowlVx', vx);

      opt.setData('prowlVy', vy);

      tx = opt.x + vx;

      ty = opt.y + vy;

    } else {

      // 7: PINWHEEL ANCHOR (CW inner / CCW outer rings; Shift parks station in world space!)

      if (shiftHeld) {

        if (!s.optionAnchorPos) s.optionAnchorPos = { x: px, y: py };

      } else {

        s.optionAnchorPos = null;

      }

      const cx = s.optionAnchorPos ? s.optionAnchorPos.x : px;

      const cy = s.optionAnchorPos ? s.optionAnchorPos.y : py;

      const inner = idx < 4;

      const ringN = inner ? Math.min(4, n) : Math.max(1, n - 4);

      const ringIdx = inner ? idx : idx - 4;

      const dir = inner ? 1 : -1;

      const ang = dir * (now / (inner ? 760 : 1080)) + (TAU * ringIdx) / ringN;

      const r = inner ? 42 : 78;

      tx = cx + Math.cos(ang) * r;

      ty = cy + Math.sin(ang) * r;

      const tgt = nearestTargetFrom(targets, tx, ty);

      aim = s.optionAnchorPos && tgt ? Math.atan2(tgt.y - ty, tgt.x - tx) : -Math.PI / 2;

    }



    // Apply self-directing Hidden Codicil angle & position ramifications!

    if (hasCodicil(s, 'prowlerHound') && form !== 6 && !shiftHeld) {

      const near = nearestTargetFrom(targets, tx, ty, t => Math.hypot(t.x - tx, t.y - ty) < 230);

      if (near) {

        tx += Math.max(-34, Math.min(34, (near.x - tx) * 0.24));

        ty += Math.max(-34, Math.min(34, (near.y - ty) * 0.24));

      }

    }

    if (hasCodicil(s, 'sundialSwivel') && form <= 2) {

      const near = nearestTargetFrom(targets, tx, ty);

      if (near) {

        const want = Math.atan2(near.y - ty, near.x - tx);

        let diff = Math.atan2(Math.sin(want - (-Math.PI / 2)), Math.cos(want - (-Math.PI / 2)));

        diff = Math.max(-0.96, Math.min(0.96, diff)); // +/- 55 degrees self-directing gimbal!

        aim = -Math.PI / 2 + diff;

      }

    }

    if (hasCodicil(s, 'horizonBroadside') && idx % 2 === 1) {

      const flanker = nearestTargetFrom(targets, tx, ty, t => Math.abs(t.y - py) < 76 && Math.abs(t.x - px) > 75);

      if (flanker) {

        aim = flanker.x < px ? Math.PI : 0;

      }

    }

    if (hasCodicil(s, 'tailgunnerAft') && idx === n - 1) {

      const stern = nearestTargetFrom(targets, tx, ty, t => t.y > py + 36);

      if (stern) {

        aim = Math.atan2(stern.y - ty, stern.x - tx);

      }

    }



    tx = Math.max(18, Math.min(782, tx));

    ty = Math.max(22, Math.min(582, ty));

    return { x: tx, y: ty, aim };

  }



  function createOptionProjectile(s, opt, breed, frame, x, y, angle, speed, cfg) {

    if (!s || !s.optionBullets) return null;

    const useSheet = s.textures && s.textures.exists('catty-option-shots');

    const p = useSheet

      ? s.optionBullets.create(x, y, 'catty-option-shots', frame)

      : s.optionBullets.create(x, y, 'bullet');

    if (!p || !p.body) return null;

    const scale = (cfg && cfg.scale) || 0.48;

    p.setScale(scale).setDepth(3).setAlpha(1);

    if (!useSheet) p.setTint(breed.trim);

    const hitR = (cfg && cfg.hitR) || 10;

    if (useSheet) {

      const r = Math.max(5, Math.round(hitR / Math.max(0.3, scale)));

      p.body.setCircle(r, 32 - r, 32 - r);

    }

    const uid = (s._optProjUid = (s._optProjUid || 0) + 1);

    p.setData('uid', uid);

    p.setData('isOptionProj', true);

    p.setData('breedIdx', breed.idx);

    p.setData('breedId', breed.id);

    p.setData('pedigreeLv', opt ? (opt.getData('pedigreeLv') || 1) : 1);

    p.setData('ownerOpt', opt || null);

    p.setData('born', s.time ? s.time.now : 0);

    p.setData('baseDmg', (cfg && cfg.baseDmg) || 1);

    p.setData('pierce', (cfg && cfg.pierce) || 1);

    p.setData('codicilMult', (cfg && cfg.codicilMult) || 1);

    p.setData('kin', (cfg && cfg.kin) || 'straight');

    p.setData('maxBounces', (cfg && cfg.maxBounces) || 0);

    p.setData('bouncesUsed', 0);

    p.isHoming = !!(cfg && cfg.isHoming);



    if ((cfg && cfg.maxBounces) > 0) {

      p.setCollideWorldBounds(true).setBounce(1);

      p.body.onWorldBounds = true;

    }



    p.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);

    p.setRotation(angle + Math.PI / 2);

    if (cfg && cfg.spin) p.setAngularVelocity(cfg.spin);

    if (cfg && cfg.extra) {

      for (const [k, v] of Object.entries(cfg.extra)) p.setData(k, v);

    }

    return p;

  }



  function spawnClusterSubBeans(s, parentProj) {

    if (!s || !parentProj) return;

    const breed = breedByIdx(parentProj.getData('breedIdx'));

    const owner = parentProj.getData('ownerOpt');

    for (let k = 0; k < 4; k++) {

      const ang = -Math.PI / 2 + (k - 1.5) * 0.52;

      createOptionProjectile(s, owner, breed, 1, parentProj.x, parentProj.y, ang, 310, {

        scale: 0.36,

        baseDmg: 0.65,

        maxBounces: 2

      });

    }

  }



  function fireBreedRegularShot(s, opt, breed, aim, codicilMult, shiftHeld, targets) {

    const x = opt.x, y = opt.y - 6;

    const focusBoost = shiftHeld && hasCodicil(s, 'amberScarab') ? 1.3 : 1.0;

    const focusPierce = shiftHeld && hasCodicil(s, 'amberScarab') ? 1 : 0;



    if (breed.idx === 0) {

      // Siamese: Jade Boomerang Claw (curves out & arcs back through flanks!)

      const side = (opt.x >= (s.player?.x || 400)) ? 1 : -1;

      createOptionProjectile(s, opt, breed, 0, x, y, aim + side * 0.32, 370 * focusBoost, {

        scale: 0.50,

        pierce: 2 + focusPierce,

        codicilMult,

        kin: 'boomerang',

        spin: 420 * side,

        extra: { curveSide: -side }

      });

    } else if (breed.idx === 1) {

      // Calico: Tri-Bean Confetti Burst (-15, 0, +15 deg)

      for (const off of [-0.26, 0, 0.26]) {

        createOptionProjectile(s, opt, breed, 1, x, y, aim + off, 355 * focusBoost, {

          scale: 0.42,

          baseDmg: 0.55,

          pierce: 1 + focusPierce,

          codicilMult,

          kin: 'flutter',

          maxBounces: 2

        });

      }

    } else if (breed.idx === 2) {

      // Russian Blue: 6-Bank Billiard Prism (6-bounce worldbounds bank shot!)

      const bank = ((opt.getData('shotSeq') || 0) % 2 === 0 ? 1 : -1) * (shiftHeld ? 0.14 : 0.44);

      opt.setData('shotSeq', (opt.getData('shotSeq') || 0) + 1);

      createOptionProjectile(s, opt, breed, 2, x, y, aim + bank, 430 * focusBoost, {

        scale: 0.46,

        pierce: 1 + focusPierce,

        codicilMult,

        maxBounces: 6

      });

    } else if (breed.idx === 3) {

      // Orange Tabby: Buzz-Biscuit Saw (spinning multi-pierce wheel)

      createOptionProjectile(s, opt, breed, 3, x, y, aim, 235 * focusBoost, {

        scale: 0.54,

        baseDmg: 0.85,

        pierce: 3 + focusPierce,

        codicilMult,

        spin: 560

      });

    } else if (breed.idx === 4) {

      // Tuxedo: Bowtie Orthogonal Step-Laser (90-degree dogleg snap onto target X!)

      const tgt = nearestTargetFrom(targets, x, y - 120);

      createOptionProjectile(s, opt, breed, 4, x, y, aim, 445 * focusBoost, {

        scale: 0.48,

        pierce: 1 + focusPierce,

        codicilMult,

        kin: 'steplaser',

        extra: { stepGoalX: tgt ? tgt.x : x, stepped: false }

      });

    } else if (breed.idx === 5) {

      // Persian: Velvet Electro-Dander Cloud (drifting expanding static puff)

      createOptionProjectile(s, opt, breed, 5, x, y, aim, 255 * focusBoost, {

        scale: 0.46,

        baseDmg: 0.9,

        pierce: 2 + focusPierce,

        codicilMult,

        kin: 'dander'

      });

    } else if (breed.idx === 6) {

      // Bengal: 45-Deg Twin Pounce-Fangs

      for (const side of [-1, 1]) {

        createOptionProjectile(s, opt, breed, 6, x + side * 4, y, aim + side * (shiftHeld ? 0.18 : 0.56), 415 * focusBoost, {

          scale: 0.44,

          baseDmg: 0.72,

          pierce: 1 + focusPierce,

          codicilMult,

          kin: 'pounce',

          extra: { snapSide: -side }

        });

      }

    } else {

      // Scottish Fold: Concentric Purr-Halo (expanding acoustic wave ring)

      createOptionProjectile(s, opt, breed, 7, x, y, aim, 320 * focusBoost, {

        scale: 0.42,

        baseDmg: 0.95,

        pierce: 2 + focusPierce,

        codicilMult,

        kin: 'purrhalo',

        hitR: 14

      });

    }

  }



  function kittenMissileUnlocked(s, opt) {

    if (!s || !opt) return false;

    if ((opt.getData('pedigreeLv') || 1) >= 2) return true;

    if ((s.homingMissileLevel || 0) >= 1) return true;

    if ((s.optionLevel || 0) >= 2 && (s.wave || 1) >= 2) return true;

    return false;

  }



  function fireBreedKittenMissile(s, opt, breed, aim, codicilMult, targets) {

    const x = opt.x, y = opt.y - 8;

    const tgt = nearestTargetFrom(targets, x, y);

    const lockAng = tgt ? Math.atan2(tgt.y - y, tgt.x - x) : aim;



    if (breed.idx === 0) {

      // 8: Siamese Yo-Yo Tether Harpoon

      createOptionProjectile(s, opt, breed, 8, x, y, lockAng, 420, {

        scale: 0.56,

        baseDmg: 1.5,

        pierce: 3,

        codicilMult,

        kin: 'yoyo',

        extra: { yoyoTurned: false }

      });

    } else if (breed.idx === 1) {

      // 9: Calico Yarn-Ball Cluster Bomb

      createOptionProjectile(s, opt, breed, 9, x, y, lockAng, 290, {

        scale: 0.56,

        baseDmg: 1.35,

        codicilMult,

        spin: 340,

        extra: { clusterBurst: true }

      });

    } else if (breed.idx === 2) {

      // 10: Russian Blue Periscope Bank-Seeker

      const side = x < 400 ? -0.82 : 0.82;

      createOptionProjectile(s, opt, breed, 10, x, y, -Math.PI / 2 + side, 390, {

        scale: 0.52,

        baseDmg: 1.45,

        codicilMult,

        isHoming: true,

        maxBounces: 4,

        kin: 'bankseeker'

      });

    } else if (breed.idx === 3) {

      // 11: Orange Tabby Belly-Flop Anvil Rocket

      createOptionProjectile(s, opt, breed, 11, x, y, lockAng, 275, {

        scale: 0.58,

        baseDmg: 1.85,

        pierce: 2,

        codicilMult,

        kin: 'anvil'

      });

    } else if (breed.idx === 4) {

      // 12: Tuxedo Guillotine Cufflink Shears

      for (const side of [-1, 1]) {

        createOptionProjectile(s, opt, breed, 12, x + side * 10, y, lockAng - side * 0.2, 410, {

          scale: 0.48,

          baseDmg: 1.0,

          pierce: 2,

          codicilMult

        });

      }

    } else if (breed.idx === 5) {

      // 13: Persian Royal Cushion Vortex

      createOptionProjectile(s, opt, breed, 13, x, y - 12, lockAng, 165, {

        scale: 0.58,

        baseDmg: 1.35,

        pierce: 3,

        codicilMult,

        spin: 180,

        kin: 'cushion'

      });

    } else if (breed.idx === 6) {

      // 14: Bengal River-Fisher Hydro Torpedo (isHoming = true -> sinks navy river boats!)

      const boatTgt = nearestTargetFrom(targets, x, y, t => t.getData && t.getData('boat')) || tgt;

      const bAng = boatTgt ? Math.atan2(boatTgt.y - y, boatTgt.x - x) : lockAng;

      createOptionProjectile(s, opt, breed, 14, x, y, bAng, 405, {

        scale: 0.54,

        baseDmg: 1.75,

        codicilMult,

        isHoming: true,

        kin: 'seeker'

      });

    } else {

      // 15: Scottish Fold Echo-Chime Gyro Bell-Bomb

      createOptionProjectile(s, opt, breed, 15, x, y, lockAng, 325, {

        scale: 0.54,

        baseDmg: 1.55,

        pierce: 2,

        codicilMult,

        isHoming: true,

        kin: 'seeker'

      });

    }

  }



  function fireReboundCounterLance(s, opt) {

    if (!s || !opt?.active) return;

    const targets = findTargetsInField(s);

    const tgt = (s.boss?.active && s.boss.visible) ? s.boss : nearestTargetFrom(targets, opt.x, opt.y);

    const ang = tgt ? Math.atan2(tgt.y - opt.y, tgt.x - opt.x) : -Math.PI / 2;

    const breed = breedByIdx(opt.getData('breedIdx'));

    createOptionProjectile(s, opt, breed, 22, opt.x, opt.y - 6, ang, 510, {

      scale: 0.56,

      baseDmg: 1.4,

      pierce: 3,

      codicilMult: 2.5,

      isHoming: true

    });

  }



  function firePolarityReleaseVolley(s, opt) {

    if (!s || !opt?.active) return;

    const breed = breedByIdx(opt.getData('breedIdx'));

    playSfx(s, 'sfx_opt_codicil', { volume: 0.36 });

    for (let k = 0; k < 6; k++) {

      const ang = -Math.PI / 2 + (k - 2.5) * 0.42;

      createOptionProjectile(s, opt, breed, 23, opt.x, opt.y - 6, ang, 380, {

        scale: 0.46,

        baseDmg: 1.2,

        pierce: 2,

        codicilMult: 1.6,

        isHoming: true,

        kin: 'seeker'

      });

    }

  }



  function fireHyperCleaverWave(s) {

    if (!s || !s.player?.active) return;

    const breed = BREEDS[0];

    playSfx(s, 'sfx_opt_codicil', { volume: 0.48 });

    popupBanner(s, s.player.x, s.player.y - 38, 'HYPER WHISKER-CLEAVER!', '#ff7ae6', '10px');

    for (const off of [-0.25, 0, 0.25]) {

      createOptionProjectile(s, null, breed, 22, s.player.x, s.player.y - 22, -Math.PI / 2 + off, 470, {

        scale: 0.85,

        baseDmg: 2.0,

        pierce: 6,

        codicilMult: 3.0,

        hitR: 20

      });

    }

  }



  function triggerOverflowNovaAndCandles(s) {

    if (!s || !s.player) return;

    const px = s.player.x, py = s.player.y;

    const breed = BREEDS[2];

    for (let k = 0; k < 8; k++) {

      const ang = (TAU * k) / 8;

      createOptionProjectile(s, null, breed, 21, px, py, ang, 390, {

        scale: 0.56,

        baseDmg: 1.6,

        pierce: 3,

        codicilMult: 2.0,

        maxBounces: 3

      });

    }

    for (let k = -1; k <= 1; k += 2) {

      spawnCodicilToken(s, Math.max(48, Math.min(752, px + k * 54)), Math.max(40, py - 90), 21, 'azureCandle', 1200);

    }

  }



  // Invisible playfield easter-egg targets (completely invisible until grazed by shots!)

  function seedWaveSecretNodes(s, wave) {

    if (!s || !s.optionSecretNodes || !s.textures) return;

    s._optionNextSecretWave = wave;

    const spots = [

      { x: 140 + ((wave * 97) % 210), y: -35, vy: 28 },

      { x: 450 + ((wave * 131) % 220), y: -175, vy: 31 }

    ];

    for (const sp of spots) {

      const key = s.textures.exists('catty-option-shots') ? 'catty-option-shots' : 'bullet';

      const node = s.optionSecretNodes.create(sp.x, sp.y, key, 16);

      if (!node || !node.body) continue;

      node.setAlpha(0).setScale(0.75).setDepth(5);

      node.body.setCircle(22, 10, 10);

      node.setVelocity(0, sp.vy);

      node.setData('hp', 4);

      node.setData('secretNode', true);

    }

  }



  function hitSecretNode(s, node, shot) {

    if (!node?.active || !shot?.active) return;

    const now = s.time ? s.time.now : 0;

    if (now - (node.getData('lastHitAt') || -999) < 85) return;

    node.setData('lastHitAt', now);

    if (!shot.getData?.('keepAliveOnce')) shot.destroy();



    const hp = (node.getData('hp') || 4) - 1;

    node.setData('hp', hp);

    node.setAlpha(0.92).setFrame?.(16);

    g.CATTY_ARCADE?.impact?.(s, node.x, node.y, hp <= 0);



    if (hp <= 0) {

      const nx = node.x, ny = node.y;

      node.destroy();

      s.score = (s.score || 0) + 1500;

      s.updateHighScoreText?.();

      // Brief reliquary burst sprite (frame 17)

      if (s.add && s.textures?.exists('catty-option-shots')) {

        const rel = s.add.sprite(nx, ny, 'catty-option-shots', 17).setScale(0.85).setDepth(130);

        s.tweens?.add?.({

          targets: rel,

          y: ny - 26,

          scale: 1.15,

          alpha: 0,

          duration: 720,

          onComplete: () => rel.destroy()

        });

      }

      if (!unlockCodicil(s, null, nx, ny)) {

        // All 16 codicils already unlocked -> drop a bonus Azure 10x Cat-Candle!

        spawnCodicilToken(s, nx, ny, 21, 'azureCandle', 2500);

      }

    } else {

      s.time?.delayedCall?.(130, () => {

        if (node.active) node.setAlpha(0);

      });

    }

  }



  // Castle Starling Flock: cone of 7 Rose-Gold Origami Starlings awarding +150 per hit tick!

  function spawnStarlingFlock(s, x, y) {

    if (!s || !s.starlingFlock) return;

    const key = s.textures?.exists('catty-option-shots') ? 'catty-option-shots' : 'bullet';

    playSfx(s, 'sfx_opt_codicil', { volume: 0.36 });

    for (let i = 0; i < 7; i++) {

      const off = (i - 3);

      const bird = s.starlingFlock.create(

        Math.max(36, Math.min(764, x + off * 22)),

        Math.max(40, Math.min(560, y - Math.abs(off) * 8)),

        key,

        18

      );

      if (!bird || !bird.body) continue;

      bird.setScale(0.55).setDepth(7);

      bird.body.setCircle(16, 16, 16);

      bird.setVelocity(off * 18, -92 - (3 - Math.abs(off)) * 8);

      bird.setData('ticksLeft', 6);

    }

  }



  function hitStarling(s, bird, shot) {

    if (!bird?.active || !shot?.active) return;

    const now = s.time ? s.time.now : 0;

    if (now - (bird.getData('lastTickAt') || -999) < 95) return;

    bird.setData('lastTickAt', now);

    if (!shot.getData?.('keepAliveOnce')) shot.destroy();



    const pay = 150;

    s.score = (s.score || 0) + pay;

    s.updateHighScoreText?.();

    s.displayScore?.(bird.x, bird.y - 10, pay, { fontSize: '18px', fill: '#ffd1dc' });

    bird.setTint(0xffffff);

    s.time?.delayedCall?.(60, () => { if (bird.active) bird.clearTint(); });

    const left = (bird.getData('ticksLeft') || 6) - 1;

    if (left <= 0) bird.destroy();

    else bird.setData('ticksLeft', left);

  }



  function spawnCodicilToken(s, x, y, frame, kind, pay) {

    if (!s || !s.optionTokens) return null;

    const key = s.textures?.exists('catty-option-shots') ? 'catty-option-shots' : 'bullet';

    const tok = s.optionTokens.create(x, y, key, frame);

    if (!tok || !tok.body) return null;

    tok.setScale(0.62).setDepth(7).setVelocity(0, 46);

    tok.body.setCircle(16, 16, 16);

    tok.setData('tokenKind', kind);

    tok.setData('pay', pay || 1500);

    return tok;

  }



  function collectCodicilToken(s, tok) {

    if (!tok?.active) return;

    const kind = tok.getData('tokenKind');

    const pay = tok.getData('pay') || 1500;

    const x = tok.x, y = tok.y;

    tok.destroy();

    s.score = (s.score || 0) + pay;

    s.updateHighScoreText?.();

    playSfx(s, 'sfx_opt_codicil', { volume: 0.44 });

    if (kind === 'radarTerrier') {

      unlockCodicil(s, 'whiskerRadar', x, y);

      popupBanner(s, x, y - 16, 'CLOCKWORK TERRIER +' + pay, '#7fffd4', '10px');

    } else if (kind === 'amberScarab') {

      popupBanner(s, x, y - 16, 'AMBER SCARAB +' + pay, '#ffd166', '10px');

    } else {

      popupBanner(s, x, y - 16, '10X CAT-CANDLE +' + pay, '#6ce8ff', '10px');

    }

  }



  function cancelHaloSlowedBullets(s, cx, cy) {

    let cancelled = 0;

    for (const grp of [s.enemyBullets, s.groundTargetBullets, s.bossBullets]) {

      if (!grp) continue;

      for (const b of grp.getChildren().slice()) {

        if (!b.active || !b.getData('haloSlowed')) continue;

        if (cancelled >= 3) return;

        const bx = b.x, by = b.y;

        b.destroy();

        cancelled++;

        s.score = (s.score || 0) + 200;

        s.displayScore?.(bx, by, 200, { fontSize: '16px', fill: '#f0b8ff' });

      }

    }

    if (cancelled > 0) s.updateHighScoreText?.();

  }



  function tickOptionProjectiles(s, now, targets) {

    if (!s.optionBullets) return;

    for (const p of s.optionBullets.getChildren().slice()) {

      if (!p.active || !p.body) continue;

      const age = now - (p.getData('born') || now);

      if (age > 4600 || p.x < -70 || p.x > 870 || p.y < -90 || p.y > 670) {

        p.destroy();

        continue;

      }

      const kin = p.getData('kin');

      if (kin === 'boomerang') {

        const side = p.getData('curveSide') || 1;

        p.body.velocity.x += side * 7.5;

        p.body.velocity.y += age > 420 ? 9.5 : 1.5;

      } else if (kin === 'flutter') {

        p.body.velocity.x += Math.sin(age / 75 + (p.getData('uid') || 0)) * 5;

      } else if (kin === 'steplaser' && !p.getData('stepped') && age > 120) {

        const gx = p.getData('stepGoalX');

        if (gx != null && Math.abs(gx - p.x) > 18) {

          p.setData('stepped', 'horiz');

          p.setVelocity(gx > p.x ? 460 : -460, 0).setRotation(gx > p.x ? Math.PI / 2 : -Math.PI / 2);

        } else {

          p.setData('stepped', 'done');

        }

      } else if (kin === 'steplaser' && p.getData('stepped') === 'horiz') {

        const gx = p.getData('stepGoalX') ?? p.x;

        if (Math.abs(gx - p.x) <= 14 || age > 340) {

          p.setData('stepped', 'done');

          p.setVelocity(0, -470).setRotation(0);

        }

      } else if (kin === 'dander') {

        p.body.velocity.x *= 0.97;

        p.body.velocity.y *= 0.985;

        p.setScale(Math.min(0.84, p.scaleX + 0.004));

      } else if (kin === 'pounce' && age > 150 && !p.getData('snapped')) {

        p.setData('snapped', true);

        const side = p.getData('snapSide') || 1;

        const spd = Math.hypot(p.body.velocity.x, p.body.velocity.y) || 400;

        const ang = -Math.PI / 2 + side * 0.28;

        p.setVelocity(Math.cos(ang) * spd, Math.sin(ang) * spd).setRotation(ang + Math.PI / 2);

      } else if (kin === 'purrhalo') {

        p.setScale(Math.min(0.88, p.scaleX + 0.006));

      } else if (kin === 'yoyo' && !p.getData('yoyoTurned') && age > 420) {

        p.setData('yoyoTurned', true);

        const owner = p.getData('ownerOpt');

        const ox = owner?.active ? owner.x : (s.player?.x || p.x);

        const oy = owner?.active ? owner.y : (s.player?.y || p.y + 120);

        const ang = Math.atan2(oy - p.y, ox - p.x);

        p.setVelocity(Math.cos(ang) * 430, Math.sin(ang) * 430).setRotation(ang + Math.PI / 2);

      } else if (kin === 'anvil' && age > 240) {

        p.body.velocity.y -= 9;

      } else if (kin === 'seeker' || (kin === 'bankseeker' && (p.getData('bouncesUsed') | 0) >= 1)) {

        const tgt = nearestTargetFrom(targets, p.x, p.y, t => !(t.getData?.('boat')) || p.isHoming);

        if (tgt) {

          const cur = Math.atan2(p.body.velocity.y, p.body.velocity.x);

          const want = Math.atan2(tgt.y - p.y, tgt.x - p.x);

          const diff = Math.atan2(Math.sin(want - cur), Math.cos(want - cur));

          const next = cur + Math.max(-0.075, Math.min(0.075, diff));

          const spd = Math.hypot(p.body.velocity.x, p.body.velocity.y) || 360;

          p.setVelocity(Math.cos(next) * spd, Math.sin(next) * spd).setRotation(next + Math.PI / 2);

        }

      }

    }

  }



  function tickMissedPickupsAndTriggers(s, now, shiftHeld, firingRegular, firingMissile, targets) {

    const px = s.player ? s.player.x : 400;

    const py = s.player ? s.player.y : 480;



    // 1. Stern-passed power-ups / bells detector -> Sundial Swivel (3) & Prowler Hounding (5)

    let passedDelta = 0;

    if (s.powerUps) {

      for (const pu of s.powerUps.getChildren()) {

        if (!pu.active || pu.getData('sternPassed')) continue;

        if (pu.y >= 564 && pu.y > py + 16) {

          pu.setData('sternPassed', true);

          passedDelta++;

        }

      }

    }

    const bellMissNow = s.bellMiss | 0;

    if (bellMissNow > (s._optSeenBellMiss || 0)) {

      passedDelta += bellMissNow - (s._optSeenBellMiss || 0);

      s._optSeenBellMiss = bellMissNow;

    }

    if (passedDelta > 0) {

      s.optionSternPasses = (s.optionSternPasses || 0) + passedDelta;

      if (s.optionSternPasses >= 3 && !hasCodicil(s, 'sundialSwivel')) {

        unlockCodicil(s, 'sundialSwivel', px, py);

      }

      if (s.optionSternPasses >= 5 && !hasCodicil(s, 'prowlerHound')) {

        unlockCodicil(s, 'prowlerHound', px, py);

      }

    }



    // 2. High-altitude stern target trigger -> Tailgunner Backfire (#3)

    if ((s.optionLevel | 0) >= 1 && py < 215 && !hasCodicil(s, 'tailgunnerAft')) {

      const below = targets.some(t => t.y > py + 55);

      if (below) unlockCodicil(s, 'tailgunnerAft', px, py);

    }



    // 3. Feather-Tap Cadence (#12): track crisp <240 ms trigger pulses!

    const anyFire = !!(firingRegular || firingMissile);

    if (anyFire && !s._optionWasFiring) {

      s._optionTapStart = now;

    } else if (!anyFire && s._optionWasFiring) {

      const heldMs = now - (s._optionTapStart || now);

      if (heldMs > 0 && heldMs <= 240) {

        s.optionTapStreak = (s.optionTapStreak || 0) + 1;

        if (s.optionTapStreak >= 5 && !hasCodicil(s, 'featherCadence')) {

          unlockCodicil(s, 'featherCadence', px, py);

        }

      } else if (heldMs > 420) {

        s.optionTapStreak = 0;

      }

    }

    if (anyFire) s._optionLastFireInputAt = now;

    s._optionWasFiring = anyFire;



    // 4. Space + X + Shift 3-button chord -> Whisker-Cleaver Arc (#6)!

    if (firingRegular && firingMissile && shiftHeld && (s.optionLevel | 0) >= 1) {

      s._optionCleaverHoldMs = (s._optionCleaverHoldMs || 0) + 16;

      if (s._optionCleaverHoldMs >= 420 && !hasCodicil(s, 'whiskerCleaver')) {

        unlockCodicil(s, 'whiskerCleaver', px, py);

      }

    } else {

      s._optionCleaverHoldMs = 0;

    }



    // 5. Shift focus hover -> Amber Scarab Focus (#8)!

    if (shiftHeld && (s.optionLevel | 0) >= 1) {

      s._optionFocusHoverMs = (s._optionFocusHoverMs || 0) + 16;

      if (s._optionFocusHoverMs >= 1350) {

        s._optionFocusHoverMs = 0;

        if (!hasCodicil(s, 'amberScarab')) {

          unlockCodicil(s, 'amberScarab', px, py);

        }

        if ((s.optionTokens ? s.optionTokens.countActive(true) : 0) < 3) {

          s.amberScarabChain = Math.min(4, (s.amberScarabChain || 0) + 1);

          spawnCodicilToken(s, px + ((now % 60) - 30), Math.max(48, py - 110), 20, 'amberScarab', 2000 * s.amberScarabChain);

        }

      }

    } else {

      s._optionFocusHoverMs = 0;

    }

  }



  function tick(s, now) {

    if (!s || !s.player) return;

    if (s.boss && !s._optionBossColliderWired) wireBossCollider(s);



    // Seed invisible easter-egg targets on each new wave

    if ((s.wave || 1) !== s._optionNextSecretWave) {

      seedWaveSecretNodes(s, s.wave || 1);

    }



    // Cleanup offscreen secret nodes / starlings / codicil tokens

    for (const grp of [s.optionSecretNodes, s.starlingFlock, s.optionTokens]) {

      if (!grp) continue;

      for (const item of grp.getChildren().slice()) {

        if (!item.active) continue;

        if (item.y > 650 || item.y < -260 || item.x < -80 || item.x > 880) item.destroy();

      }

    }



    // Record 60 Hz player flight history for SHADOW SNAKE formation

    if (s.player.active) {

      const h = s.optionHistory || (s.optionHistory = []);

      if (!h.length || Math.hypot(s.player.x - h[0].x, s.player.y - h[0].y) >= 2.5) {

        h.unshift({ x: s.player.x, y: s.player.y });

        if (h.length > 96) h.length = 96;

      }

    }



    // [C] key formation cycle

    if (s.cKey && typeof Phaser !== 'undefined' && Phaser.Input.Keyboard.JustDown(s.cKey)) {

      cycleFormation(s, 1);

    }



    const touch = g.CATTY_TOUCH;

    // Desktop Shift via arcadeFocus; mobile FOC button via CATTY_TOUCH.focusHeld.

    const shiftHeld = !!(s.arcadeFocus?.isDown || s.cursorKeys?.shift?.isDown || touch?.focusHeld);

    // Match main.js pollGun: hold = fire; 2nd finger = missiles (no phantom .firing/.missile fields).

    const touchOn = !!(touch && touch.enabled);

    const firingRegular = !!(s.cursorKeys?.space?.isDown || (touchOn && touch.down && !(touch.fingers > 1)));

    const firingMissile = !!(s.xKey?.isDown || (touchOn && touch.fingers > 1));

    const targets = findTargetsInField(s);



    tickMissedPickupsAndTriggers(s, now, shiftHeld, firingRegular, firingMissile, targets);

    tickOptionProjectiles(s, now, targets);



    const overlay = s.optionOverlayGraphics;

    overlay?.clear?.();



    const kids = (s.optionSprites && s.optionSprites.children && s.optionSprites.getChildren) ? s.optionSprites.getChildren().filter(o => o.active) : [];

    s.optionLevel = kids.length;

    if (!kids.length) return;



    // Evaluate Canopy Loom Dome cluster count (Formation 5 or Codicil #15)

    let canopyMult = 1.0;

    const domeX = s.player.x, domeY = s.player.y - 125;

    if (s.optionFormation === 5 || (shiftHeld && hasCodicil(s, 'canopyDiscipline'))) {

      const locked = targets.filter(t => Math.hypot(t.x - domeX, t.y - domeY) <= 155);

      if (overlay && (shiftHeld || firingRegular || firingMissile || s.optionFormation === 5)) {

        overlay.lineStyle(1.6, 0xd0a8ff, 0.42).strokeCircle(domeX, domeY, 145);

        overlay.lineStyle(1, 0x8ef6ff, 0.28).strokeCircle(domeX, domeY, 92);

        for (const lt of locked.slice(0, 6)) {

          overlay.lineStyle(1.4, 0xffe66d, 0.65).strokeCircle(lt.x, lt.y, 16);

        }

      }

      if (locked.length >= 3) {

        canopyMult = 1.75;

        if (!hasCodicil(s, 'canopyDiscipline')) {

          unlockCodicil(s, 'canopyDiscipline', domeX, domeY);

        }

      } else if (locked.length === 1 && s.optionFormation === 5) {

        canopyMult = 0.65; // Weird Canopy RPS: lone single target gets a comic half-swat!

      }

      // Canopy sweep can uncover the hidden Whisker-Radar Clockwork Terrier!

      if (!hasCodicil(s, 'whiskerRadar') && (shiftHeld || s.optionFormation === 5) && now - (s._lastTerrierCheck || 0) > 4500) {

        s._lastTerrierCheck = now;

        if (s.optionSecretNodes && s.optionSecretNodes.getChildren().some(n => n.active && Math.hypot(n.x - domeX, n.y - domeY) < 155)) {

          spawnCodicilToken(s, domeX, Math.max(45, domeY), 19, 'radarTerrier', 2500);

        }

      }

    }



    const featherActive = hasCodicil(s, 'featherCadence') && (now - (s._optionTapStart || 0) <= 235);

    const codicilMult = +(canopyMult * (featherActive ? 2.1 : 1.0)).toFixed(3);

    const ceaseFireAura = (now - (s._optionLastFireInputAt || 0)) >= 1450;

    const cleaverActive = firingRegular && firingMissile && shiftHeld && (hasCodicil(s, 'whiskerCleaver') || (s._optionCleaverHoldMs || 0) >= 200);



    const frameTick = Math.floor(now / 200);

    for (let i = 0; i < kids.length; i++) {

      const opt = kids[i];

      const breed = breedByIdx(opt.getData('breedIdx'));

      const slot = computeSlot(s, opt, i, kids.length, now, shiftHeld, targets);



      // Smooth interpolation into formation slot (instant enough to feel crisp, smooth on switches)

      opt.x += (slot.x - opt.x) * (s.optionFormation === 6 ? 1 : 0.34);

      opt.y += (slot.y - opt.y) * (s.optionFormation === 6 ? 1 : 0.34);

      opt.setRotation(slot.aim + Math.PI / 2);

      opt.setData('aimAngle', slot.aim);



      // Update 16-bit SNES cat breed head at (x, y - 8), cycling 10 frames every 200 ms!

      const head = opt.getData('headSprite');

      if (head && head.active) {

        head.setPosition(opt.x, opt.y - 8);

        const fIdx = (frameTick + (opt.getData('animPhase') || 0)) % 10;

        if (s.textures?.exists('catty-option-breeds')) {

          head.setFrame(breed.idx * 10 + fIdx);

        }

      }

      updateOptionDamageVisual(s, opt);



      // Solar/Lunar Coat Halo visual

      if (overlay && s.optionPolarityMode) {

        const col = s.optionPolarity === 'lunar' ? 0x6ce8ff : 0xffbe55;

        overlay.lineStyle(1.8, col, 0.62).strokeCircle(opt.x, opt.y, 20);

      }



      // Velvet Halo enemy-pellet slow (Formation 6 Familiar Prowl OR Codicil #9)

      if (s.optionFormation === 6 || hasCodicil(s, 'velvetHalo')) {

        if (overlay) overlay.lineStyle(1.1, 0xf0b8ff, 0.30).strokeCircle(opt.x, opt.y, 44);

        for (const hGrp of [s.enemyBullets, s.groundTargetBullets, s.bossBullets]) {

          if (!hGrp) continue;

          for (const eb of hGrp.getChildren()) {

            if (!eb.active || eb.getData('haloSlowed') || !eb.body) continue;

            if (Math.hypot(eb.x - opt.x, eb.y - opt.y) <= 44) {

              eb.setData('haloSlowed', true);

              eb.body.velocity.x *= 0.58;

              eb.body.velocity.y *= 0.58;

              s.optionHaloSlowedCount = (s.optionHaloSlowedCount || 0) + 1;

              if (s.optionHaloSlowedCount >= 6 && !hasCodicil(s, 'velvetHalo')) {

                unlockCodicil(s, 'velvetHalo', opt.x, opt.y);

              }

            }

          }

        }

      }



      // 3-Button Whisker-Cleaver Nose Blade (eats rose/pink pellets -> Hyper Cleaver Wave!)

      if (cleaverActive && i < 2) {

        if (overlay) {

          overlay.lineStyle(3, 0xff7ae6, 0.85).strokeCircle(opt.x, opt.y - 18, 28);

        }

        for (const hGrp of [s.enemyBullets, s.bossBullets]) {

          if (!hGrp) continue;

          for (const eb of hGrp.getChildren().slice()) {

            if (!eb.active) continue;

            if (Math.hypot(eb.x - opt.x, eb.y - (opt.y - 18)) <= 34) {

              eb.destroy();

              s.cleaverCharge = (s.cleaverCharge || 0) + 1;

              s.score = (s.score || 0) + 100;

              if (s.cleaverCharge >= 4) {

                s.cleaverCharge = 0;

                fireHyperCleaverWave(s);

              }

            }

          }

        }

      }



      // Purr-Static Cease-Fire Tickle Scraper (1.45s cease-fire aura!)

      if (ceaseFireAura) {

        if (overlay) overlay.lineStyle(1.4, 0x9be7d8, 0.45).strokeCircle(opt.x, opt.y, 48);

        if (now - (opt.getData('lastPurrScrapeAt') || 0) >= 280) {

          for (const t of targets) {

            if (Math.hypot(t.x - opt.x, t.y - opt.y) <= 54) {

              opt.setData('lastPurrScrapeAt', now);

              if (!hasCodicil(s, 'purrScraper')) unlockCodicil(s, 'purrScraper', opt.x, opt.y);

              s.score = (s.score || 0) + 75;

              s.displayScore?.(opt.x, opt.y - 14, 75, { fontSize: '15px', fill: '#9be7d8' });

              s.updateHighScoreText?.();

              break;

            }

          }

          // Reveal any nearby invisible easter-egg secret node!

          if (s.optionSecretNodes) {

            for (const node of s.optionSecretNodes.getChildren()) {

              if (node.active && Math.hypot(node.x - opt.x, node.y - opt.y) <= 95) {

                node.setAlpha(0.75);

              }

            }

          }

        }

      }



      // Fire Breed-Exclusive Regular-Shot + Later Breed-Exclusive Kitten-Missile!

      if ((firingRegular || firingMissile) && !s.gameOver && !s.waitingForSector) {

        const rateScale = Math.max(0.68, 1 - (s.fireRateLevel || 0) * 0.04);

        const cd = breed.fireCd * rateScale;

        if (now - (opt.getData('lastShotAt') || 0) >= cd) {

          opt.setData('lastShotAt', now);

          fireBreedRegularShot(s, opt, breed, slot.aim, codicilMult, shiftHeld, targets);

          if (i === (frameTick % kids.length) && now - (s._lastOptShotSfxAt || 0) >= 135) {

            s._lastOptShotSfxAt = now;

            playSfx(s, breed.sfx, { volume: 0.25 });

          }

        }



        if (kittenMissileUnlocked(s, opt)) {

          const mCd = breed.missileCd * (firingMissile ? 0.78 : 1.0);

          if (now - (opt.getData('lastMissileAt') || 0) >= mCd) {

            opt.setData('lastMissileAt', now);

            fireBreedKittenMissile(s, opt, breed, slot.aim, codicilMult, targets);

          }

        }

      }

    }

  }



  function selfCheck() {

    const err = [];

    if (BREEDS.length !== 8) err.push('breeds-count');

    if (FORMATIONS.length !== 8) err.push('formations-count');

    if (CODICILS.length !== 16) err.push('codicils-count');

    if (HARDENING_LETTER !== 'D') err.push('armor-letter');

    if (OPTION_HULL_BY_TIER.length !== HARDENING_MAX + 1) err.push('hull-tier-count');

    if (OPTION_RESIST_BY_TIER.length !== HARDENING_MAX + 1) err.push('resist-tier-count');

    if (OPTION_HULL_BY_TIER[0] !== OPTION_BASE_HP || OPTION_BASE_HP < 32) err.push('base-hull-raised');

    for (let i = 1; i <= HARDENING_MAX; i++) {

      if (!(OPTION_HULL_BY_TIER[i] > OPTION_HULL_BY_TIER[i - 1])) err.push('hull-mono-' + i);

      if (!(OPTION_RESIST_BY_TIER[i] > OPTION_RESIST_BY_TIER[i - 1])) err.push('resist-mono-' + i);

    }

    if (OPTION_RESIST_BY_TIER[0] !== 0 || OPTION_RESIST_BY_TIER[HARDENING_MAX] > 0.55) err.push('resist-bounds');

    const mockArmor = { optionArmorLevel: 0 };

    if (optionHullMax(mockArmor) !== 32 || optionResistChance(mockArmor) !== 0) err.push('armor-t0');

    mockArmor.optionArmorLevel = 8;

    if (optionHullMax(mockArmor) !== 104 || optionResistChance(mockArmor) !== 0.5) err.push('armor-t8');

    mockArmor.optionArmorLevel = 3;

    if (optionHullMax(mockArmor) !== 52) err.push('armor-t3');



    const seenIds = new Set(), seenSfx = new Set();

    for (let i = 0; i < BREEDS.length; i++) {

      const b = BREEDS[i];

      if (b.shotFrame !== i || b.missileFrame !== i + 8) err.push('breed-frames-' + i);

      if (seenIds.has(b.id)) err.push('dup-breed-' + b.id);

      seenIds.add(b.id);

      seenSfx.add(b.sfx);

      const hasStrong = TARGET_CATEGORIES.some(c => rpsMultiplier(i, c) > 2.0);

      const hasWeak = TARGET_CATEGORIES.some(c => rpsMultiplier(i, c) < 0.6);

      if (!hasStrong || !hasWeak) err.push('breed-rps-' + b.id);

    }

    if (seenSfx.size !== 8) err.push('distinct-breed-sfx');



    // Verify every target category has at least one strong breed and one weak breed

    for (const cat of TARGET_CATEGORIES) {

      const strongAny = BREEDS.some((_, i) => rpsMultiplier(i, cat) > 2.0);

      const weakAny = BREEDS.some((_, i) => rpsMultiplier(i, cat) < 0.6);

      if (!strongAny || !weakAny) err.push('cat-coverage-' + cat);

    }



    // Verify all 8 formation slots return finite bounded coordinates

    const mockScene = {

      player: { x: 400, y: 450, body: { velocity: { x: -120, y: 0 } } },

      optionFormation: 0,

      optionHistory: Array.from({ length: 70 }, (_, k) => ({ x: 400, y: 450 + k })),

      optionCodicils: new Set(['sundialSwivel', 'prowlerHound', 'horizonBroadside', 'tailgunnerAft'])

    };

    const mockOpt = {

      x: 400,

      y: 450,

      data: {},

      getData(k) { return this.data[k]; },

      setData(k, v) { this.data[k] = v; return this; }

    };

    const mockTargets = [{ x: 260, y: 210 }, { x: 520, y: 452 }, { x: 410, y: 530 }];

    for (let f = 0; f < FORMATIONS.length; f++) {

      mockScene.optionFormation = f;

      for (const sh of [false, true]) {

        const sl = computeSlot(mockScene, mockOpt, 1, 4, 2400, sh, mockTargets);

        if (!Number.isFinite(sl.x + sl.y + sl.aim) || sl.x < 18 || sl.x > 782 || sl.y < 22 || sl.y > 582) {

          err.push('slot-bounds-' + f + '-' + sh);

        }

      }

    }

    return err;

  }



  g.CATTY_OPTIONS = {

    VERSION,

    MAX_OPTIONS,

    OPTION_MAX_HP,

    OPTION_BASE_HP,

    HARDENING_LETTER,

    HARDENING_MAX,

    OPTION_HULL_BY_TIER,

    OPTION_RESIST_BY_TIER,

    TARGET_CATEGORIES,

    BREEDS,

    FORMATIONS,

    CODICILS,

    breedByIdx,

    formationByIdx,

    codicilByIdx,

    hudColor,

    hardeningTier,

    optionHullMax,

    optionResistChance,

    classifyTarget,

    rpsMultiplier,

    damageAgainst,

    hasCodicil,

    unlockCodicil,

    drawOptionPickup,

    drawHudGlyph,

    drawArmorPickup,

    drawArmorHudGlyph,

    boot,

    wireBossCollider,

    addOptionEscort,

    syncOptionHull,

    refreshSquadronHull,

    damageOption,

    destroyOption,

    interceptPlayerHit,

    collectPickup,

    collectArmor,

    noteOtherCapsuleCollected,

    cycleFormation,

    computeSlot,

    seedWaveSecretNodes,

    spawnStarlingFlock,

    tick,

    selfCheck

  };

})(typeof window !== 'undefined' ? window : globalThis);

