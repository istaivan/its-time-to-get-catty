// catty-build.js — build flavour (from v2.66).
// Every normal build ships both fields false. The packager writes the NP ("no promo") itch zip — the
// portal build — with both true: noPromo hides the Copy-URL streaming buttons (portals that refuse
// external links and promotion inside games, Y8), noTestControls turns off the test keys and drops them
// from the command lists (Y8: "remove debug menus, test controls"). The in-fiction song title and dancing
// notes stay in both flavours.
window.CATTY_BUILD = { noPromo: false, noTestControls: false };
