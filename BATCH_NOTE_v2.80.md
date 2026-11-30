# Cat Blaster / It's Time To Get Catty — v2.80 bosses you can beat, and Rapid Fire (2026-10-30)

**Prior:** 2.77 → **2.80** (3 changes). Found by recording organic gameplay for the Y8 video: an honest
player could not beat a wave-2 boss.

1. **Repairs share one recharge.** What was wrong before: once the 2.05 repair system actually ran (v2.55 fixed
   the tier-data bug that kept it dark) and targets sat on the roads, 7–13 fortresses and castles on screen each
   re-zapped a shield every 5–9 s — about 1.3 repairs a second. A layer broke and was back within ~0.75 s; the
   hull was never reached (measured: 80 repairs in 60 s, shields pinned at 2, hull untouched). Now each repairer
   keeps its own cooldown, and all of them share one recharge of `max(4 s, 12 s ÷ repairers on screen)` — one lone
   fortress repairs every 12 s, three or more every 4 s. Destroying repairers still slows the healing; pressure
   wins. Measured with the same player: wave 2 boss in ~38 s, a maxed player at wave 30 in ~26 s.
2. **A restored layer comes back whole.** What was wrong before: `repairBossShield` added a layer but kept the
   spent layer's 0 (or negative) shield HP, so a repair from nothing broke on the very next hit.
3. **Rapid Fire (F) power-up.** Douglas: "give the player a shot speed powerup drop … i remember barely manually
   keeping up as a human on our current shot rate". A new air-kill drop (about 1 kill in 10) with its own spinning
   diamond; each level shortens the shared fire cooldown from 250 ms to 125 ms at F8 (bullets and homing alike),
   with an `F#` HUD indicator under W/S/H; a hit without shields can cost a level like the others. Capped at 2×:
   a maxed wide shot already gives every bullet a shimmer trail, and phones must keep up. (A W8 shield-piercing
   bonus was considered and left out — the measurements showed late bosses already winnable.)

## Ship
Not shipped on its own: these changes ship in **v2.84** (`BATCH_NOTE_v2.84.md`), which also found that hits had
been shoving targets around since 2.05 — the boss timings above were measured before that fix.
