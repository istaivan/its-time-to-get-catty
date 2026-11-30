/* catty_kernel.c — Cat Blaster dual-path v2.96 Catty Theater (12 sectors) */
unsigned int catty_start_lives(void) { return 3u; }
unsigned int catty_wave_score_bonus(unsigned int wave) { return wave * 5u; }
unsigned int catty_mastery_stars(unsigned int score, unsigned int wave, unsigned int lives) {
    if (score >= 80000u || (wave >= 8u && score >= 40000u)) return 3u;
    if (score >= 15000u || wave >= 4u) return 2u;
    return 1u;
}
unsigned int catty_biome_index(unsigned int wave) {
    if (wave == 0u) wave = 1u;
    return (wave - 1u) % 12u;
}
unsigned int catty_air_tier_unlock(unsigned int wave) {
    if (wave >= 8u) return 4u;
    if (wave >= 5u) return 3u;
    if (wave >= 3u) return 2u;
    return 1u;
}
unsigned int catty_enemy_hp_mult_x100(unsigned int tier_code, unsigned int wave) {
    unsigned base = 100u;
    if (tier_code == 1u) base = 180u;
    else if (tier_code == 2u) base = 250u;
    else if (tier_code >= 3u) base = 400u;
    unsigned add = wave * 4u;
    if (add > 80u) add = 80u;
    return base + add;
}
