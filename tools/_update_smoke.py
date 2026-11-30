from pathlib import Path

p = Path('tools/smoke_catty_electron.js')
t = p.read_text(encoding='utf-8')

target = '''    verdict.checks.wingcatOptions = !!(optionsProbe.hasArt && optionsProbe.after >= 2 &&
      optionsProbe.kids >= 2 && optionsProbe.indicators === 6 &&
      optionsProbe.letter === 'D' && optionsProbe.armorLevel >= 1 &&
      optionsProbe.hull0 === 32 && optionsProbe.hull1 >= 38 && optionsProbe.kidMax >= 38);
  } catch (e) {'''

repl = '''    verdict.checks.wingcatOptions = !!(optionsProbe.hasArt && optionsProbe.after >= 2 &&
      optionsProbe.kids >= 2 && optionsProbe.indicators === 6 &&
      optionsProbe.letter === 'D' && optionsProbe.armorLevel >= 1 &&
      optionsProbe.hull0 === 32 && optionsProbe.hull1 >= 38 && optionsProbe.kidMax >= 38);

    // Lifecycle test: simulate Game Over / restarting a second game
    const restartProbe = await js(`(() => {
      const g = phaserGame;
      const s = g.scene.getScene('GameScene');
      try {
        s.scene.restart();
        return { ok: true };
      } catch (e) {
        return { ok: false, error: String(e) };
      }
    })()`);
    await sleep(400);
    const postRestart = await js(`(() => {
      const g = phaserGame;
      const s = g.scene.getScene('GameScene');
      return {
        isActive: s.sys.isActive(),
        wave: s.wave,
        folkSafe: !s.folk || !!s.folk.children
      };
    })()`);
    verdict.checks.consecutiveGameReboot = !!(restartProbe.ok && postRestart.isActive && postRestart.wave === 1 && postRestart.folkSafe);
  } catch (e) {'''

assert target in t, 'target found'
t = t.replace(target, repl, 1)

target_fails = "'achievementsModal', 'hudSeparation', 'indicatorsRotate', 'dualArsenalAndOrdnance', 'wingcatOptions'].includes(k) && !v);"
repl_fails = "'achievementsModal', 'hudSeparation', 'indicatorsRotate', 'dualArsenalAndOrdnance', 'wingcatOptions', 'consecutiveGameReboot'].includes(k) && !v);"

assert target_fails in t, 'target_fails found'
t = t.replace(target_fails, repl_fails, 1)

p.write_text(t, encoding='utf-8')
print('smoke_catty_electron.js updated with consecutiveGameReboot check')
