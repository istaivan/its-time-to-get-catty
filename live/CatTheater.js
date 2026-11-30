// CatTheater.js â€” It's Time To Get Catty! v4.86 enemy + environment expansion (from v2.30)

// Vertical-shmup roster: multi-tier air, formations, biomes, ground jobs, bird wings, mini-bosses.

(function (g) {

  // groundMix weights are small integers. A job only fires when the tier allows it (see pickGroundJob).

  const BIOMES = [

    { name: 'Dust Prairie',  tint: 0xC4A35A, road: 0x555555, river: 0x3A7CA5, fog: 0xE8D5A3, density: 1.0, marks: 'dune',    sample: ['air01', 'ground02', 'fortress01'], groundMix: { aa: 3, convoy: 3, battery: 1, tankette: 2, tractor: 2, sentry: 1 }, airBias: { tier: 'low', chance: 0.2, from: 1 } },

    { name: 'Pine March',    tint: 0x3D5C3A, road: 0x444433, river: 0x2E5A88, fog: 0xA8C4A0, density: 1.1, marks: 'tree',    sample: ['air03', 'ground01', 'bird02'],       groundMix: { aa: 3, decoy: 3, fortress: 1, digger: 1, mortar: 1 }, airBias: { tier: 'mid', chance: 0.25, from: 3 } },

    { name: 'Rust Canyons',  tint: 0x8B4513, road: 0x664422, river: 0x1E90FF, fog: 0xD2691E, density: 1.2, marks: 'crater',  sample: ['air05', 'ground04', 'castle01'],     groundMix: { silo: 2, battery: 3, aa: 1, bunker: 2, tankette: 1, depot: 1, lantern: 1 }, airBias: { tier: 'heavy', chance: 0.2, from: 6 } },

    { name: 'Night Moor',    tint: 0x2A2A4A, road: 0x333344, river: 0x1A3A6A, fog: 0x4A4A6A, density: 0.9, marks: 'pylon',   sample: ['air07', 'bird04', 'castle02'],       groundMix: { radar: 3, castle: 2, aa: 1, flare: 2, digger: 1 }, airBias: { tier: 'elite', chance: 0.22, from: 5 } },

    { name: 'Salt Flats',    tint: 0xD0D0C0, road: 0x888880, river: 0x5BA3C8, fog: 0xF0F0E8, density: 0.8, marks: 'dune',    sample: ['air02', 'ground03', 'fortress03'],   groundMix: { convoy: 4, radar: 2, aa: 1, tankette: 2, sapper: 1, depot: 2, tractor: 1 }, airBias: { tier: 'mid', chance: 0.2, from: 3 } },

    { name: 'Volcanic Rim',  tint: 0x5A1A10, road: 0x3A2010, river: 0xFF4500, fog: 0x8B2500, density: 1.3, marks: 'crater',  sample: ['air06', 'castle03', 'ground05'],     groundMix: { silo: 3, fortress: 2, battery: 2, bunker: 2, mortar: 1 }, airBias: { tier: 'heavy', chance: 0.28, from: 6 } },

    { name: 'Mist Fen',      tint: 0x4A6A5A, road: 0x3A4A40, river: 0x2A6A7A, fog: 0x90B0A0, density: 1.0, marks: 'tree',    sample: ['bird01', 'ground01', 'air04'],       groundMix: { decoy: 3, aa: 3, radar: 1, sapper: 2, flare: 1 }, airBias: { tier: 'elite', chance: 0.18, from: 5 } },

    { name: 'Neon Ruins',    tint: 0x3A1050, road: 0x551166, river: 0x00CED1, fog: 0x8A2BE2, density: 1.15, marks: 'pylon', sample: ['air07', 'bird05', 'fortress05'],     groundMix: { radar: 3, battery: 2, convoy: 1, bunker: 2, digger: 1, lantern: 2, sentry: 1 }, airBias: { tier: 'elite', chance: 0.24, from: 5 } },

    { name: 'Copper Wastes', tint: 0xB87333, road: 0x6B4423, river: 0xC45C26, fog: 0xE0A060, density: 1.15, marks: 'crater', sample: ['air05', 'castle04', 'ground04'],    groundMix: { silo: 3, battery: 3, convoy: 1, mortar: 2, tankette: 1 }, airBias: { tier: 'heavy', chance: 0.26, from: 4 } },

    { name: 'Glass Coast',   tint: 0x3A8A9A, road: 0x406060, river: 0x7FDBDA, fog: 0xD0F0F0, density: 0.95, marks: 'breaker', sample: ['bird03', 'air02', 'fortress02'],   groundMix: { radar: 3, convoy: 3, aa: 1, sapper: 2, flare: 1 }, airBias: { tier: 'elite', chance: 0.3, from: 4 } },

    { name: 'Orchard Siege', tint: 0x6B8E23, road: 0x556B2F, river: 0x2E8B57, fog: 0xC0E080, density: 1.05, marks: 'tree',   sample: ['air04', 'ground02', 'bird01'],      groundMix: { decoy: 4, aa: 2, fortress: 1, digger: 2 }, airBias: { tier: 'low', chance: 0.15, from: 1 } },

    { name: 'Storm Shelf',   tint: 0x4A5568, road: 0x2C3338, river: 0x708090, fog: 0xB0C4DE, density: 1.25, marks: 'pylon',  sample: ['air06', 'fortress04', 'castle01'],   groundMix: { battery: 3, fortress: 2, radar: 2, bunker: 2, mortar: 1 }, airBias: { tier: 'mid', chance: 0.3, from: 3 } },

  ];



  const GROUND_JOBS = {

    aa: { label: 'Flak nest', shot: 'aimed' },

    decoy: { label: 'Decoy shed', shot: 'none' },

    battery: { label: 'Gun battery', shot: 'burst' },

    radar: { label: 'Radar dish', shot: 'lock' },

    convoy: { label: 'Road convoy', shot: 'aimed' },

    fortress: { label: 'Repair fortress', shot: 'scud' },

    castle: { label: 'Shield castle', shot: 'scud' },

    silo: { label: 'Missile silo', shot: 'lob' },

    lid: { label: 'Coop lid', shot: 'burst' },

    crawler: { label: 'Bell cart', shot: 'aimed' },

    blot: { label: 'Burrow den', shot: 'aimed' },

    split: { label: 'Twin saucer', shot: 'burst' },

    punt: { label: 'Flak punt', shot: 'burst' },

    skiff: { label: 'Whisk skiff', shot: 'aimed' },

    cutter: { label: 'Bell cutter', shot: 'burst' },

    tender: { label: 'Bell tender', shot: 'aimed' },

    ram: { label: 'Hull ram', shot: 'none' },

    monitor: { label: 'Milk monitor', shot: 'aimed' },

    launch: { label: 'Saucer launch', shot: 'burst' },

    barge: { label: 'Cream barge', shot: 'lob' },

    // v4.56: drivers, diggers and works with a cycle join the land roster.

    tankette: { label: 'Pantry tankette', shot: 'aimed' },

    mortar: { label: 'Kettle mortar', shot: 'arc' },

    sapper: { label: 'Mine sapper', shot: 'mine' },

    bunker: { label: 'Slit bunker', shot: 'fan' },

    digger: { label: 'Burrow digger', shot: 'burst' },

    flare: { label: 'Flare post', shot: 'none' },

    sentry: { label: 'Sweep sentry', shot: 'sweep' },

    tractor: { label: 'Field tractor', shot: 'none' },

    depot: { label: 'Convoy depot', shot: 'aimed' },

    lantern: { label: 'Lantern post', shot: 'lock' },

    ferry: { label: 'Cream ferry', shot: 'none' },

    dredge: { label: 'Mud dredge', shot: 'lob' },

    sloop: { label: 'Yarn sloop', shot: 'burst' },

    ironclad: { label: 'Ironclad tub', shot: 'fan' },

  };



  const FLIGHT = ['dive', 'zigzag', 'swoop', 'hover', 'sine', 'rush', 'spiral',

    'weave', 'dart', 'pendulum', 'stagger', 'mirror', 'bounce', 'escort'];



  function biomeForWave(wave) {

    const M = g.CATTY_MARCHES;

    if (M && M.biomeForWave) return M.biomeForWave(wave);

    return BIOMES[(Math.max(1, wave >>> 0) - 1) % BIOMES.length];

  }



  function terrainKeyForWave(wave, maxTerrain) {

    const M = g.CATTY_MARCHES;

    if (M && M.terrainKeyForWave) return M.terrainKeyForWave(wave);

    maxTerrain = maxTerrain || 4;

    return 'terraintarget' + ((((wave >>> 0) - 1) % maxTerrain) + 1);

  }



  function pickAirTier(wave, biome) {

    // unlock mid at wave 3, elite birds at 5, heavy at 8; a sector can lean one tier

    const w = wave >>> 0;

    const bias = biome && biome.airBias;

    if (bias && w >= (bias.from || 1) && Math.random() < bias.chance) return bias.tier;

    const roll = Math.random();

    if (w >= 8 && roll < 0.12) return 'heavy';

    if (w >= 5 && roll < 0.22) return 'elite';

    if (w >= 3 && roll < 0.40) return 'mid';

    return 'low';

  }



  // v2.55: WWII-arcade paths (loop / uturn / sidecross / rear / snake) mixed in selectively;

  // the classic 2.05 dive stays the backbone for low tier so the aggregate isn't frustrating.

  function flightForTier(tier, wave) {

    const w = wave >>> 0;

    const r = Math.random();

    if (tier === 'elite') {

      if (r < 0.22) return 'pincer';

      if (w >= 6 && r < 0.38) return 'divebomb';

      if (w >= 5 && r < 0.5) return 'orbit';

      return r < 0.68 ? 'swoop' : (r < 0.85 ? 'zigzag' : 'loop');

    }

    if (tier === 'heavy') {

      if (w >= 9 && r < 0.18) return 'escort';

      return r < 0.4 ? 'hover' : (r < 0.72 ? 'sidecross' : (r < 0.88 ? 'rush' : 'sweep'));

    }

    if (tier === 'mid') {

      if (w >= 4 && r < 0.14) return 'dart';

      if (w >= 6 && r < 0.24) return 'figure8';

      if (w >= 5 && r < 0.32) return 'weave';

      if (r < 0.48) return 'uturn';

      if (r < 0.62) return 'loop';

      return FLIGHT[1 + ((wave + Math.floor(Math.random() * 3)) % 4)]; // zigzag/swoop/hover/sine

    }

    if (r < 0.30) return 'dive';

    if (r < 0.42) return 'loop';

    if (r < 0.54) return 'uturn';

    if (r < 0.62) return 'sidecross';

    if (w >= 3 && r < 0.68) return 'pendulum';

    if (w >= 4 && r < 0.74) return 'stagger';

    if (w >= 5 && r < 0.79) return 'bounce';

    if (w >= 6 && r < 0.83) return 'comet';

    if (w >= 7 && r < 0.87) return 'mirror';

    if (r < 0.92) return 'sine';

    if (w >= 8 && r < 0.95) return 'retreat';

    if (w >= 6 && r < 0.97) return 'rear';

    return 'zigzag';

  }



  function formationForWave(wave) {

    const w = wave >>> 0;

    // v5.51: harder formations throughout the whole game, starting from Wave 1

    if (w >= 12 && Math.random() < 0.28) return 'delta';

    if (w >= 10 && Math.random() < 0.26) return 'spear';

    if (w >= 10 && Math.random() < 0.24) return 'box';

    if (w >= 10 && Math.random() < 0.22) return 'shield';

    if (w >= 9 && Math.random() < 0.25) return 'circle';

    if (w >= 8 && Math.random() < 0.26) return 'ring';

    if (w >= 7 && Math.random() < 0.26) return 'pincer';

    if (w >= 7 && Math.random() < 0.26) return 'cross';

    if (w >= 6 && Math.random() < 0.26) return 'fork';

    if (w >= 6 && Math.random() < 0.26) return 'arrow';

    if (w >= 5 && Math.random() < 0.28) return 'echelon';

    if (w >= 5 && Math.random() < 0.28) return 'diamond';

    if (w >= 4 && Math.random() < 0.28) return 'wall';

    if (w >= 3 && Math.random() < 0.30) return 'chain';

    if (w >= 3 && Math.random() < 0.32) return 'vee';

    if (w >= 2 && Math.random() < 0.35) return 'column';

    if (Math.random() < 0.45) return 'pair';

    if (Math.random() < 0.35) return 'line';

    return null;

  }



  function formationOffsets(kind) {

    switch (kind) {

      case 'pair': return [{ x: -30, y: 0 }, { x: 30, y: 0 }];

      case 'line': return [-60, -30, 0, 30, 60].map((x) => ({ x, y: 0 }));

      case 'vee': return [{ x: 0, y: 0 }, { x: -35, y: -25 }, { x: 35, y: -25 }, { x: -70, y: -50 }, { x: 70, y: -50 }];

      case 'diamond': return [{ x: 0, y: 0 }, { x: -40, y: -30 }, { x: 40, y: -30 }, { x: 0, y: -60 }];

      case 'echelon': return [0, 1, 2, 3].map((k) => ({ x: k * 36, y: -k * 28 }));

      // snake squadron: same path, each plane trailing the leader

      case 'chain': return [0, 1, 2, 3, 4].map((k) => ({ x: 0, y: 0, delay: k * 0.32 }));

      case 'circle': {

        const out = [];

        for (let i = 0; i < 6; i++) {

          const a = (i / 6) * Math.PI * 2;

          out.push({ x: Math.cos(a) * 55, y: Math.sin(a) * 35 - 20 });

        }

        return out;

      }

      case 'wall': return [-96, -48, 48, 96].map((x) => ({ x, y: 0 })); // a row with a gate in it

      case 'cross': return [{ x: 0, y: 0 }, { x: 0, y: -44 }, { x: -44, y: -22 }, { x: 44, y: -22 }, { x: 0, y: -66 }];

      case 'arrow': return [{ x: 0, y: 0 }, { x: -26, y: -30 }, { x: 26, y: -30 }, { x: 0, y: -34 }, { x: 0, y: -68 }, { x: 0, y: -102 }];

      case 'column': return [0, 1, 2, 3, 4].map((k) => ({ x: 0, y: -k * 38 }));

      case 'fork': return [{ x: -30, y: 0 }, { x: 30, y: 0 }, { x: -44, y: -40 }, { x: 44, y: -40 }, { x: -58, y: -80 }, { x: 58, y: -80 }];

      case 'shield': return [{ x: -34, y: 6, tier: 'heavy' }, { x: 34, y: 6, tier: 'heavy' }, { x: -20, y: -40 }, { x: 20, y: -40 }, { x: 0, y: -76 }];

      case 'pincer': return [{ x: -75, y: -20 }, { x: -35, y: 0 }, { x: 35, y: 0 }, { x: 75, y: -20 }, { x: 0, y: -45, tier: 'heavy' }];

      case 'box': return [{ x: -45, y: -40 }, { x: 45, y: -40 }, { x: -45, y: 0 }, { x: 45, y: 0 }, { x: -45, y: 40 }, { x: 45, y: 40 }, { x: 0, y: -65, tier: 'mid' }];

      case 'spear': return [{ x: 0, y: 20, tier: 'heavy' }, { x: -25, y: -10 }, { x: 25, y: -10 }, { x: -50, y: -40 }, { x: 50, y: -40 }, { x: 0, y: -60, tier: 'mid' }];

      case 'delta': return [{ x: 0, y: 0, tier: 'heavy' }, { x: -35, y: -25 }, { x: 35, y: -25 }, { x: -70, y: -50 }, { x: 70, y: -50 }, { x: -35, y: -70, tier: 'mid' }, { x: 35, y: -70, tier: 'mid' }];

      case 'ring': {

        const out = [];

        for (let i = 0; i < 8; i++) {

          const a = (i / 8) * Math.PI * 2;

          out.push({ x: Math.cos(a) * 74, y: Math.sin(a) * 48 - 24 });

        }

        return out;

      }

      default: return [{ x: 0, y: 0 }];

    }

  }



  function hpForTier(tier, wave, base) {

    const w = Math.max(0, (wave >>> 0) - 1);

    const mult = tier === 'heavy' ? 4 : tier === 'elite' ? 2.5 : tier === 'mid' ? 1.8 : 1;

    return Math.max(1, Math.floor((base || 1) * mult + w * (tier === 'low' ? 0 : 0.35)));

  }



  function scoreForTier(tier, wave, base) {

    const mult = tier === 'heavy' ? 8 : tier === 'elite' ? 4 : tier === 'mid' ? 2.2 : 1;

    return Math.floor((base || 10) * mult * (1 + (wave - 1) * 0.05));

  }



  // speed growth flattens after wave 14 so late-wave craft stay fightable

  function waveSpeedSteps(wave) {

    return Math.min(wave >>> 0, 14);

  }



  function velocityForTier(tier, wave, base) {

    const press = window.CATTY_FIELD ? window.CATTY_FIELD.pressure(wave) : 1;

    const b = ((base || 200) + waveSpeedSteps(wave) * 6) * (0.48 + 0.52 * press);

    if (tier === 'heavy') return b * 0.55;

    if (tier === 'elite') return b * 1.25;

    if (tier === 'mid') return b * 0.9;

    return b;

  }



  // Scripted arcade paths: position at age a (seconds) from an anchor; negative a = still queued off-screen

  function straightIn(a, p, yTo) {

    return { x: p.x0, y: p.y0 + p.v * a, done: p.y0 + p.v * a >= yTo };

  }

  function turnPoint(p, yT, tl, sweep) {

    // circle tangent to the dive line at (x0, yT), centred toward p.dir; sweep = radians travelled

    const w = p.v / p.R, th = Math.min(tl * w, sweep), cx = p.x0 + p.dir * p.R;

    const ang = p.dir > 0 ? Math.PI - th : th;

    return { x: cx + p.R * Math.cos(ang), y: yT + p.R * Math.sin(ang), left: tl - sweep / w };

  }

  const PATHS = {

    // dive, one full loop-the-loop, dive on out

    loop(a, p) {

      const tIn = (p.yTurn - p.y0) / p.v;

      if (a <= tIn) return straightIn(a, p, p.yTurn);

      const q = turnPoint(p, p.yTurn, a - tIn, Math.PI * 2);

      return q.left <= 0 ? q : { x: p.x0, y: p.yTurn + p.v * q.left };

    },

    // dive, half-turn toward centre, climb away slowly (fightable retreat)

    uturn(a, p) {

      const yT = p.yTurn + 60, tIn = (yT - p.y0) / p.v;

      if (a <= tIn) return straightIn(a, p, yT);

      const q = turnPoint(p, yT, a - tIn, Math.PI);

      return q.left <= 0 ? q : { x: p.x0 + p.dir * 2 * p.R, y: yT - p.v * 0.6 * q.left };

    },

    // enter from one side, gentle sagging arc across the upper screen

    sidecross(a, p) {

      return { x: p.x0 + p.dir * p.v * 0.75 * a, y: p.y0 + 35 * Math.sin(a * 1.6) + 12 * a };

    },

    // from behind (opposite side to the player): climb past slowly, drifting toward centre

    rear(a, p) {

      return { x: p.x0 + p.dir * 22 * a, y: p.y0 - p.v * 0.55 * a };

    },

    // snake squadron weaving down; followers run the same path on a delay

    snake(a, p) {

      return { x: p.x0 + p.dir * 85 * Math.sin(a * 2.2), y: p.y0 + p.v * 0.7 * a };

    },

    // circle a point that itself sinks slowly down the field

    orbit(a, p) {

      const cy = p.y0 + p.v * 0.34 * a;

      return { x: p.x0 + Math.cos(a * 2.4) * p.R, y: cy + Math.sin(a * 2.4) * p.R * 0.62 };

    },

    // a lazy eight woven around the descent line

    figure8(a, p) {

      return { x: p.x0 + p.dir * Math.sin(a * 1.9) * 105, y: p.y0 + p.v * 0.52 * a + Math.sin(a * 3.8) * 24 };

    },

    // come down, hang a breath, then fall on where the cat was

    divebomb(a, p) {

      const tIn = (p.yTurn - p.y0) / (p.v * 0.6);

      if (a <= tIn) return { x: p.x0, y: p.y0 + p.v * 0.6 * a };

      if (a <= tIn + 0.7) return { x: p.x0 + Math.sin((a - tIn) * 9) * 3, y: p.yTurn };

      const d = a - tIn - 0.7, tx = p.tx != null ? p.tx : p.x0;

      return { x: p.x0 + (tx - p.x0) * Math.min(1, d * 0.9), y: p.yTurn + p.v * 1.5 * d };

    },

    // a fast diagonal from a top corner, gathering speed

    comet(a, p) {

      return { x: p.x0 + p.dir * (36 * a + 34 * a * a), y: p.y0 + p.v * (0.38 * a + 0.22 * a * a) };

    },

    // low and straight across, under the usual lanes

    sweep(a, p) {

      return { x: p.x0 + p.dir * p.v * 1.02 * a, y: p.y0 + 20 * a + 10 * Math.sin(a * 2.2) };

    },

    // down to firing depth, then climb straight back out the top

    retreat(a, p) {

      const tIn = (p.yTurn - p.y0) / p.v;

      if (a <= tIn) return straightIn(a, p, p.yTurn);

      const d = a - tIn;

      return { x: p.x0 + p.dir * 16 * d, y: p.yTurn - p.v * 0.8 * d };

    },

    // come in from the side, meet over the road, then dive

    pincer(a, p) {

      const tIn = 1.15;

      if (a < tIn) return { x: p.x0 + p.dir * p.v * 0.5 * a, y: p.y0 + 28 * a };

      const x = p.x0 + p.dir * p.v * 0.5 * tIn;

      return { x: x, y: p.y0 + 28 * tIn + p.v * 0.75 * (a - tIn) };

    },

  };



  // Shared flight plan for one spawn (a formation flies one pattern together)

  function planFlight(scene, tier, form) {

    const W = scene.sys.game.config.width, H = scene.sys.game.config.height;

    let pattern = form === 'chain' ? 'snake' : flightForTier(tier, scene.wave);

    if (form && pattern === 'rear') pattern = 'loop';

    const dir = Math.random() < 0.5 ? -1 : 1;

    const tiers = scene.airTargetTiers || {};

    const plan = {

      pattern,

      dir,

      tier: form === 'chain' ? tier : null,

      v: velocityForTier(tier, scene.wave, tiers[tier] && tiers[tier].velocity),

    };

    if (pattern === 'sidecross' || pattern === 'pincer') {

      plan.x0 = dir > 0 ? -30 : W + 30;

      plan.y0 = 70 + Math.random() * 120;

    } else if (pattern === 'comet') {

      plan.x0 = dir > 0 ? -24 : W + 24;

      plan.y0 = -24;

    } else if (pattern === 'sweep') {

      plan.x0 = dir > 0 ? -30 : W + 30;

      plan.y0 = H * (0.42 + Math.random() * 0.2);

    } else if (pattern === 'orbit' || pattern === 'figure8') {

      plan.x0 = 140 + Math.random() * (W - 280);

      plan.y0 = -30;

    } else if (pattern === 'rear') {

      const px = scene.player ? scene.player.x : W / 2;

      plan.x0 = px < W / 2 ? W * 0.72 : W * 0.28;

      plan.y0 = H - 5;

      plan.dir = plan.x0 > W / 2 ? -1 : 1;

    } else if (pattern === 'snake') {

      plan.x0 = 120 + Math.random() * (W - 240);

      plan.y0 = -20;

    }

    return plan;

  }



  // v5.42: flight tempo. A craft keeps the sector surge it was launched with (1x at the sector's

  // start, 3x at the quota): scripted paths run on a faster clock, velocity patterns scale their

  // speeds, and each axis stays under CATTY_FIELD.MAX_FLIGHT_SPEED.

  function tempoOf(enemy) { return Math.max(1, enemy.getData('tempo') || 1); }

  function capSpeed(v) { return window.CATTY_FIELD ? window.CATTY_FIELD.flightSpeed(v) : v; }

  function capVelocity(enemy) {

    const b = enemy.body;

    if (b && b.velocity) enemy.setVelocity(capSpeed(b.velocity.x), capSpeed(b.velocity.y));

  }

  // Aggression: past a 1x tempo, a craft that is still above the cat slides its anchor toward the

  // cat's lane, up to 40 px/s per point of surge (80 px/s at the quota). Never past the cat's x.

  function pursue(scene, enemy, anchor) {

    const k = tempoOf(enemy);

    const pl = scene.player;

    if (k <= 1 || !pl || !pl.active || enemy.y > pl.y - 60) return 0;

    const dt = Math.min(50, (scene.game && scene.game.loop && scene.game.loop.delta) || 16.7) / 1000;

    const dx = pl.x - anchor;

    return Math.sign(dx) * Math.min(Math.abs(dx), 40 * (k - 1) * dt);

  }



  function placeOnPath(enemy, t) {

    const p = enemy.getData('path');

    const fn = PATHS[enemy.getData('flightPattern')];

    const a = (t - enemy.getData('flightT0')) / 1000 * (p.tempo || 1) - p.delay;

    const at = fn(a, p), ahead = fn(a + 0.03, p);

    enemy.setPosition(at.x, at.y);

    if (enemy.getData('tierKey') !== 'elite') {

      enemy.setAngle(Math.atan2(ahead.y - at.y, ahead.x - at.x) * 180 / Math.PI);

    }

    if (a > 1 && (at.x < -80 || at.x > p.W + 80 || at.y < -120)) enemy.setData('offscreen', true);

  }



  function applyFlightPattern(scene, enemy, pattern, baseVy, opts) {

    if (!enemy || !enemy.active) return;

    opts = opts || {};

    const tempo = Math.max(1, opts.tempo || 1);

    enemy.setData('tempo', tempo);

    enemy.setData('flightPattern', pattern);

    enemy.setData('flightT0', scene.time.now);

    enemy.setData('homeX', enemy.x);

    if (PATHS[pattern]) {

      const W = scene.sys.game.config.width, H = scene.sys.game.config.height;

      // loops and turns always swing toward the centre so they stay on screen

      const dir = (pattern === 'uturn' || pattern === 'loop') ? (enemy.x < W / 2 ? 1 : -1) : (opts.dir || 1);

      const v = Math.min(baseVy, 300);

      // the path clock runs at the tempo; its cruising speed stays under the flight cap

      const cap = window.CATTY_FIELD ? window.CATTY_FIELD.MAX_FLIGHT_SPEED : 900;

      enemy.setData('baseVy', baseVy);

      enemy.setData('pathDriven', true);

      enemy.setData('path', {

        x0: enemy.x,

        y0: enemy.y,

        dir,

        v,

        tempo: Math.max(1, Math.min(tempo, cap / Math.max(1, v))),

        R: 60 + Math.random() * 25,

        yTurn: H * (0.3 + Math.random() * 0.15),

        delay: opts.delay || 0,

        tx: scene.player ? scene.player.x : enemy.x,

        W, H,

      });

      enemy.setVelocity(0, 0);

      placeOnPath(enemy, scene.time.now);

      return;

    }

    baseVy *= tempo;

    enemy.setData('baseVy', baseVy);

    applyVelocityPattern(enemy, pattern, baseVy, tempo);

    capVelocity(enemy);

  }



  function applyVelocityPattern(enemy, pattern, baseVy, k) {

    switch (pattern) {

      case 'dive':

        enemy.setVelocity(Phaser.Math.Between(-40, 40) * k, baseVy * 1.35);

        break;

      case 'zigzag':

        enemy.setVelocity(120 * k, baseVy * 0.85);

        enemy.setData('zigDir', 1);

        break;

      case 'swoop':

        enemy.setVelocity(0, baseVy * 0.7);

        break;

      case 'hover':

        enemy.setVelocity(0, baseVy * 0.5);

        break;

      case 'sine':

        enemy.setVelocity(0, baseVy);

        break;

      case 'rush':

        enemy.setVelocity(0, baseVy * 1.6);

        break;

      case 'spiral':

        enemy.setVelocity(70 * k, baseVy * 0.6);

        break;

      case 'weave':

      case 'pendulum':

      case 'mirror':

      case 'escort':

        enemy.setVelocity(0, baseVy * 0.8);

        break;

      case 'dart':

        enemy.setVelocity(0, baseVy * 0.5);

        break;

      case 'stagger':

        enemy.setVelocity(30 * k, baseVy);

        break;

      case 'bounce':

        enemy.setVelocity(150 * k, baseVy * 0.55);

        enemy.setData('zigDir', 1);

        break;

      default:

        enemy.setVelocity(0, baseVy);

    }

  }



  function tickFlight(scene, enemy, t) {

    if (!enemy || !enemy.active) return;

    const pattern = enemy.getData('flightPattern');

    if (!pattern) return;

    if (enemy.getData('pathDriven')) {

      const p = enemy.getData('path');

      if (p) p.x0 += pursue(scene, enemy, enemy.x);

      placeOnPath(enemy, t);

      return;

    }

    const k = tempoOf(enemy);

    // Roles ride on top of any velocity pattern: a rammer steers for the cat, a jinker sidesteps.

    const role = enemy.getData('role');

    if (role === 'rammer' && scene.player && scene.player.active) {

      const sp = (enemy.getData('baseVy') || 200) * 1.05;

      const ang = Math.atan2(scene.player.y - enemy.y, scene.player.x - enemy.x);

      enemy.setVelocity(capSpeed(Math.cos(ang) * sp), capSpeed(Math.max(30, Math.sin(ang) * sp)));

      return;

    }

    if (role === 'jinker' && t >= (enemy.getData('nextJink') || 0)) {

      enemy.setData('nextJink', t + (700 + Math.random() * 800) / k);

      const wNow = scene.sys.game.config.width;

      enemy.x = Math.max(34, Math.min(wNow - 34, enemy.x + (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 14)));

    }

    const baseVy = enemy.getData('baseVy') || 200;

    const drift = pattern === 'mirror' || pattern === 'escort' || (pattern === 'dart' && enemy.getData('darted'))

      ? 0 : pursue(scene, enemy, enemy.x);

    if (drift) enemy.setData('homeX', (enemy.getData('homeX') || enemy.x) + drift);

    const homeX = enemy.getData('homeX') || enemy.x;

    // the pattern clock runs at the tempo, so weaves and swings quicken along with the speed

    const age = (t - (enemy.getData('flightT0') || t)) / 1000 * k;

    const w = scene.sys.game.config.width;

    flyPattern(scene, enemy, pattern, baseVy, homeX, age, w, k, drift);

    capVelocity(enemy);

  }



  function flyPattern(scene, enemy, pattern, baseVy, homeX, age, w, k, drift) {

    switch (pattern) {

      case 'zigzag': {

        if (enemy.x < 40 || enemy.x > w - 40) {

          enemy.setData('zigDir', -(enemy.getData('zigDir') || 1));

        }

        enemy.x += drift;

        enemy.setVelocityX(140 * k * (enemy.getData('zigDir') || 1));

        enemy.setVelocityY(baseVy * 0.85);

        break;

      }

      case 'swoop': {

        const amp = 90 + (scene.wave || 1) * 2;

        enemy.x = homeX + Math.sin(age * 2.2) * amp;

        enemy.setVelocityY(baseVy * (0.55 + 0.25 * Math.sin(age)));

        break;

      }

      case 'hover': {

        if (enemy.y > scene.sys.game.config.height * 0.35 && !enemy.getData('hovered')) {

          enemy.setData('hovered', true);

          enemy.setVelocityY(20);

          scene.time.delayedCall(900 / k, () => {

            if (enemy.active) enemy.setVelocityY(capSpeed(baseVy * 1.1));

          });

        }

        enemy.x = homeX + Math.sin(age * 3) * 30;

        break;

      }

      case 'sine': {

        enemy.x = homeX + Math.sin(age * 2.8) * (50 + (scene.wave || 0) * 2);

        enemy.setVelocityY(baseVy);

        break;

      }

      case 'rush':

        enemy.x += drift;

        enemy.setVelocityY(baseVy * 1.6);

        break;

      case 'spiral': {

        const rad = Math.min(36 + age * 10, 100);

        enemy.x = homeX + Math.cos(age * 2.6) * rad;

        enemy.setVelocityY(baseVy * 0.62);

        break;

      }

      case 'weave': {

        enemy.x = homeX + Math.sin(age * 3.4) * (58 + (scene.wave || 1) * 2);

        enemy.setVelocityY(baseVy * (0.7 + 0.35 * Math.sin(age * 1.7)));

        break;

      }

      case 'pendulum': {

        enemy.x = homeX + Math.sin(age * 1.7) * 125;

        enemy.setVelocityY(baseVy * (0.55 + 0.3 * Math.abs(Math.cos(age * 1.7))));

        break;

      }

      case 'dart': {

        if (!enemy.getData('darted')) {

          if (scene.player && scene.player.active) enemy.x += Math.sign(scene.player.x - enemy.x) * 0.7 * k;

          enemy.setVelocityY(baseVy * 0.5);

          if (age > 1.15 && scene.player && scene.player.active) {

            enemy.setData('darted', true);

            const ang = Math.atan2(scene.player.y - enemy.y, scene.player.x - enemy.x);

            enemy.setVelocity(Math.cos(ang) * 330 * k, Math.max(120, Math.sin(ang) * 330 * k));

          }

        }

        break;

      }

      case 'stagger': {

        enemy.setVelocityY((age % 0.9) < 0.45 ? baseVy * 1.45 : 0);

        enemy.x += drift;

        enemy.setVelocityX(Math.sin(Math.floor(age / 0.9) * 2.1) * 46 * k);

        break;

      }

      case 'mirror': {

        if (scene.player && scene.player.active) {

          const want = w - scene.player.x;

          enemy.x += (want - enemy.x) * Math.min(0.5, 0.045 * k);

        }

        enemy.setVelocityY(baseVy * 0.8);

        break;

      }

      case 'bounce': {

        if (enemy.x < 36 || enemy.x > w - 36) enemy.setData('zigDir', -(enemy.getData('zigDir') || 1));

        enemy.x += drift;

        enemy.setVelocityX(165 * k * (enemy.getData('zigDir') || 1));

        enemy.setVelocityY(baseVy * 0.55);

        break;

      }

      case 'escort': {

        if (scene.player && scene.player.active) {

          const want = scene.player.x + Math.sin(age * 1.3) * 70;

          enemy.x += (want - enemy.x) * Math.min(0.5, 0.03 * k);

        }

        enemy.setVelocityY(enemy.y < 150 ? baseVy * 0.5 : baseVy * 0.28);

        break;

      }

      default:

        enemy.x += drift; // plain divers and rushers lean into the cat's lane

        break;

    }

  }



  function shouldSpawnMiniBoss(wave, airDefeated, airToDefeat, spawnedCount) {

    const w = Math.max(1, wave >>> 0);

    const count = spawnedCount | 0;

    if (count >= 2) return false;

    // v5.51: scales linearly from 1.0x at game start (Wave 1) to 2.0x by end of Wave 50

    const quota = 1 + (Math.min(50, w) - 1) / 49;

    if (count === 0) {

      // First miniboss: arrives at mid-sector (50% at wave 1, shifting to 35% as sector gets busier)

      const thresh1 = Math.max(2, Math.floor(airToDefeat * (quota > 1.3 ? 0.35 : 0.50)));

      return airDefeated >= thresh1;

    }

    if (count === 1) {

      // Second miniboss: ramps from wave 1 (no 2nd) to wave 50 (100% 2nd miniboss at 70% quota)

      if (w <= 1) return false;

      const thresh2 = Math.max(4, Math.floor(airToDefeat * (0.95 - (quota - 1) * 0.25)));

      return airDefeated >= thresh2;

    }

    return false;

  }



  // v2.55: the raw biome tints multiplied the map down to ~30% brightness; keep the hue, lift the light

  function lightenTint(c, k) {

    const ch = (sh) => {

      const v = (c >> sh) & 0xff;

      return Math.round(v + (255 - v) * k) << sh;

    };

    return ch(16) | ch(8) | ch(0);

  }



  function applyBiomeVisuals(scene, wave) {

    if (g.CATTY_MARCHES && g.CATTY_MARCHES.ensure) g.CATTY_MARCHES.ensure(scene, wave);

    const b = biomeForWave(wave);

    if (scene.background1 && scene.background1.setTint) {

      if (b.painted && scene.background1.clearTint) scene.background1.clearTint();

      else scene.background1.setTint(lightenTint(b.tint, 0.4));

    }

    // swap terrain texture if available

    const tk = terrainKeyForWave(wave, 4);

    if (scene.textures && scene.textures.exists(tk) && scene.background1 && scene.background1.setTexture) {

      try { scene.background1.setTexture(tk); } catch (e) {}

    }

    scene.currentBiome = b;

    if (scene.biomeBanner) {
      try { scene.biomeBanner.destroy(); } catch (e) {}
      scene.biomeBanner = null;
    }

    if (scene.add) {

      const head = b.index ? ('SECTOR ' + b.index) : '';

      const lines = [head, b.name.toUpperCase(), b.hazardName ? b.hazardName.toUpperCase() : ''].filter(Boolean);

      scene.biomeBanner = scene.add.text(

        scene.sys.game.config.width / 2, 118,

        lines.join('\n'),

        { fontSize: '12px', fill: '#ffe08a', fontFamily: "'Press Start 2P'", stroke: '#000', strokeThickness: 3, align: 'center' }

      ).setOrigin(0.5).setDepth(150).setAlpha(0);

      scene.tweens.add({

        targets: scene.biomeBanner, alpha: 1, y: 100, duration: 400, yoyo: true, hold: 1400,

        onComplete: () => { try { scene.biomeBanner.destroy(); scene.biomeBanner = null; } catch (e) {} }

      });

    }

    return b;

  }



  // One air role per craft at most, gated so the opening sectors stay classic.

  function roleFor(tier, wave) {

    const w = wave >>> 0, r = Math.random();

    if (w < 3) return null;

    if (tier === 'heavy' && w >= 8 && r < 0.16) return 'carrier';

    if (tier === 'elite' && w >= 6 && r < 0.2) return 'sniper';

    if (tier === 'mid' && w >= 5 && r < 0.16) return 'burst';

    if (tier === 'low' && w >= 6 && r < 0.1) return 'rammer';

    if (w >= 7 && r < 0.09) return 'jinker';

    return null;

  }



  const JOBS_FOR_TIER = {

    low: ['aa', 'decoy', 'battery', 'lid', 'crawler', 'blot', 'tankette', 'mortar', 'flare', 'sentry', 'tractor'],

    mid: ['fortress', 'battery', 'radar', 'convoy', 'crawler', 'split', 'lid', 'tankette', 'mortar', 'sapper', 'sentry', 'depot', 'lantern'],

    high: ['castle', 'silo', 'radar', 'split', 'blot', 'bunker', 'digger', 'sapper', 'depot', 'lantern'],

  };



  function pickGroundJob(biome, tier) {

    const legal = JOBS_FOR_TIER[tier] || JOBS_FOR_TIER.low;

    const mix = (biome && biome.groundMix) || {};

    const pool = [];

    legal.forEach((job) => {

      const w = mix[job] || 0;

      for (let i = 0; i < w; i++) pool.push(job);

    });

    if (!pool.length) return tier === 'high' ? 'castle' : tier === 'mid' ? 'fortress' : 'aa';

    return pool[Math.floor(Math.random() * pool.length)];

  }



  function drawSectorMarks(graphics, biome, w, h) {

    if (!graphics || !biome) return;

    if ((biome.index || 1) < 14) return;

    const n = 6;

    for (let i = 0; i < n; i++) {

      const x = Math.random() * w;

      const y = Math.random() * h;

      if (biome.marks === 'crater') {

        graphics.fillStyle(0x000000, 0.22);

        graphics.fillCircle(x, y, 8 + Math.random() * 16);

      } else if (biome.marks === 'tree') {

        graphics.fillStyle(0x143814, 0.75);

        graphics.fillTriangle(x, y - 18, x - 9, y + 8, x + 9, y + 8);

      } else if (biome.marks === 'pylon') {

        graphics.lineStyle(2, 0xff66ff, 0.65);

        graphics.strokeRect(x, y, 5, 20);

      } else if (biome.marks === 'breaker') {

        graphics.lineStyle(2, 0xffffff, 0.4);

        graphics.lineBetween(x, y, x + 36, y + 4);

      } else {

        graphics.fillStyle(0x000000, 0.12);

        graphics.fillEllipse(x, y, 46, 12);

      }

    }

  }



  const AIR_LINES = ['Dive wings', 'Pincer aces', 'Echelon flights', 'Bombers', 'Bird elites', 'Heavy gunships'];



  function attractRoster() {

    const M = g.CATTY_MARCHES;

    const extra = M && M.opposition ? M.opposition() : [];

    return {

      sectors: M && M.names ? M.names() : BIOMES.map((b) => b.name),

      air: AIR_LINES.concat(extra),

      ground: Object.keys(GROUND_JOBS).map((k) => GROUND_JOBS[k].label),

    };

  }



  function titleLook(wave) {

    const M = g.CATTY_MARCHES;

    if (M && M.look) return M.look(wave);

    const b = biomeForWave(wave);

    return {

      name: b.name,

      tint: lightenTint(b.tint, 0.4),

      terrain: terrainKeyForWave(wave, 4),

      sample: b.sample,

    };

  }



  function selfCheck() {

    const err = [];

    if (BIOMES.length !== 12) err.push('biome count ' + BIOMES.length);

    const names = new Set();

    BIOMES.forEach((b) => {

      if (names.has(b.name)) err.push('dup ' + b.name);

      names.add(b.name);

      if (!b.groundMix || !b.marks || !b.sample || b.sample.length < 2) err.push('fields ' + b.name);

    });

    const roster = attractRoster();

    const M = g.CATTY_MARCHES;

    if (M) {

      if (roster.sectors.length !== M.COUNT) err.push('attract marches ' + roster.sectors.length);

      BIOMES.forEach((b, i) => { if (roster.sectors[i] !== b.name) err.push('classic name ' + i); });

      if (M.selfCheck) err.push.apply(err, M.selfCheck());

    } else if (roster.sectors.length !== BIOMES.length) err.push('attract sectors');

    if (roster.ground.length !== Object.keys(GROUND_JOBS).length) err.push('attract ground');

    if (roster.air.length < 6) err.push('attract air');

    if (!PATHS.pincer || !PATHS.loop) err.push('paths');

    if (Object.keys(PATHS).length < 12) err.push('path count ' + Object.keys(PATHS).length);

    if (FLIGHT.length < 14) err.push('flight count ' + FLIGHT.length);

    for (const f of ['wall', 'cross', 'arrow', 'column', 'fork', 'shield', 'ring'])

      if (formationOffsets(f).length < 4) err.push('formation ' + f);

    if (Object.keys(GROUND_JOBS).length < 34) err.push('job count ' + Object.keys(GROUND_JOBS).length);

    for (const p of ['orbit', 'figure8', 'divebomb', 'comet', 'sweep', 'retreat']) {

      const at = PATHS[p](0.5, { x0: 200, y0: -20, dir: 1, v: 200, R: 70, yTurn: 200, tx: 260, W: 800, H: 600 });

      if (!isFinite(at.x) || !isFinite(at.y)) err.push('path nan ' + p);

    }

    if (roleFor('low', 1) !== null) err.push('role early');

    if (formationOffsets('echelon').length < 4) err.push('echelon');

    const forced = pickGroundJob({ groundMix: { silo: 5 } }, 'high');

    if (forced !== 'silo' && forced !== 'castle' && forced !== 'radar') err.push('job ' + forced);

    if (pickGroundJob({ groundMix: { decoy: 8 } }, 'low') !== 'decoy') err.push('decoy');

    return err;

  }



  function terrainFeatureCounts(biome) {

    const d = (biome && biome.density) || 1;

    return {

      roads: Math.floor(12 * d + 4),

      rivers: Math.floor(4 * d + 2),

      grounds: Math.floor(16 * d + 6),

      roadColor: (biome && biome.road) || 0x444444,

      riverColor: (biome && biome.river) || 0x1E90FF,

    };

  }



  g.CAT_THEATER = {

    VERSION: '5.55',

    PATHS,

    roleFor,

    BIOMES,

    FLIGHT,

    GROUND_JOBS,

    biomeForWave,

    terrainKeyForWave,

    pickAirTier,

    flightForTier,

    formationForWave,

    formationOffsets,

    hpForTier,

    scoreForTier,

    velocityForTier,

    planFlight,

    applyFlightPattern,

    tickFlight,

    shouldSpawnMiniBoss,

    applyBiomeVisuals,

    terrainFeatureCounts,

    pickGroundJob,

    drawSectorMarks,

    attractRoster,

    titleLook,

    selfCheck,

  };

})(typeof window !== 'undefined' ? window : globalThis);

