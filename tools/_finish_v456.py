"""Exact-match recovery graft; original v4.40 source is in docs/recovery/."""
from pathlib import Path

def edit(name, old, new):
    path = Path(name)
    text = path.read_text(encoding='utf-8')
    if text.count(old) != 1:
        raise SystemExit(f'Expected one anchor in {name}: {old[:90]!r} ({text.count(old)})')
    path.write_text(text.replace(old, new), encoding='utf-8', newline='\n')

edit('live/index.html', '<script src="catty-field.js"></script>', '<script src="catty-field.js"></script>\n        <script src="catty-arcade.js"></script>')
edit('live/main.js', '        this.updateTargetScores();\n    }\n    updateTargetScores()', '        this.updateTargetScores();\n        window.CATTY_ARCADE.boot(this);\n    }\n    updateTargetScores()')
edit('live/main.js', '''        if (this.cursorKeys.up.isDown) this.player.y -= 5;
        if (this.cursorKeys.down.isDown) this.player.y += 5;
        if (this.cursorKeys.left.isDown) this.player.x -= 5;
        if (this.cursorKeys.right.isDown) this.player.x += 5;''', '''        const move = window.CATTY_ARCADE.movement(this.cursorKeys.left.isDown,
            this.cursorKeys.right.isDown, this.cursorKeys.up.isDown, this.cursorKeys.down.isDown,
            this.arcadeFocus?.isDown);
        this.player.x = Phaser.Math.Clamp(this.player.x + move.x, 20, 780);
        this.player.y = Phaser.Math.Clamp(this.player.y + move.y, 100, 570);''')
edit('live/main.js', '        if (Phaser.Math.Between(0, 1000) > Math.round(999 - open * 7)) this.spawnAirTarget();', '''        if (this.arcadeState && this.time.now >= this.arcadeState.nextFlight &&
            this.enemies.countActive(true) < 18) {
            this.spawnAirTarget();
            this.arcadeState.nextFlight = this.time.now + window.CATTY_ARCADE.spawnGap(this.wave, this.bossSpawned);
        }''')
edit('live/main.js', '''        this.enemyBullets.getChildren().forEach(b => {
            if (b.y > this.sys.game.config.height) b.destroy();
        });''', '''        this.enemyBullets.getChildren().forEach(b => {
            if (b.y > 670 || b.y < -100 || b.x < -70 || b.x > 870) b.destroy();
        });''')
edit('live/main.js', '    // Update player shield visuals\n', '    // Update player shield visuals\n') if False else None
edit('live/main.js', '''                this.nextRepairAt = t + Math.max(4000, 12000 / repairers.length);
            }
        }
    }
    // Update player shield visuals''', '''                this.nextRepairAt = t + Math.max(4000, 12000 / repairers.length);
            }
        }
        window.CATTY_ARCADE.tick(this);
    }
    // Update player shield visuals''')
edit('live/main.js', '    shootBossBullet() {\n        if (!this.boss.visible) return;', '    shootBossBullet() {\n        return window.CATTY_ARCADE.bossFire(this);\n    }\n    legacyBossBulletPattern() {\n        if (!this.boss.visible) return;')
edit('live/main.js', '                    this.boss.speed = 5 + this.bossRespawnCount;', "                    this.boss.setData('fullHealth', this.boss.health).setData('arcadeBeat', 0);\n                    this.boss.speed = 5 + this.bossRespawnCount;")
edit('live/main.js', "                this.bossShootTimer?.destroy();", "                this.bossShootTimer?.destroy();\n                window.CATTY_ARCADE.cancelBullets(this);")
edit('live/main.js', '''        const fullScale = 0.5 + this.wave * 0.05;''', '''        const fullScale = Math.min(1.1, 0.5 + this.wave * 0.03);''')
edit('live/main.js', "        window.CATTY_FIELD?.hurtNote(this, e);", "        window.CATTY_FIELD?.hurtNote(this, e);\n        window.CATTY_ARCADE.impact(this, e.x, e.y, e.health <= 0);")
edit('live/main.js', '        g.health--;\n        if (g.health <= 0)', '        g.health--;\n        window.CATTY_ARCADE.impact(this, g.x, g.y, g.health <= 0);\n        if (g.health <= 0)')
edit('live/main.js', '''        return {
            setLevel: nl => {''', '''        return {
            container: c,
            setLevel: nl => {''')
edit('live/main.js', '''                    this.player && this.player.active &&
                    !(pattern === 'rear' && e.y > this.player.y))''', '''                    this.player && this.player.active && window.CATTY_ARCADE.canFire(e, this.player) &&
                    !(pattern === 'rear' && e.y > this.player.y))''')
edit('live/main.js', '''                        if (!e.active || !this.player || !this.player.active) return;
                        const b3''', '''                        if (!window.CATTY_ARCADE.canFire(e, this.player)) return;
                        const b3''')
edit('live/main.js', '''                    if (!(g.active && this.player && this.player.active)) return;''', '''                    if (!window.CATTY_ARCADE.canFire(g, this.player)) return;''')
edit('live/main.js', '''                if (!e.active || !this.player || !this.player.active) return;
                for (let i = -2;''', '''                if (!window.CATTY_ARCADE.canFire(e, this.player)) return;
                for (let i = -2;''')
edit('live/main.js', '''        } else if (this.focusHeld) {
            this.focusHeld = false;''', '''        } else if (this.focusHeld && (!this.manualPaused || why === 'manual')) {
            this.focusHeld = false;''')
edit('live/main.js', "        'M: Change Music', 'ESC: End/Close Help'", "        'Shift: Precision Flight', 'P: Pause/Resume', 'V: Mute/Unmute', 'M: Change Music', 'ESC: End/Close Help'")
edit('live/main.js', 'const y = 105 + row * 28;', 'const y = 92 + row * 22;')
edit('live/main.js', '''            .concat(window.CATTY_TERRAIN?.selfCheck?.() || [])''', '''            .concat(window.CATTY_TERRAIN?.selfCheck?.() || [])
            .concat(window.CATTY_ARCADE?.selfCheck?.() || [])''')

# Natural aerial base in every early sector; original terrain sheets survive
# as a subtle late-world detail layer rather than replacing photographs.
edit('live/catty-marches.js', '''      const useSheet = (b.index % 3 === 2);
      const baseImg = (useSheet && sheetImage(scene, b.index)) || (plate && plate.img);''', '''      const useSheet = !plate && !!sheetImage(scene, b.index);
      const baseImg = (plate && plate.img) || sheetImage(scene, b.index);''')
edit('live/catty-marches.js', '''        tint: b.tint, road: b.road, river: b.river,
      }));''', '''        tint: b.tint, road: b.road, river: b.river,
        detail: earthOf(b.index) < 0.5 ? sheetImage(scene, b.index) : null,
      }));''')
edit('live/catty-terrain.js', 'const riverW = riverPts.map((p, i) => wBase * (0.58 + 0.85 * Math.abs(Math.sin(i * 0.35 + wPh))));', 'const riverW = riverPts.map(p => wBase * (0.86 + 0.22 * Math.sin(p[1] / H * Math.PI * 6 + wPh)));')
edit('live/catty-terrain.js', '''    for (let i = 1; i < pts.length; i++) {
      ctx.beginPath();
      ctx.lineWidth = Array.isArray(widths) ? widths[i] : widths;
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke();
    }''', '''    if (Array.isArray(widths)) {
      // A single bank ribbon has no overlapping round-cap beads at sample joins.
      const edge = side => pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        const length = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]));
        const radius = (widths[i] || widths[0]) * 0.5 * side;
        return [p[0] - (b[1] - a[1]) / length * radius, p[1] + (b[0] - a[0]) / length * radius];
      });
      const bank = edge(1).concat(edge(-1).reverse());
      ctx.fillStyle = color; ctx.beginPath();
      bank.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath(); ctx.fill();
    } else {
      ctx.lineWidth = widths; ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.stroke();
    }''')
edit('live/catty-terrain.js', 'const bands = 4, bh = H / bands;', 'const bands = 1, bh = H / bands;')
edit('live/catty-terrain.js', 'const coverA = img ? (0.13 + alienK * 0.3) : 0.5;', 'const coverA = img ? (0.035 + alienK * 0.22) : 0.5;')
edit('live/catty-terrain.js', "const water = skin ? skin.water : (opts.river != null ? css(opts.river) : '#2f78c8');", "const water = opts.river === 0xFF4500 ? '#a04c26' : skin ? skin.water : '#526f72';")
edit('live/catty-terrain.js', "ctx.save(); ctx.globalAlpha = 0.4;", "ctx.save(); ctx.globalAlpha = 0.12;")
edit('live/catty-terrain.js', "ctx.fillStyle = lava ? '#7a2c10' : '#d8c690';", "ctx.fillStyle = lava ? '#7a2c10' : '#9d9475';")
edit('live/catty-terrain.js', 'main.points[i][1], 7, 13, 0, 0, 6.3', 'main.points[i][1], 3, 7, 0, 0, 6.3')
edit('live/catty-terrain.js', "'rgba(238,220,150,0.75)'", "'rgba(214,208,182,0.45)'")
edit('live/catty-terrain.js', '''    // Deep sectors only: alien wash''', '''    // Small farms at road turnouts: muted roofs and shadows supply scale.
    // Reject water sites using the same paths that boats follow.
    if (earth > 0.5) wrapped(ctx, H, () => {
      const road = spec.roads[0];
      for (let s = 190; s < road.total; s += 340 + rnd() * 170) {
        const at = pointAt(road, s, false), side = rnd() < 0.5 ? -1 : 1;
        const x = at.x + Math.cos(at.angle) * 32 * side;
        const y = at.y - Math.sin(at.angle) * 32 * side;
        if (spec.rivers.some(rv => nearestS(rv, x, y).dist < 44)) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(at.angle - Math.PI / 2);
        for (let i = 0; i < 3; i++) {
          const px = (i - 1) * 12, py = i % 2 * 10;
          ctx.fillStyle = 'rgba(22,29,20,0.4)'; ctx.fillRect(px + 3, py + 4, 10, 8);
          ctx.fillStyle = '#9e947d'; ctx.fillRect(px, py, 10, 8);
          ctx.fillStyle = '#746b5e'; ctx.fillRect(px, py, 5, 8);
          ctx.fillStyle = '#d0bf9e'; ctx.fillRect(px, py, 10, 1);
        }
        ctx.restore();
      }
    });
    if (opts.detail && opts.detail.width) {
      ctx.save(); ctx.globalAlpha = 0.08;
      ctx.drawImage(opts.detail, 0, 0, W, H); ctx.restore();
    }
    // Deep sectors only: alien wash''')
edit('live/catty-terrain.js', '''    // Lift only as much as this ground needs''', '''    // Close the entire painted wrap, including road shoulders and decorations.
    // Blend opposite edge neighbourhoods toward their common boundary colour.
    // Merely pasting the first 320 rows at the bottom leaves a 320-row jump.
    try {
      const band = 64, top = ctx.getImageData(0, 0, W, band);
      const bottom = ctx.getImageData(0, H - band, W, band);
      for (let y = 0; y < band; y++) {
        const weight = (1 - y / (band - 1)) ** 2;
        for (let x = 0; x < W; x++) for (let ch = 0; ch < 3; ch++) {
          const ti = (y * W + x) * 4 + ch, bi = ((band - 1 - y) * W + x) * 4 + ch;
          const edge = (top.data[x * 4 + ch] + bottom.data[((band - 1) * W + x) * 4 + ch]) * 0.5;
          top.data[ti] += (edge - top.data[ti]) * weight;
          bottom.data[bi] += (edge - bottom.data[bi]) * weight;
        }
      }
      ctx.putImageData(top, 0, 0); ctx.putImageData(bottom, 0, H - band);
    } catch (_) { /* restricted canvas retains its original base */ }
    // Lift only as much as this ground needs''')

# Scope recurring timers to their owner. Otherwise offscreen works retain
# closures for an entire long run even though their callbacks do no work.
edit('live/main.js', '''            this.time.addEvent({
                delay: shotDelay,''', '''            const groundShotTimer = this.time.addEvent({
                delay: shotDelay,''')
edit('live/main.js', '''            });
        }
    }
    // Handle bullet hitting ground target''', '''            });
            g.once('destroy', () => groundShotTimer.remove());
        }
    }
    // Handle bullet hitting ground target''')

edit('live/catty-field.js', '''                    if (!e.active || !scene.player || !scene.player.active) return;''', '''                    if (!g.CATTY_ARCADE.canFire(e, scene.player)) return;''')
edit('live/catty-field.js', '''        bank.layer.fillStyle(0xe7eef6, alpha);
        bank.layer.fillEllipse(180, bank.y, 300, 58);
        bank.layer.fillEllipse(430, bank.y + 18, 360, 70);
        bank.layer.fillEllipse(650, bank.y - 6, 250, 50);''', '''        // Soft lobe shoulders replace three conspicuous opaque oval stamps.
        for (let i = 0; i < 24; i++) {
            const x = 36 + i * 32, y = bank.y + Math.sin(i * 1.7) * 14;
            bank.layer.fillStyle(0xe7eef6, alpha * 0.22);
            bank.layer.fillEllipse(x, y, 76, 28);
            bank.layer.fillStyle(0xffffff, alpha * 0.16);
            bank.layer.fillEllipse(x - 4, y - 5, 48, 18);
        }''')
print('GRAFT APPLIED')
