// Catty v5.55: combat presentation + Wingcat Option HUD (W/H/O/D/S/F).

// Original canvas art, no borrowed game graphics. The existing scoring, hull,

// music, bells and weapon ladders remain the rules of the run.

// v5.29: mounts additive CATTY_TOUCH chrome on touch/coarse devices only (desktop HUD unchanged).

(function (g) {

  const VERSION = '5.55';

  const HITBOX = 10;

  // Six compact rotating glyphs: Wide, Homing, Option, Defense, Shield, Fire-rate.

  // 'D' (not 'A'): achievements gallery already owns keyboard A.

  const HUD_LETTERS = ['W', 'H', 'O', 'D', 'S', 'F'];

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  const canFire = (source, player) => !!(source && player && source.active && player.active &&

    !source.scene?.waitingForSector && !source.scene?.gameOver &&

    source.y > 12 && source.y < player.y - 28 && Math.hypot(source.x - player.x, source.y - player.y) > 86);

  const spawnGap = (wave, boss) => boss ? 2100 : Math.max(720, 1700 - Math.min(wave - 1, 20) * 40);

  function movement(left, right, up, down, focus) {

    const dx = Number(right) - Number(left), dy = Number(down) - Number(up);

    const scale = (focus ? 2.2 : 5) / Math.max(1, Math.hypot(dx, dy));

    return { x: dx * scale, y: dy * scale };

  }

  function texture(scene, key, width, height, draw) {

    if (scene.textures.exists(key)) return;

    const t = scene.textures.createCanvas(key, width, height);

    draw(t.getContext()); t.refresh();

  }

  function buildArt(scene) {

    texture(scene, 'arcade-hostile', 20, 20, c => {

      c.fillStyle = '#181529'; c.beginPath(); c.arc(10, 10, 8, 0, Math.PI * 2); c.fill();

      c.fillStyle = '#ff4b85'; c.beginPath(); c.arc(10, 10, 6.5, 0, Math.PI * 2); c.fill();

      c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(9, 9, 3.3, 0, Math.PI * 2); c.fill();

    });

    texture(scene, 'arcade-lance', 12, 30, c => {

      c.fillStyle = '#132839'; c.fillRect(2, 0, 8, 29);

      c.fillStyle = '#64e9ff'; c.fillRect(3, 1, 6, 26);

      c.fillStyle = '#f5ffff'; c.fillRect(5, 1, 2, 23);

    });

    texture(scene, 'arcade-flash', 32, 32, c => {

      const r = c.createRadialGradient(16, 16, 0, 16, 16, 16);

      r.addColorStop(0, '#fffbe8'); r.addColorStop(0.22, '#ffe18a');

      r.addColorStop(0.55, '#ff9d3288'); r.addColorStop(1, '#ff650000');

      c.fillStyle = r; c.fillRect(0, 0, 32, 32);

    });

  }

  function boot(scene) {

    buildArt(scene);

    scene.arcadeState = { nextFlight: scene.time.now + 650, impacts: 0, cancelled: 0, shotsDressed: 0 };

    scene.player.setPosition(400, 470).setDisplaySize(40, 64).setDepth(4);

    // Body dimensions are in texture pixels; divide by scale to get the same

    // ten-pixel core even when the damage system swaps the visible hull frame.

    fitCore(scene);

    scene.catHead.setDisplaySize(16, 18).setDepth(5);

    scene.arcadeCore = scene.add.graphics().setDepth(62);

    scene.arcadeHud = scene.add.graphics().setDepth(148);

    scene.arcadeBoss = scene.add.graphics().setDepth(110);

    g.CATTY_WEAPONS?.boot(scene);

    g.CATTY_OPTIONS?.boot(scene);

    // W, H, O, D, S, F across x = 548..738 (38 px pitch) so six rotating glyphs never clip.

    scene.arcadeIndicators = HUD_LETTERS.map((type, i) =>

      scene.createPowerUpIndicator(548 + i * 38, 52, type, true));

    g.CATTY_ACHIEVEMENTS.begin(scene);

    g.CATTY_BOSSES.boot(scene);

    scene.arcadeBossLabel = scene.add.text(400, 88, '', {

      fontFamily: "'Press Start 2P'", fontSize: '9px', color: '#ffdf96', stroke: '#101320', strokeThickness: 3

    }).setOrigin(0.5).setDepth(122);

    scene.arcadeFocus = scene.input.keyboard.addKey('SHIFT');

    const onPause = () => {

      if (scene.gameOver || scene.commandReferenceScreen || scene._adHold || document.hidden) return;

      scene.manualPaused = !scene.manualPaused;

      scene.holdForFocus(scene.manualPaused, 'manual');

      if (scene.manualPaused) g.CattyMusic.pauseForAd(); else g.CattyMusic.resumeForAd();

    };

    const onMute = () => g.CattyMusic.setMuted(!g.CattyMusic.isMuted());

    // A paused Scene stops its KeyboardPlugin. Window input remains able to

    // unpause it; using the scene's own key handler would strand the player.

    const onKey = event => {

      if (event.repeat || !scene.sys.isActive() && !scene.sys.isPaused()) return;

      if (event.key.toLowerCase() === 'p') onPause();

      if (event.key.toLowerCase() === 'v') onMute();

    };

    g.addEventListener('keydown', onKey);

    // Additive mobile chrome only — never created on mouse-only desktop (CATTY_TOUCH.device false).

    g.CATTY_TOUCH?.mountChrome?.(scene, {

      onPause,

      onMute,

      onMusic: () => {

        if (scene.bossSpawned) scene.playRandomBossMusic?.();

        else scene.playRandomBackgroundMusic?.();

      },

      onForm: () => g.CATTY_OPTIONS?.cycleFormation?.(scene, 1),

      onAch: () => g.CATTY_ACHIEVEMENTS?.showGallery?.(scene),

      onHelp: () => scene.toggleCommandReference?.(),

      onEnd: () => {

        if (scene.commandReferenceScreen) scene.toggleCommandReference?.();

        else scene.endGame?.();

      },

    });

    scene.events.once('shutdown', () => {

      g.removeEventListener('keydown', onKey);

      g.CattyMusic.resumeForAd();

      g.CATTY_TOUCH?.destroyChrome?.();

    });

  }

  function fitCore(scene) {

    const p = scene.player, sx = Math.abs(p.scaleX), sy = Math.abs(p.scaleY);

    p.body.setSize(HITBOX / sx, HITBOX / sy, false);

    p.body.setOffset(p.width / 2 - HITBOX / sx / 2, p.height / 2 - HITBOX / sy / 2);

  }

  function dressShot(b) {

    if (!b.active || b.getData('arcadeShot') || b.getData('bossMissile')) return;

    b.setData('arcadeShot', true);

    // Normal blending plus a dark outline stays visible over cloud and snow.

    // A six-pixel hit core sits inside a thirteen-pixel visible pellet.

    b.setTexture('arcade-hostile').setScale(b.getData('mine') ? 0.9 : 0.65)

      .setDepth(64).setAlpha(1).clearTint().setBlendMode(0);

    b.body.setCircle(4.6, 5.4, 5.4);

  }

  function impact(scene, x, y, large) {

    if (!scene.arcadeState || scene.arcadeState.impacts >= 18) return;

    scene.arcadeState.impacts++;

    const flash = scene.add.image(x, y, 'arcade-flash').setDepth(8).setScale(large ? 1.8 : 0.75);

    scene.tweens.add({ targets: flash, scale: large ? 3.2 : 1.3, alpha: 0, duration: 180,

      onComplete: () => { flash.destroy(); scene.arcadeState.impacts--; } });

  }

  function cancelBullets(scene) {

    let n = 0;

    for (const group of [scene.enemyBullets, scene.groundTargetBullets, scene.bossBullets]) {

      for (const b of group.getChildren().slice()) { if (b.active) { impact(scene, b.x, b.y, false); b.destroy(); n++; } }

    }

    n += g.CATTY_BOSSES?.clearBossOrdnance?.(scene, false) || 0;

    scene.arcadeState.cancelled += n;

  }

  function bossFire(scene) {

    const boss = scene.boss;

    if (!boss?.active || !boss.visible || !canFire(boss, scene.player)) return;

    const fraction = boss.health / Math.max(1, boss.getData('fullHealth') || boss.health);

    const phase = fraction > 0.66 ? 0 : fraction > 0.33 ? 1 : 2;

    const beat = (boss.getData('arcadeBeat') || 0) + 1;

    boss.setData('arcadeBeat', beat);

    const n = Math.min(13, 3 + Math.floor(scene.wave / 3) + phase * 2);

    const aim = Math.atan2(scene.player.y - boss.y, scene.player.x - boss.x) * 180 / Math.PI;

    // Alternate aimed fans, an open-gate curtain and turning spokes. Every

    // fan leaves 12+ degrees between lanes, rather than random overlap.

    for (let i = 0; i < n; i++) {

      const centered = i - (n - 1) / 2;

      const angle = beat % 3 === 0 ? 28 + i * 124 / Math.max(1, n - 1) :

        beat % 3 === 1 ? aim + centered * 13 : 90 + centered * 16 + Math.sin(beat * 0.8) * 18;

      if (beat % 3 === 0 && Math.abs(angle - 90) < 10) continue;

      scene.createBossBullet(boss.x, boss.y + 26, angle);

    }

    g.CATTY_BOSSES.fire(scene, beat);

  }

  function tick(scene) {

    if (!scene.arcadeState) return;

    const W = 800, H = 600, now = scene.time.now;

    const focused = scene.arcadeFocus.isDown;

    fitCore(scene);

    const core = scene.arcadeCore;

    core.clear();

    if (focused) core.lineStyle(2, 0x142033, 1).strokeCircle(scene.player.x, scene.player.y, 6)

      .fillStyle(0xf5ffff, 1).fillCircle(scene.player.x, scene.player.y, 3);

    for (const group of [scene.enemyBullets, scene.groundTargetBullets, scene.bossBullets]) {

      for (const b of group.getChildren().slice()) {

        if (!b.active) continue;

        if (b.x < -70 || b.x > W + 70 || b.y < -100 || b.y > H + 70) { b.destroy(); continue; }

        dressShot(b);

      }

    }

    scene.bullets.getChildren().forEach(b => {

      if (b.active && !b.isHoming && !b.getData('arcadePlayer') && !b.getData('customArsenal')) {

        b.setData('arcadePlayer', true).setTexture('arcade-lance').setScale(0.65).setDepth(10).setAngle(0);

        b.body.setSize(8, 24, true);

      }

    });

    g.CATTY_WEAPONS?.tick(scene, now);

    g.CATTY_OPTIONS?.tick(scene, now);

    const hud = scene.arcadeHud;

    hud.clear().fillStyle(0x08121e, 0.85).fillRect(0, 0, W, 74)

      .lineStyle(1, 0xa2b5b0, 0.45).lineBetween(0, 73, W, 73);

    const place = (obj, x, y, size, origin) => {

      if (!obj?.active) return;

      if (!obj.getData('arcadeHud')) {

        obj.setData('arcadeHud', true).setFontSize(size).setStroke('#08121e', 2).setDepth(151);

        obj.setOrigin(origin || 0, 0);

      }

      obj.setPosition(x, y);

    };

    // Non-overlapping upper-left stack inside 73px bar:

    //   scoreText: y = 10..23

    //   hullBars:  y = 34..48 (local 110..124 + offset -76)

    //   livesIcons: y = 57..65 (center 61, height 8)

    place(scene.scoreText, 16, 10, 13);

    place(scene.highScoreText, 400, 9, 8, 0.5);

    place(scene.highScoreValueText, 400, 24, 13, 0.5);

    place(scene.waveText, 784, 7, 10, 1);

    place(scene.targetsRemainingText, 784, 21, 9, 1);

    scene.hullBars?.setPosition(6, -76).setDepth(152);

    scene.livesIcons.getChildren().forEach((o, i) => o.setOrigin(0.5).setPosition(20 + i * 15, 61).setDisplaySize(12, 8).setDepth(151));

    for (const k of ['shieldIndicator', 'weaponIndicator', 'homingMissileIndicator', 'fireRateIndicator']) scene[k]?.container?.setVisible(false);

    [scene.wideShotLevel, scene.homingMissileLevel, scene.optionLevel || 0,

      scene.optionArmorLevel || 0, scene.shieldLevel, scene.fireRateLevel].forEach((n, i) => {

      scene.arcadeIndicators[i].setLevel(n);

      scene.arcadeIndicators[i].update(now);

    });

    g.CATTY_ACHIEVEMENTS.tick(scene);

    const bars = scene.arcadeBoss; bars.clear();

    const boss = scene.boss;

    const visible = !!(boss?.active && boss.visible && boss.body?.enable);

    scene.arcadeBossLabel.setVisible(visible);

    if (visible) {

      const ratio = clamp(boss.health / Math.max(1, boss.getData('fullHealth') || boss.health), 0, 1);

      bars.fillStyle(0x121524, 0.95).fillRect(180, 98, 440, 7)

        .fillStyle(0xff6b82, 1).fillRect(181, 99, Math.max(0, 438 * ratio), 5);

      scene.arcadeBossLabel.setText(`STRONG ONE  /  ${scene.bossShields ? 'SHIELD ' + scene.bossShields : 'HULL'}`);

    }

    // A label belongs beside its craft, never over the player's score.

  }

  function selfCheck() {

    const errors = [];

    if (Math.abs(Math.hypot(...Object.values(movement(false, true, false, true, false))) - 5) > 1e-6) errors.push('diagonal speed');

    if (movement(false, true, false, false, true).x >= 3) errors.push('precision');

    if (spawnGap(1, false) <= spawnGap(20, false) || spawnGap(106, false) < 650) errors.push('spawn rhythm');

    if (canFire({ active: true, x: 100, y: 450 }, { active: true, x: 100, y: 400 })) errors.push('rear fire');

    if (canFire({ active: true, x: 100, y: 150 }, { active: true, x: 100, y: 200 })) errors.push('point blank');

    if (!canFire({ active: true, x: 100, y: 100 }, { active: true, x: 100, y: 400 })) errors.push('front fire');

    if (HUD_LETTERS.join('') !== 'WHODSF' || HUD_LETTERS.length !== 6) errors.push('hud-letters');

    if (HUD_LETTERS.indexOf('D') < 0 || HUD_LETTERS.indexOf('O') < 0) errors.push('defense-hud');

    return errors;

  }

  g.CATTY_ARCADE = { VERSION, HITBOX, HUD_LETTERS, movement, canFire, spawnGap, boot, tick, impact, cancelBullets, bossFire, selfCheck };

})(typeof window !== 'undefined' ? window : globalThis);

