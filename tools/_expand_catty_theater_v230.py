# -*- coding: utf-8 -*-
"""Cat Blaster I v2.30 — Catty Theater: enemies + environments expansion."""
from pathlib import Path
import re, json, shutil

ROOT = Path(r"D:\DPS Phaser Projects\Rosebud Cat Blaster 2025-06-27")
LIVE = ROOT / "live"
VER = "2.30"
main = LIVE / "main.js"
mt = main.read_text(encoding="utf-8", errors="replace")

# version
mt = re.sub(r"CATTY_VERSION\s*=\s*'[^']+'", "CATTY_VERSION = '%s'" % VER, mt, count=1)
if "CATTY_VERSION" not in mt:
    mt = "const CATTY_VERSION = '%s';\n" % VER + mt

# title
if "It's Time To Get Catty!" in mt:
    mt = re.sub(
        r"It's Time To Get Catty!(?: v[\d.]+)?",
        "It's Time To Get Catty! v%s" % VER,
        mt,
        count=1,
    )

# Expand air tiers definition
old_air = """        this.airTargetTiers = {
            'low': {
                assets: ['air01', 'air02', 'air03', 'air04', 'air05', 'air06', 'air07'],
                health: 1,
                score: 10,
                velocity: 200
            }
        };"""
new_air = """        this.airTargetTiers = {
            'low': {
                assets: ['air01', 'air02', 'air03', 'air04', 'air05', 'air06', 'air07'],
                health: 1, score: 10, velocity: 200
            },
            'mid': {
                assets: ['air03', 'air04', 'air05', 'air06', 'ships1', 'ships2'],
                health: 2, score: 30, velocity: 180
            },
            'elite': {
                assets: ['bird01', 'bird02', 'bird03', 'bird04', 'bird05'],
                health: 2, score: 45, velocity: 260
            },
            'heavy': {
                assets: ['enemies2', 'enemies3', 'enemies4', 'air07'],
                health: 4, score: 80, velocity: 120
            }
        };
        this._catTheaterMiniBossSpawned = false;
        this.currentBiome = null;"""
if old_air in mt:
    mt = mt.replace(old_air, new_air, 1)
    print("air tiers")
else:
    print("air tiers SKIP")

# Replace spawnAirTarget entirely
old_spawn_start = "    spawnAirTarget() {\n        const tierKey = 'low';"
if old_spawn_start in mt:
    # find end of spawnAirTarget - next method spawnPowerUp
    i0 = mt.find(old_spawn_start)
    i1 = mt.find("\n    spawnPowerUp(", i0)
    if i0 >= 0 and i1 > i0:
        new_spawn = r'''    spawnAirTarget() {
        const T = (typeof window !== 'undefined' && window.CAT_THEATER) ? window.CAT_THEATER : null;
        const form = T ? T.formationForWave(this.wave) : null;
        const offsets = form ? T.formationOffsets(form) : [{ x: 0, y: 0 }];
        const cx = Phaser.Math.Between(80, this.sys.game.config.width - 80);
        offsets.forEach((off, fi) => {
            const tierKey = T ? T.pickAirTier(this.wave) : 'low';
            const tier = this.airTargetTiers[tierKey] || this.airTargetTiers.low;
            const assetKey = Phaser.Math.RND.pick(tier.assets);
            const x = Phaser.Math.Clamp(cx + off.x, 40, this.sys.game.config.width - 40);
            const y = off.y;
            const enemy = this.enemies.create(x, y, assetKey);
            const hp = T ? T.hpForTier(tierKey, this.wave, tier.health) : tier.health;
            const sc = T ? T.scoreForTier(tierKey, this.wave, tier.score) : tier.score;
            const vel = T ? T.velocityForTier(tierKey, this.wave, tier.velocity) : tier.velocity;
            enemy.health = hp;
            enemy.scoreValue = sc;
            enemy.setData('tierKey', tierKey);
            enemy.setAngle(tierKey === 'elite' ? 0 : 90);
            enemy.setScale(tierKey === 'heavy' ? 0.35 : (tierKey === 'elite' ? 0.18 : 0.25));
            enemy.setBlendMode(Phaser.BlendModes.MULTIPLY);
            const pattern = T ? T.flightForTier(tierKey, this.wave) : 'dive';
            if (T) T.applyFlightPattern(this, enemy, pattern, vel);
            else enemy.setVelocityY(vel);
            // pilot (skip pure bird elite so bird IS the ship)
            if (tierKey !== 'elite') {
                const pilotKey = `bird0${Phaser.Math.Between(1, 5)}`;
                const pilot = this.airPilots.create(x, y - 10, pilotKey);
                pilot.setScale(0.13).setAngle(90).setDepth(enemy.depth + 1).setData('enemy', enemy);
                enemy.setData('pilot', pilot);
                this.time.addEvent({
                    delay: 300,
                    callback: () => { if (pilot.active) pilot.angle = 90 + Phaser.Math.Between(-10, 10); },
                    loop: true
                });
                this.addPilotAnimation(pilot);
            }
            const shootDelay = tierKey === 'heavy' ? 1200 : (tierKey === 'elite' ? 1600 : 2000);
            const shootTimer = this.time.addEvent({
                delay: shootDelay,
                callback: () => {
                    if (enemy.active && this.player && this.player.active) {
                        let enemyBullet = this.enemyBullets.create(enemy.x, enemy.y + 10, 'enemyBullet');
                        const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
                        const spread = Math.max(0, (1 - this.wave * 0.1)) * Math.PI / 2;
                        const randomAngle = angle + Phaser.Math.FloatBetween(-spread, spread);
                        const spd = tierKey === 'elite' ? 260 : 200;
                        this.physics.velocityFromRotation(randomAngle, spd, enemyBullet.body.velocity);
                        enemyBullet.angle = Phaser.Math.RadToDeg(randomAngle) + 180;
                        enemyBullet.setScale(tierKey === 'heavy' ? 2.0 : 1.5);
                        const tint = tierKey === 'heavy' ? 0xff8800 : (tierKey === 'elite' ? 0xff00ff : 0xff0000);
                        enemyBullet.setTint(tint).setBlendMode(Phaser.BlendModes.ADD);
                        // mid/heavy fan shots
                        if (tierKey === 'mid' || tierKey === 'heavy') {
                            for (let k = -1; k <= 1; k += 2) {
                                let b2 = this.enemyBullets.create(enemy.x, enemy.y + 10, 'enemyBullet');
                                this.physics.velocityFromRotation(randomAngle + k * 0.25, spd * 0.9, b2.body.velocity);
                                b2.setScale(1.2).setTint(tint).setBlendMode(Phaser.BlendModes.ADD);
                            }
                        }
                    } else if (!enemy.active) {
                        shootTimer.destroy();
                    }
                },
                callbackScope: this,
                loop: true
            });
            enemy.setData('shootTimer', shootTimer);
        });
        // mid-wave mini-boss (scaled boss sprite)
        if (T && T.shouldSpawnMiniBoss(this.wave, this.airTargetsDefeated, this.airTargetsToDefeat)
            && !this._catTheaterMiniBossSpawned && !this.bossSpawned) {
            this._catTheaterMiniBossSpawned = true;
            this.spawnCattyMiniBoss();
        }
    }
    spawnCattyMiniBoss() {
        const x = this.sys.game.config.width / 2;
        const e = this.enemies.create(x, -40, 'boss');
        e.health = 6 + this.wave * 2;
        e.scoreValue = 800 + this.wave * 150;
        e.setData('tierKey', 'miniboss');
        e.setData('isMiniBoss', true);
        e.setAngle(180).setScale(0.45).setBlendMode(Phaser.BlendModes.MULTIPLY);
        e.setVelocityY(60);
        e.setTint(0xaaffaa);
        const banner = this.add.text(x, 80, 'MINI-BOSS!', {
            fontSize: '18px', fill: '#7fff00', fontFamily: "'Press Start 2P'", stroke: '#000', strokeThickness: 4
        }).setOrigin(0.5).setDepth(200);
        this.tweens.add({ targets: banner, alpha: 0, y: 50, duration: 1800, onComplete: () => banner.destroy() });
        const shootTimer = this.time.addEvent({
            delay: 900,
            callback: () => {
                if (!e.active || !this.player || !this.player.active) return;
                for (let i = -2; i <= 2; i++) {
                    let b = this.enemyBullets.create(e.x, e.y + 20, 'enemyBullet');
                    const ang = Phaser.Math.Angle.Between(e.x, e.y, this.player.x, this.player.y) + i * 0.18;
                    this.physics.velocityFromRotation(ang, 180 + this.wave * 5, b.body.velocity);
                    b.setScale(1.6).setTint(0x00ff88).setBlendMode(Phaser.BlendModes.ADD);
                }
            },
            loop: true
        });
        e.setData('shootTimer', shootTimer);
        // gentle sway
        this.tweens.add({
            targets: e, x: x + 120, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut'
        });
    }
'''
        mt = mt[:i0] + new_spawn + mt[i1:]
        print("spawnAirTarget rewritten")
    else:
        print("spawnAirTarget bounds fail")
else:
    print("spawnAirTarget already or missing")

# Hook flight tick in update — after air pilot update block
if "CAT_THEATER.tickFlight" not in mt:
    # after background scroll
    hook = "        this.background1.tilePositionY -= 1;"
    if hook in mt:
        mt = mt.replace(
            hook,
            hook + """
        // v2.30 flight patterns
        if (typeof window !== 'undefined' && window.CAT_THEATER && this.enemies) {
            this.enemies.getChildren().forEach(e => window.CAT_THEATER.tickFlight(this, e, this.time.now));
        }""",
            1,
        )
        print("flight tick")

# Biome on drawInitialTerrain
old_draw = """    drawInitialTerrain(isScrolling = false) {
        const height = this.sys.game.config.height * 3;
        if (!isScrolling) {
            this.terrainGraphics.clear();
            const earthTones = [0x5B3A29, 0x8B4513, 0x228B22, 0x556B2F, 0x6B8E23];
            const tint = earthTones[(this.wave - 1) % earthTones.length];
            this.background1.setTint(tint);
            this.terrainGraphics.y = -height + this.sys.game.config.height;
        } else {
            this.terrainGraphics.clear();
            this.terrainGraphics.y = -height + this.sys.game.config.height;
        }

        this.terrainPoints = [];
        this.riverData = [];
        const width = this.sys.game.config.width;
        // Roads first
        for (let i = 0; i < 15; i++) {
            this.drawTerrainFeature(0x444444, 15, 0.8, true, height);
        }
        // Then Rivers and Pools
        for (let i = 0; i < 5; i++) {
            let riverWidth = Phaser.Math.Between(20, 50);
            this.drawTerrainFeature(0x1E90FF, riverWidth, 0.6, false, height);
            this.riverData.push({
                path: this.lastPath,
                width: riverWidth
            });
            if (Phaser.Math.Between(0, 1) > 0.5) {
                this.terrainGraphics.fillStyle(0x1E90FF, 0.4);
                this.terrainGraphics.fillCircle(this.lastTerrainX, this.lastTerrainY, riverWidth * Phaser.Math.FloatBetween(1.5, 3));
            }
        }
        this.drawBridges();
        for (let i = 0; i < 20; i++) {
            this.spawnGroundTarget();
        }
    }"""

new_draw = """    drawInitialTerrain(isScrolling = false) {
        const height = this.sys.game.config.height * 3;
        const T = (typeof window !== 'undefined' && window.CAT_THEATER) ? window.CAT_THEATER : null;
        const biome = T ? T.applyBiomeVisuals(this, this.wave) : null;
        const counts = T ? T.terrainFeatureCounts(biome) : { roads: 15, rivers: 5, grounds: 20, roadColor: 0x444444, riverColor: 0x1E90FF };
        if (!isScrolling) {
            this.terrainGraphics.clear();
            if (!biome) {
                const earthTones = [0x5B3A29, 0x8B4513, 0x228B22, 0x556B2F, 0x6B8E23];
                this.background1.setTint(earthTones[(this.wave - 1) % earthTones.length]);
            }
            this.terrainGraphics.y = -height + this.sys.game.config.height;
            this._catTheaterMiniBossSpawned = false;
        } else {
            this.terrainGraphics.clear();
            this.terrainGraphics.y = -height + this.sys.game.config.height;
        }

        this.terrainPoints = [];
        this.riverData = [];
        const width = this.sys.game.config.width;
        // Roads (biome-colored density)
        for (let i = 0; i < counts.roads; i++) {
            this.drawTerrainFeature(counts.roadColor, 15, 0.8, true, height);
        }
        // Rivers and pools
        for (let i = 0; i < counts.rivers; i++) {
            let riverWidth = Phaser.Math.Between(20, 50);
            this.drawTerrainFeature(counts.riverColor, riverWidth, 0.6, false, height);
            this.riverData.push({
                path: this.lastPath,
                width: riverWidth
            });
            if (Phaser.Math.Between(0, 1) > 0.5) {
                this.terrainGraphics.fillStyle(counts.riverColor, 0.4);
                this.terrainGraphics.fillCircle(this.lastTerrainX, this.lastTerrainY, riverWidth * Phaser.Math.FloatBetween(1.5, 3));
            }
        }
        // biome scatter patches
        if (biome) {
            for (let i = 0; i < 8; i++) {
                this.terrainGraphics.fillStyle(biome.fog, 0.12);
                this.terrainGraphics.fillCircle(
                    Phaser.Math.Between(0, width),
                    Phaser.Math.Between(0, height),
                    Phaser.Math.Between(30, 90)
                );
            }
        }
        this.drawBridges();
        for (let i = 0; i < counts.grounds; i++) {
            this.spawnGroundTarget();
        }
    }"""

if old_draw in mt:
    mt = mt.replace(old_draw, new_draw, 1)
    print("drawInitialTerrain")
else:
    print("drawInitialTerrain SKIP")

# ground tier weights improve with wave - soft patch spawnGroundTarget tier pick
if "weightedPick" in mt and "CAT_THEATER ground" not in mt:
    mt = mt.replace(
        "const tierKey = Phaser.Math.RND.weightedPick(['low', 'mid', 'high'], [0.5, 0.3, 0.2]);",
        """// v2.30 ground mix scales with wave
        const gw = this.wave || 1;
        const gWeights = gw >= 8 ? [0.35, 0.35, 0.30] : (gw >= 4 ? [0.4, 0.35, 0.25] : [0.5, 0.3, 0.2]);
        const tierKey = Phaser.Math.RND.weightedPick(['low', 'mid', 'high'], gWeights);""",
        1,
    )
    print("ground weights")
elif "const tierKey = Phaser.Math.RND.weightedPick" not in mt:
    # Cat I might use different pick - already saw weightedPick
    pass

main.write_text(mt, encoding="utf-8")
print("main written")

# kernel expand
(LIVE / "catty-kernel.js").write_text(
    """// catty-kernel.js — twin tools/wasm/catty_kernel.c (v2.30 Catty Theater)
window.CATTY_KERNEL = {
  VERSION: '2.30',
  start_lives() { return 3; },
  wave_score_bonus(wave) { return (wave >>> 0) * 5; },
  mastery_stars(score, wave, lives) {
    const s = score >>> 0, w = wave >>> 0;
    if (s >= 80000 || (w >= 8 && s >= 40000)) return 3;
    if (s >= 15000 || w >= 4) return 2;
    return 1;
  },
  biome_index(wave) { return ((Math.max(1, wave >>> 0) - 1) % 8); },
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
""",
    encoding="utf-8",
)
(ROOT / "tools" / "wasm" / "catty_kernel.c").write_text(
    """/* catty_kernel.c — Cat Blaster dual-path v2.30 Catty Theater */
unsigned int catty_start_lives(void) { return 3u; }
unsigned int catty_wave_score_bonus(unsigned int wave) { return wave * 5u; }
unsigned int catty_mastery_stars(unsigned int score, unsigned int wave, unsigned int lives) {
    if (score >= 80000u || (wave >= 8u && score >= 40000u)) return 3u;
    if (score >= 15000u || wave >= 4u) return 2u;
    return 1u;
}
unsigned int catty_biome_index(unsigned int wave) {
    if (wave == 0u) wave = 1u;
    return (wave - 1u) % 8u;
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
""",
    encoding="utf-8",
)
# copy to UE if present
priv = ROOT / "ue5" / "Source" / "CatBlaster" / "Private"
if priv.is_dir():
    shutil.copy2(ROOT / "tools" / "wasm" / "catty_kernel.c", priv / "catty_kernel.c")

# index
idx = LIVE / "index.html"
it = idx.read_text(encoding="utf-8", errors="replace")
if "CatTheater.js" not in it:
    it = it.replace(
        '<script src="catty-kernel.js"></script>',
        '<script src="catty-kernel.js"></script>\n    <script src="CatTheater.js"></script>',
    )
    if "CatTheater.js" not in it:
        it = it.replace(
            '<script src="main.js"></script>',
            '<script src="catty-kernel.js"></script>\n    <script src="CatTheater.js"></script>\n    <script src="main.js"></script>',
        )
it = re.sub(r"<title>.*?</title>", "<title>It's Time To Get Catty! v%s</title>" % VER, it, count=1)
idx.write_text(it, encoding="utf-8")

meta = LIVE / "export-metadata.json"
if meta.exists():
    try:
        m = json.loads(meta.read_text(encoding="utf-8"))
        m["version"] = VER
        m["revisionLabel"] = "Catty Theater: multi-tier air, formations, biomes, mini-bosses"
        meta.write_text(json.dumps(m, indent=2), encoding="utf-8")
    except Exception:
        pass

(ROOT / "BATCH_NOTE_v2.30.md").write_text(
    """# Cat Blaster / It's Time To Get Catty — v2.30 Catty Theater (2026-07-22)

**Prior:** 2.20 → **2.30** significant enemy + environment expansion

## Enemies
- Air tiers: **low / mid / elite (bird wings) / heavy**
- **Flight patterns**: dive, zigzag, swoop, hover, sine, rush
- **Formations**: pair, line, vee, diamond, circle (wave-gated)
- Fan-shot mid/heavy; elite faster fire
- **Mini-boss** mid-wave (scaled boss hull, sway + spread)
- Ground mix weights scale with wave

## Environments
- **8 biomes** (Dust Prairie → Neon Ruins): tint, road/river colors, scatter fog
- Terrain density scales with biome
- Biome banner on sector change
- Cycles 4 terrain textures + palette

## Dual-path
`catty_kernel` biome_index / air_tier_unlock / enemy_hp_mult_x100
`CatTheater.js` runtime roster

## Ship
`catblaster-v2_30-itch.zip` / `_FULL.zip`
""",
    encoding="utf-8",
)

# package script refresh names
pkg = (ROOT / "tools" / "package_catblaster_zips.py").read_text(encoding="utf-8")
pkg = pkg.replace("catblaster-v2_20-itch.zip", "catblaster-v2_30-itch.zip")
pkg = pkg.replace("catblaster-v2_20_FULL.zip", "catblaster-v2_30_FULL.zip")
pkg = pkg.replace("BATCH_NOTE_v2.20.md", "BATCH_NOTE_v2.30.md")
(ROOT / "tools" / "package_catblaster_zips.py").write_text(pkg, encoding="utf-8")

print("DONE Catty Theater v2.30")
