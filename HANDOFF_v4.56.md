# v4.56 release handoff — 2026-10-31

The release is complete locally. `tools/_perf/SHIP_STATUS.txt` ends in
`SHIP PASS v4.56`; `docs/RELEASE_v4.56.json` has state `verified` and hashes
for four ZIPs, the Windows portable, two videos and fifteen images. Nothing
was uploaded to Y8, itch or another service. Keep every earlier release.

Muse/Wonder's exact stalled v4.40 state and the preceding Claude history were
recovered. See ROADMAP.md, BATCH_NOTE_v4.56.md and docs/recovery/. The original
v4.40 draft notes and source snapshot remain available. Version arithmetic
is 4.10 + 30 inherited + 16 current changes, each worth 0.01, yielding 4.56.

The current work improves terrestrial atlases and wrap continuity, country
roads and buildings, projectile contrast, precision movement, boss phases,
pacing, pause/mute behavior and the Y8 ad bridge. Retain original artwork,
music, game modes and gameplay rules. Judge future quality by actual play;
the version number does not establish commercial arcade production parity.

For Y8, upload only catblaster-v4_56-NP-itch.zip and use the matching v4.56
SDK steps. NP disables promo links and test keys. Guest/blocked SDK play and
mocked ad cases passed in the extracted game. Live login, real ads, portal
achievement keys and mobile iframe behavior still require Y8 draft testing.
The new videos are genuine continuous 162-second gameplay takes with normal
damage, pickups and gun cadence; both are below 50 MB and fully decoded.

The user saw an exception during our first portable probe. Native logging
proved an Electron startup rejection of the managed C: TEMP directory's
AppContainer ACL. The identical EXE passed after isolating the probe's TEMP
and TMP on the workspace volume. No game patch, sandbox weakening in normal
play or OS ACL modification was needed. The failure evidence and correction
are in docs/recovery/v456-portable-exception.md. Follow-up verification tools
and completion notes postdate the frozen ZIPs; retain those ZIP hashes.

All probes are muted. Use ASCII directory names and an explicit temporary
working directory. No release jobs remain active. The historical native UE5
payload is preserved, with its known 8/12-biome debt; no new native build or
parity is claimed. The original wave-50 Arcade ending remains despite the
larger inherited sector catalogue. These are future work, not shipping gates
silently waived for this web/desktop polish release.
