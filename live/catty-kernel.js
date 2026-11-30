// catty-kernel.js — twin tools/wasm/catty_kernel.c

window.CATTY_KERNEL = {

  VERSION: '5.55',

  start_lives() { return 3; }, // active ship + 2 extra lives

  // Score-extend gap after the nth award (n>=1): 50k, 70k, 90k, … → nextLifeScore chain 30k→80k→150k→240k→…

  score_extend_gap(n) { return 50000 + 20000 * (((n >>> 0) || 1) - 1); },

  // N = wave index starting at 1 (wave boots at 1; boss/miniboss already keyed off this.wave).

  // HP(N) = (base×10) × 1.1^N with bases boss=50, miniboss=6 (pre-v5.28 constants).

  boss_hp(wave) {

    const n = Math.max(1, wave >>> 0);

    // v5.51: +25% hull durability (base 625 vs 500)

    return Math.floor(625 * Math.pow(1.1, n));

  },

  miniboss_hp(wave) {

    const n = Math.max(1, wave >>> 0);

    return Math.floor(6 * 10 * Math.pow(1.1, n));

  },

  wave_score_bonus(wave) { return (wave >>> 0) * 5; },

  mastery_stars(score, wave, lives) {

    const s = score >>> 0, w = wave >>> 0;

    if (s >= 80000 || (w >= 8 && s >= 40000)) return 3;

    if (s >= 15000 || w >= 4) return 2;

    return 1;

  },

  biome_index(wave) { return ((Math.max(1, wave >>> 0) - 1) % 12); },

  selfCheck() {

    const err = [];

    if (this.biome_index(1) !== 0 || this.biome_index(12) !== 11 || this.biome_index(13) !== 0) err.push('biome');

    if (this.start_lives() !== 3) err.push('start_lives');

    let t = 30000;

    const expect = [30000, 80000, 150000, 240000, 350000];

    for (let n = 1; n <= 5; n++) {

      if (t !== expect[n - 1]) err.push('extend-T' + n);

      t += this.score_extend_gap(n);

    }

    // boss/miniboss: base×10 × 1.1^N with N=wave (1-based)

    if (this.boss_hp(1) !== Math.floor(625 * 1.1)) err.push('boss-hp-1');

    if (this.boss_hp(2) !== Math.floor(625 * 1.1 * 1.1)) err.push('boss-hp-2');

    if (this.miniboss_hp(1) !== Math.floor(60 * 1.1)) err.push('mini-hp-1');

    if (this.miniboss_hp(3) !== Math.floor(60 * Math.pow(1.1, 3))) err.push('mini-hp-3');

    return err;

  },

  air_tier_unlock(wave) {

    const w = wave >>> 0;

    if (w >= 8) return 4; // heavy

    if (w >= 5) return 3; // elite

    if (w >= 3) return 2; // mid

    return 1;

  },

  enemy_hp_mult_x100(tier_code, wave) {

    // 0 low 1 mid 2 elite 3 heavy

    const base = [100, 180, 250, 400][tier_code >>> 0] || 100;

    return base + Math.min(80, (wave >>> 0) * 4);

  },

};

