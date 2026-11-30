# Regular Boss Mouse Crew — Zoological Reference (`v4.86`)

Each regular wave boss (Waves 1–49 and 51+, leaving the Wave 50 Dog-Ship final boss untouched) carries **three external mouse gunners** drawn deterministically from **six real-life murid rodent species** (`(wave - 1 + slot) % 6` in `live/catty-bosses.js`).

Every sprite is procedurally painted at boot (`40×40` crisp pixel-art canvas texture `boss-mouse-<id>`) using species-specific coat coloration, countershading, ear proportion, tail length/prehensile curl, and dorsal markings:

| Slot ID | Common Name | Scientific Binomial | Dorsal Pelage (`fur`) | Ventral Pelage (`belly`) | Ear Size (`px`) | Tail Length (`px`) | Distinguishing Anatomical Cue in `live/catty-bosses.js` |
|---|---|---|---|---|---:|---:|---|
| `house` | **House mouse** | *Mus musculus* | `#81766c` (dusty slate-brown) | `#b6aaa0` (muted grey-buff) | `5` | `9` | Uniform commensal grey-brown coat with subtle ventral transition and medium naked scaly tail. |
| `wood` | **Wood mouse** | *Apodemus sylvaticus* | `#9f713e` (warm russet-tawny) | `#e9e2cd` (pale cream) | `7` | `11` | Large prominent ears, long bicolored tail, and characteristic ochre pectoral collar spot (`#d5ad54`) at the chest. |
| `harvest` | **Eurasian harvest mouse** | *Micromys minutus* | `#c58b40` (golden-ochre) | `#f2e3bd` (warm cream-white) | `4` | `13` | Smallest body scale (`0.8×`), short rounded blunt ears, and long prehensile tail tip curled upward like a stalk-grasping hook. |
| `whitefoot` | **White-footed mouse** | *Peromyscus leucopus* | `#a4663f` (cinnamon-chestnut) | `#fff0d5` (clean white-cream) | `6` | `9` | Sharp bicolored dorsal/ventral line with bright white paws (`#fff6e8`) contrasting against cinnamon flanks. |
| `striped` | **Typical striped grass mouse** | *Lemniscomys striatus* | `#755a3a` (dark umber-olive) | `#d8be84` (sandy buff) | `5` | `11` | Dark mid-dorsal spine stripe (`#342d24`) flanked by rows of pale cream-buff longitudinal spots (`#e0cb8f`). |
| `spiny` | **Cairo spiny mouse** | *Acomys cahirinus* | `#b69d77` (arid sandy-fawn) | `#eee2c9` (pale desert cream) | `6` | `8` | Bristling keratinous rump spines (`#62533f` / `#e4cd9b` alternating barbs) along the posterior dorsum and shorter desert tail. |

## Gameplay & Achievement Integration
- Destroying all three external mouse crew members on a regular boss hull awards per-mouse score pops, triggers `CATTY_ACHIEVEMENTS.noteMouse(scene)` toward **`Mouse Wrangler`** (*"Defeat 18 boss-mounted mouse crew members across any runs"*), and exposes the boss hull's main core phase.
- Species binomials are stored on each sprite via `m.setData('species', a.latin)` and verified at runtime by `CATTY_BOSSES.selfCheck()` and `tools/smoke_catty_electron.js`.
