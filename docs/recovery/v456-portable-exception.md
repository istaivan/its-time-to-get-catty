# Portable EXE exception during the release probe

The first portable test exited with `0x80000003` and displayed a Windows
exception dialog. The identical unpacked application had already passed.
The release gate rejected the portable; that first failed receipt is retained
in `v456-portable-first-failure.json`.

An explicit native log identified the failure before game boot:
`electron/shell/browser/win/install_dir_access.cc:52`. The managed session's
C: temporary extraction directory had an AppContainer package SID without
ALL APPLICATION PACKAGES read access. Electron refused the directory. See
`v456-portable-temp-acl.log` for the exact diagnostic.

The exact same portable bytes subsequently passed when TEMP and TMP for the
owned probe were directed to `tools/_runtime-portable-v456` on the workspace
volume. The game and launcher were not rebuilt or patched for this result.
No Windows permissions or normal application sandbox settings were changed.
The diagnostic receipt reported packaged version 4.56.0, the catty://app
origin, decoded effects, loaded fonts, progressing bundled music and zero
online requests.

The release owner now isolates its temporary extraction directory, discards
stale probe receipts, suppresses Windows error dialogs for owned children,
and checks a mocked Y8 ad sequence in the actual extracted NP game scene.
Those follow-up verification changes were made after the four ZIPs were
frozen; the ZIPs retain their original hashes and game bytes. The final
external release receipt is authoritative for verification completion.
