// catty-marches.js â€” It's Time To Get Catty! v4.86

// One hundred six scrolling sectors, thirty-two air hulls, sixteen mid-wave hulls,

// and four later bands of extra craft and ground works. Painted here, in this game's fiction.

// Each ground sits on a public-domain overhead plate (assets/plates), mirrored into the tile.

// Hull, bells, milk-run, and the gun stay in charge. Early sectors keep their names and their budgets.

(function (g) {

  const COUNT = 106;

  // Overhead plates. crop is the bottom fraction left out (a scale strip on one satellite frame).

  const PLATES = [

    { key: 'catty-plate-01', file: 'assets/plates/plate01.jpg', crop: 0 },

    { key: 'catty-plate-02', file: 'assets/plates/plate02.jpg', crop: 0 },

    { key: 'catty-plate-03', file: 'assets/plates/plate03.jpg', crop: 0 },

    { key: 'catty-plate-04', file: 'assets/plates/plate04.jpg', crop: 0 },

    { key: 'catty-plate-05', file: 'assets/plates/plate05.jpg', crop: 0 },

    { key: 'catty-plate-06', file: 'assets/plates/plate06.jpg', crop: 0 },

    { key: 'catty-plate-07', file: 'assets/plates/plate07.jpg', crop: 0.08 },

    { key: 'catty-plate-08', file: 'assets/plates/plate08.jpg', crop: 0 },

    { key: 'catty-plate-09', file: 'assets/plates/plate09.jpg', crop: 0 },

    { key: 'catty-plate-10', file: 'assets/plates/plate10.jpg', crop: 0 },

    { key: 'catty-plate-11', file: 'assets/plates/plate11.jpg', crop: 0 },

    { key: 'catty-plate-12', file: 'assets/plates/plate12.jpg', crop: 0 },

    { key: 'catty-plate-13', file: 'assets/plates/plate13.jpg', crop: 0 },

    { key: 'catty-plate-14', file: 'assets/plates/plate14.jpg', crop: 0 },

    { key: 'catty-plate-15', file: 'assets/plates/plate15.jpg', crop: 0 },

    { key: 'catty-plate-16', file: 'assets/plates/plate16.jpg', crop: 0 },

    { key: 'catty-plate-17', file: 'assets/plates/plate17.jpg', crop: 0 },

    { key: 'catty-plate-18', file: 'assets/plates/plate18.jpg', crop: 0 },

    { key: 'catty-plate-19', file: 'assets/plates/plate19.jpg', crop: 0 },

    { key: 'catty-plate-20', file: 'assets/plates/plate20.jpg', crop: 0 },

    { key: 'catty-plate-21', file: 'assets/plates/plate21.jpg', crop: 0 },

  ];

  // The game's own v2.05-era terrain sheets, restored whole: pixel countryside as atlas base.

  const SHEETS = ['terraintarget1', 'terraintarget2', 'terraintarget3', 'terraintarget4'];

  const LEGACY = 32, E1 = 50, E2 = 64, E3 = 78, E4 = 92;

  const HAZARD_NAMES = [

    '',

    'Thread Sweep', 'Cinder Fall', 'Burr Drift',

    'Dew Jets', 'Lint Whirl', 'Whisker Flash',

    'Bell Ricochet', 'Purr Rings', 'Hearth Flares',

    'Yowl Waves', 'Lantern Dark', 'Clowder Charge',

    'Yarn Wells', 'Rim Ring', 'Ribbon Streams',

  ];

  const EXTRA = [

    'Chalk Switchbacks', 'Ember Causeway', 'Moss Gallery', 'Tin Delta',

    'Bramble Shelf', 'Milkglass Basin', 'Cinder Terraces', 'Lantern Fen',

    'Quilted Hills', 'Soot Aqueduct', 'Velvet Quarry', 'Static Orchard',

    'Pale Viaduct', 'Kiln Flats', 'Reed Cathedral', 'Nickel Breakers',

    'Honeycomb Bluffs', 'Ink Wash', 'Bellfound Reach', 'Mothlight Scarp',

    'Thimble Warren', 'Spool Cliffs', 'Saucer Flats', 'Curtain March',

    'Pantry Reef', 'Dust-Mote Plain', 'Button Marsh', 'Crate Ramparts',

    'Cream Delta', 'Windowsill', 'Bell-Tower Yard', 'Frosted Eaves',

    'Purr-Quiet Shore', 'Kettle Quarry', 'Ribbon Heights', 'Night Gutter',

    'Cellar Keep', 'Hearth Frontier',

    'Sunporch Rows', 'Grout Court', 'Warp Steppes', 'Lint Barrens',

    'Moss Circuits', 'Spigot Bayou', 'Signal Bog', 'Glass Nave',

    'Banded Dunes', 'Attic Void', 'Vine Gallery', 'Bobbin Galaxy',

    'Hearth Core', 'Pantry Capital',

    'Cinder Belt', 'Bell Nebula', 'Spool Moon', 'Ribbon Circuit',

    'Ember Tail', 'Pebble Field', 'Shutter Gate', 'Pulse Star',

    'Salt Sea', 'Foundry of Bells', 'Orchard Ring', 'Bell Constellation',

    'Starworks', 'The Hearth Star',

    'Night Rim', 'Crescent Crater', 'Clowder Nebula', 'Silver Filigree',

    'Lantern Station', 'Nightbloom Fields', 'Umbra Gate', 'Queens Roost',

    'Full Dark Approach', 'Felis Reach', 'Thread Chains', 'Dusk Run',

    'Moonroof Citadel', 'The Night Lamp',

    'Event Rim', 'Shift Run', 'Ribbon Belt', 'Gathering Saucer',

    'Crumb Drift', 'Wake Reach', 'Shutter Door', 'Lamp Ring',

    'Dark Gallery', 'Erg Well', 'Filament Lattice', 'Beacon Mantle',

    'Last Warm Orbit', 'The Core Collapse',

  ];

  const CLASSIC = (g.CAT_THEATER && g.CAT_THEATER.BIOMES) ? g.CAT_THEATER.BIOMES : [];

  const TIER_OF = ['low', 'mid', 'elite', 'heavy'];

  const TIER_I = { low: 0, mid: 1, elite: 2, heavy: 3 };

  const PALS = [

    ['#d8d0c4', '#3a342c', '#f4ead4'],

    ['#e8a060', '#5a3010', '#ffe0b0'],

    ['#c090e8', '#301848', '#f0d8ff'],

    ['#e86858', '#4a1410', '#ffd0b8'],

    ['#7ec8c0', '#103430', '#d8fff8'],

    ['#e8d070', '#403808', '#fff4c0'],

    ['#88a8e0', '#182040', '#d8e4ff'],

    ['#e090b0', '#401828', '#ffd8e8'],

  ];



  function names() {

    return CLASSIC.map((b) => b.name).concat(EXTRA);

  }

  function family(n) {

    if (n <= LEGACY) return 0;

    if (n <= E1) return 1;

    if (n <= E2) return 2;

    if (n <= E3) return 3;

    if (n <= E4) return 4;

    return 5;

  }

  function hazardFor(n) {

    n = n >>> 0;

    if (n <= LEGACY) return 0;

    if (n <= E1) return ((n - LEGACY - 1) % 3) + 1;

    if (n <= E2) return ((n - E1 - 1) % 3) + 4;

    if (n <= E3) return ((n - E2 - 1) % 3) + 7;

    if (n <= E4) return ((n - E3 - 1) % 3) + 10;

    return ((n - E4 - 1) % 3) + 13;

  }

  function hsl(h, s, l) {

    h = ((h % 360) + 360) % 360;

    const c = (1 - Math.abs(2 * l - 1)) * s;

    const hp = h / 60;

    const x = c * (1 - Math.abs((hp % 2) - 1));

    let r = 0, gg = 0, b = 0;

    if (hp < 1) { r = c; gg = x; }

    else if (hp < 2) { r = x; gg = c; }

    else if (hp < 3) { gg = c; b = x; }

    else if (hp < 4) { gg = x; b = c; }

    else if (hp < 5) { r = x; b = c; }

    else { r = c; b = x; }

    const m = l - c / 2;

    return (Math.round((r + m) * 255) << 16) | (Math.round((gg + m) * 255) << 8) | Math.round((b + m) * 255);

  }

  function tintFor(n) {

    const fam = family(n);

    const hue0 = [32, 18, 150, 210, 248, 8][fam];

    const lit = fam === 5 ? 0.16 : fam === 4 ? 0.22 : fam === 3 ? 0.2 : 0.32;

    return hsl(hue0 + n * 17, fam >= 4 ? 0.38 : 0.52, lit + (n % 4) * 0.035);

  }

  function lighten(c, k) {

    const ch = (sh) => Math.round(((c >> sh) & 255) + (255 - ((c >> sh) & 255)) * k) << sh;

    return (ch(16) | ch(8) | ch(0)) >>> 0;

  }

  // v2.55 lifted the map 40% toward white. A multiply tint would crush a photograph,

  // so the same lift is baked into the pixels after the plate and the marks are down.

  function liftTowardWhite(ctx, S, k) {

    let img;

    try { img = ctx.getImageData(0, 0, S, S); } catch (e) { return; }

    const d = img.data;

    for (let i = 0; i < d.length; i += 4) {

      d[i] = Math.round(d[i] + (255 - d[i]) * k);

      d[i + 1] = Math.round(d[i + 1] + (255 - d[i + 1]) * k);

      d[i + 2] = Math.round(d[i + 2] + (255 - d[i + 2]) * k);

    }

    ctx.putImageData(img, 0, 0);

  }

  function darken(c, k) {

    const ch = (sh) => Math.round(((c >> sh) & 255) * (1 - k)) << sh;

    return (ch(16) | ch(8) | ch(0)) >>> 0;

  }

  function rgb(c) {

    return 'rgb(' + ((c >> 16) & 255) + ',' + ((c >> 8) & 255) + ',' + (c & 255) + ')';

  }

  function rng(seed) {

    let a = seed >>> 0;

    return function () {

      a = (a + 0x6D2B79F5) | 0;

      let t = Math.imul(a ^ (a >>> 15), 1 | a);

      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;

    };

  }

  function ell(ctx, x, y, rx, ry, fill, stroke) {

    ctx.beginPath();

    ctx.ellipse(x, y, Math.max(0.6, rx), Math.max(0.6, ry), 0, 0, Math.PI * 2);

    if (fill) { ctx.fillStyle = fill; ctx.fill(); }

    if (stroke) { ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.stroke(); }

  }

  function poly(ctx, pts, fill, stroke) {

    ctx.beginPath();

    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));

    ctx.closePath();

    if (fill) { ctx.fillStyle = fill; ctx.fill(); }

    if (stroke) { ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.stroke(); }

  }

  function wrap(ctx, S, x, y, fn) {

    for (let dy = -1; dy <= 1; dy++) {

      for (let dx = -1; dx <= 1; dx++) {

        ctx.save();

        ctx.translate(x + dx * S, y + dy * S);

        fn();

        ctx.restore();

      }

    }

  }



  function biomeForWave(wave) {

    const n = ((Math.max(1, wave >>> 0) - 1) % COUNT) + 1;

    const list = names();

    const classic = CLASSIC[(n - 1) % Math.max(1, CLASSIC.length)] || {};

    const tint = n <= CLASSIC.length ? classic.tint : tintFor(n);

    const i0 = n - 1;

    return {

      name: list[n - 1] || classic.name || 'March',

      tint: tint,

      index: n,

      hazard: hazardFor(n),

      hazardName: HAZARD_NAMES[hazardFor(n)] || '',

      terrainKey: 'march-land-' + String(n).padStart(3, '0'),

      hazeKey: 'march-haze-' + String(n).padStart(3, '0'),

      painted: true,

      density: n <= CLASSIC.length ? classic.density : (0.85 + (i0 % 5) * 0.08),

      road: n <= CLASSIC.length ? classic.road : ((i0 % 2 === 0) ? 0x444444 : 0x554433),

      river: n <= CLASSIC.length ? classic.river : (i0 % 3 === 0 ? 0x1E90FF : (i0 % 3 === 1 ? 0x2E5A88 : 0x00CED1)),

      fog: n <= CLASSIC.length ? classic.fog : lighten(tint, 0.55),

      marks: classic.marks || 'dune',

      groundMix: Object.assign({

        aa: 2, battery: 1, lid: 2, crawler: 2, blot: 2, split: 2, tankette: 1, mortar: 1,

      }, classic.groundMix || {}),

      airBias: classic.airBias || { tier: 'low', chance: 0.2, from: 1 },

      sample: classic.sample || ['air01', 'ground01'],

    };

  }

  function terrainKeyForWave(wave) {

    const b = biomeForWave(wave);

    // In play the ground is the tall terrain atlas; the 256 tile stays the title/fallback key.

    return (g.CATTY_TERRAIN && !isSpaceName(b.name)) ? atlasKey(b.index) : b.terrainKey;

  }

  function atlasKey(index) {

    return 'march-atlas-' + String(index).padStart(3, '0');

  }

  function sheetImage(scene, index) {

    const key = SHEETS[(index - 1) % SHEETS.length];

    if (!scene.textures || !scene.textures.exists(key)) return null;

    const img = scene.textures.get(key).getSourceImage();

    return img && img.width ? img : null;

  }

  function look(wave) {

    const b = biomeForWave(wave);

    return {

      name: b.name,

      tint: 0xffffff,

      terrain: terrainKeyForWave(wave),

      sample: [hullKey('low', b.index), hullKey('mid', b.index), hullKey('heavy', b.index)],

    };

  }

  function opposition() {

    return [

      'March hulls', 'Hearth gliders', 'Night runners', 'Core wedges', 'Bellfound guns',

      'Void fighters', 'Orbit lances', 'Star frigates', 'Nebula bombers', 'Bell cruisers',

    ];

  }



  function hullKey(tier, sector) {

    const ti = TIER_I[tier] || 0;

    const slot = (Math.max(1, sector) - 1) % 12;

    return 'march-air-' + String(ti * 12 + slot + 1).padStart(2, '0');

  }

  function bandFor(sector) {

    if (sector >= 51 && sector <= 64) return bandSpec(2, 51, 64, [5, 3, 2, 2], 6, [3, 3, 3]);

    if (sector >= 65 && sector <= 78) return bandSpec(3, 65, 78, [3, 3, 2, 2], 5, [2, 2, 2]);

    if (sector >= 79 && sector <= 92) return bandSpec(4, 79, 92, [3, 3, 2, 2], 5, [2, 2, 2]);

    if (sector >= 93 && sector <= 106) return bandSpec(5, 93, 106, [3, 3, 2, 2], 5, [2, 2, 2]);

    return null;

  }

  function bandSpec(id, first, last, airCounts, bosses, grounds) {

    const air = [];

    airCounts.forEach((count, ti) => {

      for (let i = 0; i < count; i++) air.push({ tier: TIER_OF[ti], key: 'march-b' + id + '-air-' + String(air.length + 1).padStart(2, '0'), kind: air.length, salt: id * 3 });

    });

    const boss = [];

    for (let i = 0; i < bosses; i++) boss.push({ key: 'march-b' + id + '-boss-' + (i + 1), kind: i, salt: 4 + id });

    const ground = [];

    const gt = ['low', 'mid', 'high'];

    grounds.forEach((count, gi) => {

      for (let i = 0; i < count; i++) ground.push({ tier: gt[gi], key: 'march-b' + id + '-g-' + String(ground.length + 1).padStart(2, '0'), kind: ground.length, salt: id });

    });

    return { id: id, first: first, last: last, air: air, boss: boss, ground: ground };

  }

  function allBands() {

    return [bandFor(51), bandFor(65), bandFor(79), bandFor(93)];

  }



  function paintCraft(ctx, w, h, kind, tier, salt) {

    ctx.clearRect(0, 0, w, h);

    const pal = PALS[(tier + salt + kind) % PALS.length];

    const cy = h * 0.5;

    const nose = w * 0.9;

    const tail = w * 0.12;

    const k = kind % 16;

    ctx.save();

    if (k === 0) poly(ctx, [[tail, cy], [nose - w * 0.08, cy - h * 0.14], [nose, cy], [nose - w * 0.08, cy + h * 0.14]], pal[0], pal[1]);

    else if (k === 1) {

      poly(ctx, [[tail, cy], [nose, cy - h * 0.05], [nose, cy + h * 0.05]], pal[0], pal[1]);

      poly(ctx, [[tail + w * 0.08, cy], [w * 0.48, cy - h * 0.38], [w * 0.62, cy]], pal[2], pal[1]);

      poly(ctx, [[tail + w * 0.08, cy], [w * 0.48, cy + h * 0.38], [w * 0.62, cy]], pal[2], pal[1]);

    } else if (k === 2) {

      ell(ctx, w * 0.55, cy, w * 0.32, h * 0.2, pal[0], pal[1]);

      ell(ctx, w * 0.62, cy, w * 0.12, h * 0.1, pal[2], pal[1]);

    } else if (k === 3) {

      poly(ctx, [[tail, cy - h * 0.08], [nose, cy], [tail, cy + h * 0.08]], pal[0], pal[1]);

      ell(ctx, tail + w * 0.08, cy - h * 0.2, w * 0.08, h * 0.06, pal[2], pal[1]);

      ell(ctx, tail + w * 0.08, cy + h * 0.2, w * 0.08, h * 0.06, pal[2], pal[1]);

    } else if (k === 4) {

      poly(ctx, [[w * 0.28, cy - h * 0.08], [nose, cy], [w * 0.28, cy + h * 0.08]], pal[0], pal[1]);

      poly(ctx, [[w * 0.4, cy - h * 0.36], [w * 0.55, cy], [w * 0.4, cy + h * 0.36], [w * 0.32, cy]], pal[2], pal[1]);

    } else if (k === 5) {

      ctx.strokeStyle = pal[1]; ctx.lineWidth = Math.max(3, h * 0.08); ctx.beginPath();

      ctx.arc(w * 0.48, cy, h * 0.28, -1.1, 1.1); ctx.stroke();

      poly(ctx, [[w * 0.42, cy], [nose, cy], [w * 0.5, cy - h * 0.06]], pal[0], pal[1]);

    } else if (k === 6) {

      ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[1]; ctx.lineWidth = 2;

      ctx.fillRect(tail, cy - h * 0.1, w * 0.7, h * 0.2);

      ctx.strokeRect(tail, cy - h * 0.1, w * 0.7, h * 0.2);

      poly(ctx, [[w * 0.62, cy - h * 0.1], [nose, cy], [w * 0.62, cy + h * 0.1]], pal[2], pal[1]);

    } else if (k === 7) {

      poly(ctx, [[tail, cy], [w * 0.42, cy - h * 0.22], [nose, cy], [w * 0.42, cy + h * 0.22]], pal[0], pal[1]);

    } else if (k === 8) { // forked twin tail

      poly(ctx, [[tail, cy - h * 0.16], [w * 0.62, cy - h * 0.05], [w * 0.62, cy + h * 0.05], [tail, cy + h * 0.16], [w * 0.34, cy]], pal[0], pal[1]);

      poly(ctx, [[w * 0.6, cy], [nose, cy], [w * 0.66, cy - h * 0.07]], pal[2], pal[1]);

    } else if (k === 9) { // disc with a beak

      ell(ctx, w * 0.5, cy, w * 0.3, h * 0.3, pal[0], pal[1]);

      poly(ctx, [[w * 0.68, cy - h * 0.08], [nose, cy], [w * 0.68, cy + h * 0.08]], pal[2], pal[1]);

    } else if (k === 10) { // twin booms

      ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[1]; ctx.lineWidth = 2;

      ctx.fillRect(tail, cy - h * 0.3, w * 0.55, h * 0.13); ctx.strokeRect(tail, cy - h * 0.3, w * 0.55, h * 0.13);

      ctx.fillRect(tail, cy + h * 0.17, w * 0.55, h * 0.13); ctx.strokeRect(tail, cy + h * 0.17, w * 0.55, h * 0.13);

      ell(ctx, w * 0.62, cy, w * 0.2, h * 0.16, pal[2], pal[1]);

    } else if (k === 11) { // dart with canards

      poly(ctx, [[tail + w * 0.1, cy], [nose, cy], [tail + w * 0.1, cy - h * 0.1]], pal[0], pal[1]);

      poly(ctx, [[w * 0.66, cy], [w * 0.8, cy - h * 0.2], [w * 0.86, cy]], pal[2], pal[1]);

      poly(ctx, [[w * 0.66, cy], [w * 0.8, cy + h * 0.2], [w * 0.86, cy]], pal[2], pal[1]);

    } else if (k === 12) { // hammerhead

      ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[1]; ctx.lineWidth = 2;

      ctx.fillRect(w * 0.72, cy - h * 0.34, w * 0.12, h * 0.68); ctx.strokeRect(w * 0.72, cy - h * 0.34, w * 0.12, h * 0.68);

      poly(ctx, [[tail, cy], [w * 0.72, cy - h * 0.07], [w * 0.72, cy + h * 0.07]], pal[2], pal[1]);

    } else if (k === 13) { // box wing

      ctx.strokeStyle = pal[1]; ctx.lineWidth = 3;

      ctx.strokeRect(w * 0.3, cy - h * 0.32, w * 0.36, h * 0.64);

      poly(ctx, [[w * 0.4, cy], [nose, cy], [w * 0.46, cy - h * 0.08]], pal[0], pal[1]);

    } else if (k === 14) { // needle

      poly(ctx, [[tail, cy - h * 0.045], [nose, cy], [tail, cy + h * 0.045]], pal[0], pal[1]);

      ell(ctx, w * 0.4, cy, w * 0.09, h * 0.11, pal[2], pal[1]);

    } else { // crescent, horns forward

      ctx.strokeStyle = pal[0]; ctx.lineWidth = Math.max(4, h * 0.12); ctx.beginPath();

      ctx.arc(w * 0.42, cy, h * 0.3, -2.2, 2.2); ctx.stroke();

      ell(ctx, w * 0.52, cy, w * 0.1, h * 0.1, pal[2], pal[1]);

    }

    const engines = 1 + (tier % 4);

    for (let i = 0; i < engines; i++) {

      const y = cy + (i - (engines - 1) / 2) * h * 0.16;

      ell(ctx, tail + w * 0.02, y, Math.max(2, w * 0.045), Math.max(2, h * 0.05), '#ffd060', pal[1]);

    }

    ell(ctx, w * 0.58, cy, Math.max(2, w * 0.06), Math.max(2, h * 0.08), pal[2], '#1a120c');

    if (tier >= 2) {

      ctx.strokeStyle = pal[2]; ctx.lineWidth = 2;

      ctx.beginPath(); ctx.moveTo(w * 0.3, cy - h * 0.02); ctx.lineTo(w * 0.7, cy - h * 0.02); ctx.stroke();

    }

    ctx.restore();

  }

  function paintGround(ctx, w, h, kind, salt) {

    ctx.clearRect(0, 0, w, h);

    const pal = PALS[(kind + salt + 2) % PALS.length];

    const k = kind % 12;

    if (k === 0) {

      ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[1]; ctx.lineWidth = 3;

      ctx.beginPath(); ctx.roundRect(w * 0.12, h * 0.18, w * 0.76, h * 0.64, 6); ctx.fill(); ctx.stroke();

      ctx.fillStyle = pal[1]; ctx.fillRect(w * 0.42, h * 0.36, w * 0.16, h * 0.28);

    } else if (k === 1) {

      ell(ctx, w * 0.5, h * 0.5, w * 0.36, h * 0.36, pal[0], pal[1]);

      ell(ctx, w * 0.5, h * 0.5, w * 0.14, h * 0.14, pal[2], pal[1]);

    } else if (k === 2) {

      ctx.fillStyle = pal[1]; ctx.fillRect(w * 0.4, h * 0.12, w * 0.2, h * 0.76);

      ell(ctx, w * 0.5, h * 0.16, w * 0.16, h * 0.12, '#ffd060', pal[1]);

    } else if (k === 3) {

      ctx.fillStyle = pal[0]; ctx.fillRect(w * 0.08, h * 0.4, w * 0.84, h * 0.4);

      for (let i = 0; i < 4; i++) ctx.fillStyle = pal[2], ctx.fillRect(w * (0.14 + i * 0.2), h * 0.22, w * 0.12, h * 0.22);

    } else if (k === 4) {

      ell(ctx, w * 0.5, h * 0.58, w * 0.3, h * 0.16, pal[1], pal[0]);

      ctx.strokeStyle = pal[2]; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.48, w * 0.22, Math.PI, 0); ctx.stroke();

    } else if (k === 5) {

      ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[1]; ctx.lineWidth = 3;

      ctx.beginPath(); ctx.moveTo(w * 0.08, h * 0.72); ctx.lineTo(w * 0.5, h * 0.16); ctx.lineTo(w * 0.92, h * 0.72); ctx.closePath();

      ctx.fill(); ctx.stroke();

      ctx.fillStyle = '#ffd060'; ctx.fillRect(w * 0.44, h * 0.48, w * 0.12, h * 0.16);

    } else if (k === 6) { // turret ring

      ell(ctx, w * 0.5, h * 0.5, w * 0.38, h * 0.38, pal[1], pal[0]);

      ell(ctx, w * 0.5, h * 0.5, w * 0.22, h * 0.22, pal[0], pal[1]);

      ctx.fillStyle = pal[1]; ctx.fillRect(w * 0.5, h * 0.44, w * 0.34, h * 0.12);

    } else if (k === 7) { // crane over a pad

      ctx.fillStyle = pal[0]; ctx.fillRect(w * 0.1, h * 0.66, w * 0.8, h * 0.2);

      ctx.strokeStyle = pal[1]; ctx.lineWidth = 3;

      ctx.beginPath(); ctx.moveTo(w * 0.3, h * 0.7); ctx.lineTo(w * 0.3, h * 0.16); ctx.lineTo(w * 0.82, h * 0.16); ctx.stroke();

      ctx.fillStyle = pal[2]; ctx.fillRect(w * 0.72, h * 0.16, w * 0.12, h * 0.2);

    } else if (k === 8) { // dish on a mast

      ctx.fillStyle = pal[1]; ctx.fillRect(w * 0.46, h * 0.34, w * 0.08, h * 0.52);

      ell(ctx, w * 0.5, h * 0.26, w * 0.3, h * 0.16, pal[2], pal[1]);

    } else if (k === 9) { // low wall with a slit

      ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[1]; ctx.lineWidth = 3;

      ctx.fillRect(w * 0.08, h * 0.3, w * 0.84, h * 0.44); ctx.strokeRect(w * 0.08, h * 0.3, w * 0.84, h * 0.44);

      ctx.fillStyle = '#ffd060'; ctx.fillRect(w * 0.3, h * 0.47, w * 0.4, h * 0.09);

    } else if (k === 10) { // dome with a hatch

      ell(ctx, w * 0.5, h * 0.56, w * 0.34, h * 0.3, pal[0], pal[1]);

      ctx.strokeStyle = pal[1]; ctx.lineWidth = 2;

      ctx.beginPath(); ctx.moveTo(w * 0.22, h * 0.5); ctx.lineTo(w * 0.78, h * 0.5); ctx.stroke();

    } else { // pallet stacks

      ctx.fillStyle = pal[0]; ctx.strokeStyle = pal[1]; ctx.lineWidth = 2;

      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {

        ctx.fillRect(w * (0.12 + i * 0.27), h * (0.18 + j * 0.34), w * 0.2, h * 0.26);

        ctx.strokeRect(w * (0.12 + i * 0.27), h * (0.18 + j * 0.34), w * 0.2, h * 0.26);

      }

    }

  }

  // The twelve classic sectors get the plate whose land matches their fiction;

  // later sectors keep cycling the full set as the world stops being Earth.

  const PLATE_FOR_CLASSIC = [1, 14, 13, 18, 8, 16, 21, 10, 19, 20, 2, 17];

  function plateRec(index) {

    const n = Math.max(1, index);

    if (n <= PLATE_FOR_CLASSIC.length) return PLATES[PLATE_FOR_CLASSIC[n - 1] - 1];

    return PLATES[(n - 1) % PLATES.length];

  }

  function plateImage(scene, index) {

    const rec = plateRec(index);

    if (!scene || !scene.textures || !scene.textures.exists(rec.key)) return null;

    const img = scene.textures.get(rec.key).getSourceImage();

    if (!img || !img.width) return null;

    return { img: img, crop: rec.crop || 0 };

  }

  function hueShift(ctx, S, deg) {

    if (!deg || !ctx.getImageData) return;

    let img;

    try { img = ctx.getImageData(0, 0, S, S); } catch (e) { return; }

    const d = img.data;

    const a = deg * Math.PI / 180;

    const c = Math.cos(a), s = Math.sin(a);

    const m0 = 0.213 + c * 0.787 - s * 0.213, m1 = 0.715 - c * 0.715 - s * 0.715, m2 = 0.072 - c * 0.072 + s * 0.928;

    const m3 = 0.213 - c * 0.213 + s * 0.143, m4 = 0.715 + c * 0.285 + s * 0.140, m5 = 0.072 - c * 0.072 - s * 0.283;

    const m6 = 0.213 - c * 0.213 - s * 0.787, m7 = 0.715 - c * 0.715 + s * 0.715, m8 = 0.072 + c * 0.928 + s * 0.072;

    for (let i = 0; i < d.length; i += 4) {

      const r = d[i], g = d[i + 1], b = d[i + 2];

      d[i] = Math.max(0, Math.min(255, m0 * r + m1 * g + m2 * b));

      d[i + 1] = Math.max(0, Math.min(255, m3 * r + m4 * g + m5 * b));

      d[i + 2] = Math.max(0, Math.min(255, m6 * r + m7 * g + m8 * b));

    }

    ctx.putImageData(img, 0, 0);

  }

  function stampPlate(ctx, img, S, index, cropBottom) {

    const n = Math.max(1, index) - 1;

    const turn = (n / PLATES.length) | 0;

    const h = S / 2;

    const usableH = img.height * (1 - (cropBottom || 0));

    const zoom = 1 + (turn % 3) * 0.22;

    const sw = img.width / zoom;

    const sh = usableH / zoom;

    const sx = ((turn * 37) % 97) / 97 * Math.max(0, img.width - sw);

    const sy = ((turn * 53) % 97) / 97 * Math.max(0, usableH - sh);

    ctx.imageSmoothingEnabled = true;

    for (let qx = 0; qx < 2; qx++) {

      for (let qy = 0; qy < 2; qy++) {

        ctx.save();

        ctx.translate(qx ? S : 0, qy ? S : 0);

        ctx.scale(qx ? -1 : 1, qy ? -1 : 1);

        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, h, h);

        ctx.restore();

      }

    }

    if (turn) hueShift(ctx, S, (turn % 2 ? 1 : -1) * (16 + (turn % 5) * 14));

  }

  function earthOf(index) {

    return Math.max(0.12, 1 - (((index || 1) - 1) / 58));

  }

  function isSpaceName(name) {

    return /void|galaxy|nebula|star|moon|orbit|constellation|collapse/i.test(name || '');

  }

  // One photograph, not a mirrored tile. Later sectors loosen the crop. They never fold into a grid.

  function stampFaithful(ctx, img, S, index, cropBottom, earth) {

    const usableH = img.height * (1 - (cropBottom || 0));

    const zoom = earth > 0.62 ? 1 : 1 + (1 - earth) * 0.35;

    const sw = img.width / zoom;

    const sh = usableH / zoom;

    const turn = ((index - 1) / PLATES.length) | 0;

    const sx = ((turn * 37) % 97) / 97 * Math.max(0, img.width - sw);

    const sy = ((turn * 53) % 97) / 97 * Math.max(0, usableH - sh);

    ctx.imageSmoothingEnabled = true;

    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, S, S);

    if (earth < 0.55) {

      ctx.save();

      ctx.globalAlpha = 0.28 + (0.55 - earth);

      const jx = (turn * 19) % Math.max(1, img.width * 0.2);

      ctx.drawImage(img, Math.min(img.width - sw, sx + jx), sy, sw, sh, S * 0.35, 0, S * 0.7, S);

      ctx.restore();

    }

    if (earth < 0.7) hueShift(ctx, S, (index % 2 ? 1 : -1) * (1 - earth) * 28);

  }

  function wander(rnd, S, x0) {

    const pts = [];

    let x = x0, y = -6, drift = (rnd() - 0.5) * 3;

    while (y < S + 8) {

      pts.push([x, y]);

      drift = drift * 0.72 + (rnd() - 0.5) * 2.4;

      x += drift * 10 + (S * 0.5 - x) * 0.05;

      y += 24 + rnd() * 14;

    }

    return pts;

  }

  function strokeWander(ctx, pts, width, color) {

    ctx.save();

    ctx.strokeStyle = color;

    ctx.lineWidth = width;

    ctx.lineCap = 'round';

    ctx.lineJoin = 'round';

    ctx.beginPath();

    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));

    ctx.stroke();

    ctx.restore();

  }

  // Midpoint displacement. Each sector's seed makes a different river. Early roughness stays gentle.

  function fractalChain(rnd, S, x0, rough) {

    const n = 4;

    let pts = [];

    let x = x0;

    for (let i = 0; i <= n; i++) {

      pts.push([x, (i / n) * (S + 20) - 10]);

      x += (rnd() - 0.5) * 48;

      x += (S * 0.5 - x) * 0.06;

    }

    let amp = rough;

    for (let pass = 0; pass < 4; pass++) {

      const next = [pts[0]];

      for (let i = 0; i < pts.length - 1; i++) {

        const a = pts[i], c = pts[i + 1];

        next.push([(a[0] + c[0]) / 2 + (rnd() - 0.5) * amp, (a[1] + c[1]) / 2 + (rnd() - 0.5) * amp * 0.28], c);

      }

      pts = next;

      amp *= 0.5;

    }

    return pts;

  }

  function strokeVaried(ctx, pts, widthAt, color) {

    ctx.save();

    ctx.strokeStyle = color;

    ctx.lineCap = 'round';

    ctx.lineJoin = 'round';

    for (let i = 1; i < pts.length; i++) {

      ctx.beginPath();

      ctx.lineWidth = widthAt(i);

      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]);

      ctx.lineTo(pts[i][0], pts[i][1]);

      ctx.stroke();

    }

    ctx.restore();

  }

  function lakeBlob(ctx, rnd, x, y, r, jag, fill) {

    ctx.beginPath();

    const steps = 16;

    const spin = rnd() * 6.2;

    for (let i = 0; i <= steps; i++) {

      const a = spin + (i / steps) * Math.PI * 2;

      const n1 = 0.78 + rnd() * jag;

      const n2 = 0.88 + 0.12 * Math.sin(a * (2 + ((rnd() * 3) | 0)));

      const px = x + Math.cos(a) * r * n1 * n2;

      const py = y + Math.sin(a) * r * n1 * n2 * (0.62 + rnd() * 0.28);

      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);

    }

    ctx.closePath();

    ctx.fillStyle = fill;

    ctx.fill();

    ctx.strokeStyle = 'rgba(214, 236, 255, 0.4)';

    ctx.lineWidth = 2;

    ctx.stroke();

  }

  // A few tabs on the tile edge so the repeat is not a straight square cut. The middle of the photo stays put.

  function jigsawEdges(ctx, S, rnd) {

    let src;

    try { src = ctx.getImageData(0, 0, S, S); } catch (e) { return; }

    const sd = src.data;

    const out = new Uint8ClampedArray(sd);

    const paint = (sx, sy, dx, dy) => {

      const si = (sy * S + sx) * 4;

      const di = (dy * S + dx) * 4;

      out[di] = sd[si]; out[di + 1] = sd[si + 1]; out[di + 2] = sd[si + 2]; out[di + 3] = sd[si + 3];

    };

    // A tab on the near edge is a copy of the far edge, so the join bulges instead of cutting square.

    const tabs = (vertical) => {

      const count = 2 + ((rnd() * 2) | 0);

      for (let n = 0; n < count; n++) {

        const c = 40 + rnd() * (S - 80);

        const rad = 16 + rnd() * 8;

        const depth = 11 + ((rnd() * 5) | 0);

        for (let along = 0; along < S; along++) {

          for (let d = 0; d < depth; d++) {

            const du = along - c;

            if (d * d + du * du > rad * rad) continue;

            if (vertical) {

              const sx = S - depth + d;

              if (sx >= 0 && sx < S) paint(sx, along, d, along);

            } else {

              const sy = S - depth + d;

              if (sy >= 0 && sy < S) paint(along, sy, along, d);

            }

          }

        }

      }

    };

    tabs(true);

    tabs(false);

    const img = ctx.createImageData(S, S);

    img.data.set(out);

    try { ctx.putImageData(img, 0, 0); } catch (e) {}

  }

  const LAND_KINDS = [

    ['grass', '#5f9e3a'], ['plains', '#c6b15a'], ['prairie', '#d2c27a'], ['savanna', '#c4a04a'],

    ['forest', '#2f6b32'], ['jungle', '#1e7a48'], ['hills', '#8a9a62'], ['mountain', '#8d8478'],

    ['desert', '#e0c07a'], ['marsh', '#6a8f62'], ['swamp', '#3e6a48'], ['tundra', '#c5d0c0'],

    ['ice', '#e8f2f4'], ['coast', '#7eb6c9'], ['flood', '#8fba72'], ['oasis', '#3a9a55'],

    ['volcano', '#6a4038'], ['grove', '#3f8f44'],

  ];

  const ALIEN = [

    { grass: '#7dffe0', water: '#6af0ff', rock: '#d8fff4', road: '#b8fff0' },

    { grass: '#c6ff62', water: '#6ec896', rock: '#e4ff9a', road: '#d0e070' },

    { grass: '#ffb45c', water: '#ff7a48', rock: '#ffd0a8', road: '#e09060' },

    { grass: '#b49aff', water: '#7a6ae0', rock: '#ddd0ff', road: '#9080c8' },

  ];

  function paintLand(ctx, b, plate) {

    const S = 256;

    const rnd = rng(4100 + b.index * 97);

    const earth = earthOf(b.index);

    const space = isSpaceName(b.name);

    b.places = [];

    b.earth = earth;

    if (space) {

      ctx.fillStyle = '#070814';

      ctx.fillRect(0, 0, S, S);

      for (let i = 0; i < 36; i++) {

        const x = rnd() * S, y = rnd() * S, r = rnd() < 0.85 ? 1 : 1.6;

        ctx.fillStyle = 'rgba(230,236,255,' + (0.35 + rnd() * 0.6) + ')';

        ctx.beginPath();

        ctx.arc(x, y, r, 0, 6.3);

        ctx.fill();

      }

      return;

    }

    const plated = plate && plate.img && plate.img.width;

    if (plated && earth > 0.2) {

      stampFaithful(ctx, plate.img, S, b.index, plate.crop, earth);

    } else {

      ctx.fillStyle = rgb(b.tint);

      ctx.fillRect(0, 0, S, S);

    }

    const skin = earth > 0.74 ? null : ALIEN[(b.index - 1) % ALIEN.length];

    const cover = earth > 0.75 ? 0.32 : 0.55 + (1 - earth) * 0.36;

    const put = (kind, x, y, rw, rh, fill) => {

      ctx.save();

      ctx.globalAlpha = cover;

      ctx.fillStyle = fill;

      ctx.beginPath();

      ctx.ellipse(x, y, rw, rh, (rnd() - 0.5) * 0.8, 0, 6.3);

      ctx.fill();

      ctx.restore();

      b.places.push({ kind: kind, x: x, y: y, r: Math.min(rw, rh) });

    };

    // A readable countryside quilt. The photograph stays visible early; the shapes do not form a grid.

    put('grass', 70 + rnd() * 40, 48 + rnd() * 30, 78, 46, skin ? skin.grass : '#5f9e3a');

    put('grass', 168 + rnd() * 30, 150 + rnd() * 20, 70, 40, skin ? skin.grass : '#6eae48');

    const budget = earth > 0.75 ? 0 : earth > 0.45 ? 6 : LAND_KINDS.length;

    LAND_KINDS.forEach((row, i) => {

      if (row[0] === 'grass') return;

      if (i >= budget) return;

      const ang = rnd() * 6.2;

      const rad = 28 + rnd() * 70;

      const x = 128 + Math.cos(ang) * rad * 0.85;

      const y = 128 + Math.sin(ang + i) * rad * 0.7;

      const fill = skin ? (row[0] === 'ice' || row[0] === 'coast' || row[0] === 'tundra' ? skin.water : row[0] === 'mountain' || row[0] === 'volcano' ? skin.rock : skin.grass) : row[1];

      put(row[0], Math.max(24, Math.min(S - 24, x)), Math.max(24, Math.min(S - 24, y)), 22 + rnd() * 28, 14 + rnd() * 18, fill);

    });

    put('hill', 40 + rnd() * 30, 180 + rnd() * 30, 36, 16, skin ? skin.rock : '#9aa56e');

    put('mountain', 200 + rnd() * 20, 40 + rnd() * 24, 28, 22, skin ? skin.rock : '#7d756c');

    ctx.globalAlpha = 1;

    const water = skin ? skin.water : '#2f78c8';

    const rough = earth > 0.75 ? (8 + rnd() * 6) : (14 + (1 - earth) * 22);

    const river = fractalChain(rnd, S, 36 + rnd() * 80, rough);

    const riverBase = earth > 0.75 ? (13 + rnd() * 4) : (12 + rnd() * 8);

    const riverPhase = rnd() * 6.2;

    const riverW = (i) => riverBase * (0.62 + 0.55 * Math.abs(Math.sin(i * 0.65 + riverPhase)));

    strokeVaried(ctx, river, riverW, water);

    strokeVaried(ctx, river, (i) => Math.max(2, riverW(i) * 0.28), 'rgba(190,230,255,0.55)');

    strokeVaried(ctx, river.map((p) => [p[0] - S, p[1]]), riverW, water);

    strokeVaried(ctx, river.map((p) => [p[0] + S, p[1]]), riverW, water);

    river.forEach((p, i) => {

      if ((i % 2) !== 0) return;

      b.places.push({

        kind: 'river',

        x: ((p[0] % S) + S) % S,

        y: Math.max(0, Math.min(S - 1, p[1])),

        r: Math.max(6, Math.min(11, riverW(i) * 0.45)),

      });

    });

    if (earth < 0.5) {

      const trib = fractalChain(rnd, S, 120 + rnd() * 80, rough * 0.75);

      const tw = (i) => riverBase * 0.5 * (0.7 + 0.45 * Math.abs(Math.sin(i * 0.9 + riverPhase)));

      strokeVaried(ctx, trib, tw, water);

      trib.forEach((p, i) => {

        if (i % 3 !== 0) return;

        b.places.push({

          kind: 'river',

          x: ((p[0] % S) + S) % S,

          y: Math.max(0, Math.min(S - 1, p[1])),

          r: 6,

        });

      });

    }

    const road = wander(rnd, S, 150 + rnd() * 60);

    strokeWander(ctx, road, 12, skin ? skin.road : '#6a6560');

    ctx.save();

    ctx.strokeStyle = 'rgba(230,210,140,0.45)';

    ctx.lineWidth = 1.5;

    ctx.setLineDash([4, 7 + rnd() * 6]);

    ctx.beginPath();

    road.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));

    ctx.stroke();

    ctx.restore();

    road.forEach((p) => b.places.push({ kind: 'road', x: p[0], y: p[1], r: 6 }));

    const lakeN = earth > 0.62 ? 1 : (1 + (rnd() < 0.55 ? 1 : 0));

    for (let li = 0; li < lakeN; li++) {

      const lx = 28 + rnd() * (S - 56);

      const ly = 28 + rnd() * (S - 56);

      const lr = (li === 0 ? 22 : 14) + rnd() * (li === 0 ? 16 : 10);

      const shore = earth > 0.75 ? 0.22 : 0.22 + (1 - earth) * 0.38;

      lakeBlob(ctx, rnd, lx, ly, lr, shore, skin ? skin.water : (li ? '#2a78b8' : '#1f6eb0'));

      b.places.push({ kind: 'lake', x: lx, y: ly, r: Math.max(8, lr * 0.48) });

    }

    const cx = 40 + rnd() * 160, cy = 40 + rnd() * 160;

    put('coast', cx, cy, 34 + rnd() * 18, 18 + rnd() * 10, skin ? skin.water : '#8ec8dc');

    // Fractal marks stay few, crooked, and late. The land is the picture.

    if (earth < 0.78) {

      const n = Math.max(1, Math.round((1 - earth) * 4));

      ctx.save();

      ctx.globalAlpha = 0.28;

      ctx.strokeStyle = skin ? skin.rock : 'rgba(40,30,20,0.8)';

      ctx.lineWidth = 1.2;

      for (let i = 0; i < n; i++) {

        let x = rnd() * S, y = rnd() * S;

        ctx.beginPath();

        ctx.moveTo(x, y);

        for (let k = 0; k < 4; k++) {

          x += (rnd() - 0.5) * 40;

          y += (rnd() - 0.5) * 30;

          ctx.lineTo(x, y);

        }

        ctx.stroke();

      }

      ctx.restore();

    }

    liftTowardWhite(ctx, S, 0.4 * (0.55 + earth * 0.45));

    jigsawEdges(ctx, S, rnd);

  }

  // Three depths ABOVE the craft (v4.56): weather passes over the planes the way it does

  // in Time Pilot, with the ground far below. Each answers the stick at its own rate, each

  // scrolls faster than the ground (near fastest), and each keeps a wind when still.

  const CLOUD_LAYERS = [

    { name: 'far', rate: 0.22, restX: 0.035, restY: -0.07, alpha: 0.16, depth: 38, scroll: 1.14, tileScale: 1.7 },

    { name: 'mid', rate: 0.48, restX: -0.055, restY: -0.14, alpha: 0.14, depth: 48, scroll: 1.34, tileScale: 1.35 },

    { name: 'near', rate: 0.78, restX: 0.08, restY: -0.24, alpha: 0.11, depth: 58, scroll: 1.64, tileScale: 1.1 },

  ];

  // The first weather stays sepia. Later sectors take the other five.

  const CLOUD_STYLES = [

    { name: 'sepia', light: [244, 228, 196], body: [196, 160, 96], shade: [112, 78, 42], flat: 0.26 },

    { name: 'cirrus', light: [236, 244, 250], body: [176, 198, 214], shade: [110, 136, 158], flat: 0.14 },

    { name: 'dusk', light: [255, 214, 224], body: [206, 140, 160], shade: [128, 70, 96], flat: 0.46 },

    { name: 'mist', light: [220, 244, 236], body: [140, 190, 180], shade: [64, 112, 108], flat: 0.2 },

    { name: 'storm', light: [206, 214, 226], body: [132, 144, 164], shade: [58, 66, 86], flat: 0.38 },

    { name: 'hour', light: [255, 214, 150], body: [224, 156, 72], shade: [150, 78, 28], flat: 0.3 },

  ];

  // Soft shoulder from polyasset's photographic finish, so a puff is not a hard disk.

  function filmic(t) {

    const x = Math.max(0, t);

    return Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14));

  }

  function puff(ctx, x, y, rx, ry, style, peak) {

    const g = ctx.createRadialGradient(x - rx * 0.22, y - ry * 0.35, rx * 0.08, x, y + ry * 0.08, Math.max(rx, ry));

    const L = style.light, B = style.body, S = style.shade;

    const a0 = filmic(peak);

    const a1 = filmic(peak * 0.62);

    g.addColorStop(0, 'rgba(' + L[0] + ',' + L[1] + ',' + L[2] + ',' + a0.toFixed(3) + ')');

    g.addColorStop(0.55, 'rgba(' + B[0] + ',' + B[1] + ',' + B[2] + ',' + a1.toFixed(3) + ')');

    g.addColorStop(1, 'rgba(' + S[0] + ',' + S[1] + ',' + S[2] + ',0)');

    ctx.fillStyle = g;

    ctx.beginPath();

    ctx.ellipse(x, y, Math.max(0.8, rx), Math.max(0.8, ry), 0, 0, Math.PI * 2);

    ctx.fill();

  }

  // One Mario cloud is five lobes. Sixteen times that is the puff count below: five, then four children, then three.

  function cloudLobes(r, style, rnd) {

    const flat = style.flat;

    const lobes = [];

    for (let i = 0; i < 5; i++) {

      const a = (i - 2) * 0.42;

      const px = (i - 2) * r * 0.34;

      const py = -Math.cos(a) * r * flat;

      const pr = r * (i === 2 ? 0.62 : 0.46);

      lobes.push([px, py, pr, pr * (0.55 + flat), 0.34]);

      for (let c = 0; c < 4; c++) {

        const ca = a + (c - 1.5) * 0.5;

        const cr = pr * 0.5;

        const cx = px + Math.cos(ca) * pr * 0.7;

        const cy = py + Math.sin(ca) * pr * flat;

        lobes.push([cx, cy, cr, cr * (0.5 + flat * 0.6), 0.26]);

        for (let k = 0; k < 3; k++) {

          const ga = ca + (k - 1) * 0.65 + (rnd() - 0.5) * 0.3;

          const gr = cr * (0.42 + rnd() * 0.2);

          lobes.push([cx + Math.cos(ga) * cr * 0.75, cy + Math.sin(ga) * cr * flat, gr, gr * (0.46 + flat * 0.5), 0.18]);

        }

      }

    }

    return lobes;

  }

  function paintCloud(ctx, styleIndex, layerIndex) {

    const S = 256;

    const style = CLOUD_STYLES[styleIndex % CLOUD_STYLES.length];

    const rnd = rng(9100 + styleIndex * 17 + layerIndex * 101);

    ctx.clearRect(0, 0, S, S);

    const masses = 3 + layerIndex;

    for (let m = 0; m < masses; m++) {

      const x = rnd() * S;

      const y = rnd() * S;

      const r = (layerIndex === 0 ? 54 : layerIndex === 1 ? 40 : 28) + rnd() * 10;

      const lobes = cloudLobes(r, style, rnd);

      for (let dy = -1; dy <= 1; dy++) {

        for (let dx = -1; dx <= 1; dx++) {

          const ox = x + dx * S, oy = y + dy * S;

          lobes.forEach((l) => puff(ctx, ox + l[0], oy + l[1], l[2], l[3], style, l[4]));

        }

      }

    }

  }

  function cloudKey(styleIndex, layerIndex) {

    return 'march-cloud-' + styleIndex + '-' + layerIndex;

  }

  function paintClouds(scene, styleIndex) {

    for (let i = 0; i < CLOUD_LAYERS.length; i++) {

      canvasTex(scene, cloudKey(styleIndex, i), 256, 256, (ctx) => paintCloud(ctx, styleIndex, i));

    }

  }



  function canvasTex(scene, key, w, h, paint) {

    if (!scene || !scene.textures || scene.textures.exists(key)) return;

    const tex = scene.textures.createCanvas(key, w, h);

    if (!tex) return;

    const ctx = tex.getContext ? tex.getContext() : tex.context;

    paint(ctx);

    if (tex.refresh) tex.refresh();

  }

  function paintAirTex(scene, n) {

    const tier = ((n - 1) / 12) | 0;

    const key = 'march-air-' + String(n).padStart(2, '0');

    canvasTex(scene, key, 64, 64, (ctx) => paintCraft(ctx, 64, 64, n - 1, tier, 0));

    // v4.56 B skin: a second silhouette and livery on the same hull budget (32 -> 64 skins).

    canvasTex(scene, key + 'b', 64, 64, (ctx) => paintCraft(ctx, 64, 64, n + 7, tier, 3));

  }

  function paintIntBoss(scene, n) {

    const key = 'march-ib-' + String(n).padStart(2, '0');

    canvasTex(scene, key, 96, 96, (ctx) => {

      paintCraft(ctx, 96, 96, n - 1, 3, 5);

      ell(ctx, 48, 48, 40, 40, null, PALS[n % PALS.length][2]);

    });

    canvasTex(scene, key + 'b', 96, 96, (ctx) => {

      paintCraft(ctx, 96, 96, n + 8, 3, 1);

      ell(ctx, 48, 48, 34, 22, null, PALS[(n + 3) % PALS.length][0]);

    });

  }

  function paintBand(scene, band) {

    band.air.forEach((a) => {

      canvasTex(scene, a.key, 64, 64, (ctx) => paintCraft(ctx, 64, 64, a.kind + 3, TIER_I[a.tier], a.salt));

      canvasTex(scene, a.key + 'b', 64, 64, (ctx) => paintCraft(ctx, 64, 64, a.kind + 11, TIER_I[a.tier], a.salt + 2));

    });

    band.boss.forEach((b) => canvasTex(scene, b.key, 104, 104, (ctx) => {

      paintCraft(ctx, 104, 104, b.kind + 2, 3, b.salt);

      ell(ctx, 52, 52, 46, 18, null, PALS[(b.salt + b.kind) % PALS.length][0]);

    }));

    band.ground.forEach((gt) => {

      const w = gt.tier === 'high' ? 112 : gt.tier === 'mid' ? 72 : 56;

      const h = gt.tier === 'high' ? 72 : gt.tier === 'mid' ? 80 : 56;

      canvasTex(scene, gt.key, w, h, (ctx) => paintGround(ctx, w, h, gt.kind, gt.salt));

      canvasTex(scene, gt.key + 'b', w, h, (ctx) => paintGround(ctx, w, h, gt.kind + 6, gt.salt + 2));

    });

  }

  const NAVY = [

    // v5.28: navy hull HP ×4 (bases were 3/3/5/4/5/6/6/8/4/6/3/10).

    { id: 'punt', label: 'Flak punt', need: 8, tier: 'low', hp: 12, shot: 'burst', vx: 22, lift: 16, score: 120 },

    { id: 'skiff', label: 'Whisk skiff', need: 8, tier: 'low', hp: 12, shot: 'aimed', vx: 34, lift: 14, score: 100 },

    { id: 'cutter', label: 'Bell cutter', need: 12, tier: 'mid', hp: 20, shot: 'burst', vx: 26, lift: 18, score: 240 },

    { id: 'tender', label: 'Bell tender', need: 12, tier: 'mid', hp: 16, shot: 'aimed', vx: 12, lift: 20, score: 200 },

    { id: 'ram', label: 'Hull ram', need: 12, tier: 'mid', hp: 20, shot: 'none', vx: 10, lift: 12, score: 220 },

    { id: 'monitor', label: 'Milk monitor', need: 16, tier: 'mid', hp: 24, shot: 'aimed', vx: 8, lift: 24, score: 360 },

    { id: 'launch', label: 'Saucer launch', need: 16, tier: 'high', hp: 24, shot: 'burst', vx: 6, lift: 18, score: 420 },

    { id: 'barge', label: 'Cream barge', need: 18, tier: 'high', hp: 32, shot: 'lob', vx: 4, lift: 20, score: 560 },

    { id: 'ferry', label: 'Cream ferry', need: 12, tier: 'low', hp: 16, shot: 'none', vx: 16, lift: 14, score: 110 },

    { id: 'dredge', label: 'Mud dredge', need: 12, tier: 'mid', hp: 24, shot: 'lob', vx: 10, lift: 18, score: 170 },

    { id: 'sloop', label: 'Yarn sloop', need: 8, tier: 'low', hp: 12, shot: 'burst', vx: 26, lift: 15, score: 120 },

    { id: 'ironclad', label: 'Ironclad tub', need: 16, tier: 'high', hp: 40, shot: 'fan', vx: 8, lift: 20, score: 300 },

  ];

  const SPACE_HULLS = [

    { id: 'fighter', name: 'Void fighter', tier: 'low', pattern: 'zigzag', scale: 0.34 },

    { id: 'lance', name: 'Orbit lance', tier: 'low', pattern: 'rush', scale: 0.3 },

    { id: 'frigate', name: 'Star frigate', tier: 'mid', pattern: 'sidecross', scale: 0.42 },

    { id: 'bomber', name: 'Nebula bomber', tier: 'mid', pattern: 'swoop', scale: 0.46, bomb: true },

    { id: 'cruiser', name: 'Bell cruiser', tier: 'heavy', pattern: 'hover', scale: 0.55 },

    { id: 'wedge', name: 'Core wedge', tier: 'elite', pattern: 'pincer', scale: 0.4 },

  ];

  function paintNavyHull(ctx, w, h, id) {

    ctx.clearRect(0, 0, w, h);

    const pal = {

      punt: ['#3d6b4a', '#1c3024', '#d0b060'],

      skiff: ['#e8e0d0', '#6a6458', '#8a3030'],

      cutter: ['#f0e2b0', '#6a5a30', '#c9a227'],

      tender: ['#f4f0e6', '#5a6a78', '#d24a4a'],

      ram: ['#4a4e56', '#1c1e24', '#c8c2b4'],

      monitor: ['#6a7c88', '#243038', '#e8eef2'],

      launch: ['#5a6878', '#1e2830', '#e0c070'],

      barge: ['#c4a56a', '#5a4630', '#f2efe4'],

    }[id] || ['#6a7c88', '#243038', '#ffffff'];

    const bow = h * 0.92, stern = h * 0.14, cx = w * 0.5;

    if (id === 'barge' || id === 'launch') ell(ctx, cx, h * 0.58, w * 0.42, h * 0.3, pal[0], pal[1]);

    else if (id === 'ram') poly(ctx, [[cx, bow], [w * 0.2, h * 0.42], [w * 0.26, stern], [w * 0.74, stern], [w * 0.8, h * 0.42]], pal[0], pal[1]);

    else poly(ctx, [[cx, bow], [w * 0.22, h * 0.46], [w * 0.3, stern], [w * 0.7, stern], [w * 0.78, h * 0.46]], pal[0], pal[1]);

    ctx.strokeStyle = pal[2];

    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(cx, stern + 4);

    ctx.lineTo(cx, h * 0.72);

    ctx.stroke();

  }

  function paintNavyTower(ctx, w, h, id) {

    ctx.clearRect(0, 0, w, h);

    ctx.lineWidth = 2;

    ctx.strokeStyle = '#1a1c22';

    if (id === 'punt') {

      ell(ctx, w * 0.5, h * 0.62, w * 0.28, h * 0.2, '#6a7a4a', '#1a1c22');

      ctx.fillStyle = '#1a1c22';

      ctx.fillRect(w * 0.5 - 2, h * 0.12, 4, h * 0.42);

    } else if (id === 'monitor' || id === 'tender') {

      poly(ctx, [[w * 0.28, h * 0.78], [w * 0.72, h * 0.78], [w * 0.6, h * 0.32], [w * 0.4, h * 0.32]], '#d8dee4', '#1a1c22');

      ctx.fillStyle = '#1a1c22';

      ctx.fillRect(w * 0.5 - 1.5, 2, 3, h * 0.36);

    } else if (id === 'launch') {

      ell(ctx, w * 0.5, h * 0.55, w * 0.32, h * 0.22, '#e0c070', '#1a1c22');

      ell(ctx, w * 0.5, h * 0.48, w * 0.12, h * 0.1, '#f4efe0', '#1a1c22');

    } else if (id === 'barge') {

      poly(ctx, [[w * 0.22, h * 0.8], [w * 0.78, h * 0.8], [w * 0.66, h * 0.28], [w * 0.34, h * 0.28]], '#f2efe4', '#1a1c22');

    } else if (id === 'ram') {

      poly(ctx, [[w * 0.35, h * 0.75], [w * 0.65, h * 0.75], [w * 0.58, h * 0.4], [w * 0.42, h * 0.4]], '#c8c2b4', '#1a1c22');

    } else {

      poly(ctx, [[w * 0.3, h * 0.78], [w * 0.7, h * 0.78], [w * 0.62, h * 0.3], [w * 0.38, h * 0.3]], '#f0e2b0', '#1a1c22');

      ctx.fillStyle = '#c9a227';

      ctx.beginPath();

      ctx.arc(w * 0.5, h * 0.22, 4, 0, 6.3);

      ctx.fill();

    }

  }

  function paintSpaceHull(ctx, w, h, kind) {

    ctx.clearRect(0, 0, w, h);

    const pal = PALS[kind % PALS.length];

    const cy = h * 0.5, nose = w * 0.9, tail = w * 0.1;

    if (kind === 0) poly(ctx, [[tail, cy], [nose - w * 0.08, cy - h * 0.16], [nose, cy], [nose - w * 0.08, cy + h * 0.16]], pal[0], pal[1]);

    else if (kind === 1) poly(ctx, [[tail, cy - h * 0.05], [nose, cy], [tail, cy + h * 0.05]], pal[0], pal[1]);

    else if (kind === 2) {

      poly(ctx, [[tail, cy - h * 0.12], [nose - w * 0.15, cy - h * 0.12], [nose, cy], [nose - w * 0.15, cy + h * 0.12], [tail, cy + h * 0.12]], pal[0], pal[1]);

      ell(ctx, w * 0.4, cy, w * 0.08, h * 0.1, pal[2], pal[1]);

    } else if (kind === 3) {

      ell(ctx, w * 0.5, cy, w * 0.28, h * 0.22, pal[0], pal[1]);

      poly(ctx, [[w * 0.62, cy], [nose, cy], [w * 0.7, cy - h * 0.06]], pal[2], pal[1]);

    } else if (kind === 4) {

      poly(ctx, [[tail, cy - h * 0.1], [w * 0.72, cy - h * 0.1], [nose, cy], [w * 0.72, cy + h * 0.1], [tail, cy + h * 0.1]], pal[0], pal[1]);

      ell(ctx, w * 0.48, cy, w * 0.1, h * 0.16, pal[2], pal[1]);

    } else poly(ctx, [[tail, cy], [w * 0.45, cy - h * 0.28], [nose, cy], [w * 0.45, cy + h * 0.28]], pal[0], pal[1]);

    ell(ctx, tail + 2, cy, 3, 4, '#ffd060', pal[1]);

  }

  function paintFleet(scene) {

    NAVY.forEach((n) => {

      canvasTex(scene, 'navy-hull-' + n.id, 48, 72, (ctx) => paintNavyHull(ctx, 48, 72, n.id));

      canvasTex(scene, 'navy-tower-' + n.id, 28, 36, (ctx) => paintNavyTower(ctx, 28, 36, n.id));

      // B livery: same boat, sister-ship paint (stripe, deck cargo, darker tower trim).

      canvasTex(scene, 'navy-hull-' + n.id + 'b', 48, 72, (ctx) => {

        paintNavyHull(ctx, 48, 72, n.id);

        ctx.fillStyle = 'rgba(255,214,90,0.85)'; ctx.fillRect(14, 34, 20, 4);

        ctx.fillStyle = 'rgba(30,26,20,0.8)'; ctx.fillRect(19, 20, 10, 10);

      });

      canvasTex(scene, 'navy-tower-' + n.id + 'b', 28, 36, (ctx) => {

        paintNavyTower(ctx, 28, 36, n.id);

        ctx.fillStyle = 'rgba(200,60,50,0.85)'; ctx.fillRect(6, 24, 16, 3);

      });

    });

    SPACE_HULLS.forEach((h, i) => {

      canvasTex(scene, 'space-hull-' + h.id, 64, 64, (ctx) => paintSpaceHull(ctx, 64, 64, i));

    });

  }

  function navy(id) {

    for (let i = 0; i < NAVY.length; i++) if (NAVY[i].id === id) return NAVY[i];

    return null;

  }

  function boatFor(r, wave) {

    const fit = NAVY.filter((n) => r >= n.need && ((wave || 1) >= 8 || n.tier !== 'high'));

    const pool = fit.length ? fit : NAVY.filter((n) => r >= n.need);

    if (!pool.length) return null;

    return pool[(Math.random() * pool.length) | 0];

  }

  function waterAhead(scene) {

    if (scene && scene._terrainSpec && g.CATTY_TERRAIN)

      return g.CATTY_TERRAIN.ahead(scene, ['river', 'lake', 'coast'], -90, 30).map((p) => ({ x: p.x, y: Math.min(-18, p.y), kind: p.kind, r: Math.max(8, p.r * 1.6) }));

    const places = (scene && scene._marchPlaces) || [];

    const bg = scene && scene.background1;

    if (!bg) return [];

    const S = 256;

    const by = bg.tilePositionY || 0;

    const bx = bg.tilePositionX || 0;

    const w = (scene.sys && scene.sys.game.config.width) || 800;

    const out = [];

    places.forEach((p) => {

      if (p.kind !== 'lake' && p.kind !== 'river' && p.kind !== 'coast' && p.kind !== 'marsh') return;

      let x = (p.x - bx) % S; if (x < 0) x += S;

      let y = (p.y - by) % S; if (y < 0) y += S;

      if (y > 72) return;

      for (let k = 0; k < 4; k++) {

        const sx = x + k * S;

        if (sx < 36 || sx > w - 36) continue;

        out.push({ x: sx, y: y - 40, kind: p.kind, r: p.r || 8 });

      }

    });

    return out;

  }

  function spaceHull(scene) {

    const name = scene && scene.currentBiome && scene.currentBiome.name;

    if (!isSpaceName(name)) return null;

    const wave = (scene.wave || 1) >>> 0;

    const pool = wave < 6 ? SPACE_HULLS.filter((h) => h.tier === 'low' || h.tier === 'mid') : SPACE_HULLS;

    return pool[(Math.random() * pool.length) | 0];

  }

  function ensure(scene, wave) {

    if (!scene || !scene.textures) return biomeForWave(wave);

    const b = biomeForWave(wave);

    canvasTex(scene, 'march-pellet', 10, 16, (ctx) => {

      ctx.clearRect(0, 0, 10, 16);

      ell(ctx, 5, 8, 3, 6, '#ffffff');

    });

    paintFleet(scene);

    for (let n = 1; n <= 48; n++) paintAirTex(scene, n);

    for (let n = 1; n <= 16; n++) paintIntBoss(scene, n);

    const plate = plateImage(scene, b.index);

    const inPlay = scene.scene && (scene.scene.key === 'GameScene' || scene.scene.key === 'SplashScreen');

    const TR = g.CATTY_TERRAIN;

    if (inPlay && TR && !isSpaceName(b.name)) {

      // Play ground: one tall terrestrial atlas for this sector, LRU-capped at three.

      g._cattySpecs = g._cattySpecs || {};

      let spec = g._cattySpecs[b.index];

      if (!spec) {

        spec = TR.planSector(b.index, TR.AW, TR.AH, { earth: earthOf(b.index), marks: b.marks });

        g._cattySpecs[b.index] = spec;

        const kept = Object.keys(g._cattySpecs);

        if (kept.length > 4) delete g._cattySpecs[kept[0]];

      }

      scene._terrainSpec = spec;

      b.places = spec.places;

      const useSheet = !plate && !!sheetImage(scene, b.index);

      const baseImg = (plate && plate.img) || sheetImage(scene, b.index);

      canvasTex(scene, atlasKey(b.index), TR.AW, TR.AH, (ctx) => TR.paintAtlas(ctx, spec, {

        img: baseImg || null, sheet: !!(useSheet && sheetImage(scene, b.index)),

        tint: b.tint, road: b.road, river: b.river,

        detail: earthOf(b.index) < 0.5 ? sheetImage(scene, b.index) : null,

      }));

      g._cattyAtlasLRU = (g._cattyAtlasLRU || []).filter((k) => k !== atlasKey(b.index));

      g._cattyAtlasLRU.push(atlasKey(b.index));

      while (g._cattyAtlasLRU.length > 3) {

        const old = g._cattyAtlasLRU.shift();

        const inUse = scene.game.scene.getScenes(false).some(owner =>

          (owner.sys.isActive() || owner.sys.isPaused()) && owner.background1?.texture?.key === old);

        // Another active scene may still render this atlas (e.g. a capture

        // started via SceneManager). Never destroy a live GPU texture.

        if (!inUse && scene.textures.exists(old)) scene.textures.remove(old);

      }

    } else {

      scene._terrainSpec = null;

      canvasTex(scene, b.terrainKey, 256, 256, (ctx) => paintLand(ctx, b, plate));

      // A second scene reuses the texture, so the paint callback does not run again.

      if (!b.places && typeof document !== 'undefined') {

        const scratch = document.createElement('canvas');

        scratch.width = 256;

        scratch.height = 256;

        paintLand(scratch.getContext('2d'), b, plate);

      }

    }

    const cloudStyle = (b.index - 1) % CLOUD_STYLES.length;

    paintClouds(scene, cloudStyle);

    const band = bandFor(b.index);

    if (band) paintBand(scene, band);

    mountClouds(scene, cloudStyle);

    scene._marchPlaces = b.places || [];

    if (scene.background1 && scene.background1.setDepth) scene.background1.setDepth(-20);

    if (scene.terrainGraphics && scene.terrainGraphics.setDepth) scene.terrainGraphics.setDepth(-15);

    if (scene.folk && scene.folk.children && scene.folk.getChildren) {
      try { scene.folk.getChildren().forEach((s) => s.destroy()); } catch (_) {}
    }
    scene.folk = null;

    if (scene._marchSector && scene._marchSector !== b.index && scene.enemyBullets && scene.enemyBullets.children && scene.enemyBullets.getChildren) {
      try {
        scene.enemyBullets.getChildren().forEach((bb) => {
          if (bb.active && bb.getData('march')) bb.destroy();
        });
      } catch (_) {}
    }

    scene._marchSector = b.index;

    return b;

  }

  function mountClouds(scene, styleIndex) {

    if (!scene.add) return;

    const w = scene.sys.game.config.width, h = scene.sys.game.config.height;

    const layersDead = !scene.cloudLayers || !scene.cloudLayers.length || scene.cloudLayers.some((s) => !s || !s.active || !s.scene);
    if (layersDead) {
      if (scene.cloudLayers) {
        scene.cloudLayers.forEach((s) => { try { s && s.destroy(); } catch (_) {} });
      }
      scene.cloudLayers = CLOUD_LAYERS.map((spec, i) => {
        const key = cloudKey(styleIndex, i);
        if (!scene.textures.exists(key)) return null;
        const s = scene.add.tileSprite(0, 0, w, h, key).setOrigin(0, 0).setDepth(spec.depth).setAlpha(spec.alpha);
        if (s.setTileScale) s.setTileScale(spec.tileScale || 1, spec.tileScale || 1);
        s.setData('cloudSpec', spec);
        return s;
      }).filter(Boolean);
    } else {
      scene.cloudLayers.forEach((s, i) => {
        const key = cloudKey(styleIndex, i);
        if (s.active && scene.textures.exists(key)) s.setTexture(key);
      });
    }

    scene.marchHaze = (scene.cloudLayers && scene.cloudLayers[1]) || null;

    // Cloud shadow on the ground far below: the far layer's shape, dark, under everything that flies.
    const farKey = cloudKey(styleIndex, 0);
    if (scene.textures.exists(farKey)) {
      if (!scene.cloudShadow || !scene.cloudShadow.active || !scene.cloudShadow.scene) {
        scene.cloudShadow = scene.add.tileSprite(0, 0, w, h, farKey).setOrigin(0, 0)
          .setDepth(-12).setAlpha(0.16).setTint(0x14200f);
      } else scene.cloudShadow.setTexture(farKey);
    }

  }

  function driftClouds(scene) {

    const layers = scene.cloudLayers;

    if (!layers) return;

    const p = scene.player;

    let dx = 0, dy = 0;

    if (p && p.active && scene._cloudX != null) {

      dx = p.x - scene._cloudX;

      dy = p.y - scene._cloudY;

    }

    if (p && p.active) {

      scene._cloudX = p.x;

      scene._cloudY = p.y;

    }

    const dark = scene._marchDark > 0 ? scene._marchDark / 90 : 0;

    if (scene._marchDark > 0) scene._marchDark--;

    layers.forEach((s) => {

      if (!s.active) return;

      const spec = s.getData('cloudSpec');

      // The stick pushes the layer the other way. The rest terms are the wind while the craft holds still.

      // The scroll term is the flight itself: weather above the craft overtakes the ground.

      const base = scene.player ? 1 : 0.5;

      s.tilePositionX += dx * spec.rate + spec.restX;

      s.tilePositionY += dy * spec.rate + spec.restY - (spec.scroll || 1) * base;

      s.setAlpha(Math.min(0.3, spec.alpha + dark * 0.06));

      if (spec.depth != null) s.setDepth(spec.depth);

    });

    const sh = scene.cloudShadow, near = layers[layers.length - 1];

    if (sh && sh.active && near) {

      sh.tilePositionX = near.tilePositionX * 0.92 + 26;

      sh.tilePositionY -= (scene.player ? 1 : 0.5);

      sh.tilePositionY += (near.tilePositionY - sh.tilePositionY) * 0.001;

      sh.setDepth(-12);

    }

  }

  function dress(obj, key, dw, dh, angle) {

    if (!obj || !obj.active || !obj.scene || !obj.scene.textures.exists(key)) return false;

    obj.setTexture(key);

    if (obj.clearTint) obj.clearTint();

    obj.setData('baseTint', null);

    // Real alpha, full brightness. MULTIPLY was the old darkening and it is not used here.

    if (obj.setBlendMode) obj.setBlendMode(0);

    obj.setDisplaySize(dw, dh);

    obj.setAngle(angle);

    if (obj.body && obj.body.setSize) {

      const sx = obj.scaleX || 1, sy = obj.scaleY || 1;

      obj.body.setSize(Math.max(8, dw / sx), Math.max(8, dh / sy));

      if (obj.body.updateFromGameObject) obj.body.updateFromGameObject();

    }

    return true;

  }

  function airKeyFor(tier, wave) {

    const b = biomeForWave(wave);

    const band = bandFor(b.index);

    const skin = () => (Math.random() < 0.45 ? 'b' : '');

    if (band && Math.random() < 0.72) {

      const list = band.air.filter((a) => a.tier === tier);

      if (list.length) return list[(Math.random() * list.length) | 0].key + skin();

    }

    if (Math.random() < 0.65) return hullKey(tier, b.index) + skin();

    const ti = TIER_I[tier] || 0;

    const slot = (Math.random() * 12) | 0;

    return 'march-air-' + String(ti * 12 + slot + 1).padStart(2, '0') + skin();

  }

  function dressAir(scene, enemy, tier) {

    if (!enemy) return false;

    if (tier === 'elite' && Math.random() < 0.35) return false;

    const dw = tier === 'heavy' ? 68 : tier === 'elite' ? 60 : tier === 'mid' ? 54 : 48;

    return dress(enemy, airKeyFor(tier, scene.wave || 1), dw, dw, 90);

  }

  function dressMini(scene, enemy) {

    const b = biomeForWave(scene.wave || 1);

    const band = bandFor(b.index);

    let key;

    if (band) key = band.boss[(b.index - band.first) % band.boss.length].key;

    else key = 'march-ib-' + String((((scene.wave >>> 0) - 1) % 16) + 1).padStart(2, '0') + (Math.random() < 0.4 ? 'b' : '');

    return dress(enemy, key, band ? 100 : 88, band ? 100 : 88, 90);

  }

  function dressGround(scene, target, tier) {

    const b = biomeForWave(scene.wave || 1);

    const band = bandFor(b.index);

    if (!band || Math.random() >= 0.75) return false;

    const list = band.ground.filter((gt) => gt.tier === tier);

    const pool = list.length ? list : band.ground;

    const gt = pool[(Math.random() * pool.length) | 0];

    const dw = tier === 'high' ? 96 : tier === 'mid' ? 64 : 52;

    const dh = tier === 'high' ? 62 : tier === 'mid' ? 70 : 52;

    if (!dress(target, gt.key + (Math.random() < 0.4 ? 'b' : ''), dw, dh, 0)) return false;

    return true;

  }

  function wantsSpiral(tier, wave) {

    return tier === 'heavy' && (wave >>> 0) >= 12 && Math.random() < 0.22;

  }



  function liveMarch(scene) {

    let n = 0;

    if (!scene.enemyBullets) return 0;

    scene.enemyBullets.getChildren().forEach((b) => { if (b.active && b.getData('march')) n++; });

    return n;

  }

  function shot(scene, x, y, vx, vy, tint, tag) {

    if (!scene.textures.exists('march-pellet')) return null;

    const b = scene.enemyBullets.create(x, y, 'march-pellet');

    if (!b) return null;

    const spd = window.CATTY_FIELD ? window.CATTY_FIELD.waveHeat(scene.wave).speed : 1;

    b.setVelocity(vx * spd, vy * spd).setTint(tint).setScale(1.1).setData('march', tag || 'shot');

    return b;

  }

  function fireHazard(scene) {

    const b = scene.currentBiome;

    const h = b && b.hazard;

    if (!h || !scene.player || !scene.player.active) return 0;

    if (liveMarch(scene) >= 8) return 0;

    const W = scene.sys.game.config.width;

    const px = scene.player.x, py = scene.player.y;

    if (h === 1) {

      for (let i = 0; i < 5; i++) shot(scene, -10, 70 + i * 14, 110, 16, 0xffe08a, 'sweep');

    } else if (h === 2) {

      shot(scene, 40 + Math.random() * (W - 80), -20, (Math.random() - 0.5) * 40, 90, 0xff8844, 'cinder');

      shot(scene, 40 + Math.random() * (W - 80), -30, (Math.random() - 0.5) * 40, 80, 0xff8844, 'cinder');

    } else if (h === 3) {

      shot(scene, 30 + Math.random() * (W - 60), -16, (Math.random() - 0.5) * 30, 46, 0xc8a060, 'burr');

    } else if (h === 4) {

      const x = W * 0.5;

      for (let i = -1; i <= 1; i++) shot(scene, x, -10, i * 50, 70, 0xb8e8ff, 'dew');

    } else if (h === 5) {

      shot(scene, px + (Math.random() - 0.5) * 80, -20, 0, 55, 0xd0c0ff, 'lint');

    } else if (h === 6) {

      shot(scene, px, -16, 0, 160, 0xfff2c8, 'whisk');

    } else if (h === 7) {

      shot(scene, 24, 80, 100, 50, 0xffd24a, 'bounce');

    } else if (h === 8) {

      for (let i = 0; i < 6; i++) {

        const a = (i / 6) * Math.PI * 2;

        shot(scene, px, py - 80, Math.cos(a) * 70, Math.sin(a) * 70, 0xffc0dd, 'ring');

      }

    } else if (h === 9) {

      const x = 60 + Math.random() * (W - 120);

      for (let i = 0; i < 3; i++) shot(scene, x, -10 - i * 16, 0, 100, 0xffb060, 'flare');

    } else if (h === 10) {

      const gap = 40 + Math.random() * (W - 80);

      for (let i = 0; i < 8; i++) {

        const x = (i + 0.5) * (W / 8);

        if (Math.abs(x - gap) < 36) continue;

        shot(scene, x, -12, 0, 72, 0xd8e0ff, 'yowl');

      }

    } else if (h === 11) {

      if (scene.marchHaze) scene._marchDark = 90;

    } else if (h === 12) {

      const y = 50 + Math.random() * 80;

      shot(scene, -12, y, 180, 10, 0xffe0a0, 'charge');

      shot(scene, W + 12, y + 24, -170, 12, 0xffe0a0, 'charge');

    } else if (h === 13) {

      shot(scene, px + (Math.random() < 0.5 ? -50 : 50), -16, 0, 48, 0xe0c8ff, 'well');

    } else if (h === 14) {

      for (let i = 0; i < 7; i++) {

        const a = (i / 7) * Math.PI * 2;

        shot(scene, W / 2 + Math.cos(a) * 180, 80 + Math.sin(a) * 40, -Math.cos(a) * 40, 30, 0xfff0d0, 'rim');

      }

    } else if (h === 15) {

      for (let i = 0; i < 3; i++) shot(scene, 50 + Math.random() * (W - 100), -16 - i * 18, (Math.random() - 0.5) * 24, 64, 0xffd0a8, 'ribbon');

    }

    return h;

  }

  function tick(scene) {

    if (!scene || scene.gameOver) return;

    driftClouds(scene);

    const W = scene.sys.game.config.width, H = scene.sys.game.config.height;

    if (scene.enemyBullets) {

      scene.enemyBullets.getChildren().forEach((b) => {

        if (!b.active || !b.getData('march')) return;

        if (b.getData('march') === 'bounce') {

          if (b.x < 18) { b.x = 18; b.body.velocity.x = Math.abs(b.body.velocity.x); }

          if (b.x > W - 18) { b.x = W - 18; b.body.velocity.x = -Math.abs(b.body.velocity.x); }

        }

        if (b.x < -50 || b.x > W + 50 || b.y < -80 || b.y > H + 30) b.destroy();

      });

    }

    const hz = scene.currentBiome && scene.currentBiome.hazard;

    if (!hz) return;

    scene._marchFrame = (scene._marchFrame || 0) + 1;

    if (scene._marchFrame % 120 === 0) fireHazard(scene);

  }



  function checksum(canvas) {

    const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;

    let h = 2166136261;

    for (let i = 0; i < d.length; i += 16) h = Math.imul(h ^ d[i], 16777619);

    return h >>> 0;

  }

  function selfCheck() {

    const err = [];

    const list = names();

    if (CLASSIC.length !== 12) err.push('classic ' + CLASSIC.length);

    if (EXTRA.length !== 94) err.push('extra ' + EXTRA.length);

    if (list.length !== COUNT) err.push('sectors ' + list.length);

    const seen = {};

    list.forEach((name) => {

      if (seen[name]) err.push('dup ' + name);

      seen[name] = 1;

    });

    CLASSIC.forEach((b, i) => { if (list[i] !== b.name) err.push('name ' + i); });

    const ban = ['dog', 'pound', 'wolf', 'encore', 'kennel', 'cucumber', 'corgi', 'husky', 'dachshund', 'fenrir', 'kibble', 'spaghetti', 'raiden', 'garegga', 'viper', 'dimahoo', '1942', '1943', 'cattier'];

    list.concat(HAZARD_NAMES).concat(opposition()).forEach((s) => {

      const low = String(s).toLowerCase();

      ban.forEach((word) => { if (low.indexOf(word) >= 0) err.push('glass ' + word + ' in ' + s); });

    });

    const expect = { 1: 0, 32: 0, 33: 1, 34: 2, 35: 3, 50: 3, 51: 4, 64: 5, 65: 7, 78: 8, 79: 10, 92: 11, 93: 13, 106: 14 };

    Object.keys(expect).forEach((k) => {

      if (hazardFor(+k) !== expect[k]) err.push('hazard ' + k + '=' + hazardFor(+k));

    });

    if (HAZARD_NAMES.length !== 16) err.push('hazard names');

    const bands = allBands();

    const airN = bands.reduce((s, b) => s + b.air.length, 0);

    const bossN = bands.reduce((s, b) => s + b.boss.length, 0);

    const gN = bands.reduce((s, b) => s + b.ground.length, 0);

    if (airN !== 42) err.push('band air ' + airN);

    if (bossN !== 21) err.push('band bosses ' + bossN);

    if (gN !== 27) err.push('band ground ' + gN);

    if (bands[0].air.length !== 12 || bands[0].boss.length !== 6 || bands[0].ground.length !== 9) err.push('band2');

    if (bands[1].air.length !== 10 || bands[3].boss.length !== 5 || bands[3].ground.length !== 6) err.push('band5');

    const b13 = biomeForWave(13);

    if (Math.abs(b13.density - (0.85 + (12 % 5) * 0.08)) > 0.001) err.push('density');

    const b1 = biomeForWave(1);

    if (b1.name !== 'Dust Prairie' || b1.hazard !== 0 || !b1.painted) err.push('first');

    if (biomeForWave(106).name !== 'The Core Collapse') err.push('last');

    if (opposition().length < 5) err.push('opposition');

    if (PLATES.length !== 21) err.push('plates');

    if (SHEETS.length !== 4) err.push('sheets');

    if (typeof document !== 'undefined') {

      const a = document.createElement('canvas'); a.width = 256; a.height = 256;

      const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 256;

      const c3 = document.createElement('canvas'); c3.width = 256; c3.height = 256;

      paintLand(a.getContext('2d'), biomeForWave(1));

      paintLand(c2.getContext('2d'), biomeForWave(33));

      paintLand(c3.getContext('2d'), biomeForWave(106));

      const h1 = checksum(a), h2 = checksum(c2), h3 = checksum(c3);

      if (h1 === h2 || h1 === h3 || h2 === h3) err.push('lands alike');

      const night = document.createElement('canvas'); night.width = 256; night.height = 256;

      paintLand(night.getContext('2d'), biomeForWave(4));

      const nd = night.getContext('2d').getImageData(0, 0, 256, 256).data;

      let ny = 0, nn = 0;

      for (let i = 0; i < nd.length; i += 64) {

        ny += 0.2126 * nd[i] + 0.7152 * nd[i + 1] + 0.0722 * nd[i + 2];

        nn++;

      }

      if (ny / nn < 110) err.push('night lift ' + Math.round(ny / nn));

      const s1 = document.createElement('canvas'); s1.width = 64; s1.height = 64;

      const s2 = document.createElement('canvas'); s2.width = 64; s2.height = 64;

      paintCraft(s1.getContext('2d'), 64, 64, 0, 0, 0);

      paintCraft(s2.getContext('2d'), 64, 64, 1, 0, 0);

      if (checksum(s1) === checksum(s2)) err.push('hulls alike');

      const data = s1.getContext('2d').getImageData(0, 0, 64, 64).data;

      let ink = 0;

      for (let i = 3; i < data.length; i += 16) if (data[i] > 20) ink++;

      if (ink < 8) err.push('hull empty');

      if (data[3] !== 0) err.push('hull corner opaque');

      const cA = document.createElement('canvas'); cA.width = 256; cA.height = 256;

      const cB = document.createElement('canvas'); cB.width = 256; cB.height = 256;

      paintCloud(cA.getContext('2d'), 0, 1);

      paintCloud(cB.getContext('2d'), 1, 1);

      if (checksum(cA) === checksum(cB)) err.push('cloud styles alike');

      const cd = cA.getContext('2d').getImageData(0, 0, 256, 256).data;

      let ca = 0, cn = 0, inkC = 0;

      for (let i = 0; i < cd.length; i += 16) {

        ca += cd[i + 3];

        if (cd[i + 3] > 20) inkC++;

        cn++;

      }

      if (inkC < 40) err.push('cloud empty');

      if (ca / cn > 90) err.push('cloud veil ' + Math.round(ca / cn));

      if (cloudLobes(40, CLOUD_STYLES[0], rng(1)).length < 80) err.push('cloud lobes');

      const home = biomeForWave(1);

      const land = document.createElement('canvas'); land.width = 256; land.height = 256;

      paintLand(land.getContext('2d'), home, null);

      const kinds = {};

      (home.places || []).forEach((p) => { kinds[p.kind] = 1; });

      ['river', 'lake', 'road', 'grass', 'mountain'].forEach((k) => {

        if (!kinds[k]) err.push('land ' + k);

      });

      if ((home.places || []).length < 12) err.push('places');

      const spaceName = names().filter(isSpaceName)[0];

      const space = biomeForWave(names().indexOf(spaceName) + 1);

      const sky = document.createElement('canvas'); sky.width = 256; sky.height = 256;

      paintLand(sky.getContext('2d'), space, null);

      if ((space.places || []).length) err.push('space land');

      if (!CLOUD_LAYERS.every((l) => l.depth > 1 && l.depth < 100)) err.push('cloud strata');

      if (!(CLOUD_LAYERS[2].scroll > CLOUD_LAYERS[0].scroll && CLOUD_LAYERS[0].scroll > 1)) err.push('cloud scroll');

      const other = biomeForWave(2);

      const land2 = document.createElement('canvas');

      land2.width = 256; land2.height = 256;

      paintLand(land2.getContext('2d'), other, null);

      const sig = (bm) => (bm.places || []).filter((p) => p.kind === 'river').slice(0, 8).map((p) => Math.round(p.x) + ':' + Math.round(p.y)).join('|');

      if (!sig(home) || sig(home) === sig(other)) err.push('rivers same');

      const lakeA = (home.places || []).filter((p) => p.kind === 'lake');

      const lakeB = (other.places || []).filter((p) => p.kind === 'lake');

      if (!lakeA.length || !lakeB.length) err.push('lake');

      if (Math.round(lakeA[0].x) === Math.round(lakeB[0].x) && Math.round(lakeA[0].y) === Math.round(lakeB[0].y)) err.push('lakes same');

      if (earthOf(1) < 0.99) err.push('earth1');

      if (earthOf(48) > 0.4) err.push('earth late');

      const creek = boatFor(8, 1);

      if (!creek || creek.need > 8) err.push('creek boat');

      const creek2 = boatFor(8, 20);

      if (!creek2 || creek2.need > 8) err.push('hull on creek');

      if (!NAVY.some((n) => n.need >= 18)) err.push('barge');

      if (NAVY.some((n) => n.need <= 8 && n.need >= 16)) err.push('hull need');

      const sh = spaceHull({ currentBiome: { name: spaceName }, wave: 20 });

      if (!sh || !sh.id) err.push('space hull');

      if (spaceHull({ currentBiome: { name: 'Dust Prairie' }, wave: 20 })) err.push('space on land');

    }

    return err;

  }



  g.CATTY_MARCHES = {

    VERSION: '5.55',

    CLOUD_LAYERS: CLOUD_LAYERS,

    plateList: function () { return PLATES.map(function (p) { return { key: p.key, url: p.file }; }); },

    COUNT: COUNT,

    checks: { sectors: 106, air: 48, airSkins: 96, intboss: 16, intbossSkins: 32, bandAir: 42, bandBoss: 21, bandGround: 27, plates: 21, sheets: 4 },

    names: names,

    opposition: opposition,

    biomeForWave: biomeForWave,

    terrainKeyForWave: terrainKeyForWave,

    look: look,

    hazardFor: hazardFor,

    ensure: ensure,

    driftClouds: driftClouds,

    dressAir: dressAir,

    dressMini: dressMini,

    dressGround: dressGround,

    wantsSpiral: wantsSpiral,

    tick: tick,

    fireHazard: fireHazard,

    selfCheck: selfCheck,

    isSpaceName: isSpaceName,

    waterAhead: waterAhead,

    boatFor: boatFor,

    navy: navy,

    spaceHull: spaceHull,

  };

})(typeof window !== 'undefined' ? window : globalThis);

