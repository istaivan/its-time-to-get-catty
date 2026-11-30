### Smoke and probe learnings — Inbox (Castle of Fortune v0.88, 2026-09-29)
- A turn loop that animates in real time needs a harness speed factor (`S.speed` in the pause-aware `wait()`),
  or the smoke times out on a long year; speed the clock, never skip the logic.
- Test the Hall of Fame by highlight, not by presence: `record()` matched rows by `r.when === entry.when` while the
  entry had no `when` and the seed rows' `undefined` matched — the wrong row lit up. Compare object identity.
- Boot the EXTRACTED itch zip in the smoke (`COF_LIVE=_stage/itch`), and probe the packaged exe (`probe_wrap.mjs`)
  before the KEEP copy; both passed first time here only because both were run.

### Smoke and probe learnings — Inbox (Instagram tiles, 2026-10-09)
- A plain GET of instagram.com/exedexes1 returns HTTP 200 with pageID httpErrorPage and no tiles, and web_profile_info stays require_login. The tiles are in D:\DPS Phaser Projects\Instagram Info Dump suspension 2027-03-27 (posts_1.html in part 3; the jpg in whichever part names it). A known shortcode is instagram.com/p/{shortcode}/media/?size=l and that returns the JPEG. Steps: MUSIC_CONVERSION_PLAYBOOK §2026-10-09 — Instagram tiles.

### Smoke and probe learnings — Inbox (SoundCloud genre, 2026-10-10)
- SoundCloud's client id is the hydration object hydratable "apiClient", data.id. On 2026-10-10 the first eight a-v2.sndcdn.com bundles had no client_id string; a later bundle still had client_id:"…". api-v2 users/1197917080/tracks?limit=200&linked_partitioning=1 returns genre and tag_list with no OAuth token. The master columns and the steps are MUSIC_CONVERSION_PLAYBOOK §2026-10-10 — SoundCloud genre and secondary tags.

