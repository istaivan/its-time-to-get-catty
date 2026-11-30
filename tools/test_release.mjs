// Exercise public behavior, v5.55 module selfChecks, and asynchronous Y8 SDK failures.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = name => fs.readFileSync(path.join(root, 'live', name), 'utf8');
const events = new Map();
const ctx = vm.createContext({
  console, Promise, Math, Set, Map, Array, Object, Number, String, JSON, Date, setTimeout, clearTimeout,
  document: { body: null, getElementById: () => null },
  addEventListener(name, fn) { events.set(name, fn); },
  removeEventListener() {}
});
ctx.window = ctx;
ctx.globalThis = ctx;
for (const file of [
  'catty-build.js',
  'catty-achievements.js',
  'catty-bosses.js',
  'catty-weapons.js',
  'catty-options.js',
  'catty-y8-ids.js',
  'catty-arcade.js',
  'catty-music.js'
]) {
  vm.runInContext(source(file), ctx);
}
for (const modName of ['CATTY_ACHIEVEMENTS', 'CATTY_BOSSES', 'CATTY_WEAPONS', 'CATTY_OPTIONS', 'CATTY_ARCADE']) {
  assert.equal(ctx[modName].VERSION, '5.55', modName + ' VERSION');
  const errs = ctx[modName].selfCheck();
  assert.equal(errs.length, 0, modName + ' selfCheck: ' + errs.join(','));
}
assert.equal(ctx.CATTY_ACHIEVEMENTS.catalogue.length, 22);
assert.equal(Object.keys(ctx.CATTY_Y8_IDS.achievements).length, 22);
// v5.55: every catalogue id has a Y8-issued 20-hex achievementKey; keys are unique.
{
  const HEX20 = /^[0-9a-f]{20}$/;
  const ids = ctx.CATTY_ACHIEVEMENTS.catalogue.map((a) => a.id);
  const keys = [];
  for (const id of ids) {
    const row = ctx.CATTY_Y8_IDS.achievements[id];
    assert.ok(row, 'Y8_IDS missing achievement ' + id);
    assert.equal(typeof row.achievementKey, 'string', id + ' achievementKey type');
    assert.ok(HEX20.test(row.achievementKey), id + ' achievementKey must be 20 lowercase hex (got ' + JSON.stringify(row.achievementKey) + ')');
    keys.push(row.achievementKey);
  }
  assert.equal(new Set(keys).size, 22, 'Y8 achievementKeys must be unique');
}
assert.equal(ctx.CATTY_OPTIONS.BREEDS.length, 8);
assert.equal(ctx.CATTY_OPTIONS.FORMATIONS.length, 8);
assert.equal(ctx.CATTY_OPTIONS.CODICILS.length, 16);
assert.equal(ctx.CATTY_OPTIONS.HARDENING_LETTER, 'D');
assert.equal(ctx.CATTY_OPTIONS.OPTION_BASE_HP, 32);
assert.equal(ctx.CATTY_OPTIONS.OPTION_HULL_BY_TIER.join(','), '32,38,44,52,60,70,80,92,104');
assert.equal(ctx.CATTY_ARCADE.HUD_LETTERS.join(''), 'WHODSF');
const music = ctx.CattyMusic.selfCheck();
assert.equal(music.ok, true);
assert.equal(music.bgm, 40);
assert.equal(music.version, '5.55');
assert.equal(ctx.CATTY_ARCADE.canFire({ active: true, x: 0, y: 0 }, { active: true, x: 0, y: 400 }), false);

// The ready event is deliberately synchronous, as a cached SDK can be.
// v5.55: the NP zip loads catty-y8-ads.js before catty-y8.js; the fake SDK below keeps the real
// y8.min.js 2.18.0 contract: showAd() resolves at once, callbacks arrive later, adBreakDone ends it.
ctx.CATTY_BUILD.noPromo = true;
const tick = (ms) => new Promise((r) => setTimeout(r, ms));
let ad, initCount = 0, adConfig = null;
const sdk = {
  init(app, adc) { initCount++; adConfig = adc || null; },
  onAuth(fn) { fn({ nickname: 'fixture' }); },
  showAd(options) { return ad(options); }
};
ctx.y8 = { sdk: () => sdk, emitReadyEvent: () => events.get('y8sdk.ready')?.() };
vm.runInContext(source('catty-y8-ads.js'), ctx);
vm.runInContext(source('catty-y8.js'), ctx);
assert.equal(ctx.CATTY_Y8.VERSION, '5.55');
assert.equal(ctx.CATTY_ADS.VERSION, '5.55');
assert.equal(initCount, 1);
assert.equal(adConfig && adConfig.gameId, '290301', 'NP init carries ad config');
assert.equal(ctx.CATTY_Y8.user().nickname, 'fixture');
events.get('y8sdk.ready')(); assert.equal(initCount, 1);
assert.equal(ctx.CATTY_ADS.on(), true);
for (const k of ['interstitial', 'reward', 'adsOn']) assert.ok(!(k in ctx.CATTY_Y8), 'services bridge must not expose ' + k);
assert.deepEqual([...ctx.CATTY_Y8.selfCheck()], []);
assert.deepEqual([...ctx.CATTY_ADS.selfCheck()], []);
const later = (ms, fn) => setTimeout(fn, ms);
for (const [label, provider, expected, status] of [
  ['shown', o => { later(5, () => o.beforeAd()); later(15, () => { o.afterAd(); o.adBreakDone({ breakStatus: 'viewed' }); }); return Promise.resolve(); }, 'pause,resume,done', 'viewed'],
  ['capped', o => { later(5, () => o.adBreakDone({ breakStatus: 'frequencyCapped' })); return Promise.resolve(); }, 'done', 'frequencyCapped'],
  ['throw', () => { throw new Error('provider'); }, 'done', 'error'],
  ['reject', o => { o.beforeAd(); return Promise.reject(new Error('provider')); }, 'pause,resume,done', 'error'],
  ['missing-after', o => { later(5, () => o.beforeAd()); later(10, () => o.adBreakDone({ breakStatus: 'viewed' })); return Promise.resolve(); }, 'pause,resume,done', 'viewed']
]) {
  const calls = []; ad = provider;
  const r = await ctx.CATTY_ADS.runBreak('next', label, { pause: () => calls.push('pause'), resume: () => calls.push('resume') });
  calls.push('done');
  assert.equal(calls.join(','), expected, label);
  assert.equal(r.status, status, label + ' status');
}
// the v4.86-v5.55 bug: a break must not count as over when showAd() resolves
{
  const order = [];
  ad = o => { later(20, () => { order.push('ad'); o.beforeAd(); }); later(40, () => { o.afterAd(); o.adBreakDone({ breakStatus: 'viewed' }); }); return Promise.resolve(); };
  await ctx.CATTY_ADS.title({ game: null }, () => order.push('go'));
  assert.equal(order.join(','), 'ad,go', 'Play starts the run after the ad, not on request');
  let resolved = false;
  // margins sized for Windows' ~15.6 ms timer tick
  ad = o => { later(100, () => o.beforeAd()); later(300, () => { o.afterAd(); o.adBreakDone({ breakStatus: 'viewed' }); }); return Promise.resolve(); };
  const p = ctx.CATTY_ADS.runBreak('start', 'press-play', {}).then(() => { resolved = true; });
  await tick(30); assert.equal(resolved, false, 'still open after showAd resolved');
  await tick(120); assert.equal(resolved, false, 'still open while the ad plays');
  await p; assert.equal(resolved, true);
}
// blocked: nothing ever calls back; the watchdog releases the game
{
  ad = () => Promise.resolve();
  const t0 = Date.now();
  const r = await ctx.CATTY_ADS.runBreak('start', 'blocked', {});
  assert.equal(r.status, 'noCallback');
  assert.ok(Date.now() - t0 >= ctx.CATTY_ADS.WATCHDOG_MS - 50, 'watchdog waited');
}
// rewards: granted only on adViewed, never on dismiss; a reward that arrives after the watchdog is not started
let rewards = 0;
ad = o => { later(5, () => o.beforeReward(() => { o.beforeAd(); later(5, () => { o.adDismissed(); o.afterAd(); o.adBreakDone({ breakStatus: 'dismissed' }); }); })); return Promise.resolve(); };
let rr = await ctx.CATTY_ADS.runBreak('reward', 'life', {}, { viewed: () => rewards++ });
assert.equal(rewards, 0); assert.equal(rr.granted, false); assert.equal(rr.status, 'dismissed');
ad = o => { later(5, () => o.beforeReward(() => { o.beforeAd(); later(5, () => { o.adViewed(); o.afterAd(); o.adBreakDone({ breakStatus: 'viewed' }); }); })); return Promise.resolve(); };
rr = await ctx.CATTY_ADS.runBreak('reward', 'life', {}, { viewed: () => rewards++ });
assert.equal(rewards, 1); assert.equal(rr.granted, true);
{
  let started = false, offer = null;
  ad = o => { offer = o; return Promise.resolve(); };
  rr = await ctx.CATTY_ADS.runBreak('reward', 'late', {}, { viewed: () => rewards++ });
  assert.equal(rr.status, 'noCallback');
  offer.beforeReward(() => { started = true; });
  assert.equal(started, false, 'no rewarded ad after the card moved on');
}
ad = () => { throw new Error('preroll must never be requested'); };
rr = await ctx.CATTY_ADS.runBreak('preroll', 'nope', {});
assert.equal(rr.status, 'unavailable');
// a normal (non-NP) build: the services bridge stays silent and the ad module is off
ctx.CATTY_BUILD.noPromo = false;
ad = () => { throw new Error('normal build must never call the SDK'); };
assert.equal(ctx.CATTY_ADS.on(), false);
{ let went = 0; await ctx.CATTY_ADS.title({ game: null }, () => went++); assert.equal(went, 1); }
assert.equal(ctx.CATTY_Y8.on(), false);

// itch / exe: no ad module rode along, so init asks for no ad config at all
{
  const ev2 = new Map();
  const c2 = vm.createContext({ console, Promise, Math, Set, Map, Array, Object, Number, String, JSON, Date, setTimeout, clearTimeout,
    document: { body: null }, addEventListener(n, f) { ev2.set(n, f); }, removeEventListener() {} });
  c2.window = c2; c2.globalThis = c2;
  vm.runInContext(source('catty-build.js'), c2);
  vm.runInContext(source('catty-y8-ids.js'), c2);
  c2.CATTY_BUILD.noPromo = true; // even a portal-flagged build without the module must not configure ads
  let adc = 'unset';
  c2.y8 = { sdk: () => ({ init(app, a) { adc = a; }, onAuth() {} }), emitReadyEvent: () => ev2.get('y8sdk.ready')?.() };
  vm.runInContext(source('catty-y8.js'), c2);
  assert.equal(adc, undefined, 'no ad config without catty-y8-ads.js');
  assert.equal(c2.CATTY_Y8.adsReady(), false);
  assert.equal(c2.CATTY_ADS, undefined);
}

// A failed SDK initialization must leave a playable guest game.
ctx.CATTY_BUILD.noPromo = true;
ctx.y8.sdk = () => ({ init() { throw new Error('blocked'); } });
vm.runInContext(source('catty-y8.js'), ctx);
assert.equal(ctx.CATTY_Y8.on(), false);
assert.equal(ctx.CATTY_ADS.on(), false);
console.log('RELEASE LOGIC PASS v5.55: 22 achievements Easy/Medium/Hard, Wingcat Options + Defense D, lives curve, 40 BGM, bosses, dual 8x8 arsenals, precision, SDK ready race, NP-only ad module, breaks end on adBreakDone (shown/capped/thrown/rejected/missing-after/blocked watchdog), rewards only on adViewed, no late rewards, no preroll, no ad config outside NP, blocked initialization');
