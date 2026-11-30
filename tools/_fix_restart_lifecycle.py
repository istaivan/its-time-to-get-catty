# Fix scene restart / consecutive games lifecycle (prevent destroyed-Group Symbol.iterator errors).
from pathlib import Path

root = Path(__file__).resolve().parents[1]

# 1. live/catty-marches.js
p = root / 'live/catty-marches.js'
t = p.read_text(encoding='utf-8')
target1 = '''    if (scene.folk && scene.folk.getChildren) scene.folk.getChildren().forEach((s) => s.destroy());

    if (scene._marchSector && scene._marchSector !== b.index && scene.enemyBullets) {

      scene.enemyBullets.getChildren().forEach((bb) => {

        if (bb.active && bb.getData('march')) bb.destroy();

      });

    }'''

repl1 = '''    if (scene.folk && scene.folk.children && scene.folk.getChildren) {
      try { scene.folk.getChildren().forEach((s) => s.destroy()); } catch (_) {}
    }
    scene.folk = null;

    if (scene._marchSector && scene._marchSector !== b.index && scene.enemyBullets && scene.enemyBullets.children && scene.enemyBullets.getChildren) {
      try {
        scene.enemyBullets.getChildren().forEach((bb) => {
          if (bb.active && bb.getData('march')) bb.destroy();
        });
      } catch (_) {}
    }'''

assert target1 in t, 'catty-marches target1 found'
t = t.replace(target1, repl1, 1)

target2 = '''    if (!scene.cloudLayers) {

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

    scene.marchHaze = scene.cloudLayers[1] || null;

    // Cloud shadow on the ground far below: the far layer's shape, dark, under everything that flies.

    const farKey = cloudKey(styleIndex, 0);

    if (scene.textures.exists(farKey)) {

      if (!scene.cloudShadow || !scene.cloudShadow.active) {

        scene.cloudShadow = scene.add.tileSprite(0, 0, w, h, farKey).setOrigin(0, 0)

          .setDepth(-12).setAlpha(0.16).setTint(0x14200f);

      } else scene.cloudShadow.setTexture(farKey);

    }'''

repl2 = '''    const layersDead = !scene.cloudLayers || !scene.cloudLayers.length || scene.cloudLayers.some((s) => !s || !s.active || !s.scene);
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
    }'''

assert target2 in t, 'catty-marches target2 found'
t = t.replace(target2, repl2, 1)
p.write_text(t, encoding='utf-8')
print('fixed live/catty-marches.js')

# 2. live/catty-folk.js
p = root / 'live/catty-folk.js'
t = p.read_text(encoding='utf-8')
target = '''    if (!scene.folk) scene.folk = scene.add.group();
    if (!scene.folkShadow) scene.folkShadow = scene.add.graphics().setDepth(-2);
    const H = scene.sys.game.config.height, now = scene.time.now;
    const sh = scene.folkShadow;
    sh.clear();
    sh.fillStyle(0x101408, 0.3);
    scene.folk.getChildren().forEach((s) => {'''

repl = '''    if (!scene.folk || !scene.folk.scene || !scene.folk.children) scene.folk = scene.add.group();
    if (!scene.folkShadow || !scene.folkShadow.scene || !scene.folkShadow.active) scene.folkShadow = scene.add.graphics().setDepth(-2);
    const H = scene.sys.game.config.height, now = scene.time.now;
    const sh = scene.folkShadow;
    sh.clear();
    sh.fillStyle(0x101408, 0.3);
    if (scene.folk && scene.folk.children && scene.folk.getChildren) {
      scene.folk.getChildren().forEach((s) => {'''

assert target in t, 'catty-folk target found'
t = t.replace(target, repl, 1)

target_end = '''      } else s.setAngle(0);
    });
    // Spawn at places scrolling in at the top, each with a first destination onward.
    if (scene.folk.countActive(true) >= 10) return;'''

repl_end = '''      } else s.setAngle(0);
      });
    }
    // Spawn at places scrolling in at the top, each with a first destination onward.
    if (!scene.folk || !scene.folk.children || scene.folk.countActive(true) >= 10) return;'''

assert target_end in t, 'catty-folk target_end found'
t = t.replace(target_end, repl_end, 1)
p.write_text(t, encoding='utf-8')
print('fixed live/catty-folk.js')

# 3. live/catty-options.js
p = root / 'live/catty-options.js'
t = p.read_text(encoding='utf-8')
target_opt = '''    s._optionCleaverHoldMs = 0;

    s._optionNextSecretWave = 0;



    if (s.physics && s.physics.add) {

      if (!s.optionSprites) s.optionSprites = s.physics.add.group();

      if (!s.optionBullets) s.optionBullets = s.physics.add.group();

      if (!s.optionSecretNodes) s.optionSecretNodes = s.physics.add.group();

      if (!s.optionTokens) s.optionTokens = s.physics.add.group();

      if (!s.starlingFlock) s.starlingFlock = s.physics.add.group();

    }

    if (s.add && !s.optionOverlayGraphics) {

      s.optionOverlayGraphics = s.add.graphics().setDepth(4);

    }'''

repl_opt = '''    s._optionCleaverHoldMs = 0;
    s._optionNextSecretWave = 0;
    s._optionCollidersWired = false;

    if (s.physics && s.physics.add) {
      if (!s.optionSprites || !s.optionSprites.scene || !s.optionSprites.children) s.optionSprites = s.physics.add.group();
      if (!s.optionBullets || !s.optionBullets.scene || !s.optionBullets.children) s.optionBullets = s.physics.add.group();
      if (!s.optionSecretNodes || !s.optionSecretNodes.scene || !s.optionSecretNodes.children) s.optionSecretNodes = s.physics.add.group();
      if (!s.optionTokens || !s.optionTokens.scene || !s.optionTokens.children) s.optionTokens = s.physics.add.group();
      if (!s.starlingFlock || !s.starlingFlock.scene || !s.starlingFlock.children) s.starlingFlock = s.physics.add.group();
    }
    if (s.add && (!s.optionOverlayGraphics || !s.optionOverlayGraphics.scene || !s.optionOverlayGraphics.active)) {
      s.optionOverlayGraphics = s.add.graphics().setDepth(4);
    }'''

assert target_opt in t, 'catty-options target_opt found'
t = t.replace(target_opt, repl_opt, 1)

target_shut = '''      s.events?.once?.('shutdown', () => {

        s.physics.world?.off?.('worldbounds', s._optionWorldBoundsHandler);

        s._optionWorldBoundsHandler = null;

      });'''

repl_shut = '''      s.events?.once?.('shutdown', () => {
        s.physics.world?.off?.('worldbounds', s._optionWorldBoundsHandler);
        s._optionWorldBoundsHandler = null;
        s._optionCollidersWired = false;
        s.optionSprites = null;
        s.optionBullets = null;
        s.optionSecretNodes = null;
        s.optionTokens = null;
        s.starlingFlock = null;
        s.optionOverlayGraphics = null;
      });'''

assert target_shut in t, 'catty-options target_shut found'
t = t.replace(target_shut, repl_shut, 1)

target_kids = "const kids = s.optionSprites ? s.optionSprites.getChildren().filter(o => o.active) : [];"
repl_kids = "const kids = (s.optionSprites && s.optionSprites.children && s.optionSprites.getChildren) ? s.optionSprites.getChildren().filter(o => o.active) : [];"
assert target_kids in t, 'catty-options target_kids found'
t = t.replace(target_kids, repl_kids, 1)

p.write_text(t, encoding='utf-8')
print('fixed live/catty-options.js')

# 4. live/catty-bosses.js
p = root / 'live/catty-bosses.js'
t = p.read_text(encoding='utf-8')
target_b1 = '''  function boot(s) {

    buildArt(s);

    if (!s.ordnance) s.ordnance = s.physics.add.group();

    s.bossTrails = s.add.graphics().setDepth(63);'''

repl_b1 = '''  function boot(s) {

    buildArt(s);

    if (!s.ordnance || !s.ordnance.scene || !s.ordnance.children) s.ordnance = s.physics.add.group();

    if (!s.bossTrails || !s.bossTrails.scene || !s.bossTrails.active) s.bossTrails = s.add.graphics().setDepth(63);'''

assert target_b1 in t, 'catty-bosses target_b1 found'
t = t.replace(target_b1, repl_b1, 1)

target_mice = "const mice = s.bossMice && s.bossMice.getChildren ? s.bossMice.getChildren() : [];"
repl_mice = "const mice = s.bossMice && s.bossMice.children && s.bossMice.getChildren ? s.bossMice.getChildren() : [];"
assert target_mice in t, 'catty-bosses target_mice found'
t = t.replace(target_mice, repl_mice, 1)

target_act = "const active = (s.ordnance ? s.ordnance.getChildren() : []).filter(b => b.active && b.getData('ordData')?.owner === 'boss').length;"
repl_act = "const active = (s.ordnance && s.ordnance.children && s.ordnance.getChildren ? s.ordnance.getChildren() : []).filter(b => b.active && b.getData('ordData')?.owner === 'boss').length;"
assert target_act in t, 'catty-bosses target_act found'
t = t.replace(target_act, repl_act, 1)

p.write_text(t, encoding='utf-8')
print('fixed live/catty-bosses.js')

# 5. live/CatTheater.js
p = root / 'live/CatTheater.js'
t = p.read_text(encoding='utf-8')
target_ban = '''    if (scene.biomeBanner) {

      try { scene.biomeBanner.destroy(); } catch (e) {}

    }'''
repl_ban = '''    if (scene.biomeBanner) {
      try { scene.biomeBanner.destroy(); } catch (e) {}
      scene.biomeBanner = null;
    }'''
assert target_ban in t, 'CatTheater target_ban found'
t = t.replace(target_ban, repl_ban, 1)
p.write_text(t, encoding='utf-8')
print('fixed live/CatTheater.js')

# 6. live/main.js
p = root / 'live/main.js'
t = p.read_text(encoding='utf-8')
target_main_assign = '''            attackEndsAt: 0

        });'''

repl_main_assign = '''            attackEndsAt: 0,
            folk: null,
            folkShadow: null,
            cloudLayers: null,
            cloudShadow: null,
            marchHaze: null,
            _marchSector: null,
            _marchFrame: 0,
            _marchDark: 0,
            _terrainSpec: null,
            _catTheaterMiniBossCount: 0,
            _catTheaterMiniBossSpawned: false,
            _optionCollidersWired: false
        });'''

assert target_main_assign in t, 'main target_main_assign found'
t = t.replace(target_main_assign, repl_main_assign, 1)

target_main_shut = '''        this.events.once('shutdown', () => {

            this.game.events.off('blur', onBlur);

            this.game.events.off('hidden', onHidden);

            this.game.events.off('focus', onBack);

            this.game.events.off('visible', onBack);

            this.focusHeld = false;

        });'''

repl_main_shut = '''        this.events.once('shutdown', () => {
            this.game.events.off('blur', onBlur);
            this.game.events.off('hidden', onHidden);
            this.game.events.off('focus', onBack);
            this.game.events.off('visible', onBack);
            this.focusHeld = false;
            this.folk = null;
            this.folkShadow = null;
            this.cloudLayers = null;
            this.cloudShadow = null;
            this.marchHaze = null;
            this._marchSector = null;
            this._terrainSpec = null;
            this._catTheaterMiniBossCount = 0;
            this._catTheaterMiniBossSpawned = false;
            this._optionCollidersWired = false;
        });'''

assert target_main_shut in t, 'main target_main_shut found'
t = t.replace(target_main_shut, repl_main_shut, 1)
p.write_text(t, encoding='utf-8')
print('fixed live/main.js')

print('ALL FIXES APPLIED CLEANLY')
