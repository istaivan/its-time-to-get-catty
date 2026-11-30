# Cat Blaster / It's Time To Get Catty — v2.77 BOSS ATTACK (2026-10-30)

**Prior:** 2.74 → **2.77** (3 changes). Douglas asked for a boss-only score attack "as an official option",
in the tradition of 80s/90s arcade shooters' caravan modes, with a selector on the scrolling attract screen.

1. **BOSS ATTACK 3:00.** A boss-only score attack: the clock starts with play, the first boss comes straight
   in, and each kill brings the next boss 2.5 s later — no stage quota; sectors still change, fortresses still
   repair shields (so knocking them out is still the strategy), air traffic still flies. HUD: `Boss: N` and
   `Time: m:ss` in place of `Wave` and `Targets Remaining`; the clock pauses with focus loss. When it runs
   out: **TIME UP**, CATTY MASTERY, initials. ARCADE (the original quota-then-boss game) is unchanged.
2. **Mode selector on the attract screen.** `<  ARCADE  >` / `<  BOSS ATTACK 3:00  >`, fixed above the
   prompt while the attract scrolls; arrow keys, a click or a tap switch it (a tap on the selector switches,
   a tap elsewhere plays); the choice is remembered (`catty.mode`). In both the normal and NP builds.
3. **Each mode keeps its own champions table** (`catty.highScores`, `catty.bossAttackScores`); the attract
   scroll shows a `BOSS ATTACK BEST` line under the daily champions.

Verified: selector (keyboard and phone touch), Boss Attack HUD and clock, boss chain with sector change,
TIME UP, Arcade untouched.

## Ship
`catblaster-v2_77-itch.zip` / `-NP-itch.zip` / `_FULL.zip` / `_ARCHIVE_FULL.zip` ·
`ItsTimeToGetCatty-v2.77.0-win64.exe` · `live/` = v2.77
