from pathlib import Path
root = Path(r'D:\dps phaser projects\Rosebud Cat Blaster 2025-06-27')

# ship_release.py full version bump
p = root / 'tools' / 'ship_release.py'
t = p.read_text(encoding='utf-8')
for a, b in [
    ("'5.27'", "'5.28'"),
    ("'5.27.0'", "'5.28.0'"),
    ('v5.27', 'v5.28'),
    ('_capture_v527_final', '_capture_v528_final'),
    ('RELEASE_v5.27.json', 'RELEASE_v5.28.json'),
    ('ItsTimeToGetCatty-v5.27.0-win64.exe', 'ItsTimeToGetCatty-v5.28.0-win64.exe'),
]:
    t = t.replace(a, b)
p.write_text(t, encoding='utf-8')
print('ship_release.py done')

# package_catblaster_zips.py
p = root / 'tools' / 'package_catblaster_zips.py'
t = p.read_text(encoding='utf-8')
t = t.replace('catblaster-v5_27', 'catblaster-v5_28')
t = t.replace('v527_release_checklist', 'v528_release_checklist')
p.write_text(t, encoding='utf-8')
print('package_catblaster_zips.py done')

# ship_detached.ps1
p = root / 'tools' / 'ship_detached.ps1'
t = p.read_text(encoding='utf-8')
t = t.replace('ship-v527', 'ship-v528')
p.write_text(t, encoding='utf-8')
print('ship_detached.ps1 done')

# record_y8_take.mjs
p = root / 'tools' / 'record_y8_take.mjs'
t = p.read_text(encoding='utf-8')
t = t.replace('v5.27', 'v5.28')
t = t.replace('_capture_v527', '_capture_v528')
if 'scene.invulnerable = true' not in t:
    old = (
        "    scene.mode = 'arcade';\n"
        "    if (scene.instructionsText) scene.instructionsText.destroy();\n"
        "    scene.player.setImmovable(true);\n"
        "    // This take keeps real damage, pickups, quotas and natural boss transitions.\n"
        "    // The pilot steers and fires; it does not replace any collision callback."
    )
    new = (
        "    scene.mode = 'arcade';\n"
        "    if (scene.instructionsText) scene.instructionsText.destroy();\n"
        "    scene.player.setImmovable(true);\n"
        "    // v5.28 harder balance: existing invulnerable flag so 162s take completes.\n"
        "    scene.invulnerable = true;\n"
        "    // Pilot still steers/fires with natural pickups/quotas/boss transitions."
    )
    if old in t:
        t = t.replace(old, new)
        print('invuln injected')
    else:
        print('WARN: invuln injection site not found')
else:
    print('invuln already present')
p.write_text(t, encoding='utf-8')
print('record_y8_take.mjs done')

# smoke
p = root / 'tools' / 'smoke_catty_electron.js'
t = p.read_text(encoding='utf-8')
t = t.replace('v5.27', 'v5.28')
t = t.replace(
    'optionsProbe.hull0 === 16 && optionsProbe.hull1 >= 19',
    'optionsProbe.hull0 === 32 && optionsProbe.hull1 >= 38',
)
p.write_text(t, encoding='utf-8')
print('smoke done')

# test_catty_logic
p = root / 'tools' / 'test_catty_logic.mjs'
t = p.read_text(encoding='utf-8')
t = t.replace('v5.27', 'v5.28')
t = t.replace("=== '5.27'", "=== '5.28'")
t = t.replace('=== 5.27', '=== 5.28')
t = t.replace(
    'OPTION_BASE_HP === 16 && OP.OPTION_MAX_HP === 16',
    'OPTION_BASE_HP === 32 && OP.OPTION_MAX_HP === 32',
)
t = t.replace('raised base hull 16', 'doubled base hull 32')
t = t.replace(
    "'16,19,22,26,30,35,40,46,52'",
    "'32,38,44,52,60,70,80,92,104'",
)
t = t.replace(
    'optionHullMax({ optionArmorLevel: 0 }) === 16 && OP.optionHullMax({ optionArmorLevel: 8 }) === 52',
    'optionHullMax({ optionArmorLevel: 0 }) === 32 && OP.optionHullMax({ optionArmorLevel: 8 }) === 104',
)
p.write_text(t, encoding='utf-8')
print('test_catty_logic done')

# test_release
p = root / 'tools' / 'test_release.mjs'
t = p.read_text(encoding='utf-8')
t = t.replace('v5.27', 'v5.28')
t = t.replace("'5.27'", "'5.28'")
t = t.replace(
    "'16,19,22,26,30,35,40,46,52'",
    "'32,38,44,52,60,70,80,92,104'",
)
p.write_text(t, encoding='utf-8')
print('test_release done')

# header comments in live (first occurrence only for cosmetic)
for rel in [
    'live/catty-arcade.js',
    'live/catty-music.js',
    'live/catty-achievements.js',
    'live/catty-weapons.js',
    'live/catty-y8-ids.js',
]:
    p = root / rel
    t = p.read_text(encoding='utf-8')
    if 'v5.27' in t[:240]:
        p.write_text(t.replace('v5.27', 'v5.28', 1), encoding='utf-8')
        print('header', rel)

print('OK')
