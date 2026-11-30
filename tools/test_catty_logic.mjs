// test_catty_logic.mjs - durable logic checks for It's Time To Get Catty! v5.55.
// Run: node tools/test_catty_logic.mjs   (exit 1 on any failure)
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
globalThis.window = globalThis;
globalThis.Phaser = {
  Math: {
    Between: (a) => a,
    FloatBetween: (a) => a,
    RND: { pick: (x) => x[0] }
  }
};

const load = (rel) => eval(readFileSync(path.join(root, rel), 'utf8'));
load('live/catty-build.js');
load('live/catty-achievements.js');
load('live/catty-bosses.js');
load('live/catty-weapons.js');
load('live/catty-options.js');
load('live/catty-y8-ids.js');
load('live/catty-kernel.js');
load('live/CatTheater.js');
load('live/catty-terrain.js');
load('live/catty-marches.js');
load('live/catty-folk.js');
load('live/catty-field.js');
load('live/catty-arcade.js');
load('live/catty-music.js');

let fail = 0;
const ok = (cond, name) => { console.log((cond ? 'PASS ' : 'FAIL ') + name); if (!cond) fail++; };

const T = globalThis.CAT_THEATER,
  M = globalThis.CATTY_MARCHES,
  R = globalThis.CATTY_TERRAIN,
  F = globalThis.CATTY_FOLK,
  FD = globalThis.CATTY_FIELD,
  AC = globalThis.CATTY_ACHIEVEMENTS,
  BS = globalThis.CATTY_BOSSES,
  WP = globalThis.CATTY_WEAPONS,
  OP = globalThis.CATTY_OPTIONS,
  AR = globalThis.CATTY_ARCADE,
  KR = globalThis.CATTY_KERNEL,
  MU = globalThis.CattyMusic;

// Version & selfCheck across all modules
for (const [label, mod] of [
  ['CAT_THEATER', T], ['CATTY_MARCHES', M], ['CATTY_TERRAIN', R], ['CATTY_FOLK', F],
  ['CATTY_FIELD', FD], ['CATTY_ACHIEVEMENTS', AC], ['CATTY_BOSSES', BS],
  ['CATTY_WEAPONS', WP], ['CATTY_OPTIONS', OP], ['CATTY_ARCADE', AR], ['CATTY_KERNEL', KR]
]) {
  ok(mod && mod.VERSION === '5.55', `${label}.VERSION === 5.55 (got ${mod?.VERSION})`);
  if (typeof mod?.selfCheck === 'function') {
    const errs = mod.selfCheck();
    ok(Array.isArray(errs) && errs.length === 0, `${label}.selfCheck() clean (${(errs || []).join(',')})`);
  }
}

ok(MU && MU.VERSION === '5.55', `CattyMusic.VERSION === 5.55 (got ${MU?.VERSION})`);
let musicErr = null;
try {
  const musicReport = MU.selfCheck();
  ok(!!musicReport && musicReport.ok && musicReport.bgm === 40, `CattyMusic.selfCheck 40 BGM (got ${JSON.stringify(musicReport)})`);
} catch (e) {
  musicErr = e;
  ok(false, `CattyMusic.selfCheck threw: ${e.message || e}`);
}

// Air patterns & formations
const patterns = new Set([...(T.FLIGHT || []), ...Object.keys(T.PATHS || {})]);
ok(patterns.size >= 24, `air patterns >= 24 (got ${patterns.size})`);
for (const p of ['dive', 'loop', 'pincer']) ok(patterns.has(p), `classic pattern kept: ${p}`);

const forms = ['pair', 'line', 'vee', 'diamond', 'echelon', 'chain', 'circle',
  'wall', 'cross', 'arrow', 'column', 'fork', 'shield', 'ring'];
let formOk = 0;
for (const f of forms) { const o = T.formationOffsets(f); if (Array.isArray(o) && o.length >= 2) formOk++; }
ok(formOk >= 12, `formations >= 12 usable (got ${formOk})`);

// Ground jobs & marches
const jobs = Object.keys(T.GROUND_JOBS || {});
ok(jobs.length >= 34, `ground jobs >= 34 (got ${jobs.length})`);
for (const j of jobs) ok(!!T.GROUND_JOBS[j].label && !!T.GROUND_JOBS[j].shot, `job labelled: ${j}`);
ok((M.plateList ? M.plateList().length : 0) >= 18, `plates >= 18`);
ok(!!M.CLOUD_LAYERS && M.CLOUD_LAYERS.every((l) => l.depth > 1 && l.depth < 100), 'clouds layered between craft and HUD');

// Terrain & folk itineraries
const spec = R.planSector(1, 800, 2048);
ok(spec && spec.rivers && spec.rivers.length >= 2 && spec.roads && spec.roads.length >= 2, 'sector plan has rivers + roads');
const itin = R.planItinerary(spec, 12345);
ok(!!itin && itin.length >= 3, 'folk itinerary has 3+ destinations');
ok(!!F && typeof F.tick === 'function', 'folk tick present');

// 22 achievements with Easy / Medium / Hard
ok(AC.catalogue.length === 22, '22 achievements in catalogue');
ok(Object.keys(globalThis.CATTY_Y8_IDS.achievements).length === 22, '22 achievements mirrored in CATTY_Y8_IDS');
const diffs = AC.catalogue.map(a => a.difficulty);
ok(diffs.filter(d => d === 'Easy').length === 7, `7 Easy achievements (got ${diffs.filter(d => d === 'Easy').length})`);
ok(diffs.filter(d => d === 'Medium').length === 9, `9 Medium achievements (got ${diffs.filter(d => d === 'Medium').length})`);
ok(diffs.filter(d => d === 'Hard').length === 6, `6 Hard achievements (got ${diffs.filter(d => d === 'Hard').length})`);
ok(diffs.every(d => ['Easy', 'Medium', 'Hard'].includes(d)), 'every achievement has Easy/Medium/Hard');

// Boss overhaul, (a) & (b) subdividing missiles, B-25 halfway ramp & intercept scoring
ok(BS.hulls.length === 8 && BS.species.length === 6, '8 regular boss hulls & 6 zoological mouse species');
ok(BS.bomberRate(1) === 0 && BS.bomberRate(23) === 0, 'B-25 hauler missiles strictly 0 before Wave 24');
ok(BS.bomberRate(25) > 0 && BS.bomberRate(25) < 0.08 && BS.bomberRate(50) > BS.bomberRate(25), 'B-25 hauler missiles ramp gently Wave 25 -> 50');
const subA = BS.subdivideSpec('dumbToHome', 28);
const subB = BS.subdivideSpec('homeToDumb', 28);
ok(subA.stage1Turn === 0 && subA.splitTurn > 0, '(a) dumbToHome subdivides from unguided to homing');
ok(subB.stage1Turn > 0 && subB.splitTurn === 0, '(b) homeToDumb subdivides from homing to unguided');
ok(BS.interceptScore('splitHome', 1) === 150 && BS.interceptScore('boss', 1) === 250 &&
   BS.interceptScore('dumbToHome', 1) === 400 && BS.interceptScore('homeToDumb', 4) === 550,
   'tiered + streak-chained destructible ordnance scoring');

// Dual 8-style cycling Shot & Missile arsenals + Rock-Paper-Scissors triangles
ok(WP.SHOT_STYLES.length === 8 && WP.MISSILE_STYLES.length === 8, '8 Shot styles + 8 Missile styles in equal scope');
const fakePu = { getData: (k) => (k === 'cycleSeed' ? 0 : null) };
const seenStates = new Set(Array.from({ length: 8 }, (_, i) => WP.cycleIndexAt(fakePu, i * WP.CYCLE_MS + 10)));
ok(seenStates.size === 8, 'cycling capsule visits all 8 states cleanly');
for (const domain of ['shot', 'missile']) {
  for (const targetKind of ['aerial', 'miniboss', 'boss']) {
    const mults = Array.from({ length: 8 }, (_, idx) => WP.matchupMultiplier(domain, idx, targetKind));
    ok(mults.some(m => m >= 1.8) && mults.some(m => m <= 0.55), `RPS ${domain} vs ${targetKind} has strong & weak matchups`);
  }
}

// Wingcat Options: 8 breeds, 8 formations, 16 codicils, asymmetric RPS coverage
ok(OP.BREEDS.length === 8 && OP.FORMATIONS.length === 8 && OP.CODICILS.length === 16,
  `options 8 breeds / 8 formations / 16 codicils (got ${OP.BREEDS.length}/${OP.FORMATIONS.length}/${OP.CODICILS.length})`);
ok(OP.MAX_OPTIONS === 8 && OP.OPTION_BASE_HP === 32 && OP.OPTION_MAX_HP === 32,
  'Option squadron 0..8 with doubled base hull 32');
ok(OP.HARDENING_LETTER === 'D' && OP.HARDENING_MAX === 8, 'Defense letter D tiers 1..8');
ok(Array.isArray(OP.OPTION_HULL_BY_TIER) && OP.OPTION_HULL_BY_TIER.join(',') === '32,38,44,52,60,70,80,92,104',
  'option hull tier table');
ok(Array.isArray(OP.OPTION_RESIST_BY_TIER) && OP.OPTION_RESIST_BY_TIER[0] === 0 && OP.OPTION_RESIST_BY_TIER[8] === 0.5,
  'option resist tier table');
ok(OP.optionHullMax({ optionArmorLevel: 0 }) === 32 && OP.optionHullMax({ optionArmorLevel: 8 }) === 104,
  'optionHullMax at D0/D8');
ok(AR.HUD_LETTERS && AR.HUD_LETTERS.join('') === 'WHODSF', 'arcade HUD W/H/O/D/S/F');

// Lives curve + stock extras
ok(KR.start_lives() === 3, 'start_lives === 3 (2 extras)');
ok(KR.score_extend_gap(1) === 50000 && KR.score_extend_gap(2) === 70000 && KR.score_extend_gap(3) === 90000,
  'score_extend_gap 50k/70k/90k');
let tLife = 30000;
const expectT = [30000, 80000, 150000, 240000, 350000];
let extendOk = true;
for (let n = 1; n <= 5; n++) {
  if (tLife !== expectT[n - 1]) extendOk = false;
  tLife += KR.score_extend_gap(n);
}
ok(extendOk, 'extend thresholds 30k→80k→150k→240k→350k');

// v5.55 enemy hardness: N = wave (1-based); HP = (base×10)×1.1^N
ok(KR.boss_hp(1) === Math.floor(625 * 1.1) && KR.boss_hp(2) === Math.floor(625 * 1.1 * 1.1),
  'boss_hp N=wave 1-based ×10×1.1^N (+25% durability)');
ok(Math.abs(FD.waveHeat(50).speed - 4.0) < 1e-9 && FD.waveHeat(1).speed === 1.0,
  'waveHeat speed 1.0X at wave 1 -> 4.0X linear by wave 50');
ok(KR.miniboss_hp(1) === Math.floor(60 * 1.1) && KR.miniboss_hp(3) === Math.floor(60 * Math.pow(1.1, 3)),
  'miniboss_hp N=wave 1-based ×10×1.1^N');
ok(FD && FD.airBudget('low', 6).hp === 4 && FD.milkHp(1) >= 8,
  'air/milk base HP ×4');

// Scene restart / consecutive game lifecycle hardening: dead groups must not throw Symbol.iterator
const makeDeadGroup = () => ({
  scene: undefined,
  children: undefined,
  getChildren() { return Array.from(this.children); }
});
const ctxProxy = new Proxy({ getImageData: () => ({ data: new Uint8ClampedArray(1024) }) }, { get: (t, p) => p in t ? t[p] : () => ctxProxy });
const makeSprite = () => {
  const sp = { setOrigin: () => sp, setDepth: () => sp, setAlpha: () => sp, setTileScale: () => sp, setData: () => sp, setTint: () => sp, setTexture: () => sp, destroy: () => {} };
  return sp;
};
const makeGroup = () => ({ children: new Set(), getChildren: () => [], create: makeSprite });
const mockScene = {
  add: { group: makeGroup, tileSprite: makeSprite, graphics: () => ({ setDepth: () => ({}) }) },
  physics: { add: { group: makeGroup, overlap: () => {} } },
  textures: { exists: () => true, get: () => ({ getSourceImage: () => ({}) }) },
  sys: { game: { config: { width: 800, height: 600 } } },
  folk: makeDeadGroup(),
  cloudLayers: [makeDeadGroup(), makeDeadGroup()],
  cloudShadow: { active: false, scene: undefined },
  optionSprites: makeDeadGroup(),
  optionBullets: makeDeadGroup(),
  optionSecretNodes: makeDeadGroup(),
  optionTokens: makeDeadGroup(),
  starlingFlock: makeDeadGroup(),
  ordnance: makeDeadGroup()
};
let restartCrash = null;
try {
  M.ensure(mockScene, 1);
  F.tick(mockScene);
  OP.boot(mockScene);
  BS.boot(mockScene);
} catch (e) {
  restartCrash = e;
}
if (restartCrash) console.error('CRASH DETAILS:', restartCrash);
ok(restartCrash === null && mockScene.folk === null, 'reboot lifecycle: dead groups survive restart without Symbol.iterator crash');

// Innovation 1: Matching capsule tier escalation
{
  const makeTextObj = () => ({ setOrigin: () => ({ setDepth: () => ({}) }) });
  const mockSceneW = {
    shotStyle: 0,
    wideShotLevel: 3,
    time: { now: 0 },
    add: { text: makeTextObj },
    tweens: { add: () => {} },
    sound: { play: () => {} },
    updateWeaponIndicator: () => { mockSceneW._updatedW = true; }
  };
  const mockPuMatch = {
    getData: (k) => k === 'type' ? 'T' : null,
    destroy: () => {},
    x: 400, y: 300
  };
  const idx = WP.cycleIndexAt(mockPuMatch, 0);
  mockSceneW.shotStyle = idx;
  WP.collectCapsule(mockSceneW, mockPuMatch);
  ok(mockSceneW.wideShotLevel === 4, 'matching flavor capsule increments tier from 3 -> 4');
}

// Innovation 2: Option Sturdiness Reset on Total Loss & Anticipatory Accrual
{
  const makeTextObj = () => ({ setOrigin: () => ({ setDepth: () => ({}) }) });
  const mockSceneOpt = {
    optionLevel: 1,
    optionArmorLevel: 4,
    optionSprites: { countActive: () => 0, getChildren: () => [] },
    player: { x: 400, y: 300 },
    add: { text: makeTextObj },
    tweens: { add: () => {} },
    sound: { play: () => {} }
  };
  const mockOptSprite = { active: true, x: 400, y: 300, destroy: () => { mockOptSprite.active = false; } };
  OP.destroyOption(mockSceneOpt, mockOptSprite);
  ok(mockSceneOpt.optionLevel === 0 && mockSceneOpt.optionArmorLevel === 0,
    'optionArmorLevel resets to 0 when options reach 0');

  // Accruing while at 0 options:
  OP.collectArmor(mockSceneOpt);
  ok(mockSceneOpt.optionArmorLevel === 1,
    'optionArmorLevel accrues to 1 while at 0 options');
  ok(OP.optionHullMax(mockSceneOpt) === 38,
    'accrued hull max reflects defense tier 1 (38 HP)');
}

// Innovation 3: Apex Tier 9 reachable ONLY via matching-flavor capsule at Tier 8
{
  const makeTextObj = () => ({ setOrigin: () => ({ setDepth: () => ({}) }) });
  const mockSceneT9 = {
    shotStyle: 0,
    wideShotLevel: 8,
    homingMissileLevel: 8,
    missileStyle: 0,
    time: { now: 0 },
    add: { text: makeTextObj },
    tweens: { add: () => {} },
    sound: { play: () => {} },
    updateWeaponIndicator: () => {},
    updateHomingMissileIndicator: () => {}
  };
  const mockPuT = { getData: (k) => k === 'type' ? 'T' : null, destroy: () => {}, x: 400, y: 300 };
  const idxT = WP.cycleIndexAt(mockPuT, 0);
  mockSceneT9.shotStyle = idxT;
  WP.collectCapsule(mockSceneT9, mockPuT);
  ok(mockSceneT9.wideShotLevel === 9, 'matching flavor capsule at tier 8 elevates to APEX Tier 9');

  const mockPuG = { getData: (k) => k === 'type' ? 'G' : null, destroy: () => {}, x: 400, y: 300 };
  const idxG = WP.cycleIndexAt(mockPuG, 0);
  mockSceneT9.missileStyle = idxG;
  WP.collectCapsule(mockSceneT9, mockPuG);
  ok(mockSceneT9.homingMissileLevel === 9, 'matching missile capsule at tier 8 elevates to APEX Tier 9');
}


console.log(fail ? `\n${fail} FAIL` : '\nALL PASS');
process.exit(fail ? 1 : 0);
