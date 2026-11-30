// catty-field.js â€” hull, bells, milk-run haulers, cloud strays, gem bits. v4.86
(function (g) {
    const VERSION = '5.55';
    const HULL_MAX = 10;
    const MEDAL_PAY = [100, 300, 500, 1000, 2000, 4000, 8000, 10000];
    const STRAYS = [
        { name: 'Barn Kit', points: 5000 },
        { name: 'Clock Mouse', points: 8000 },
        { name: 'Yarn Wraith', points: 10000 },
        { name: 'Tin Fish', points: 12000 },
        { name: 'Bell Toad', points: 15000 },
        { name: 'Paper Crane', points: 18000 },
        { name: 'Sock Imp', points: 22000 },
        { name: 'Teapot Wisp', points: 26000 },
        { name: 'Lantern Moth', points: 32000 },
        { name: 'Marble Owl', points: 40000 },
        { name: 'Cinder Pup', points: 50000 },
        { name: 'Glass Finch', points: 62000 },
        { name: 'Velvet Mole', points: 78000 },
        { name: 'Copper Hare', points: 96000 },
        { name: 'Mirror Newt', points: 120000 },
        { name: 'Crown Stoat', points: 150000 }
    ];
    const EGGS = [
        { type: 'W', tier: 2, need: 2, name: 'Whisker Tip', score: 2000 },
        { type: 'H', tier: 3, need: 3, name: 'Bell Seeker', score: 4000 },
        { type: 'S', tier: 3, need: 3, name: 'Tin Shine', score: 3500 },
        { type: 'F', tier: 4, need: 4, name: 'Purr Stitch', score: 4500 },
        { type: 'W', tier: 5, need: 4, name: 'Alley Ribbon', score: 6000 },
        { type: 'F', tier: 8, need: 6, name: 'Parade Bell', score: 15000, hull: 1 }
    ];
    const MILK_SHOTS = [
        { tint: 0xffcc66, n: 2, spread: 0.34, speed: 120, name: 'gold' },
        { tint: 0xff7722, n: 3, spread: 0.28, speed: 150, name: 'ginger' },
        { tint: 0x66eeff, n: 2, spread: 0, speed: 90, name: 'teal', drop: true },
        { tint: 0xff44aa, n: 2, spread: 0.55, speed: 140, name: 'rose' }
    ];

    function pressure(wave) {
        const t = Math.min(1, Math.max(0, ((wave || 1) - 1) / 14));
        const s = t * t * (3 - 2 * t);
        return 0.34 + 0.66 * s;
    }

    // v5.42 heat. Every enemy gun reads these dials, and enemy flight reads the surge.
    // What was wrong before: pressure() levels off at wave 15, so from there on enemy fire stopped
    // getting worse, and inside a sector it never changed at all. Early craft fired every ~3 s.
    //  - waveHeat(wave): across sectors. Keeps climbing gently to wave 51 (rate, bullet speed, aim,
    //    extra pellets per volley).
    //  - surge(scene): inside one sector. 1x when the sector opens, SURGE_MAX (3x) when the
    //    targets-remaining counter reaches zero, held through the boss fight, back to 1x when the
    //    next sector opens. Fire rate and flight tempo both ride this one curve.
    //  - shieldBoost(scene): odds of an S token. Flat for the first half of the sector, then rising
    //    at twice the surge's slope, so it also reaches 3x at the quota and holds through the boss.
    const SURGE_MAX = 3;
    const MIN_SHOT_GAP = 380; // no single gun fires faster than this, whatever the dials say
    const MAX_FLIGHT_SPEED = 900; // px/s per axis: a 3x craft still spends ~2/3 s crossing the 600 px field
    const clamp01 = (v) => Math.min(1, Math.max(0, v || 0));
    function sectorProgress(scene) {
        if (!scene) return 0;
        const need = scene.airTargetsToDefeat || 0;
        const got = scene.airTargetsDefeated || 0;
        if (scene.bossSpawned || (need > 0 && got >= need)) return 1;
        return need > 0 ? clamp01(got / need) : 0;
    }
    function surgeAt(p) { return 1 + (SURGE_MAX - 1) * clamp01(p); }
    function surge(scene) { return surgeAt(sectorProgress(scene)); }
    function shieldBoostAt(p) {
        const q = clamp01(p);
        return q <= 0.5 ? 1 : 1 + 2 * (SURGE_MAX - 1) * (q - 0.5);
    }
    function shieldBoost(scene) { return shieldBoostAt(sectorProgress(scene)); }
    // Gentle on purpose: the sector surge and introduction density multiply on top of it.
    function waveHeat(wave) {
        const w = Math.max(1, wave || 1);
        const steps = Math.min(50, w - 1);
        const speedSteps = Math.min(49, w - 1);
        return {
            rate: 1 + steps * 0.01,                       // x1.00 at wave 1 .. x1.50 at wave 51
            speed: 1 + speedSteps * (3 / 49),             // x1.00 at wave 1 .. x4.00 at wave 50 (linear 4X)
            aim: 1 / (1 + steps * 0.02),                  // spread x1.00 .. x0.50 (tighter aim)
            extra: Math.min(2, Math.floor(steps / 20))    // +1 pellet a volley from wave 21, +2 from 41
        };
    }
    // Bullet budget: a gun holds its shot while the screen already carries this many hostile shots
    // (air and ground). Keeps the surge's busiest moments readable: 42 at wave 1, 80 at 20, 120 cap.
    function shotBudget(wave) { return Math.min(120, 40 + 2 * Math.max(1, wave || 1)); }
    function gunsFree(scene) {
        if (!scene) return true;
        const n = (scene.enemyBullets ? scene.enemyBullets.countActive(true) : 0) +
            (scene.groundTargetBullets ? scene.groundTargetBullets.countActive(true) : 0);
        return n < shotBudget(scene.wave);
    }
    function shotGap(baseMs, scene) {
        const heat = waveHeat(scene && scene.wave);
        return Math.max(MIN_SHOT_GAP, baseMs / (heat.rate * surge(scene)));
    }
    function flightSpeed(v) {
        return Math.max(-MAX_FLIGHT_SPEED, Math.min(MAX_FLIGHT_SPEED, v));
    }
    // Introduction density: new enemies arrive more often as the guns get nastier, at 75% of that
    // rate. Nastiness is the wave heat's fire rate times the sector surge (1x at wave 1's start,
    // 3x at its quota); density = 1 + 0.75 x (nastiness - 1), so 2.5x at wave 1's quota.
    // Air flights, ground units and milk runs all read it; the 18-craft air cap still holds.
    const DENSITY_SHARE = 0.75;
    const MIN_SPAWN_GAP = 260;
    function nastiness(scene) { return waveHeat(scene && scene.wave).rate * surge(scene); }
    function density(scene) { return 1 + DENSITY_SHARE * (nastiness(scene) - 1); }
    function spawnEvery(baseMs, scene) { return Math.max(MIN_SPAWN_GAP, baseMs / density(scene)); }

    function quarterMini(wave) {
        const w = wave || 1;
        return {
            hp: Math.max(2, Math.round((6 + w * 2) / 4)),
            score: Math.round((800 + w * 150) / 4)
        };
    }

    function airBudget(tier, wave) {
        // v5.28: base air HP ×4; quarterMini wave curve unchanged (score path untouched).
        const cap = quarterMini(wave);
        if (tier === 'low') return { hp: 4, score: 10 };
        if (tier === 'mid') return { hp: 8, score: Math.max(30, Math.round(cap.score * 0.22)) };
        if (tier === 'elite') return { hp: Math.min(3, cap.hp) * 4, score: Math.max(60, Math.round(cap.score * 0.45)) };
        if (tier === 'heavy') return { hp: Math.max(3, Math.round(cap.hp * 0.75)) * 4, score: Math.max(100, Math.round(cap.score * 0.85)) };
        return { hp: 4, score: 10 };
    }

    function milkHp(wave) {
        return quarterMini(wave).hp * 4; // v5.28 base ×4; wave curve intact
    }

    function milkPay(streak) {
        return 500 * Math.max(1, streak | 0);
    }

    function medalValue(rank) {
        return MEDAL_PAY[Math.max(0, Math.min(MEDAL_PAY.length - 1, rank | 0))];
    }

    function pct(part, whole) {
        if (!whole) return 0;
        return Math.round(100 * part / whole);
    }

    function repair(hull, shield, amount) {
        return { hull: Math.min(HULL_MAX, Math.max(0, hull) + amount), shield: shield };
    }

    function storeGet(key) {
        try { return localStorage.getItem('catty.' + key); } catch (e) { return null; }
    }

    function storeSet(key, value) {
        try { localStorage.setItem('catty.' + key, value); } catch (e) {}
    }

    function puff(scene, x, y, n) {
        const e = scene.add.particles(x, y, 'red', {
            emitting: false,
            speed: { min: 8, max: 36 },
            scale: { start: 0.35, end: 0 },
            alpha: { start: 0.45, end: 0 },
            lifespan: 420,
            tint: 0x887066,
            frequency: -1
        });
        e.explode(n, x, y);
        scene.time.delayedCall(500, () => e.destroy());
    }

    function buildHullSheet(scene) {
        if (!scene.textures.exists('hero-ship1') || scene.textures.exists('hero-hull-10')) return;
        const img = scene.textures.get('hero-ship1').getSourceImage();
        const w = img.width, h = img.height;
        if (!w || !h) return;
        const src = document.createElement('canvas');
        src.width = w;
        src.height = h;
        const sctx = src.getContext('2d', { willReadFrequently: true });
        sctx.drawImage(img, 0, 0);
        const base = sctx.getImageData(0, 0, w, h);
        const rank = new Float32Array(w * h);
        let hi = 0;
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const i = y * w + x;
                if (base.data[i * 4 + 3] < 24) continue;
                let edge = 0;
                for (let dy = -1; dy <= 1; dy++) {
                    for (let dx = -1; dx <= 1; dx++) {
                        const xx = x + dx, yy = y + dy;
                        if (xx < 0 || yy < 0 || xx >= w || yy >= h || base.data[(yy * w + xx) * 4 + 3] < 24) edge++;
                    }
                }
                const n = ((x * 374761393 + y * 668265263) >>> 0) / 4294967295;
                rank[i] = edge * 0.62 + n * 0.38;
                if (rank[i] > hi) hi = rank[i];
            }
        }
        const total = [];
        for (let i = 0; i < rank.length; i++) if (base.data[i * 4 + 3] >= 24) total.push(rank[i]);
        total.sort((a, b) => a - b);
        for (let d = 0; d <= HULL_MAX; d++) {
            const cut = d === 0 ? -1 : total[Math.min(total.length - 1, Math.floor(total.length * (d / HULL_MAX) * 0.72))] || 0;
            const c = document.createElement('canvas');
            c.width = w;
            c.height = h;
            const ctx = c.getContext('2d');
            const frame = ctx.createImageData(w, h);
            for (let i = 0; i < rank.length; i++) {
                const a = base.data[i * 4 + 3];
                if (a < 24) continue;
                if (rank[i] <= cut) continue;
                let r = base.data[i * 4], gch = base.data[i * 4 + 1], b = base.data[i * 4 + 2];
                const burn = d / HULL_MAX;
                r = Math.min(255, r * (1 - burn * 0.35) + 90 * burn);
                gch = gch * (1 - burn * 0.45);
                b = b * (1 - burn * 0.5);
                if (rank[i] < cut + hi * 0.08) r = Math.min(255, r + 80);
                frame.data[i * 4] = r;
                frame.data[i * 4 + 1] = gch;
                frame.data[i * 4 + 2] = b;
                frame.data[i * 4 + 3] = a;
            }
            ctx.putImageData(frame, 0, 0);
            scene.textures.addCanvas('hero-hull-' + d, c);
        }
    }

    function paintHull(scene) {
        const d = Math.max(0, Math.min(HULL_MAX, HULL_MAX - (scene.hull | 0)));
        if (scene.textures.exists('hero-hull-' + d) && scene.player && scene.player.active) {
            scene.player.setTexture('hero-hull-' + d);
        }
        const bars = scene.hullBars;
        if (!bars) return;
        bars.clear();
        for (let i = 0; i < HULL_MAX; i++) {
            const left = i < scene.hull;
            bars.fillStyle(left ? 0x7dff9a : 0x4a2030, 1);
            // Own row under the targets line (that line ends near y 92).
            bars.fillRect(10 + i * 8, 110, 6, left ? 14 : 6);
        }
        syncSmoke(scene);
    }

    function syncSmoke(scene) {
        const e = scene.hullSmoke;
        if (!e) return;
        const d = HULL_MAX - (scene.hull | 0);
        if (d <= 0) {
            e.stop();
            return;
        }
        e.frequency = Math.max(28, 200 - d * 18);
        if (!e.emitting) e.start();
    }

    function boot(scene) {
        scene.hull = HULL_MAX;
        scene.bellRank = 0;
        scene.bellMiss = 0;
        scene.milkStreak = 0;
        scene.airSeen = scene.airDown = scene.groundSeen = scene.groundDown = 0;
        scene.bellsOut = scene.bellsIn = 0;
        scene.secAirSeen = scene.secAirDown = scene.secGroundSeen = scene.secGroundDown = 0;
        scene.secBellsOut = scene.secBellsIn = 0;
        scene.runAwards = [];
        scene.eggsSeen = {};
        scene._trails = 0;
        scene.medals = scene.physics.add.group();
        scene.gems = scene.physics.add.group();
        scene.strays = scene.physics.add.group();
        buildHullSheet(scene);
        scene.hullBars = scene.add.graphics().setDepth(120).setScrollFactor(0);
        scene.hullSmoke = scene.add.particles(0, 0, 'red', {
            emitting: false,
            speed: { min: 6, max: 28 },
            scale: { start: 0.45, end: 0 },
            alpha: { start: 0.4, end: 0 },
            lifespan: 520,
            frequency: 160,
            tint: 0x998072
        });
        scene.hullSmoke.startFollow(scene.player, 0, 22);
        paintHull(scene);
        scene.physics.add.overlap(scene.player, scene.medals, function (_p, m) { takeMedal(scene, m); });
        scene.physics.add.overlap(scene.player, scene.gems, function (_p, m) { takeGem(scene, m); });
        scene.physics.add.overlap(scene.player, scene.strays, function (_p, m) { takeStray(scene, m); });
        scene.nextCloudAt = scene.time.now + 14000;
        scene.nextMilkAt = scene.time.now + 16000;
    }

    function floatText(scene, x, y, msg, fill) {
        const s = scene.add.text(x, y, msg, {
            fontSize: '14px',
            fill: fill || '#fff6c8',
            fontFamily: "'Press Start 2P'",
            stroke: '#000',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(140);
        scene.tweens.add({
            targets: s, y: y - 36, alpha: 0, duration: 900,
            onComplete: function () { s.destroy(); }
        });
    }

    function dropMedal(scene, x, y) {
        if (!scene.textures.exists('catty-medal')) return;
        if (scene.medals.countActive(true) >= 8) return;
        const rank = scene.bellRank | 0;
        const m = scene.medals.create(x, y, 'catty-medal', Math.min(rank, 7));
        m.setDepth(6).setScale(1).setVelocity(Phaser.Math.Between(-30, 30), 78);
        m.setData('rank', rank);
        m.setData('pay', medalValue(rank));
        scene.bellsOut++;
        scene.secBellsOut++;
    }

    function takeMedal(scene, m) {
        if (!m.active) return;
        const pay = m.getData('pay') || medalValue(0);
        scene.score += pay;
        scene.bellsIn++;
        scene.secBellsIn++;
        scene.bellRank = Math.min(7, (scene.bellRank | 0) + 1);
        scene.bellMiss = 0;
        showMedalPay(scene, m.x, m.y, pay);
        m.destroy();
        scene.updateHighScoreText();
    }

    function missMedal(scene) {
        scene.bellMiss = (scene.bellMiss | 0) + 1;
        scene.bellRank = 0;
    }

    function sprayGems(scene, x, y) {
        if (!scene.textures.exists('catty-gem')) return;
        const id = (scene._gemSet = (scene._gemSet || 0) + 1);
        for (let i = 0; i < 4; i++) {
            const gem = scene.gems.create(x, y, 'catty-gem', i);
            gem.setDepth(6).setScale(1.2);
            gem.setVelocity(Phaser.Math.Between(-90, 90), Phaser.Math.Between(-120, -40));
            gem.setData('set', id);
            gem.setData('pay', 40);
        }
        scene._gemLeft = scene._gemLeft || {};
        scene._gemLeft[id] = 4;
    }

    function takeGem(scene, gem) {
        if (!gem.active) return;
        const id = gem.getData('set');
        scene.score += gem.getData('pay') || 40;
        scene.displayScore(gem.x, gem.y, gem.getData('pay') || 40);
        gem.destroy();
        if (id && scene._gemLeft && scene._gemLeft[id]) {
            scene._gemLeft[id]--;
            if (scene._gemLeft[id] === 0) {
                scene.score += 400;
                floatText(scene, scene.player.x, scene.player.y - 28, 'HAUL 400', '#b8ff9a');
                scene.updateHighScoreText();
            }
        }
    }

    function onAirDown(scene, enemy) {
        const tier = enemy.getData('tierKey');
        const roll = Phaser.Math.Between(1, 100);
        const medal = tier === 'low' ? roll <= 40 : tier === 'mid' ? roll <= 70 : true;
        if (medal) dropMedal(scene, enemy.x, enemy.y);
        if (tier === 'heavy' || tier === 'milkrun') sprayGems(scene, enemy.x, enemy.y);
        maybeTin(scene, enemy.x, enemy.y);
    }

    function maybeTin(scene, x, y) {
        if (scene.powerUps.countActive(true) >= 4) return;
        const roll = Phaser.Math.Between(1, 16);
        if (roll === 1 && scene.hull < HULL_MAX) scene.spawnPowerUp(x, y + 8, 'R');
        else if (roll === 2) scene.spawnPowerUp(x, y + 8, 'P');
    }

    function claimMilk(scene) {
        scene.milkStreak = (scene.milkStreak | 0) + 1;
        return milkPay(scene.milkStreak);
    }

    function skipMilk(scene) {
        if (scene.milkStreak) floatText(scene, scene.player.x, 40, 'RUN BROKEN', '#ffb0a0');
        scene.milkStreak = 0;
    }

    function hurtNote(scene, enemy) {
        if (!enemy || !enemy.active) return;
        const max = enemy.getData('maxHp') || enemy.health;
        if (max <= 1 || enemy.health <= 0 || enemy.health >= max) return;
        puff(scene, enemy.x, enemy.y, enemy.getData('tierKey') === 'milkrun' ? 6 : 3);
        if (enemy.getData('tierKey') === 'milkrun' || enemy.getData('tierKey') === 'heavy') {
            if (enemy.getData('trail') || scene._trails >= 5) return;
            const e = scene.add.particles(0, 0, 'red', {
                emitting: true,
                speed: { min: 4, max: 18 },
                scale: { start: 0.28, end: 0 },
                alpha: { start: 0.4, end: 0 },
                lifespan: 400,
                frequency: 90,
                tint: 0x998072
            });
            e.startFollow(enemy, 0, 6);
            enemy.setData('trail', e);
            scene._trails++;
            enemy.once('destroy', function () {
                e.destroy();
                scene._trails = Math.max(0, scene._trails - 1);
            });
        }
    }

    function spawnMilkFlight(scene) {
        if (!scene.textures.exists('catty-bomber')) return;
        scene.milkFlightOrdnance = 0;
        const variant = Phaser.Math.Between(0, 3);
        const shot = MILK_SHOTS[variant];
        const dir = Math.random() < 0.5 ? 1 : -1;
        const y = 70 + Math.random() * 120;
        const n = 3 + (scene.wave >= 8 ? 1 : 0) + (scene.wave >= 14 ? 1 : 0);
        const hp = milkHp(scene.wave);
        const press = pressure(scene.wave);
        const tempo = surge(scene); // v5.42: haulers late in a sector cross faster
        const speed = flightSpeed((70 + press * 50) * tempo * dir);
        const milkGap = 900 + (1 - press) * 700;
        for (let i = 0; i < n; i++) {
            const x = dir > 0 ? -40 - i * 56 : scene.sys.game.config.width + 40 + i * 56;
            const e = scene.enemies.create(x, y + (i % 2) * 16, 'catty-bomber', variant);
            e.health = hp;
            e.scoreValue = 500;
            e.setData('tierKey', 'milkrun');
            e.setData('maxHp', hp);
            e.setData('milkShot', variant);
            e.setScale(0.62).setDepth(2).setAngle(dir > 0 ? 0 : 180);
            e.setVelocity(speed, 12);
            scene.airSeen++;
            scene.secAirSeen++;
            const timer = scene.time.addEvent({
                delay: shotGap(milkGap, scene),
                loop: true,
                callback: function () {
                    timer.delay = shotGap(milkGap, scene); // v5.42: the sector surge reaches guns already flying
                    if (!g.CATTY_ARCADE.canFire(e, scene.player) || !gunsFree(scene)) return;
                    if (e.x < 10 || e.x > scene.sys.game.config.width - 10) return;
                    fireMilk(scene, e, shot, press);
                }
            });
            e.setData('shootTimer', timer);
            e.on('destroy', function () { timer.remove(); });
        }
        floatText(scene, scene.sys.game.config.width / 2, 28, 'MILK RUN', '#ffe08a');
    }

    function fireMilk(scene, e, shot, press) {
        g.CATTY_BOSSES?.maybeBomberMissile?.(scene, e);
        const spd = shot.speed * (0.62 + 0.5 * press) * waveHeat(scene.wave).speed;
        if (shot.drop) {
            for (let k = 0; k < shot.n; k++) {
                const b = scene.enemyBullets.create(e.x + (k - 0.5) * 16, e.y + 8, 'enemyBullet');
                b.setVelocity((k - 0.5) * 20, spd).setTint(shot.tint).setScale(1.7).setBlendMode(Phaser.BlendModes.ADD);
            }
            return;
        }
        const aim = Phaser.Math.Angle.Between(e.x, e.y, scene.player.x, scene.player.y);
        const slop = (1 - press) * 0.45;
        for (let k = 0; k < shot.n; k++) {
            const off = (k - (shot.n - 1) / 2) * shot.spread + Phaser.Math.FloatBetween(-slop, slop);
            const b = scene.enemyBullets.create(e.x, e.y + 6, 'enemyBullet');
            scene.physics.velocityFromRotation(aim + off, spd, b.body.velocity);
            b.setTint(shot.tint).setScale(1.45).setBlendMode(Phaser.BlendModes.ADD);
        }
    }

    function openCloud(scene) {
        if (scene.cloudBank) return;
        const y = -30;
        const layer = scene.add.graphics().setDepth(52); // up in the weather, above the craft
        const paint = function (yy, alpha) {
            layer.clear();
            layer.fillStyle(0xf4f7fb, alpha);
            layer.fillEllipse(160, yy, 280, 54);
            layer.fillEllipse(420, yy + 16, 340, 64);
            layer.fillEllipse(640, yy - 8, 240, 48);
            layer.fillStyle(0xffffff, alpha * 0.45);
            layer.fillEllipse(200, yy - 6, 160, 28);
        };
        paint(y, 0.28);
        scene.cloudBank = { layer: layer, y: y, charge: 0, spent: false, born: scene.time.now };
    }

    function tickCloud(scene) {
        const bank = scene.cloudBank;
        if (!bank) {
            if (scene.time.now >= (scene.nextCloudAt || 0)) openCloud(scene);
            return;
        }
        bank.y += 1.35; // ground scroll plus weather drift: the bank overtakes the field below
        const alpha = 0.22 + Math.sin(scene.time.now / 400) * 0.04;
        bank.layer.clear();
        // Soft lobe shoulders replace three conspicuous opaque oval stamps.
        for (let i = 0; i < 24; i++) {
            const x = 36 + i * 32, y = bank.y + Math.sin(i * 1.7) * 14;
            bank.layer.fillStyle(0xe7eef6, alpha * 0.22);
            bank.layer.fillEllipse(x, y, 76, 28);
            bank.layer.fillStyle(0xffffff, alpha * 0.16);
            bank.layer.fillEllipse(x - 4, y - 5, 48, 18);
        }
        if (!bank.spent) {
            scene.bullets.getChildren().forEach(function (b) {
                if (!b.active || b.getData('clouded')) return;
                if (Math.abs(b.y - bank.y) < 36 && b.x > 40 && b.x < scene.sys.game.config.width - 40) {
                    b.setData('clouded', true);
                    bank.charge++;
                }
            });
            if (bank.charge >= 10) {
                bank.spent = true;
                hatch(scene, scene.sys.game.config.width / 2, bank.y);
            }
        }
        if (bank.y > scene.sys.game.config.height + 80 || scene.time.now - bank.born > 14000) {
            bank.layer.destroy();
            scene.cloudBank = null;
            scene.nextCloudAt = scene.time.now + 18000 + Math.random() * 14000;
        }
    }

    function hatch(scene, x, y) {
        if (!scene.textures.exists('catty-stray')) return;
        const unlocked = Math.min(15, Math.floor((scene.wave || 1) / 2) + (scene.bellRank | 0));
        const index = Phaser.Math.Between(0, unlocked);
        const info = STRAYS[index];
        const s = scene.strays.create(x, y, 'catty-stray', index);
        s.setDepth(7).setScale(1.3).setVelocity(Phaser.Math.Between(-20, 20), 46);
        s.setData('name', info.name);
        s.setData('pay', info.points);
        floatText(scene, x, y - 16, info.name, '#fff');
    }

    function takeStray(scene, s) {
        if (!s.active) return;
        const pay = s.getData('pay') || 0;
        scene.score += pay;
        scene.displayScore(s.x, s.y, pay);
        g.CATTY_ACHIEVEMENTS.event(scene, 'strays');
        floatText(scene, s.x, s.y - 18, s.getData('name'), '#ffe08a');
        s.destroy();
        scene.updateHighScoreText();
    }

    function tick(scene) {
        scene.medals.getChildren().forEach(function (m) {
            if (m.y > scene.sys.game.config.height + 20) {
                missMedal(scene);
                m.destroy();
            }
        });
        scene.gems.getChildren().forEach(function (gem) {
            if (!gem.active) return;
            const dx = scene.player.x - gem.x, dy = scene.player.y - gem.y;
            if (dx * dx + dy * dy < 90 * 90) {
                gem.setVelocity(gem.body.velocity.x * 0.4 + dx * 0.08, gem.body.velocity.y * 0.4 + dy * 0.08);
            } else gem.setVelocity(gem.body.velocity.x * 0.99, gem.body.velocity.y + 1.4);
            if (gem.y > scene.sys.game.config.height + 24) {
                const id = gem.getData('set');
                if (id && scene._gemLeft) scene._gemLeft[id] = -1;
                gem.destroy();
            }
        });
        scene.strays.getChildren().forEach(function (s) {
            if (s.y > scene.sys.game.config.height + 24) s.destroy();
        });
        tickCloud(scene);
        if (!scene.bossSpawned && scene.wave >= 2 && scene.time.now >= (scene.nextMilkAt || 0)) {
            const live = scene.enemies.getChildren().some(function (e) { return e.getData('tierKey') === 'milkrun'; });
            if (!live) {
                spawnMilkFlight(scene);
                scene.nextMilkAt = scene.time.now + (24000 - pressure(scene.wave) * 8000) / density(scene);
            }
        }
    }

    function eggFor(scene, type, tier) {
        EGGS.forEach(function (egg) {
            if (egg.type !== type || egg.tier !== tier) return;
            if ((scene.bellRank | 0) < egg.need) return;
            if (scene.eggsSeen[egg.name]) return;
            scene.eggsSeen[egg.name] = true;
            scene.score += egg.score;
            if (egg.hull) {
                scene.hull = Math.min(HULL_MAX, scene.hull + egg.hull);
                paintHull(scene);
            }
            floatText(scene, scene.player.x, scene.player.y - 36, egg.name, '#fff3a0');
            scene.displayScore(scene.player.x, scene.player.y - 16, egg.score);
            scene.updateHighScoreText();
        });
    }

    function hiddenPoints(scene, x, y) {
        const pay = 2000 + (scene.wave || 1) * 400;
        scene.score += pay;
        scene.displayScore(x, y, pay);
        floatText(scene, x, y - 16, 'CACHE', '#fff');
        scene.updateHighScoreText();
    }

    function repairHull(scene, x, y) {
        const next = repair(scene.hull, scene.shieldLevel, 4);
        if (next.hull === scene.hull) {
            scene.score += 500;
            scene.displayScore(x, y, 500);
            return;
        }
        scene.hull = next.hull;
        g.CATTY_ACHIEVEMENTS.event(scene, 'repairs');
        paintHull(scene);
        floatText(scene, x, y - 16, 'HULL', '#9dffb0');
    }

    function award(scene, name, pay) {
        scene.score += pay;
        scene.runAwards.push(name);
        floatText(scene, scene.sys.game.config.width / 2, 70, name + ' ' + pay, '#c8f0ff');
        scene.updateHighScoreText();
    }

    function closeSector(scene) {
        if (pct(scene.secAirDown, scene.secAirSeen) >= 75 && scene.secAirSeen >= 6) award(scene, 'CLEAR AIR', 800);
        if (pct(scene.secGroundDown, scene.secGroundSeen) >= 60 && scene.secGroundSeen >= 3) award(scene, 'ROAD SWEPT', 600);
        const bell = pct(scene.secBellsIn, scene.secBellsOut);
        if (bell >= 95 && scene.secBellsOut >= 6) award(scene, 'FULL RUN', 4000);
        else if (bell >= 80 && scene.secBellsOut >= 4) award(scene, 'KEEN BELLS', 1000);
        scene.secAirSeen = scene.secAirDown = scene.secGroundSeen = scene.secGroundDown = 0;
        scene.secBellsOut = scene.secBellsIn = 0;
    }

    function pushBoard(key, value) {
        if (!value) return;
        let rows = [];
        try { rows = JSON.parse(storeGet(key) || '[]'); } catch (e) { rows = []; }
        rows.push(value);
        rows.sort(function (a, b) { return b.pct - a.pct; });
        storeSet(key, JSON.stringify(rows.slice(0, 5)));
    }

    function recordBoards(scene) {
        const stamp = { pct: pct(scene.airDown, scene.airSeen), score: scene.score | 0 };
        if (scene.airSeen >= 4) pushBoard('airBoard', stamp);
        if (scene.groundSeen >= 2) pushBoard('groundBoard', { pct: pct(scene.groundDown, scene.groundSeen), score: scene.score | 0 });
        if (scene.bellsOut >= 3) pushBoard('bellBoard', { pct: pct(scene.bellsIn, scene.bellsOut), score: scene.score | 0 });
    }

    function boardLines() {
        function top(key, label) {
            let rows = [];
            try { rows = JSON.parse(storeGet(key) || '[]'); } catch (e) { rows = []; }
            if (!rows.length) return label + '  --';
            return label + '  ' + rows[0].pct + '%';
        }
        return [top('airBoard', 'AIR BEST'), top('groundBoard', 'GROUND BEST'), top('bellBoard', 'BELLS BEST')];
    }

    function runLine(scene) {
        return 'AIR ' + pct(scene.airDown, scene.airSeen) + '%   GROUND ' +
            pct(scene.groundDown, scene.groundSeen) + '%   BELLS ' + pct(scene.bellsIn, scene.bellsOut) + '%';
    }

    function attractLines() {
        return [
            { text: 'TEN BITES', size: '16px', fill: '#ffd700' },
            { text: 'The ship frays as the bites land.', size: '12px', fill: '#ffffff' },
            { text: 'Smoke means the hull is hurt.', size: '12px', fill: '#ffffff' },
            { text: 'A milk tin patches hull. It never touches a shield.', size: '12px', fill: '#ffffff' },
            { text: 'BELLS', size: '16px', fill: '#ffd700' },
            { text: 'Craft drop bells. Catch a run and each pays more.', size: '12px', fill: '#ffffff' },
            { text: 'Let one fall and the run starts over.', size: '12px', fill: '#ffffff' },
            { text: 'MILK RUN', size: '16px', fill: '#ffd700' },
            { text: 'A line of haulers crosses the sector.', size: '12px', fill: '#ffffff' },
            { text: 'Stop one and the next pays 500 more.', size: '12px', fill: '#ffffff' },
            { text: 'Let one pass and the pay starts over.', size: '12px', fill: '#ffffff' },
            { text: 'WEATHER', size: '16px', fill: '#ffd700' },
            { text: 'Cloud banks roll through. Shoot the thick of one.', size: '12px', fill: '#ffffff' },
            { text: 'Sixteen strays hide there.', size: '12px', fill: '#ffffff' },
            { text: 'A long bell run coaxes the rarer ones.', size: '12px', fill: '#ffffff' },
            { text: 'Weapon tiers remember a bell run.', size: '12px', fill: '#ffffff' }
        ];
    }

    // Gun cadence. A press farther apart than SEMI_GAP is one shot.
    // Faster presses pay shots-per-press = (SEMI_GAP/dt)^exponent, steeper than 1:1.
    // Rapid Fire 0..8 raises the exponent. A hold, after a short grace, streams;
    // the stream gap tightens the same way, and only the high rungs add pellets.
    const SEMI_GAP = 330;
    const HOLD_GRACE = 150;

    function clampLevel(level) {
        let lv = level | 0;
        if (lv < 0) lv = 0;
        if (lv > 8) lv = 8;
        return lv;
    }

    function gunExponent(level) {
        return 1.45 + clampLevel(level) * 0.12;
    }

    function shotsForGap(dt, level) {
        const lv = clampLevel(level);
        if (!(dt > 0) || dt >= SEMI_GAP) return 1;
        const ratio = SEMI_GAP / Math.max(42, dt);
        let n = Math.round(Math.pow(ratio, gunExponent(lv)));
        const cap = 3 + lv;
        if (n < 1) n = 1;
        if (n > cap) n = cap;
        return n;
    }

    function streamGap(heldMs, level) {
        const lv = clampLevel(level);
        const start = 120;
        const floor = 78 - lv * 4;
        const exp = gunExponent(lv) - 1;
        let g = start / Math.pow(1 + Math.max(0, heldMs) / 520, exp);
        if (g < floor) g = floor;
        if (g > start) g = start;
        return g;
    }

    function streamPellets(gap, level) {
        const lv = clampLevel(level);
        if (lv >= 8) return 3;
        if (lv >= 5) return 2;
        return 1;
    }

    // Thousands marks, so a haul of 1500 reads 1,500 and a bell of 5000 stays 5000.
    function haulText(pay) {
        const s = String(Math.max(0, pay | 0));
        let out = '';
        for (let i = 0; i < s.length; i++) {
            if (i > 0 && (s.length - i) % 3 === 0) out += ',';
            out += s.charAt(i);
        }
        return out;
    }

    // Bell pay uses the intaglio numeral sheet. Other scores keep the ordinary face.
    function showMedalPay(scene, x, y, pay) {
        const text = String(pay);
        if (!scene.cache || !scene.cache.bitmapFont || !scene.cache.bitmapFont.exists('catty-intaglio')) {
            scene.displayScore(x, y, pay);
            return;
        }
        const font = scene.textures.get('catty-intaglio');
        if (font && font.setFilter) font.setFilter(0);
        const label = scene.add.bitmapText(0, 0, 'catty-intaglio', text, 32).setOrigin(0.5);
        if (!label.width) {
            label.destroy();
            scene.displayScore(x, y, pay);
            return;
        }
        const plate = scene.add.graphics();
        const w = label.width + 14;
        const h = label.height + 10;
        plate.fillStyle(0x141210, 0.94);
        plate.fillRoundedRect(-w / 2, -h / 2, w, h, 3);
        plate.lineStyle(1, 0xc8c2b4, 0.9);
        plate.strokeRoundedRect(-w / 2, -h / 2, w, h, 3);
        const root = scene.add.container(x, y, [plate, label]).setDepth(100);
        scene.tweens.add({
            targets: root,
            y: y - 48,
            alpha: 0,
            duration: 1000,
            ease: 'Power1',
            onComplete: function () { root.destroy(); }
        });
    }

    // Haul pay uses the ruled numeral sheet. The plate is light so the shadow and the lines read.
    function showHaulPay(scene, x, y, pay) {
        const text = haulText(pay);
        if (!scene.cache || !scene.cache.bitmapFont || !scene.cache.bitmapFont.exists('catty-ruled')) {
            scene.displayScore(x, y, pay);
            return;
        }
        const font = scene.textures.get('catty-ruled');
        if (font && font.setFilter) font.setFilter(0);
        const label = scene.add.bitmapText(0, 0, 'catty-ruled', text, 40).setOrigin(0.5);
        if (!label.width) {
            label.destroy();
            scene.displayScore(x, y, pay);
            return;
        }
        const plate = scene.add.graphics();
        const w = label.width + 14;
        const h = label.height + 10;
        plate.fillStyle(0xE6DCC8, 0.96);
        plate.fillRoundedRect(-w / 2, -h / 2, w, h, 3);
        plate.lineStyle(1, 0x2C261F, 0.9);
        plate.strokeRoundedRect(-w / 2, -h / 2, w, h, 3);
        const root = scene.add.container(x, y, [plate, label]).setDepth(100);
        scene.tweens.add({
            targets: root,
            y: y - 48,
            alpha: 0,
            duration: 1000,
            ease: 'Power1',
            onComplete: function () { root.destroy(); }
        });
    }

    function selfCheck() {
        const err = [];
        if (!(pressure(1) < 0.5 && pressure(1) < pressure(8) && pressure(8) <= pressure(16))) err.push('pressure');
        const low = airBudget('low', 6);
        const heavy = airBudget('heavy', 8);
        if (low.hp !== 4 || low.score >= airBudget('mid', 6).score) err.push('ladder');
        if (heavy.hp > milkHp(8)) err.push('heavy above milk');
        if (milkPay(1) !== 500 || milkPay(2) !== 1000 || milkPay(4) !== 2000) err.push('milk pay');
        if (haulText(500) !== '500' || haulText(1500) !== '1,500' || haulText(10000) !== '10,000') err.push('haul text');
        if (!(medalValue(0) < medalValue(3) && medalValue(7) === 10000)) err.push('medal');
        const fixed = repair(6, 4, 4);
        if (fixed.hull !== 10 || fixed.shield !== 4) err.push('repair');
        const full = repair(10, 2, 4);
        if (full.hull !== 10 || full.shield !== 2) err.push('repair full');
        if (STRAYS.length !== 16 || STRAYS[15].points <= STRAYS[0].points) err.push('strays');
        if (pct(8, 10) !== 80 || pct(0, 0) !== 0) err.push('pct');
        if (quarterMini(1).hp < 2 || milkHp(1) < 8) err.push('quarter');
        if (shotsForGap(500, 0) !== 1 || shotsForGap(500, 8) !== 1) err.push('semi');
        const tap = shotsForGap(200, 0);
        const faster = shotsForGap(140, 0);
        if (!(tap > 1 && faster > tap && (faster / tap) > (200 / 140))) err.push('geometric');
        if (!(shotsForGap(160, 8) > shotsForGap(160, 0))) err.push('F steepens');
        if (!(streamGap(0, 0) < 200 && streamGap(900, 0) < streamGap(0, 0) && streamGap(900, 0) < 120)) err.push('stream');
        if (!(streamGap(900, 8) < streamGap(900, 0))) err.push('stream F');
        if (streamPellets(80, 0) !== 1 || !(streamPellets(80, 8) > 1)) err.push('pellets');
        // v5.42 heat curves
        const at = (got, need, boss) => ({ airTargetsDefeated: got, airTargetsToDefeat: need, bossSpawned: !!boss, wave: 1 });
        if (surge(at(0, 200)) !== 1 || surge(at(200, 200)) !== SURGE_MAX || surge(at(0, 200, true)) !== SURGE_MAX) err.push('surge ends');
        if (Math.abs(surge(at(100, 200)) - 2) > 1e-9) err.push('surge linear');
        if (shieldBoost(at(100, 200)) !== 1 || shieldBoost(at(60, 200)) !== 1) err.push('shield flat first half');
        if (Math.abs(shieldBoost(at(150, 200)) - 2) > 1e-9 || shieldBoost(at(200, 200)) !== SURGE_MAX ||
            shieldBoost(at(10, 200, true)) !== SURGE_MAX) err.push('shield ramp');
        // slope: shield climbs twice as fast as the surge over the second half
        const dS = surge(at(180, 200)) - surge(at(120, 200));
        const dB = shieldBoost(at(180, 200)) - shieldBoost(at(120, 200));
        if (Math.abs(dB - 2 * dS) > 1e-9) err.push('shield slope');
        const h1 = waveHeat(1), h16 = waveHeat(16), h50 = waveHeat(50), h51 = waveHeat(51), h99 = waveHeat(99);
        if (h1.rate !== 1 || h1.speed !== 1 || h1.aim !== 1 || h1.extra !== 0) err.push('heat wave 1');
        if (!(h16.rate > h1.rate && h51.rate > h16.rate && h99.rate === h51.rate)) err.push('heat climbs past 15');
        if (Math.abs(h50.speed - 4.0) > 1e-9) err.push('heat speed 4x');
        if (!(h51.aim < h16.aim && h51.extra === 2 && waveHeat(20).extra === 0 && waveHeat(21).extra === 1)) err.push('heat nastier');
        if (h51.rate !== 1.5 || shotBudget(1) !== 42 || shotBudget(60) !== 120) err.push('heat gentle / budget');
        const busy = { wave: 1, enemyBullets: { countActive: () => 30 }, groundTargetBullets: { countActive: () => 12 } };
        if (gunsFree(busy) || !gunsFree({ wave: 1, enemyBullets: { countActive: () => 41 } })) err.push('guns free');
        if (shotGap(2400, at(0, 200)) !== 2400 || Math.abs(shotGap(2400, at(200, 200)) - 800) > 1e-9) err.push('gap triples');
        if (shotGap(300, at(200, 200)) !== MIN_SHOT_GAP) err.push('gap floor');
        if (flightSpeed(9999) !== MAX_FLIGHT_SPEED || flightSpeed(-9999) !== -MAX_FLIGHT_SPEED) err.push('flight cap');
        // density grows at 75% of the nastiness slope, inside a sector and across sectors
        if (density(at(0, 200)) !== 1 || Math.abs(density(at(200, 200)) - 2.5) > 1e-9) err.push('density ends');
        const dN = nastiness(at(160, 200)) - nastiness(at(40, 200));
        const dD = density(at(160, 200)) - density(at(40, 200));
        if (Math.abs(dD - DENSITY_SHARE * dN) > 1e-9) err.push('density slope');
        const late = { airTargetsDefeated: 0, airTargetsToDefeat: 200, wave: 31 };
        if (Math.abs((density(late) - 1) - DENSITY_SHARE * (nastiness(late) - 1)) > 1e-9 || !(density(late) > 1)) err.push('density across waves');
        if (spawnEvery(1700, at(0, 200)) !== 1700 || spawnEvery(100, at(200, 200)) !== MIN_SPAWN_GAP) err.push('spawn gap');
        return err;
    }

    g.CATTY_FIELD = {
        VERSION: VERSION,
        HULL_MAX: HULL_MAX,
        floatText: floatText,
        pressure: pressure,
        SURGE_MAX: SURGE_MAX,
        MIN_SHOT_GAP: MIN_SHOT_GAP,
        MAX_FLIGHT_SPEED: MAX_FLIGHT_SPEED,
        sectorProgress: sectorProgress,
        surge: surge,
        surgeAt: surgeAt,
        shieldBoost: shieldBoost,
        shieldBoostAt: shieldBoostAt,
        waveHeat: waveHeat,
        shotBudget: shotBudget,
        gunsFree: gunsFree,
        shotGap: shotGap,
        flightSpeed: flightSpeed,
        DENSITY_SHARE: DENSITY_SHARE,
        MIN_SPAWN_GAP: MIN_SPAWN_GAP,
        nastiness: nastiness,
        density: density,
        spawnEvery: spawnEvery,
        airBudget: airBudget,
        milkHp: milkHp,
        milkPay: milkPay,
        boot: boot,
        paintHull: paintHull,
        tick: tick,
        onAirDown: onAirDown,
        hurtNote: hurtNote,
        claimMilk: claimMilk,
        skipMilk: skipMilk,
        eggFor: eggFor,
        hiddenPoints: hiddenPoints,
        repairHull: repairHull,
        closeSector: closeSector,
        recordBoards: recordBoards,
        boardLines: boardLines,
        runLine: runLine,
        attractLines: attractLines,
        selfCheck: selfCheck,
        STRAYS: STRAYS,
        SEMI_GAP: SEMI_GAP,
        HOLD_GRACE: HOLD_GRACE,
        shotsForGap: shotsForGap,
        streamGap: streamGap,
        streamPellets: streamPellets,
        showMedalPay: showMedalPay,
        haulText: haulText,
        showHaulPay: showHaulPay
    };
})(typeof window !== 'undefined' ? window : globalThis);
