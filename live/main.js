// It's Time To Get Catty! v5.55 — harder enemies; growing-gap extends; option Defense hull.

const CATTY_VERSION = '5.55';

// Storage that survives embeds: itch.io serves every HTML5 game from one shared origin, so localStorage can be

// full (QuotaExceededError) or blocked, and a bare 'highScores' key is shared with other games. Keys live under

// 'catty.'; the pre-namespace key is read once as a fallback; a failed write keeps this session's copy in memory.

const CattyStore = {

    mem: {},

    get(key, legacyKey) {

        if (key in this.mem) return this.mem[key];

        try {

            const v = localStorage.getItem('catty.' + key);

            return v !== null ? v : (legacyKey ? localStorage.getItem(legacyKey) : null);

        } catch (e) {

            return null;

        }

    },

    set(key, value) {

        this.mem[key] = value;

        try {

            localStorage.setItem('catty.' + key, value);

        } catch (e) {}

    }

};

// Player controls vs test controls. Test controls (free power-ups, wave skips, boss spawn/kill, forced

// repair, invulnerability, win, score reset) are off in the portal build (catty-build.js noTestControls):

// Y8 requires "remove debug menus, test controls and development content".

const CATTY_TEST_KEYS = ['W', 'S', 'H', 'F', 'O', 'D', 'L', 'F9', 'B', 'R', 'I', 'F7', 'F10'];

const cattyTestControls = () => !window.CATTY_BUILD?.noTestControls;

// WebAudio's mute setter schedules the gain at context time 0, which is already

// past once the context is running, so the assignment does not silence anything.

function cattyMuted(scene) {

    if (!scene || !scene.sound) return false;

    if (typeof scene._cattyMuted === 'boolean') return scene._cattyMuted;

    const node = scene.sound.masterMuteNode;

    if (node && node.gain) return node.gain.value === 0;

    return !!scene.sound.mute;

}

function cattyMute(scene, muted) {

    if (!scene || !scene.sound) return;

    const on = !!muted;

    scene._cattyMuted = on;

    scene.sound.mute = on;

    const node = scene.sound.masterMuteNode;

    const ctx = scene.sound.context;

    if (node && node.gain && ctx) {

        try { node.gain.setValueAtTime(on ? 0 : 1, ctx.currentTime || 0); } catch (e) {}

    }

}

const CATTY_TOKENS = ['W', 'H', 'S', 'F', 'T', 'G', 'O', 'D'];

function cattyNow() {

    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

}

// An ad iframe blurs the game window. Focus events during the break must not

// unpause play, and the blur that follows the break must not leave PAUSED up.

// A hidden tab still pauses. ev is ad-on, ad-off, blur, hidden, or focus.

function cattyAdFocus(state, ev) {

    if (ev === 'ad-on') return { allow: true };

    if (ev === 'ad-off') return { allow: true, graceUntil: (state.now || 0) + 400 };

    if (state.adHold) return { allow: false };

    if (ev === 'blur' && state.graceUntil && state.now < state.graceUntil) return { allow: false };

    return { allow: true };

}

function cattyFocusSelfCheck() {

    const err = [];

    const base = { adHold: false, graceUntil: 0, now: 1000 };

    if (cattyAdFocus(Object.assign({}, base, { adHold: true }), 'focus').allow) err.push('focus during ad');

    if (cattyAdFocus(Object.assign({}, base, { adHold: true }), 'blur').allow) err.push('blur during ad');

    if (cattyAdFocus(Object.assign({}, base, { graceUntil: 1500, now: 1200 }), 'blur').allow) err.push('grace blur');

    if (!cattyAdFocus(Object.assign({}, base, { graceUntil: 1500, now: 1200 }), 'hidden').allow) err.push('hidden during grace');

    if (!cattyAdFocus(Object.assign({}, base, { graceUntil: 1500, now: 1600 }), 'blur').allow) err.push('blur after grace');

    const off = cattyAdFocus(base, 'ad-off');

    if (!off.allow || off.graceUntil !== 1400) err.push('ad off');

    return err;

}

if (typeof window !== 'undefined') window.cattyFocusSelfCheck = cattyFocusSelfCheck;

// Pause and mute for a full-screen break, whichever scene is in front when the break really

// starts. v5.42: the Y8 SDK reports a break's start (beforeAd) some time after it is requested,

// and the old per-scene hooks paused the title after the game scene had already started under

// the ad. A live run is held through holdForFocus (PAUSED card, focus grace); the attract, the

// game-over card and the initials are frozen in place. Used only by the NP-only catty-y8-ads.js;

// itch and the exe never load that file, so nothing here ever runs there.

function cattyBreakHooks(game) {

    let owner = null, kind = null;

    const front = () => {

        const gs = game.scene.getScene('GameScene');

        if (gs && gs.sys.isActive()) return gs;

        const title = game.scene.getScene('SplashScreen');

        if (title && title.sys.isActive()) return title;

        return game.scene.getScenes(true)[0] || null;

    };

    return {

        pause() {

            if (owner) return;

            const s = front();

            if (!s) return;

            owner = s;

            window.CattyMusic?.pauseForAd?.();

            if (s.scene.key === 'GameScene' && !s.gameOver && !s.isEnteringInitials) {

                kind = 'run';

                s.holdForFocus(true, 'ad');

                return;

            }

            kind = 'frozen';

            s._breakMute = cattyMuted(s);

            cattyMute(s, true);

            s._adHold = true;

            // sys.pause applies now; scene.pause only queues, and a same-turn resume would miss it

            s.sys.pause();

        },

        resume() {

            if (!owner) return;

            const s = owner, k = kind;

            owner = null;

            kind = null;

            window.CattyMusic?.resumeForAd?.();

            if (k === 'run') {

                s.holdForFocus(false, 'ad');

                return;

            }

            cattyMute(s, !!s._breakMute);

            s.sys.resume();

            s._adHold = false;

            s._adGraceUntil = cattyNow() + 400;

            if (typeof document !== 'undefined' && document.hidden && s.holdForFocus) s.holdForFocus(true, 'hidden');

        }

    };

}

if (typeof window !== 'undefined') window.cattyBreakHooks = cattyBreakHooks;

function cattyCommandList() {

    const all = ['Arrows: Move', 'Space: Shoot', 'X: Homing Missile', 'C: Option Formation', 'W: Wide Shot', 'S: Shield', 'H: Homing Missile Level', 'F: Rapid Fire', 'O: Add Option', 'D: Option Defense',

        'L: Next Wave', 'F9: +5 Waves', 'B: Spawn/Kill Boss', 'R: Force Fortress/Castle Repair', 'I: Invulnerability',

        'Shift: Precision Flight', 'P: Pause/Resume', 'V: Mute/Unmute', 'M: Change Music', 'ESC: End/Close Help', 'F10: Reset High Scores', 'F7: Win Game', '?: Help'];

    return cattyTestControls() ? all : all.filter(c => !CATTY_TEST_KEYS.includes(c.split(': ')[0]));

}

// Game modes (v2.77): ARCADE — the original stage quota, then its boss — and BOSS ATTACK, a 3:00 boss-only

// score attack in the spirit of vintage arcade shooters' caravan options. Chosen on the attract screen and

// remembered; each mode keeps its own champions table.

const CATTY_MODES = {

    arcade: { label: 'ARCADE', scores: 'highScores' },

    bossAttack: { label: 'BOSS ATTACK 3:00', scores: 'bossAttackScores', seconds: 180 }

};

const cattyMode = () => (CATTY_MODES[CattyStore.get('mode')] ? CattyStore.get('mode') : 'arcade');

// High-score table from storage, accepting only well-formed entries (the legacy key may hold another game's data)

function loadCattyHighScores(key = 'highScores') {

    let list = [];

    try {

        const parsed = JSON.parse(CattyStore.get(key, key === 'highScores' ? 'highScores' : null) || '[]');

        if (Array.isArray(parsed)) {

            list = parsed.filter(h => h && typeof h.initials === 'string' && Number.isFinite(h.score)).slice(0, 20);

        }

    } catch (e) {}

    // always a full scrolling table of 20: real entries are kept, empty slots get the default AAA ladder

    // (2.05 only filled it when storage was empty, so after an F10 reset it showed just the few real scores)

    for (let i = 0; list.length < 20; i++) list.push({

        initials: 'AAA',

        score: 105000 - i * 5000

    });

    return list.sort((a, b) => b.score - a.score);

}

// Clipboard that respects the embedding page: the async API only where the iframe's permissions policy allows

// clipboard-write (calling it otherwise logs a policy violation), else the classic copy command

function cattyCopy(text) {

    const legacy = () => new Promise((resolve, reject) => {

        const ta = document.createElement('textarea');

        ta.value = text;

        ta.setAttribute('readonly', '');

        ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';

        document.body.appendChild(ta);

        ta.select();

        let ok = false;

        try {

            ok = document.execCommand('copy');

        } catch (e) {}

        ta.remove();

        ok ? resolve() : reject(new Error('copy blocked'));

    });

    const policy = document.permissionsPolicy || document.featurePolicy;

    const asyncAllowed = navigator.clipboard && window.isSecureContext &&

        (!policy || !policy.allowsFeature || policy.allowsFeature('clipboard-write'));

    return asyncAllowed ? navigator.clipboard.writeText(text).catch(legacy) : legacy();

}

// Phaser 4 dropped ParticleEmitterManager. this.add.particles(x, y, key, config) is the

// emitter itself. The 3.55 flag `on` is `emitting`.

function cattyEmitter(scene, config) {

    const next = Object.assign({ emitting: config.on !== false }, config);

    delete next.on;

    return scene.add.particles(0, 0, 'red', next);

}

// Main game scene for the vertical scrolling shooter

class GameScene extends Phaser.Scene {

    constructor() {

        super({

            key: 'GameScene'

        });

    }

    // Initialize game scene: fonts, player, boss, groups, UI, and physics

    create() {

        // Load the vendored fonts and apply to text elements. UnifrakturCook exists only in bold (n7);

        // the music font has no Latin letters, so WebFont tests it with the sixteenth note itself

        // (before v2.66 both were missing, and the loader sat out its timeout before the HUD appeared)

        WebFont.load({

            custom: {

                families: ['Press Start 2P', 'Russo One', 'UnifrakturCook:n7', 'Noto Sans Music', 'Faster One'],

                urls: ['vendor/fonts/fonts.css'],

                testStrings: {

                    'Noto Sans Music': '𝅘𝅥𝅮'

                }

            },

            active: () => {

                this.addText();

                ['waveText', 'targetsRemainingText', 'highScoreText', 'highScoreValueText']

                .forEach(t => this[t]?.setFontFamily("'Press Start 2P'"));

                // these were first drawn before Russo One / Noto Sans Music arrived (so in Times), and

                // setFontFamily with the same family is a no-op in Phaser, so force a redraw

                ['spotifyButton', 'soundCloudButton', 'appleButton', 'tidalButton']

                .forEach(t => this[t]?.setFontFamily("'Russo One'").updateText());

                this.sixteenthNotes?.forEach(n => n.updateText());

                this.updateScoreText(this.score);

                this.updateWaveText(this.wave);

                this.updateTargetsRemainingText(this.airTargetsDefeated, this.airTargetsToDefeat);

                this.updateLivesIcons();

                this.playRandomBackgroundMusic();

            }

        });



        // Pause physics during setup

        this.physics.pause();



        // Setup boss off-screen. The body stays off until the warning: an enabled body above the

        // world is snapped to y=0, and ramming that invisible hull used to destroy the boss.

        this.boss = this.physics.add.image(this.sys.game.config.width / 2, -200, 'boss')

            .setDepth(1).setAngle(180).setCollideWorldBounds(true).setImmovable(true).setVisible(false);

        this.boss.body.setEnable(false);

        Object.assign(this.boss, {

            health: 50,

            shieldGraphics: null

        });

        this.bossSpawned = false;

        this.bossShields = 0;



        // Initialize game state variables

        Object.assign(this, {

            wave: 1,

            airTargetsToDefeat: 200, // ×10 vs v5.27 (was 20); enemy-count gate to boss/advance

            airTargetsDefeated: 0,

            wideShotLevel: 0,

            homingMissileLevel: 0,

            shotStyle: 0,

            missileStyle: 0,

            shieldLevel: 0,

            nextLifeScore: 30000,

            scoreExtendsAwarded: 0,

            highScores: [],

            invulnerable: false,

            invulnerabilityGraphics: null,

            repairMessageShowing: false,

            hitSparks: null,

            mode: cattyMode(),

            nextRepairAt: 0,

            fireRateLevel: 0,

            optionArmorLevel: 0,

            timeUp: false,

            attackEndsAt: 0,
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
        });

        this.commandReferenceScreen = null;



        // Song table for the on-screen music system (names + streaming links) lives in catty-music.js

        this.songDatabase = window.CattyMusic.database();

        window.CattyMusic.warm('boss');



        // Setup audio and bullet groups

        this.bossSpawnSound = this.sound.add('bossSpawnSound');

        this.bossBullets = this.physics.add.group({

            defaultKey: 'shotgreen'

        });

        this.ordnance = this.physics.add.group();

        this.bossRespawnCount = 0;

        this.currentBackgroundMusic = null;

        this.bossMusic = null;



        // Create song name text

        this.songNameText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height - 30, '', {

            fontFamily: "'Press Start 2P'",

            fontSize: '12px',

            fill: '#ffffff',

            stroke: '#000000',

            strokeThickness: 2

        }).setOrigin(0.5).setDepth(100);



        // Create music link buttons

        const buttons = {

            spotifyButton: {

                x: -250,

                color: '#00ff00',

                url: 'spotifyUrl'

            },

            soundCloudButton: {

                x: -80,

                color: '#ff8c00',

                url: 'soundCloudUrl'

            },

            appleButton: {

                x: 80,

                color: '#ff8888',

                url: 'appleUrl'

            },

            tidalButton: {

                x: 250,

                color: '#cccccc',

                url: 'tidalUrl'

            }

        };

        Object.entries(buttons).forEach(([key, {

            x,

            color,

            url

        }]) => {

            this[key] = this.add.text(this.sys.game.config.width / 2 + x, this.sys.game.config.height - 10, `Copy ${url.split('U')[0]} URL`, {

                fontFamily: "'Russo One'",

                fontSize: '12px',

                fill: color

            }).setOrigin(0.5).setInteractive().setDepth(100).on('pointerup', () => { // pointerup: phones only allow clipboard writes from it

                const song = this.songDatabase.find(s => s.name === this.songNameText.text);

                if (song && song[url]) {

                    cattyCopy(song[url]).then(() => {

                        this[key].setText('Copied!');

                        setTimeout(() => this[key].setText(`Copy ${url.split('U')[0]} URL`), 2000);

                    }).catch(() => {});

                }

            });

        });

        // NP build (catty-build.js noPromo): no streaming-service buttons on the glass; they still exist

        // (the music HUD positions and re-binds them) but are hidden and take no input

        if (window.CATTY_BUILD?.noPromo) {

            Object.keys(buttons).forEach(k => this[k].setVisible(false).disableInteractive());

        }



        // Create music note visuals

        this.sixteenthNotes = Array(2).fill().map(() =>

            this.add.text(0, 0, '𝅘𝅥𝅮', {

                fontFamily: "'Noto Sans Music'",

                fontSize: '32px',

                fill: '#ffffff'

            })

            .setOrigin(0.5).setDepth(100)

        );



        // Setup background and player

        this.background1 = this.add.tileSprite(0, 0, this.sys.game.config.width, this.sys.game.config.height, 'terraintarget1').setOrigin(0, 0).setDepth(-20);

        this.player = this.physics.add.image(50, this.sys.game.config.height / 2, 'hero-ship1').setDepth(1).setCollideWorldBounds(true).setAngle(0).setScale(0.8);



        // Create physics groups

        ['bullets: bullet', 'enemyBullets: enemyBullet', 'enemies: enemy-ship1'].forEach(g => {

            const [k, v] = g.split(': ');

            // targets are immovable (v2.84): since 2.05 every hit shoved a craft back up the screen at ~270 px/s,

            // so damaged craft escaped ("retreated too fast to fight them") and spread hits rarely became kills

            this[k] = this.physics.add.group({

                defaultKey: v,

                immovable: k === 'enemies'

            });

        });

        this.groundTargets = this.physics.add.group();

        this.boatTowers = this.physics.add.group({ immovable: true });

        this.groundTargetBullets = this.physics.add.group();

        this.terrainGraphics = this.add.graphics().setDepth(-15); // above the atlas ground, below the works

        this.terrainSprites = this.physics.add.group();

        this.powerUps = this.physics.add.group();

        ['airPilots', 'lowTierTroops', 'midTierTroops', 'highTierTroops', 'bossMice']

        .forEach(g => this[g] = this.physics.add.group());



        // Setup indicators and graphics

        this.shieldIndicator = null;
        this.weaponIndicator = null;
        this.homingMissileIndicator = null;
        this.fireRateIndicator = null;
        this.arcadeIndicators = null;

        this.playerShieldGraphics = this.add.graphics().setDepth(this.player.depth + 1);

        this.playerExtensions = this.add.graphics().setDepth(this.player.depth - 1);



        // Define target tiers

        this.airTargetTiers = {

            low: {

                assets: ['air01', 'air02', 'air03', 'air04', 'air05', 'air06', 'air07'],

                health: 20, // base ×4 (was 5); per-wave scaling stays in CATTY_FIELD.airBudget

                score: 10,

                baseScore: 10,

                velocity: 200

            },

            // v2.30 Catty Theater tiers (single-sprite art only; hp/score/speed scaled by CAT_THEATER)

            mid: {

                assets: ['air03', 'air04', 'air05', 'air06'],

                health: 20, // base ×4 (was 5)

                score: 30,

                baseScore: 30,

                velocity: 180,

                tint: 0xffb060

            },

            elite: {

                assets: ['bird01', 'bird02', 'bird03', 'bird04', 'bird05'],

                health: 20, // base ×4 (was 5)

                score: 45,

                baseScore: 45,

                velocity: 260

            },

            heavy: {

                assets: ['air07', 'air03', 'air05'],

                health: 20, // base ×4 (was 5)

                score: 80,

                baseScore: 80,

                velocity: 120,

                tint: 0xff7070

            }

        };

        this._catTheaterMiniBossSpawned = false;

        this.currentBiome = null;

        this.groundTargetTiers = {

            low: {

                assets: ['ground01', 'ground02', 'ground03', 'ground04', 'ground05'],

                health: 20, // base ×4 (was 5)

                score: 50,

                baseScore: 50

            },

            mid: {

                assets: ['fortress01', 'fortress02', 'fortress03', 'fortress04', 'fortress05'],

                health: 60, // base ×4 (was 15)

                score: 1400,

                baseScore: 1400

            },

            high: {

                assets: ['castle01', 'castle02', 'castle03', 'castle04'],

                health: 100, // base ×4 (was 25)

                score: 200,

                baseScore: 200

            }

        };



        // Setup input keys

        this.cursorKeys = this.input.keyboard.createCursorKeys();

        // Arrows and Space stay captured on a touch laptop. Touch steers as well. Neither turns the other off.

        this.input.keyboard.addCapture([

            Phaser.Input.Keyboard.KeyCodes.UP,

            Phaser.Input.Keyboard.KeyCodes.DOWN,

            Phaser.Input.Keyboard.KeyCodes.LEFT,

            Phaser.Input.Keyboard.KeyCodes.RIGHT,

            Phaser.Input.Keyboard.KeyCodes.SPACE

        ]);

        Object.entries({

            'xKey': 'X',

            'sKey': 'S',

            'wKey': 'W',

            'mKey': 'M',

            'hKey': 'H',

            'fKey': 'F',

            'oKey': 'O',

            'dKey': 'D',

            'cKey': 'C',

            'rKey': 'R',

            'iKey': 'I',

            'escKey': 'ESC',

            'f10Key': 'F10',

            'lKey': 'L',

            'f9Key': 'F9',

            'bKey': 'B',

            'f7Key': 'F7',

            'questionMarkKey': 'SHIFT+/'

        }).forEach(([key, value]) => {

            if (!cattyTestControls() && CATTY_TEST_KEYS.includes(value)) {

                this[key] = { isDown: false, _justDown: false }; // inert: JustDown() never fires

                return;

            }

            // Phaser only takes key names: '/' resolved to nothing, so ? (help) never fired before v2.71

            const code = value.includes('+') ? value.split('+')[1] : value;

            this[key] = this.input.keyboard.addKey(code === '/' ? Phaser.Input.Keyboard.KeyCodes.FORWARD_SLASH : code, !value.includes('+'));

        });

        // every build: losing focus pauses play and silences it, focus resumes both (Y8 requirement; the

        // music backend holds itself the same way)

        const onBlur = () => this.holdForFocus(true, 'blur');

        const onHidden = () => this.holdForFocus(true, 'hidden');

        const onBack = () => this.holdForFocus(false, 'focus');

        this.game.events.on('blur', onBlur);

        this.game.events.on('hidden', onHidden);

        this.game.events.on('focus', onBack);

        this.game.events.on('visible', onBack);

        this.events.once('shutdown', () => {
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
            this.shieldIndicator = null;
            this.weaponIndicator = null;
            this.homingMissileIndicator = null;
            this.fireRateIndicator = null;
            this.arcadeIndicators = null;
        });



        // Setup physics colliders

        this.physics.add.collider(this.bullets, this.enemies, this.hitEnemy, null, this);

        this.physics.add.collider(this.player, this.enemies, this.loseLife, null, this);

        this.physics.add.collider(this.player, this.enemyBullets, this.loseLife, null, this);

        this.physics.add.collider(this.player, this.groundTargetBullets, this.loseLife, null, this);

        this.physics.add.collider(this.groundTargets, this.bullets, this.hitGroundTarget, (g, b) => {

            if (g.getData('boat') && !(b && b.isHoming)) return false;

            return true;

        }, this);

        this.physics.add.collider(this.boatTowers, this.bullets, this.hitBoatTower, null, this);

        this.physics.add.collider(this.player, this.powerUps, this.collectPowerUp, null, this);



        // Setup particle effects

        this.thrust = cattyEmitter(this, {

            angle: {

                min: 80,

                max: 100

            },

            speed: {

                min: 100,

                max: 200

            },

            scale: {

                start: 0.025,

                end: 0

            },

            blendMode: 'ADD',

            on: true

        });

        this.explosion = cattyEmitter(this, {

            speed: {

                min: 100,

                max: 200

            },

            scale: {

                start: 0.025,

                end: 0

            },

            blendMode: 'ADD',

            on: false

        });



        // Setup lives and score — 2 extra lives (stock 3 = active ship + 2 reserves; CATTY_KERNEL.start_lives).

        this.lives = window.CATTY_KERNEL?.start_lives?.() ?? 3;

        this.livesIcons = this.add.group({

            key: 'hero-ship1',

            repeat: this.lives - 1,

            setScale: {

                x: 0.5,

                y: 0.5

            }

        });

        this.livesIcons.getChildren().forEach(i => i.setOrigin(0.5, 0.2).setScale(0.2).setAngle(90).setDepth(100));

        this.score = 0;

        this.highScoreText = this.add.text(this.sys.game.config.width / 2, 20, 'HIGH SCORE', {

            fontSize: '16px',

            fill: '#FFF',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setDepth(100);

        this.highScoreValueText = this.add.text(this.sys.game.config.width / 2, 40, '0', {

            fontSize: '16px',

            fill: '#FFF',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setDepth(100);



        // Load high scores and setup boss colliders

        this.loadHighScores();

        this.updateHighScoreText();

        this.physics.add.collider(this.player, this.bossBullets, this.loseLife, null, this);

        this.physics.add.collider(this.player, this.ordnance, this.loseLife, null, this);

        this.physics.add.overlap(this.bullets, this.ordnance,

            (b, ord) => window.CATTY_BOSSES?.hitOrdnance(b, ord),

            (b, ord) => window.CATTY_BOSSES ? window.CATTY_BOSSES.canHitOrdnance(b, ord) : false, this);

        this.physics.add.collider(this.boss, this.bullets, this.hitBoss, null, this);

        this.physics.add.collider(this.player, this.boss, this.loseLife, null, this);



        // Finalize setup

        this.gameOver = false;

        this.physics.resume();

        this.flickerRectangle = this.add.rectangle(

            0, 0, this.sys.game.config.width, this.sys.game.config.height, 0xFFFFFF

        ).setOrigin(0, 0).setVisible(false);

        this.input.keyboard.on('keydown-ENTER', () => {

            if (this.gameOver && !this.isEnteringInitials) this.scene.restart();

        });

        this.lastFired = 0;

        this.lastMissile = 0;

        this.gunWasDown = false;

        this.gunEdgeAt = null;

        this.gunHoldStart = 0;

        this.gunNextStream = 0;

        this.gunDebounce = 0;

        this.catHead = this.add.sprite(this.player.x, this.player.y - 10, 'pcat01k')

            .setScale(0.15).setDepth(2);

        this.catFrame = 1;

        this.time.addEvent({

            delay: 200,

            callback: () => {

                this.catFrame = (this.catFrame % 10) + 1;

                if (this.catHead.active) {

                    this.catHead.setTexture(`pcat${String(this.catFrame).padStart(2, '0')}k`);

                }

            },

            loop: true

        });

        this.drawInitialTerrain();

        window.CATTY_TOUCH?.consumeDelta(); // drop any drag left over from the title screen

        // BOSS ATTACK: the clock starts with play and the first boss comes straight in

        if (this.mode === 'bossAttack') {

            this.attackEndsAt = this.time.now + CATTY_MODES.bossAttack.seconds * 1000;

            this.time.delayedCall(1500, () => this.nextAttackBoss());

        }

        this.addDamageEffect(this.player, 5);

        window.CATTY_FIELD?.boot(this);

        this.updateTargetScores();

        // CATTY_ARCADE.boot also boots CATTY_OPTIONS (groups + colliders + W/H/O/D/S/F HUD).

        window.CATTY_ARCADE.boot(this);

    }

    updateTargetScores() {

        const multiplier = 1 + (this.wave - 1) * 0.08;

        Object.values(this.airTargetTiers).forEach(tier => tier.score = Math.floor(tier.baseScore * multiplier));

        Object.values(this.groundTargetTiers).forEach(tier => tier.score = Math.floor(tier.baseScore * multiplier));

    }

    updatePlayerExtensions(t) {}

    // 2.05's game logic counts frames (the ground scrolls 1 px a frame, the cat moves 5, air targets spawn on a

    // per-frame roll), so it runs at a fixed 60 Hz: 120/144 Hz screens and 30 fps phones play the game it was

    // tuned on (v2.84; before, a 144 Hz monitor spawned enemies 2.4x as often and a 30 fps phone half as often)

    update(t, dt) {

        this.tickDebt = Math.min((this.tickDebt || 0) + dt, 100);

        while (this.tickDebt >= 1000 / 60 - 0.5) {

            this.tickDebt -= 1000 / 60;

            this.tick(t);

        }

    }

    // Main game loop: update player, enemies, terrain, and UI

    tick(t) {

        if (this.waitingForSector) return;

        // Scroll background

        this.background1.tilePositionY -= 1;

        if (Phaser.Input.Keyboard.JustDown(this.questionMarkKey)) {

            this.toggleCommandReference();

        }

        if (Phaser.Input.Keyboard.JustDown(this.f10Key)) {

            this.highScores = [];

            this.saveHighScores();

            if (this.gameOver) {

                this.showHighScores();

            } else {

                this.updateHighScoreText();

            }

        }

        // "Press ESC to return to game": checked here because play is suspended while the reference is open

        // (since 2.05 the ESC check sat below this return, so only ? could close it)

        if (this.commandReferenceScreen && Phaser.Input.Keyboard.JustDown(this.escKey)) {

            this.toggleCommandReference();

            return;

        }

        if (this.gameOver || this.commandReferenceScreen) return;

        window.CATTY_MARCHES?.tick(this, t);

        window.CATTY_FIELD?.tick(this, t);

        if (this.mode === 'bossAttack' && this.time.now >= this.attackEndsAt) {

            this.timeUp = true;

            this.endGame();

            return;

        }

        // Handle player movement

        this.player.setVelocity(0, 0);

        const move = window.CATTY_ARCADE.movement(this.cursorKeys.left.isDown,

            this.cursorKeys.right.isDown, this.cursorKeys.up.isDown, this.cursorKeys.down.isDown,

            !!(this.arcadeFocus?.isDown || window.CATTY_TOUCH?.focusHeld));

        // Touch chrome sits at y≈H-16 (22px tall); keep the ship clear only when chrome is mounted.

        const yMax = window.CATTY_TOUCH?.chrome ? 548 : 570;

        this.player.x = Phaser.Math.Clamp(this.player.x + move.x, 20, 780);

        this.player.y = Phaser.Math.Clamp(this.player.y + move.y, 100, yMax);

        // Handle shooting and power-ups. The gun's cadence is pollGun; missiles keep their own clock.

        if (Phaser.Input.Keyboard.JustDown(this.sKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            this.shieldLevel = Math.min(this.shieldLevel + 1, 8);

            this.updateShieldIcons();

        }

        if (Phaser.Input.Keyboard.JustDown(this.wKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            this.wideShotLevel = Math.min(this.wideShotLevel + 1, 8);

            if (this.wideShotLevel > 0) this.updateWeaponIndicator();

        }

        if (Phaser.Input.Keyboard.JustDown(this.mKey)) {

            if (this.bossSpawned) {

                this.playRandomBossMusic();

            } else {

                this.playRandomBackgroundMusic();

            }

        }

        if (Phaser.Input.Keyboard.JustDown(this.hKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            this.homingMissileLevel = Math.min(this.homingMissileLevel + 1, 8);

            this.updateHomingMissileIndicator();

        }

        // F steps Rapid Fire one rung at a time and stops at 8. It steepens the gun's

        // geometric cadence. It was never given a higher rung.

        if (Phaser.Input.Keyboard.JustDown(this.fKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            this.fireRateLevel = Math.min(this.fireRateLevel + 1, 8);

            if (this.fireRateLevel > 0) this.updateFireRateIndicator();

        }

        if (Phaser.Input.Keyboard.JustDown(this.oKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            window.CATTY_OPTIONS?.collectPickup?.(this);

        }

        if (Phaser.Input.Keyboard.JustDown(this.dKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            window.CATTY_OPTIONS?.collectArmor?.(this);

        }

        if (Phaser.Input.Keyboard.JustDown(this.rKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            const repairableTargets = this.groundTargets.getChildren().filter(t => t.active && (t.getData('tierKey') === 'mid' || t.getData('tierKey') === 'high'));

            if (repairableTargets.length > 0) {

                const target = Phaser.Math.RND.pick(repairableTargets);

                this.repairBossShield(target);

            }

        }

        if (Phaser.Input.Keyboard.JustDown(this.iKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            this.toggleInvulnerability();

        }

        if (Phaser.Input.Keyboard.JustDown(this.escKey)) {

            if (this.commandReferenceScreen) {

                this.toggleCommandReference();

            } else {

                this.endGame();

            }

        }

        if (Phaser.Input.Keyboard.JustDown(this.lKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            this.wave++;

            this.updateWaveText();

            this.updateTargetScores();

        }

        if (Phaser.Input.Keyboard.JustDown(this.f9Key)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            this.wave += 5;

            this.updateWaveText();

            this.updateTargetScores();

        }

        if (Phaser.Input.Keyboard.JustDown(this.f7Key)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            this.winGame();

        }

        if (Phaser.Input.Keyboard.JustDown(this.bKey)) {

            window.CATTY_ACHIEVEMENTS?.disqualify?.(this);

            if (this.bossSpawned && this.boss.active) {

                this.boss.health = 0;

                this.hitBoss(this.boss, {

                    destroy: () => {}

                }); // Pass a dummy bullet

            } else {

                this.airTargetsDefeated = this.airTargetsToDefeat;

                this.updateTargetsRemainingText();

                if (!this.bossSpawned) {

                    this.spawnBoss();

                }

            }

        }

        // v2.55 touch: drag anywhere steers 1:1 with the finger, holding fires, a second finger adds homing missiles

        const tp = window.CATTY_TOUCH;

        if (tp && tp.enabled) {

            const d = tp.consumeDelta(),

                k = this.scale.displayScale;

            const yMax = tp.chrome ? 548 : this.sys.game.config.height;

            this.player.x = Phaser.Math.Clamp(this.player.x + d.dx * k.x, 0, this.sys.game.config.width);

            this.player.y = Phaser.Math.Clamp(this.player.y + d.dy * k.y, 0, yMax);

            if (tp.down && this.instructionsText?.active) this.instructionsText.destroy();

        }

        this.pollGun(t);

        // Update player visuals

        this.thrust.setPosition(this.player.x, this.player.y + 50);

        this.catHead.setPosition(this.player.x, this.player.y - 10);

        this.updatePlayerShield(t);

        this.updatePlayerExtensions(t);

        if (this.invulnerable) {

            if (!this.invulnerabilityGraphics) {

                this.invulnerabilityGraphics = this.add.graphics({

                    fillStyle: {

                        color: 0xff0000,

                        alpha: 0.3

                    }

                });

            }

            this.invulnerabilityGraphics.clear();

            const color = Phaser.Display.Color.HSVToRGB(t / 1000 % 1, 1, 1).color;

            this.invulnerabilityGraphics.fillStyle(color, 0.3);

            this.invulnerabilityGraphics.fillRect(0, 0, this.sys.game.config.width, this.sys.game.config.height);

        } else if (this.invulnerabilityGraphics) {

            this.invulnerabilityGraphics.destroy();

            this.invulnerabilityGraphics = null;

        }

        // Update enemy and troop positions

        [this.airPilots, this.lowTierTroops, this.midTierTroops, this.highTierTroops]

        .forEach(g => g.getChildren().forEach(c => {

            const p = c.getData('enemy') || c.getData('target');

            if (p && p.active) {

                c.setPosition(p.x, p.y + (g === this.airPilots ? -10 : 0));

                const damageGraphics = p.getData('damageGraphics');

                if (damageGraphics) {

                    damageGraphics.setPosition(p.x, p.y);

                }

                if (p.getData('isEnraged')) {

                    this.physics.moveToObject(p, this.player, p.body.velocity.y);

                } else if (p.getData('isErratic')) {

                    const er = Math.min(this.wave, 8); // capped: uncapped this teleported craft at high waves

                    p.x += Math.sin(t / (200 - er * 10)) * (er * 2);

                }

            } else {

                c.destroy();

            }

        }));



        window.CATTY_BOSSES.tick(this);

        // Update boss mice positions

        this.bossMice.getChildren().forEach((m, i) => {

            this.boss && this.boss.active ?

                m.setPosition(this.boss.x + (i - 1) * 30, this.boss.y - 20) :

                m.destroy();

        });



        // Update terrain and ground targets

        this.groundTargets.getChildren().forEach(g => {

            const driven = window.CATTY_TERRAIN?.tickGround(this, g, t);

            if (!driven && g.getData('job') === 'convoy' && g.active) {

                const span = this.sys.game.config.width;

                g.x = Phaser.Math.Clamp(g.x + Math.sin(t / 380 + g.y) * 1.1, 36, span - 36);

            }

            if (!driven && g.getData('boat') && g.active && g.body) {

                const home = g.getData('homeX');

                const span = g.getData('span') || 10;

                const limit = Math.max(4, span * 0.35);

                const vx = g.body.velocity.x || 0;

                if (g.x > home + limit) g.setVelocityX(-Math.abs(vx || 12));

                else if (g.x < home - limit) g.setVelocityX(Math.abs(vx || 12));

                const tower = g.getData('tower');

                if (tower && tower.active) tower.setPosition(g.x, g.y - (g.getData('lift') || 16));

            }

            const r = g.getData('road');

            if (r) r.y += 1;

            const damageGraphics = g.getData('damageGraphics');

            if (damageGraphics) {

                damageGraphics.setPosition(g.x, g.y);

            }

        });

        this.terrainGraphics.y += 1;

        this.terrainSprites.incY(1);

        window.CATTY_FOLK?.tick(this);

        this.terrainSprites.getChildren().forEach(s => {

            if (s.y > this.sys.game.config.height + 100) s.destroy();

        });

        if (this.terrainGraphics.y > 0) {

            this.terrainGraphics.y = -this.sys.game.config.height * 2;

            this.drawInitialTerrain(true);

        }



        // Spawn air targets randomly

        const open = window.CATTY_FIELD ? window.CATTY_FIELD.pressure(this.wave) : 1;

        if (this.arcadeState && this.time.now >= this.arcadeState.nextFlight &&

            this.enemies.countActive(true) < 18) {

            this.spawnAirTarget();

            // v5.42: introductions thicken at 75% of the rate the guns get nastier (CATTY_FIELD.density)

            const gap = window.CATTY_ARCADE.spawnGap(this.wave, this.bossSpawned);

            this.arcadeState.nextFlight = this.time.now + (window.CATTY_FIELD ? window.CATTY_FIELD.spawnEvery(gap, this) : gap);

        }



        // Update bullets

        // any edge retires a shot: missiles whose target died used to fly sideways off-screen forever (v2.84)

        this.bullets.getChildren().forEach(b => {

            const pad = b.customMissile ? 90 : (b.getData('customArsenal') ? 45 : 0);

            if (b.y < -pad || b.y > this.sys.game.config.height + pad || b.x < -pad || b.x > this.sys.game.config.width + pad) {

                b.getData('fins')?.destroy();

                b.destroy();

            } else if (b.isHoming && !b.customMissile && b.target && b.target.active) {

                this.physics.moveToObject(b, b.target, 400);

                b.setAngle(Phaser.Math.RadToDeg(

                    Phaser.Math.Angle.Between(b.x, b.y, b.target.x, b.target.y)

                ));

            }

        });



        // Clean up enemies and enemy bullets

        if (window.CAT_THEATER) {

            this.enemies.getChildren().forEach(e => window.CAT_THEATER.tickFlight(this, e, t));

        }

        this.enemies.getChildren().forEach(e => {

            // gone off the bottom, finished a scripted path off-screen, or climbed out the top

            if (e.y > this.sys.game.config.height || e.getData('offscreen') ||

                (e.y < -150 && e.body.velocity.y < 0) ||

                (e.getData('tierKey') === 'milkrun' && (e.x < -70 || e.x > this.sys.game.config.width + 70))) {

                if (e.getData('tierKey') === 'milkrun') window.CATTY_FIELD?.skipMilk(this);

                const pilot = e.getData('pilot');

                if (pilot) pilot.destroy();

                e.getData('shootTimer')?.remove();

                this.tweens.killTweensOf(e);

                e.destroy();

            } else {

                // classic sway only for classic movers (capped at wave 8 so late waves don't jitter)

                if (!e.getData('flightPattern')) {

                    const sw = Math.min(this.wave, 8);

                    e.x += Math.sin(t / (300 - sw * 20)) * (sw * 0.5);

                }

                const tK = e.getData('tierKey');

                if (tK !== 'elite' && tK !== 'miniboss' && !e.getData('pathDriven')) e.setAngle(90 + e.body.velocity.x * 0.1);

            }

        });

        this.enemyBullets.getChildren().forEach(b => {

            if (b.y > 670 || b.y < -100 || b.x < -70 || b.x > 870) b.destroy();

        });



        // Spawn ground targets randomly

        // targets now land on the roads just above the screen and scroll in (2.05 dropped them at

        // road-local coords, so most were culled at once and the rest popped in off the roads)

        const groundRoll = window.CATTY_FIELD ? window.CATTY_FIELD.pressure(this.wave) : 1;

        const spaceSector = window.CATTY_MARCHES?.isSpaceName?.(this.currentBiome && this.currentBiome.name);

        const groundDensity = window.CATTY_FIELD ? window.CATTY_FIELD.density(this) : 1; // v5.42, same 75% share

        if (!spaceSector && Math.random() < Math.min(0.012, (this.bossSpawned && this.boss.active ? 0.008 : 0.0016 + groundRoll * 0.0032) * groundDensity)) {

            if (!(Math.random() < 0.4 && this.spawnNavyBoat())) this.spawnGroundTarget();

        }



        // Clean up boss bullets

        // cull boss bullets at every edge (2.05 only culled the left edge, so the rest lived forever)

        this.bossBullets.getChildren().forEach(b => {

            if (b.x < -50 || b.x > this.sys.game.config.width + 50 ||

                b.y < -50 || b.y > this.sys.game.config.height + 50) {

                b.destroy();

                return;

            }

            const from = b.getData('bloomFrom');

            if (from) {

                const k = Math.min(1, Phaser.Math.Distance.Between(from.x, from.y, b.x, b.y) / 180);

                b.setAlpha(0.2 + 0.8 * k).setScale(b.getData('fullScale') * (0.45 + 0.55 * k));

                if (k >= 1) b.setData('bloomFrom', null);

            }

        });



        // Update score and lives

        if (this.highScores.length && this.score > this.highScores[0].score) {

            this.updateHighScoreText(this.score);

        }

        this.updateScoreText();

        this.updateWaveText();

        this.updateTargetsRemainingText();

        if (this.score > this.nextLifeScore) {

            this.lives++;

            this.hull = window.CATTY_FIELD?.HULL_MAX ?? 10;

            window.CATTY_FIELD?.paintHull(this);

            // Growing-gap extends: T(1)=30000; after nth award, add gap(n+1)=50000+20000*(n-1)

            // → thresholds 30k, 80k, 150k, 240k, 350k, … (gaps 50k, 70k, 90k, 110k, …).

            this.scoreExtendsAwarded = (this.scoreExtendsAwarded | 0) + 1;

            const n = this.scoreExtendsAwarded;

            this.nextLifeScore += 50000 + 20000 * (n - 1);

            const i = this.livesIcons.create(0, 0, 'hero-ship1')

                .setOrigin(0.5, 0.2).setScale(0.2).setAngle(90).setDepth(100);

            this.updateLivesIcons();

            this.showExtendText();

        }



        // Update ground target bullets

        this.groundTargetBullets.getChildren().forEach(b => {

            if (b.isScudMissile && b.active && this.player && this.player.active) {

                const a = Phaser.Math.Angle.Between(b.x, b.y, this.player.x, this.player.y),

                    c = Phaser.Math.RadToDeg(b.body.velocity.angle()),

                    n = Phaser.Math.Angle.RotateTo(Phaser.Math.DegToRad(c), a, 0.005);

                this.physics.velocityFromAngle(Phaser.Math.RadToDeg(n), 200, b.body.velocity);

                b.setAngle(Phaser.Math.RadToDeg(n) + 90);

            }

            if (b.getData('mine')) b.setScale(1.7 + Math.sin(this.time.now / 140 + b.x) * 0.35);

            if (b.y > this.sys.game.config.height + 100 || b.y < -100 ||

                b.x < -100 || b.x > this.sys.game.config.width + 100) b.destroy();

        });



        // Clean up ground targets

        this.groundTargets.getChildren().forEach(t => {

            if (t.y > this.sys.game.config.height + 50 || t.x < -100 || t.x > this.sys.game.config.width + 100) {

                t.getData('road')?.destroy();

                const tower = t.getData('tower');

                if (tower) tower.destroy();

                t.destroy();

            }

        });



        // Update power-up visuals

        this.powerUps.getChildren().forEach(p => {

            const g = p.getData('graphics'),

                ty = p.getData('type'),

                c = p.getData('container'),

                left = p.getData('expires') - this.time.now;

            // a token blinks out after 12 s (v2.84): since 2.05 tokens bounced forever, and once hits landed

            // (v2.84 immovable targets) dozens of them buried the play

            if (left <= 0) {

                c.destroy();

                p.destroy();

                return;

            }

            c.setVisible(left > 3000 || Math.floor(left / 120) % 2 === 0);

            c.setPosition(p.x, p.y);

            g.clear();

            if (window.CATTY_WEAPONS?.drawCyclingCapsule(this, p, t)) return;

            const co = Phaser.Display.Color.HSVToRGB(t / 1000 % 1, 1, 1);

            if (ty === 'O' && window.CATTY_OPTIONS?.drawOptionPickup) {

                window.CATTY_OPTIONS.drawOptionPickup(g, co.color);

                return;

            }

            if (ty === 'D' && window.CATTY_OPTIONS?.drawArmorPickup) {

                window.CATTY_OPTIONS.drawArmorPickup(g, co.color);

                return;

            }

            g.lineStyle(4, co.color).fillStyle(co.color, 0.3);

            if (ty === 'W') g.strokeCircle(0, 0, 20);

            else if (ty === 'H') {

                const tr = new Phaser.Geom.Triangle.BuildEquilateral(0, -3, 30);

                Phaser.Geom.Triangle.Rotate(tr, Math.sin(t / 200) * 0.1);

                g.strokeTriangleShape(tr);

            } else if (ty === 'F') {

                const r = 21,

                    a = t / 300;

                g.strokePoints([0, 1, 2, 3].map(k => new Phaser.Math.Vector2(

                    Math.cos(a + k * Math.PI / 2) * r, Math.sin(a + k * Math.PI / 2) * r

                )), true);

            } else if (ty === 'S') {

                const pe = new Phaser.Geom.Polygon([0, -20, 19, -6, 12, 16, -12, 16, -19, -6]),

                    a = t / 500;

                g.strokePoints(pe.points.map(p => new Phaser.Math.Vector2(

                    p.x * Math.cos(a) - p.y * Math.sin(a),

                    p.x * Math.sin(a) + p.y * Math.cos(a)

                )), true);

            } else if (ty === 'R') {

                g.lineStyle(4, 0x9dffb0).strokeCircle(0, 0, 16).lineBetween(-8, 0, 8, 0).lineBetween(0, -8, 0, 8);

            } else if (ty === 'P') {

                g.lineStyle(4, 0xfff3a0).strokeCircle(0, 0, 8).strokeCircle(0, 0, 16);

            }

        });



        // Update indicators and shields

        this.shieldIndicator?.update(t);

        this.weaponIndicator?.update(t);

        this.updateWeaponIndicator();

        this.homingMissileIndicator?.update(t);

        this.fireRateIndicator?.update(t);

        this.updateBossShields(t);

        this.updateSongNameDisplay(t);

        // v2.78: repairs share one recharge of max(4 s, 12 s / repairers on screen). Each fortress and castle

        // still has its own 5-9 s cooldown, but with 7-13 of them on screen the boss re-shielded ~1.3 times a

        // second and could not be beaten; now destroying repairers still slows the healing, and pressure wins

        if ((this.bossSpawned || this.isDogShipWave) && this.boss.active && this.bossShields < this.wave &&

            t >= (this.nextRepairAt || 0)) {

            const repairers = this.groundTargets.getChildren().filter(target => {

                const tier = target.getData('tierKey');

                return (tier === 'mid' || tier === 'high') && target.active && !target.getData('boat') && target.y > 0 &&

                    target.y < this.sys.game.config.height;

            });

            const ready = repairers.find(target => t > target.getData('nextRepairTime'));

            if (ready) {

                this.repairBossShield(ready);

                ready.setData('nextRepairTime', t + Phaser.Math.Between(5000, 9000));

                this.nextRepairAt = t + Math.max(4000, 12000 / repairers.length);

            }

        }

        window.CATTY_ARCADE.tick(this);

    }

    // Update player shield visuals

    updatePlayerShield(t) {

        this.playerShieldGraphics.clear();

        if (this.shieldLevel <= 0) return;

        this.playerShieldGraphics.setPosition(this.player.x, this.player.y);

        for (let i = 0; i < this.shieldLevel; i++) {

            const rX = this.player.width * this.player.scaleX / 2 + 8 + i * 4,

                rY = (this.player.height * this.player.scaleY / 2 + 8) * 1.4 + i * 2,

                [c, a] = this.shieldLevel === 8 ? [Phaser.Display.Color.HSVToRGB((t / 1000 + i * 0.1) % 1, 1, 1).color,

                    0.4 + Math.sin(t / 150 + i * 0.5) * 0.3

                ] : [Phaser.Display.Color.HSVToRGB(0.33, 0.6, 0.5 + this.shieldLevel / 8 * 0.5).color,

                    0.2 + i / this.shieldLevel * 0.4

                ];

            this.playerShieldGraphics.lineStyle(3, c, a).strokeEllipse(0, 0, rX, rY);

        }

    }

    repairBossShield(target) {

        if (this.bossShields < this.wave) {

            this.bossShields++;

            // a layer restored from nothing comes back whole (before v2.78 it kept the spent layer's 0 or less,

            // so it broke on the very next hit)

            if (this.boss.shieldHealth <= 0) this.boss.shieldHealth = this.wave > 12 ? 4 : 10;

        }

        this.createLightningEffect(target, this.boss);



        const tier = target.getData('tierKey');

        let message = '';

        if (tier === 'mid') {

            message = 'FORTRESS REPAIRED BOSS SHIELD !!';

        } else if (tier === 'high') {

            message = 'CASTLE REPAIRED BOSS SHIELD !!';

        }

        if (message) {

            this.displayRepairMessage(message);

        }

    }

    createLightningEffect(start, end) {

        const lightningGfx = this.add.graphics().setDepth(200);

        const startPos = new Phaser.Math.Vector2(start.x, start.y);

        const endPos = new Phaser.Math.Vector2(end.x, end.y);

        const midX = (startPos.x + endPos.x) / 2;

        const midY = (startPos.y + endPos.y) / 2;

        const controlX = midX + Phaser.Math.Between(-100, 100);

        const controlY = midY - Phaser.Math.Between(100, 200);

        const curve = new Phaser.Curves.QuadraticBezier(startPos, new Phaser.Math.Vector2(controlX, controlY), endPos);

        const points = curve.getPoints(32);

        lightningGfx.lineStyle(2, 0x88ffff, 1);

        lightningGfx.beginPath();

        for (let i = 0; i < points.length; i++) {

            const p = points[i];

            if (i === 0) {

                lightningGfx.moveTo(p.x, p.y);

            } else {

                lightningGfx.lineTo(p.x, p.y);

            }

        }

        lightningGfx.strokePath();

        const emitter = cattyEmitter(this, {

            speed: 0,

            scale: {

                start: 0.1,

                end: 0

            },

            blendMode: 'ADD',

            lifespan: 400,

            tint: 0x00ffff

        });

        emitter.addEmitZone({

            source: curve,

            type: 'edge',

            quantity: 64

        });



        this.time.delayedCall(200, () => {

            emitter.stop();

        });

        this.tweens.add({

            targets: lightningGfx,

            alpha: 0,

            duration: 500,

            onComplete: () => {

                lightningGfx.destroy();

                this.time.delayedCall(400, () => emitter.destroy());

            }

        });

    }

    displayRepairMessage(message) {

        if (this.repairMessageShowing) return; // one banner at a time when several repairs land together

        this.repairMessageShowing = true;

        const x = this.sys.game.config.width / 2,

            y = this.sys.game.config.height / 2;

        const bg = this.add.graphics({

            x,

            y

        }).setDepth(199);

        const repairText = this.add.text(

            x,

            y,

            message, {

                fontFamily: "'Press Start 2P'",

                fontSize: '32px',

                fill: '#ffffff',

                stroke: '#ff00ff',

                strokeThickness: 6,

                align: 'center',

                wordWrap: {

                    width: this.sys.game.config.width * 0.9

                }

            }

        ).setOrigin(0.5).setDepth(200).setScale(1);

        const textBounds = repairText.getBounds();

        bg.x = textBounds.x - 20;

        bg.y = textBounds.y - 20;

        this.tweens.add({

            targets: [repairText, bg],

            alpha: 0,

            duration: 300,

            delay: 2700,

            ease: 'Power1',

            onComplete: () => {

                // stop the endless pulse first: its onUpdate restyles the text and crashed on a destroyed frame

                this.tweens.killTweensOf(repairText);

                repairText.destroy();

                bg.destroy();

                this.repairMessageShowing = false;

            }

        });

        this.tweens.add({

            targets: repairText,

            scale: 1.1,

            duration: 150,

            repeat: -1,

            yoyo: true,

            ease: 'Sine.easeInOut',

            onUpdate: (tween, target) => {

                const color = Phaser.Display.Color.HSVToRGB(this.time.now / 500 % 1, 1, 1).color;

                const strokeColor = Phaser.Display.Color.IntegerToColor(color);

                target.setStroke(strokeColor.rgba);

                bg.clear().fillStyle(0x000000, 0.7)

                    .fillRoundedRect(0, 0, textBounds.width + 40, textBounds.height + 40, 15)

                    .lineStyle(4, color, 0.9)

                    .strokeRoundedRect(0, 0, textBounds.width + 40, textBounds.height + 40, 15);

            }

        });

    }

    // Spawn boss with warning and animations

    spawnBoss() {

        if (this.gameOver || this.bossSpawned) return;

        // a ram destroyed the parked boss; setTexture then read scene on the dead image and stopped play

        if (!this.boss || !this.boss.scene) {

            this.boss = this.physics.add.image(this.sys.game.config.width / 2, -200, 'boss')

                .setDepth(1).setAngle(180).setCollideWorldBounds(true).setImmovable(true).setVisible(false);

            this.boss.body.setEnable(false);

            this.boss.health = 50;

            this.boss.shieldGraphics = null;

        }

        this.bossSpawned = true;

        this.bossShields = this.wave;

        this.boss.shieldHealth = this.bossShields > 0 ? (this.wave > 12 ? 4 : 10) : 0;

        const isDogShip = this.wave >= 50; // Check if it's the dogship wave

        this.isDogShipWave = isDogShip;

        if (isDogShip) window.CattyMusic.warm('dogship');

        this.boss.clearTint(); // a boss killed mid hit-flash kept its red tint into the next boss

        if (isDogShip) {

            // The dog-ship art is drawn bow-down (spikes forward, engine trail up), so no rotation.

            // Arcade bodies keep the 128px 'boss' size across setTexture, so fit the body to the hull.

            this.boss.setTexture('dogship').setAngle(0).setScale(1.5).setBlendMode(Phaser.BlendModes.NORMAL);

            this.boss.body.setSize(250, 220, false).setOffset(195, 70);

            this.boss.setData('hullWidth', 250);

        } else {

            window.CATTY_BOSSES.prepare(this);

        }

        const w = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height / 2, 'WARNING! HERE COMES THE STRONG ONE!', {

            fontSize: '32px',

            fill: '#ff0000',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setWordWrapWidth(this.sys.game.config.width * 0.8).setAlign('center').setDepth(100);

        this.tweens.add({

            targets: w,

            alpha: {

                from: 1,

                to: 0

            },

            duration: 500,

            ease: 'Linear',

            yoyo: true,

            repeat: 5,

            onStart: () => {

                this.bossSpawnSound.play();

                this.fadeOutMusic(this.currentBackgroundMusic, 2000);

            },

            onUpdate: () => {

                const c = Phaser.Display.Color.RandomRGB();

                w.setColor(`rgb(${c.r},${c.g},${c.b})`);

            },

            onComplete: () => {

                w.destroy();

                this.time.delayedCall(1000, () => {

                    if (isDogShip) {

                        this.playDogShipMusic();

                    } else {

                        this.playRandomBossMusic();

                    }

                    this.boss.setActive(true).setVisible(true).body.setEnable(true);

                    if (!this.boss.shieldGraphics) {

                        this.boss.shieldGraphics = this.add.graphics().setDepth(this.boss.depth + 1);

                    }

                    // N = wave (1-based). HP = (base×10)×1.1^N with base 50. Replaces prior 50+10×wave (/3 after wave 12).

                    this.boss.health = window.CATTY_KERNEL?.boss_hp?.(this.wave) ?? Math.floor(500 * Math.pow(1.1, this.wave));

                    this.boss.setData('fullHealth', this.boss.health).setData('arcadeBeat', 0);

                    this.boss.speed = 5 + this.bossRespawnCount;

                    this.boss.setPosition(this.sys.game.config.width / 2, 100);

                    this.bossMice.clear(true, true);

                    for (let i = 0; i < 3; i++) {

                        this.bossMice.create(

                                this.boss.x + (i - 1) * 30,

                                this.boss.y - 20,

                                `mouse0${Phaser.Math.Between(1, 5)}`

                            ).setScale(0.2).setDepth(this.boss.depth + 1)

                            .setTint(Phaser.Display.Color.RandomRGB(100, 255).color);

                    }

                    if (!isDogShip) window.CATTY_BOSSES.start(this);

                    const swayMargin = Math.max(100, (this.boss.getData('hullWidth') || 0) * this.boss.scaleX / 2);

                    if (isDogShip) {

                        this.tweens.add({

                            targets: this.boss,

                            x: {

                                from: swayMargin,

                                to: this.sys.game.config.width - swayMargin

                            },

                            duration: 3600,

                            ease: 'Sine.easeInOut',

                            yoyo: true,

                            loop: -1

                        });

                        this.tweens.add({

                            targets: this.boss,

                            y: {

                                from: 80,

                                to: 155

                            },

                            duration: 1800,

                            ease: 'Sine.easeInOut',

                            yoyo: true,

                            loop: -1

                        });

                    }

                    const bossGap = () => (window.CATTY_FIELD ? window.CATTY_FIELD.shotGap(850, this) : 850);

                    this.bossShootTimer = this.time.addEvent({

                        delay: bossGap(),

                        callback: () => {

                            if (this.bossShootTimer) this.bossShootTimer.delay = bossGap();

                            this.shootBossBullet();

                        },

                        callbackScope: this,

                        loop: true

                    });

                });

            }

        });

    }

    // Update boss shield visuals

    updateBossShields(t) {

        if (!this.boss.shieldGraphics || !this.boss.active) return;

        this.boss.shieldGraphics.clear().setPosition(this.boss.x, this.boss.y);

        if (this.bossShields > 0) {

            const r = (this.boss.getData('hullWidth') || this.boss.width) * this.boss.scaleX / 2;

            for (let i = 0; i < this.bossShields; i++) {

                const p = Array(8).fill().map((_, j) => new Phaser.Math.Vector2(

                        Math.cos(j / 8 * 2 * Math.PI) * (r + 20 + i * 15),

                        Math.sin(j / 8 * 2 * Math.PI) * (r + 20 + i * 15) / (this.boss.scaleX / this.boss.scaleY)

                    )),

                    a = t / (2000 + i * 200),

                    c = Math.cos(a),

                    s = Math.sin(a);

                p.forEach(pt => {

                    const x = pt.x * c - pt.y * s;

                    pt.y = pt.x * s + pt.y * c;

                    pt.x = x;

                });

                this.boss.shieldGraphics.lineStyle(3, Phaser.Display.Color.HSVToRGB(

                    (t / 3000 + i * 0.1) % 1, 1, 1

                ).color, 0.9).strokePoints(p, true);

            }

        }

    }

    // Gun: a slow press is one shot. Faster presses pay a geometric burst.

    // Holding past the grace streams, and the stream tightens with Rapid Fire.

    pollGun(t) {

        const tp = window.CATTY_TOUCH;

        const touchOn = !!(tp && tp.enabled);

        const missileDown = !!(this.xKey && this.xKey.isDown) || (touchOn && tp.fingers > 1);

        const gunDown = !!(this.cursorKeys.space && this.cursorKeys.space.isDown) ||

            (touchOn && tp.down && !(tp.fingers > 1));

        const F = window.CATTY_FIELD;

        if (gunDown && !this.gunWasDown) {

            const dt = this.gunEdgeAt == null ? 9999 : (t - this.gunEdgeAt);

            if (t >= this.gunDebounce) {

                const n = F ? F.shotsForGap(dt, this.fireRateLevel) : 1;

                this.fireGunBurst(n);

                this.gunDebounce = t + 42;

                this.gunEdgeAt = t;

            }

            this.gunHoldStart = t;

            this.gunNextStream = t + (F ? F.HOLD_GRACE : 150);

        } else if (gunDown && this.gunWasDown && t >= this.gunNextStream) {

            const held = t - this.gunHoldStart;

            const gap = F ? F.streamGap(held, this.fireRateLevel) : 120;

            const n = F ? F.streamPellets(gap, this.fireRateLevel) : 1;

            this.fireGunBurst(n);

            this.gunNextStream = t + gap;

        }

        this.gunWasDown = gunDown;

        if (missileDown && t > this.lastMissile) this.shootMissile(t);

    }

    fireGunBurst(n) {

        if (!this.player?.active) return;

        if (window.CATTY_WEAPONS) {

            window.CATTY_WEAPONS.fireShot(this, n);

            return;

        }

        const fan = Math.max(1, (this.wideShotLevel | 0) + 1);

        const count = Math.max(1, Math.min(n | 0, Math.floor(36 / fan)));

        if (this.time.now - (this.lastShotSound || 0) > 55) {

            this.sound.play('shootSound');

            this.lastShotSound = this.time.now;

        }

        for (let k = 0; k < count; k++) this.emitFan(k);

    }

    emitFan(k) {

        const bA = -90,

            s = 10,

            y0 = this.player.y - 50 - k * 18;

        for (let i = 0; i <= this.wideShotLevel; i++) {

            const b = this.bullets.create(this.player.x, y0, 'bullet');

            if (!b || !b.body) continue;

            const a = bA + (i - this.wideShotLevel / 2) * s;

            this.physics.velocityFromAngle(a, 600, b.body.velocity);

            b.setAngle(a).setScale(2);

            if (this.wideShotLevel >= 8) this.addShimmerEffect(b);

        }

    }

    // Missiles keep the old ladder on their own clock, so they do not gate the gun.

    fireInterval() {

        return 250 - this.fireRateLevel * 15.625;

    }

    // Shoot homing missiles

    shootMissile(t) {

        if (window.CATTY_WEAPONS) {

            window.CATTY_WEAPONS.fireMissile(this, t);

            return;

        }

        // A flare post burns bright: homing heads prefer it to anything behind it.

        const flarePull = (t) => Phaser.Math.Distance.Between(this.player.x, this.player.y, t.x, t.y) *

            (t.getData('job') === 'flare' ? 0.18 : 1);

        const tg = this.groundTargets.getChildren().filter(t => t.active && t.y > 0).sort((a, b) =>

            flarePull(a) - flarePull(b)

        );

        for (let i = 0; i < Math.min(tg.length, this.homingMissileLevel + 1); i++) {

            const b = this.bullets.create(this.player.x, this.player.y - 50, 'bullet');

            b.isHoming = true;

            b.target = tg[i];

            b.setScale(0.5, 1.5);

            b.setAngle(Phaser.Math.RadToDeg(

                Phaser.Math.Angle.Between(b.x, b.y, b.target.x, b.target.y)

            ));

            const d = Math.max(0, 1 - Math.min(1, this.homingMissileLevel / 8));

            b.setTint(Phaser.Display.Color.GetColor(255 * d, 255 * d, 255 * d));

            this.addMissileFins(b);

            if (this.homingMissileLevel >= 8) this.addShimmerEffect(b, 0.1);

        }

        this.lastMissile = t + this.fireInterval();

        this.sound.play('shootSound');

    }

    // Add shimmer effect to bullets

    addShimmerEffect(tg, sS = 0.05) {

        const e = cattyEmitter(this, {

            speed: 10,

            scale: {

                start: sS,

                end: 0

            },

            blendMode: 'ADD',

            lifespan: 300,

            frequency: 100,

            tint: [0xffff00, 0xffa500, 0xffffff]

        });

        e.startFollow(tg);

        tg.on('destroy', () => {

            e.stop();

            this.time.delayedCall(300, () => e.destroy());

        });

    }

    // Add fins to homing missiles

    addMissileFins(b) {

        const f = this.add.graphics();

        b.setData('fins', f);

        const u = () => {

            if (!b.active) {

                f.destroy();

                b.getData('finUpdater')?.destroy();

                return;

            }

            f.clear().lineStyle(2, 0xffffff, 1);

            const a = Phaser.Math.DegToRad(b.angle),

                l = b.height * b.scaleY / 2,

                fl = 10,

                fa = Math.PI / 1.5,

                [rX, rY] = [Math.cos(a) * l, Math.sin(a) * l],

                [f1X, f1Y] = [b.x - rX + Math.cos(a + fa) * fl, b.y - rY + Math.sin(a + fa) * fl],

                [f2X, f2Y] = [b.x - rX + Math.cos(a - fa) * fl, b.y - rY + Math.sin(a - fa) * fl],

                [frX, frY] = [Math.cos(a) * l, Math.sin(a) * l],

                [ff1X, ff1Y] = [b.x + frX + Math.cos(a + fa) * fl, b.y + frY + Math.sin(a + fa) * fl],

                [ff2X, ff2Y] = [b.x + frX + Math.cos(a - fa) * fl, b.y + frY + Math.sin(a - fa) * fl];

            f.beginPath()

                .moveTo(b.x - rX, b.y - rY).lineTo(f1X, f1Y)

                .moveTo(b.x - rX, b.y - rY).lineTo(f2X, f2Y)

                .moveTo(b.x + frX, b.y + frY).lineTo(ff1X, ff1Y)

                .moveTo(b.x + frX, b.y + frY).lineTo(ff2X, ff2Y)

                .strokePath();

        };

        b.setData('finUpdater', this.time.addEvent({

            delay: 16,

            loop: true,

            callback: u,

            callbackScope: this

        }));

    }

    // Shoot boss bullets with varying patterns

    shootBossBullet() {

        return window.CATTY_ARCADE.bossFire(this);

    }

    legacyBossBulletPattern() {

        if (!this.boss.visible) return;

        const p = this.wave % 4;

        const n = Math.max(1, Math.round(1 + (this.wave - 1) * 0.35));

        switch (p) {

            case 0:

                for (let i = 0; i < n; i++)

                    this.createBossBullet(this.boss.x, this.boss.y, 90 + (i - (n - 1) / 2) * 15);

                break;

            case 1:

                for (let i = 0; i < n; i++)

                    this.createBossBullet(this.boss.x, this.boss.y,

                        (this.time.now / 10) % 360 + i * (360 / Math.max(1, n)));

                break;

            case 2:

                if (this.player && this.player.active)

                    for (let i = 0; i < n; i++)

                        this.createBossBullet(this.boss.x, this.boss.y,

                            Phaser.Math.RadToDeg(Phaser.Math.Angle.Between(

                                this.boss.x, this.boss.y, this.player.x, this.player.y

                            )) + (i - (n - 1) / 2) * 5);

                break;

            case 3:

                for (let i = 0; i < n + 1; i++)

                    this.createBossBullet(this.boss.x, this.boss.y, Phaser.Math.Between(0, 360));

                break;

        }

    }

    // Create a single boss bullet

    createBossBullet(x, y, a) {

        const b = this.bossBullets.create(x, y, 'shotgreen');

        const shotEase = window.CATTY_FIELD ? window.CATTY_FIELD.pressure(this.wave) : 1;

        const heatSpeed = window.CATTY_FIELD ? window.CATTY_FIELD.waveHeat(this.wave).speed : 1;

        this.physics.velocityFromAngle(a, (110 + shotEase * 150) * heatSpeed, b.body.velocity);

        // v2.74 "bloom from the hull": late-wave bullets (3x scale, additive) spawned on top of each other

        // and whited out the boss they came from; each one now blooms to full size and brightness over

        // its first ~180 px, so the hull stays readable and every bullet is at full strength near the player

        const fullScale = Math.min(1.1, 0.5 + this.wave * 0.03);

        b.setAngle(a - 90).setScale(fullScale * 0.45).setAlpha(0.2).setBlendMode(Phaser.BlendModes.ADD)

            .setData('bloomFrom', {

                x,

                y

            }).setData('fullScale', fullScale);

        const iT = Phaser.Display.Color.HSVToRGB(0, 1, 1).color;

        b.setTint(iT);

        this.tweens.add({

            targets: b,

            props: {

                tint: {

                    getStart: () => iT,

                    getEnd: () => Phaser.Display.Color.HSVToRGB(1, 1, 1).color

                }

            },

            duration: 500 + Math.random() * 500,

            ease: 'Sine.easeInOut',

            yoyo: true,

            repeat: -1,

            onUpdate: (tw, t) => t.setTint(Phaser.Display.Color.HSVToRGB(

                (this.time.now / Math.max(400, 2000 - this.wave * 100)) % 1, 1, 1 // divisor went negative after wave 20

            ).color)

        });

        if (this.wave > 2) {

            const e = cattyEmitter(this, {

                speed: 20,

                scale: {

                    start: 0.2,

                    end: 0

                },

                blendMode: 'ADD',

                lifespan: 300,

                frequency: Math.max(0, 100 - this.wave * 10)

            });

            e.startFollow(b);

            this.time.delayedCall(2000, () => e.stop());

            b.once('destroy', () => {

                e.stop();

                this.time.delayedCall(300, () => e.destroy());

            });

        }

        b.once('destroy', () => this.tweens.killTweensOf(b)); // the endless tint tween outlived its bullet

    }

    // Handle bullet hitting enemy

    hitEnemy(b, e) {

        const dmg = window.CATTY_WEAPONS

            ? window.CATTY_WEAPONS.damageAgainst(this, b, e.getData('isMiniBoss') ? 'miniboss' : 'aerial', e)

            : 1;

        b.getData?.('fins')?.destroy();

        b.destroy();

        e.health -= dmg;

        window.CATTY_FIELD?.hurtNote(this, e);

        window.CATTY_ARCADE.impact(this, e.x, e.y, e.health <= 0);

        if (e.health <= 0) {

            this.airDown = (this.airDown || 0) + 1;

            this.secAirDown = (this.secAirDown || 0) + 1;

            const milk = e.getData('tierKey') === 'milkrun' && window.CATTY_FIELD;

            const s = milk

                ? window.CATTY_FIELD.claimMilk(this)

                : e.scoreValue + (window.CATTY_KERNEL ? window.CATTY_KERNEL.wave_score_bonus(this.wave) : 0);

            this.score += s;

            this.updateHighScoreText();

            this.airTargetsDefeated++;

            if (milk) window.CATTY_FIELD.showHaulPay(this, e.x, e.y, s);

            else this.displayScore(e.x, e.y, s);

            const pilot = e.getData('pilot');

            if (pilot) {

                pilot.destroy();

            }

            const shootTimer = e.getData('shootTimer');

            if (shootTimer) {

                shootTimer.remove();

            }

            const damageGraphics = e.getData('damageGraphics');

            if (damageGraphics) {

                damageGraphics.destroy();

            }

            const isMiniBoss = e.getData('isMiniBoss');

            window.CATTY_FIELD?.onAirDown(this, e);

            // v4.56 roles settle up: a shot leader breaks its flight; a carrier spills its brood.

            if (e.getData('leader')) this.enemies.getChildren().forEach(o => {

                if (o.active && o !== e && o.getData('leaderRef') === e) {

                    o.setData('pathDriven', false);

                    o.setData('flightPattern', 'zigzag');

                    o.setData('flightT0', this.time.now);

                    o.setVelocity(Phaser.Math.RND.sign() * 140, 170);

                }

            });

            const carrierAt = e.getData('role') === 'carrier' && !e.getData('child') ? { x: e.x, y: e.y } : null;

            this.tweens.killTweensOf(e);

            e.destroy();

            if (carrierAt && window.CAT_THEATER) [-26, 26].forEach(dx => {

                const kid = this.spawnAirUnit(window.CAT_THEATER, carrierAt.x + dx, carrierAt.y,

                    { pattern: 'dive', tier: 'low', v: 200, dir: dx < 0 ? -1 : 1 }, 0);

                if (kid) kid.setData('child', true);

            });

            this.sound.play('enemyExplosionSound');

            this.explosion.explode(15, e.x, e.y);

            if (isMiniBoss) this.createBossExplosion(e.x, e.y);

            this.rollPowerUp(e.x, e.y, 7);

            if (!this.bossSpawned && this.airTargetsToDefeat > 0 &&

                this.airTargetsDefeated >= this.airTargetsToDefeat) this.spawnBoss();

        } else {

            e.setTint(0xff0000);

            this.time.delayedCall(100, () => {

                if (e.active) {

                    const bT = e.getData('baseTint');

                    bT ? e.setTint(bT) : e.clearTint();

                }

            });

            const randomChoice = Phaser.Math.RND.frac();

            if (randomChoice < 0.33) {

                e.setData('isEnraged', true);

                e.body.velocity.y *= 1.5;

            } else if (randomChoice < 0.66) {

                e.setData('isErratic', true);

            }

        }

        this.updateDamageEffect(e);

    }

    // Handle bullet hitting boss

    hitBoss(b, bu) {

        const dmg = (bu && bu.getData && window.CATTY_WEAPONS)

            ? window.CATTY_WEAPONS.damageAgainst(this, bu, 'boss', b)

            : 1;

        bu.getData?.('fins')?.destroy();

        bu.destroy();

        if (this.bossShields > 0) {

            this.boss.shieldHealth -= dmg;

            if (this.boss.shieldHealth <= 0) {

                this.bossShields--;

                if (this.bossShields > 0) this.boss.shieldHealth = this.wave > 12 ? 4 : 10;

            }

            this.sound.play('playerHitSound');

            this.createBossHitEffect(b.x, b.y, 'shield');

        } else {

            if (b.health > 0) b.health -= dmg;

            b.setTint(0xff0000);

            this.tweens.add({

                targets: b,

                x: b.x + Phaser.Math.Between(-5, 5),

                y: b.y + Phaser.Math.Between(-5, 5),

                duration: 50,

                yoyo: true,

                onComplete: () => b.active && b.clearTint()

            });

            this.createBossHitEffect(b.x, b.y, 'hull');

            if (b.health <= 0) {

                b.setVisible(false).setActive(false).body.setEnable(false);

                this.bossShootTimer?.destroy();

                window.CATTY_ARCADE.cancelBullets(this);

                window.CATTY_ACHIEVEMENTS.event(this, 'bosses');

                this.boss.shieldGraphics?.clear();

                this.bossMice.clear(true, true);

                const s = 11200 * this.wave + Phaser.Math.Between(-1000, 1000);

                this.score += s;

                this.updateHighScoreText(this.score);

                const st = this.displayScore(b.x, b.y, s, {

                    fontFamily: "'Russo One'",

                    fontSize: '96px',

                    fill: '#000000',

                    stroke: '#ffffff',

                    strokeThickness: 6

                }).setDepth(100);

                this.tweens.add({

                    targets: st,

                    y: b.y - 150,

                    alpha: 0,

                    scale: 3,

                    duration: 2500,

                    ease: 'Cubic.easeIn',

                    onComplete: () => st.destroy()

                });

                this.createBossExplosion(b.x, b.y);

                this.sound.play('enemyExplosionSound');

                this.bossRespawnCount++;

                if (this.isDogShipWave && !this.gameOver) {

                    this.winGame();

                } else if (!this.gameOver && this.airTargetsDefeated >= this.airTargetsToDefeat) {

                    this.beginNextSector();

                }

            } else {

                this.sound.play('enemyExplosionSound');

            }

        }

        this.updateDamageEffect(b);

    }

    // Handle player losing a life

    loseLife(p, e) {

        if (this.invulnerable) return;

        // Wingcat Options intercept hostile craft ramming before shields / hull.

        if (window.CATTY_OPTIONS?.interceptPlayerHit?.(this, e)) return;

        // Enemy shots (bullets/ordnance) deal ×2 to main-ship shields/hull; boss shots deal ×3 (heightened lethality); craft ram stays ×1.

        const isEnemyShot = !!(e && e !== this.boss && e !== this.player && (

            (this.enemyBullets && this.enemyBullets.contains(e)) ||

            (this.groundTargetBullets && this.groundTargetBullets.contains(e)) ||

            (this.bossBullets && this.bossBullets.contains(e)) ||

            (this.ordnance && this.ordnance.contains(e)) ||

            e.getData?.('ordData') ||

            e.getData?.('mine') ||

            e.isScudMissile

        ));

        const isBossShot = !!(isEnemyShot && ((this.bossBullets && this.bossBullets.contains(e)) || (this.ordnance && this.ordnance.contains(e))));

        let dmg = isBossShot ? 3 : (isEnemyShot ? 2 : 1);

        // bullets and craft go away on contact; the boss and the player stay

        if (e && e !== this.boss && e !== this.player) e.destroy();

        if (this.shieldLevel > 0) {

            const soak = Math.min(this.shieldLevel, dmg);

            this.shieldLevel -= soak;

            dmg -= soak;

            this.updateShieldIcons();

            this.flickerScreen();

            this.sound.play('playerHitSound');

            if (dmg <= 0) return;

        }

        // Continuous craft body contact has a brief grace to prevent multi-tick instant death,

        // but individual enemy bullets/shots MUST always damage hull (no accidental invulnerability).

        if (!isEnemyShot && this.time.now < (this.hullGraceUntil || 0)) return;

        this.hull = (this.hull ?? window.CATTY_FIELD?.HULL_MAX ?? 10) - dmg;

        window.CATTY_ACHIEVEMENTS.event(this, 'damage');

        if (!isEnemyShot) this.hullGraceUntil = this.time.now + 480;

        window.CATTY_FIELD?.paintHull(this);

        this.sound.play('playerHitSound');

        if (this.player?.active) {

            this.player.setAlpha(0.4);

            this.time.delayedCall(110, () => this.player?.active && this.player.setAlpha(1));

        }

        if (this.hull > 0) return;

        this.hull = window.CATTY_FIELD?.HULL_MAX ?? 10;

        window.CATTY_FIELD?.paintHull(this);

        this.lives--;

        window.CATTY_ACHIEVEMENTS.event(this, 'lost');

        const c = this.livesIcons.getChildren();

        c[c.length - 1]?.destroy();

        this.flickerScreen();

        this.sound.play('playerHitSound');

        if (this.lives <= 0) this.endGame();

        this.playerExtensions?.clear();

    }

    // Spawn ground target with troops

    spawnGroundTarget(at) {

        const spec = at && at.spec;

        const space = window.CATTY_MARCHES?.isSpaceName?.(this.currentBiome && this.currentBiome.name);

        if (!spec) {

            if (space) return;

            if (!this.terrainPoints?.length) return;

            if (!at) {

                if (this._terrainSpec && window.CATTY_TERRAIN) {

                    const stops = window.CATTY_TERRAIN.ahead(this, ['road'], -160, -20);

                    if (!stops.length) return;

                    const s = Phaser.Math.RND.pick(stops);

                    at = { x: s.x + Phaser.Math.Between(-10, 10), y: s.y };

                } else {

                    const oy = this.terrainGraphics.y,

                        ahead = this.terrainPoints.filter(p => p.y + oy > -160 && p.y + oy < -20 &&

                            p.x > 30 && p.x < this.sys.game.config.width - 30);

                    if (!ahead.length) return;

                    const s = Phaser.Math.RND.pick(ahead);

                    at = {

                        x: s.x + Phaser.Math.Between(-10, 10),

                        y: s.y + oy

                    };

                }

            }

        }

        const x = at.x,

            y = at.y,

            tK = spec ? spec.tier : Phaser.Math.RND.weightedPick(['low', 'mid', 'high'], [0.5, 0.3, 0.2]),

            t = this.groundTargetTiers[tK] || this.groundTargetTiers.low,

            job = spec ? spec.id : ((at && at.job) || (window.CAT_THEATER ? window.CAT_THEATER.pickGroundJob(this.currentBiome, tK) : (tK === 'high' ? 'castle' : tK === 'mid' ? 'fortress' : 'aa'))),

            skinB = spec && Math.random() < 0.4 && this.textures.exists('navy-hull-' + spec.id + 'b') ? 'b' : '',

            a = spec ? ('navy-hull-' + spec.id + skinB) : Phaser.Math.RND.pick(t.assets),

            g = this.groundTargets.create(x, y, a),

            // Navy hull `hp` constants are already ×4 in CATTY_MARCHES; decoy base was 2 → 8.

            hp = spec ? spec.hp : (job === 'decoy' ? 8 : t.health);

        this.groundSeen = (this.groundSeen || 0) + 1;

        this.secGroundSeen = (this.secGroundSeen || 0) + 1;

        Object.assign(g, {

            health: hp,

            scoreValue: spec ? spec.score : (job === 'decoy' ? Math.max(10, Math.floor(t.score * 0.4)) : t.score),

            tierKey: tK,

            maxHealth: hp,

            tier: tK

        });

        // repairs, the R key and the repair banner read the tier from data; 2.05 only set the property

        g.setData('tierKey', tK);

        g.setData('job', job);

        if (job === 'fortress' || job === 'castle') {

            g.setData('nextRepairTime', this.time.now + Phaser.Math.Between(3000, 7000));

        }

        this.addDamageEffect(g, hp);

        // immovable: a homing hit used to shove fortresses off their roads and off-screen, where they lived on,

        // fired from the margins and kept repairing the boss (v2.84)

        g.setVelocityY(job === 'crawler' ? 36 : 60).setImmovable(true).setDepth(-1).setScale(job === 'convoy' ? 0.62 : 0.75)

            .setBlendMode(Phaser.BlendModes.NORMAL)

            .setAngle(job === 'convoy' || job === 'decoy' ? 0 : Phaser.Math.Between(0, 360));

        if (!spec) window.CATTY_MARCHES?.dressGround(this, g, tK);

        if (spec) {

            const fit = Math.min(0.85, Math.max(0.36, (at.span || spec.need) / 34));

            g.setScale(fit).setAngle(0).setData('boat', true);

            g.setData('homeX', at.homeX != null ? at.homeX : x);

            g.setData('span', at.span || spec.need);

            g.setData('lift', Math.round(spec.lift * fit));

            g.setVelocityX((Phaser.Math.Between(0, 1) ? 1 : -1) * spec.vx);

            const tower = this.boatTowers.create(g.x, g.y - g.getData('lift'), 'navy-tower-' + spec.id + skinB);

            tower.setDepth(0).setImmovable(true).setScale(fit).setData('hull', g);

            g.setData('tower', tower);

            if (tower.body) tower.body.setCircle(8, 6, 4);

        }

        if (job === 'crawler' && !this._terrainSpec) g.setVelocityX(Phaser.Math.Between(0, 1) ? 48 : -48);

        // v4.56: drivers and boats move in atlas space (roads, rivers, patrols, rams).

        if (window.CATTY_TERRAIN && this._terrainSpec) {

            const follow = at && at.follow;

            window.CATTY_TERRAIN.assignMotion(this, g, follow ? {

                dir: follow.dir, speed: follow.speed, sOff: follow.off

            } : (spec && at && at.kind === 'lake' ? { kind: 'lakeOrbit' } : {}));

            if (job === 'convoy' && !follow && !(at && at.child) && Math.random() < 0.55 &&

                this.groundTargets.countActive(true) < 26) {

                const nF = 1 + (Math.random() < 0.5 ? 1 : 0);

                for (let k = 1; k <= nF; k++) {

                    this.spawnGroundTarget({

                        x: g.x, y: g.y, job: 'convoy',

                        follow: { dir: g.getData('motionDir') || 1, speed: g.getData('motionSpeed') || 24, off: -44 * k * (g.getData('motionDir') || 1) }

                    });

                }

            }

        }

        if (job === 'blot') g.setAlpha(0.18);

        if (job === 'lid') g.setData('lidOpen', false);

        if (job === 'bunker') {

            g.setData('bunkerOpen', false);

            const bunkerTimer = this.time.addEvent({

                delay: 2600, loop: true,

                callback: () => {

                    if (!g.active) { bunkerTimer.remove(); return; }

                    const open = !g.getData('bunkerOpen');

                    g.setData('bunkerOpen', open);

                    g.setAlpha(open ? 1 : 0.72);

                }

            });

            g.once('destroy', () => bunkerTimer.remove());

        }

        if (at && at.child) g.setData('child', true);

        if (job === 'lid' || job === 'blot' || job === 'crawler') {

            this.time.addEvent({

                delay: job === 'crawler' ? 500 : 1400,

                loop: true,

                callback: () => {

                    if (!g.active) return;

                    if (job === 'lid') {

                        const open = !g.getData('lidOpen');

                        g.setData('lidOpen', open);

                        g.setAlpha(open ? 1 : 0.55);

                    } else if (job === 'blot' && this.player && this.player.active) {

                        const near = Phaser.Math.Distance.Between(g.x, g.y, this.player.x, this.player.y) < 160;

                        g.setAlpha(near ? 1 : 0.18);

                        g.setData('blotLive', near);

                    } else if (job === 'crawler' && (g.x < 36 || g.x > this.sys.game.config.width - 36)) {

                        g.setVelocityX(-(g.body ? g.body.velocity.x : 40));

                    }

                }

            });

        }

        this.time.delayedCall(10, () => {

            if (g.active && g.body) {

                if (g.getData('boat')) {

                    const radius = Math.max(10, g.width * 0.28);

                    g.body.setCircle(radius, (g.width / 2) - radius, g.height * 0.52);

                } else {

                    const radius = Math.max(g.width, g.height) * 0.4;

                    g.body.setCircle(radius, (g.width / 2) - radius, (g.height / 2) - radius);

                }

            }

        });

        if (!spec && (tK === 'low' || tK === 'mid')) {

            const tr = this.lowTierTroops.create(x, y, `mouse0${Phaser.Math.Between(1, 5)}`)

                .setData('target', g).setScale(0.133).setDepth(g.depth + 1);

            this.addTroopAnimation(tr, 'low');

            this.time.addEvent({

                delay: 200,

                callback: () => tr.setX(tr.x + Phaser.Math.Between(-2, 2)),

                loop: true

            });

        } else if (!spec && tK === 'high') {

            for (let i = 0; i < 3; i++) {

                const tr = this.highTierTroops.create(x + (i * 20) - 20, y,

                        Phaser.Math.RND.pick(['mouse', 'bird']) + `0${Phaser.Math.Between(1, 5)}`)

                    .setData('target', g).setScale(0.133).setDepth(g.depth + 1);

                this.addTroopAnimation(tr, 'high');

                this.time.addEvent({

                    delay: 200,

                    callback: () => tr.setX(tr.x + Phaser.Math.Between(-2, 2)),

                    loop: true

                });

            }

        }

        const jobShot = window.CAT_THEATER?.GROUND_JOBS?.[job]?.shot || 'aimed';

        if (jobShot !== 'none') {

            const shotDelay = job === 'silo' ? 3200 : job === 'radar' ? 2800 : job === 'battery' ? 1500 : 2000;

            const FD = window.CATTY_FIELD;

            // v5.42: ground guns ride the same heat (wave) and surge (sector) as the air

            const groundGap = () => (FD ? FD.shotGap(shotDelay, this) : shotDelay);

            const groundShotTimer = this.time.addEvent({

                delay: groundGap(),

                callback: () => {

                    groundShotTimer.delay = groundGap();

                    if (!window.CATTY_ARCADE.canFire(g, this.player) || (FD && !FD.gunsFree(this))) return;

                    if (g.getData('boat') && g.getData('towerDead')) return;

                    if (g.getData('job') === 'lid' && !g.getData('lidOpen')) return;

                    if (g.getData('job') === 'blot' && !g.getData('blotLive')) return;

                    if (g.getData('job') === 'bunker' && !g.getData('bunkerOpen')) return;

                    if (g.getData('job') === 'digger' && g.getData('burrowed')) return;

                    const fire = (speed, tint, scale, aimed, spread) => {

                        speed *= (0.55 + 0.45 * (FD ? FD.pressure(this.wave) : 1)) * (FD ? FD.waveHeat(this.wave).speed : 1);

                        if (!aimed && window.CATTY_BOSSES?.spawnScud) {

                            window.CATTY_BOSSES.spawnScud(this, g.x, g.y, speed, tint);

                            return;

                        }

                        const b = this.groundTargetBullets.create(g.x, g.y, 'enemyBullet');

                        if (!aimed) {

                            b.isScudMissile = true;

                            b.setTint(tint);

                            this.addShimmerEffect(b);

                            this.addExhaust(b);

                            this.physics.velocityFromAngle(-90, speed, b.body.velocity);

                            b.setAngle(0).setScale(scale);

                            return;

                        }

                        const ang = Phaser.Math.Angle.Between(g.x, g.y, this.player.x, this.player.y) + (spread || 0);

                        this.physics.velocityFromRotation(ang, speed, b.body.velocity);

                        b.angle = Phaser.Math.RadToDeg(ang);

                        b.setTint(tint).setScale(scale);

                    };

                    if (jobShot === 'arc') {

                        // true lob: gravity bends all three shells onto the cat's position

                        for (const off of [-26, 0, 26]) {

                            const m = this.groundTargetBullets.create(g.x, g.y - 6, 'enemyBullet');

                            const fall = Phaser.Math.Clamp((this.player.y - g.y) / 150, 0.7, 2.2);

                            m.setVelocity((this.player.x + off - g.x) / fall, 40).setTint(0xffcc66).setScale(2.3);

                            if (m.body) m.body.setGravityY(210);

                        }

                    } else if (jobShot === 'sweep') {

                        const nS = (g.getData('sweepN') || 0) + 1;

                        g.setData('sweepN', nS);

                        fire(185, 0x66ddff, 1.2, true, Math.sin(nS * 0.7) * 0.55);

                    } else if (jobShot === 'fan') {

                        for (let k = -2; k <= 2; k++) fire(175, 0xff9966, 1.1, true, k * 0.22);

                    } else if (jobShot === 'mine') {

                        const m = this.groundTargetBullets.create(g.x + Phaser.Math.Between(-14, 14), g.y + 10, 'enemyBullet');

                        m.setVelocity(Phaser.Math.Between(-8, 8), 60).setTint(0xff44cc).setScale(1.7).setData('mine', true);

                    } else if (jobShot === 'scud') fire(200, 0x0000ff, 1, false);

                    else if (jobShot === 'lob') fire(140, 0xffaa00, 2.2, true);

                    else if (jobShot === 'lock') fire(170, 0x66ffff, 1.3, true);

                    else if (jobShot === 'burst') {

                        fire(190, 0xff6644, 1.1, true, 0);

                        fire(170, 0xff6644, 1, true, -0.28);

                        fire(170, 0xff8866, 1, true, 0.28);

                    } else fire(200, 0x00ff00, 1, true);

                },

                loop: true

            });

            g.once('destroy', () => groundShotTimer.remove());

        }

    }

    // Handle bullet hitting ground target

    hitGroundTarget(g, b) {

        if (g.getData('boat') && !(b && b.isHoming)) return;

        b.destroy();

        if (g.getData('job') === 'lid' && !g.getData('lidOpen')) return;

        if (g.getData('job') === 'blot' && !g.getData('blotLive')) return;

        if (g.getData('job') === 'bunker' && !g.getData('bunkerOpen')) return;

        if (g.getData('job') === 'digger' && g.getData('burrowed')) return;

        g.health--;

        window.CATTY_ARCADE.impact(this, g.x, g.y, g.health <= 0);

        if (g.health <= 0) {

            this.groundDown = (this.groundDown || 0) + 1;

            this.secGroundDown = (this.secGroundDown || 0) + 1;

            window.CATTY_FIELD?.onAirDown(this, g);

            const s = g.scoreValue;

            this.score += s;

            this.updateHighScoreText();

            const sunk = g.getData('tower');

            if (sunk) sunk.destroy();

            if (g.getData('boat')) {

                const pop = this.displayScore(g.x, g.y, s, {

                    fontFamily: "'Faster One'",

                    fontSize: '54px',

                    fill: '#ffe400',

                    stroke: '#1a0800',

                    strokeThickness: 8

                });

                if (pop && pop.setScale) pop.setScale(1.15);

            } else {

                const fS = g.tierKey === 'mid' ? '48px' : g.tierKey === 'high' ? '40px' : '32px';

                this.displayScore(g.x, g.y, s, {

                    fontSize: fS

                });

            }

            g.getData('road')?.destroy();

            if (g.getData('job') === 'depot' && !g.getData('child'))

                this.spawnGroundTarget({ x: g.x, y: g.y + 8, job: 'convoy', child: true });

            if (g.getData('job') === 'split' && !g.getData('child')) {

                this.spawnGroundTarget({ x: g.x - 22, y: g.y, job: 'decoy', child: true });

                this.spawnGroundTarget({ x: g.x + 22, y: g.y, job: 'decoy', child: true });

            }

            [this.lowTierTroops, this.midTierTroops, this.highTierTroops].forEach(t =>

                t.getChildren().forEach(tr => tr.getData('target') === g && tr.destroy()));

            const damageGraphics = g.getData('damageGraphics');

            if (damageGraphics) {

                damageGraphics.destroy();

            }

            g.destroy();

            this.sound.play('enemyExplosionSound');

            const [eS, nP, fT, fL, fireSpeed] = g.tierKey === 'low' ? [{

                    start: 0.05,

                    end: 0

                }, 20, [0xffa500], 300, 100] :

                g.tierKey === 'mid' ? [{

                    start: 0.08,

                    end: 0

                }, 40, [0xffa500, 0xff4500], 500, 150] : [{

                    start: 0.12,

                    end: 0

                }, 60, [0xffa500, 0xff4500, 0xff0000], 700, 200];

            const e = cattyEmitter(this, {

                speed: {

                    min: 50,

                    max: 150

                },

                angle: {

                    min: 240,

                    max: 300

                },

                scale: {

                    start: eS.start * 1.5,

                    end: 0

                },

                blendMode: 'NORMAL',

                lifespan: 400,

                tint: [0x654321, 0x8B4513, 0xA0522D],

                on: false

            });

            e.explode(nP, g.x, g.y);

            const f = cattyEmitter(this, {

                speed: fireSpeed,

                angle: {

                    min: 225,

                    max: 315

                },

                scale: eS,

                blendMode: 'ADD',

                lifespan: fL,

                tint: fT,

                on: false

            });

            f.explode(nP / 2, g.x, g.y);

            this.rollPowerUp(g.x, g.y, 10);

            if (this.bossSpawned && this.boss.active && (g.getData('job') === 'fortress' || g.getData('job') === 'castle')) {

                this.repairBossShield(g);

            }

        } else {

            g.setTint(0xff0000);

            this.tweens.add({

                targets: g,

                x: g.x + Phaser.Math.Between(-3, 3),

                y: g.y + Phaser.Math.Between(-3, 3),

                duration: 50,

                yoyo: true,

                onComplete: () => g.active && g.clearTint()

            });

        }

        this.updateDamageEffect(g);

    }

    // A gun shot can knock the conning tower off. A missile that is already on the hull is left for the sink.

    hitBoatTower(tower, bullet) {

        if (!tower || !tower.active) return;

        const hull = tower.getData('hull');

        if (bullet && bullet.isHoming && hull && hull.active &&

            Phaser.Math.Distance.Between(bullet.x, bullet.y, hull.x, hull.y) < 36) return;

        if (bullet && bullet.active) bullet.destroy();

        if (hull && hull.active) {

            hull.setData('towerDead', true);

            hull.setTint(0xffcc88);

            this.time.delayedCall(90, () => { if (hull.active) hull.clearTint(); });

        }

        tower.destroy();

    }

    spawnNavyBoat() {

        if (!this.groundTargets || !this.boatTowers) return false;

        const afloat = this.groundTargets.getChildren().filter((g) => g.active && g.getData('boat')).length;

        if (afloat >= 3) return false;

        const spots = window.CATTY_MARCHES?.waterAhead?.(this) || [];

        if (!spots.length) return false;

        const spot = Phaser.Math.RND.pick(spots);

        const spec = window.CATTY_MARCHES.boatFor(spot.r, this.wave);

        if (!spec) return false;

        this.spawnGroundTarget({

            x: spot.x,

            y: Math.min(-18, spot.y),

            job: spec.id,

            spec: spec,

            span: spot.r,

            homeX: spot.x

        });

        return true;

    }

    // Spawn an air wave: single craft or a Catty Theater formation (pair/line/vee/diamond/circle)

    spawnAirTarget() {

        const T = window.CAT_THEATER || null,

            form = T ? T.formationForWave(this.wave) : null,

            offsets = form ? T.formationOffsets(form) : [{ x: 0, y: 0 }],

            w = this.sys.game.config.width,

            cx = Phaser.Math.Between(80, w - 80),

            flight = T ? T.planFlight(this, T.pickAirTier(this.wave, this.currentBiome), form) : null;

        let leader = null;

        offsets.forEach((o, idx) => {

            const x = flight && flight.x0 != null ? flight.x0 + o.x : Phaser.Math.Clamp(cx + o.x, 40, w - 40),

                y = flight && flight.y0 != null ? flight.y0 + o.y : o.y;

            const unitFlight = o.tier && flight ? Object.assign({}, flight, { tier: o.tier }) : flight;

            const unit = this.spawnAirUnit(T, x, y, unitFlight, o.delay || 0);

            if (!unit) return;

            if (form && idx === 0) {

                leader = unit;

                unit.setData('leader', true);

                unit.scoreValue = (unit.scoreValue || 10) * 3;

            } else if (leader) unit.setData('leaderRef', leader);

        });

        // mid-wave mini-boss (scales up to 2.0x by Wave 50)

        if (T && T.shouldSpawnMiniBoss(this.wave, this.airTargetsDefeated, this.airTargetsToDefeat, this._catTheaterMiniBossCount || 0) &&

            !this.bossSpawned) {

            this._catTheaterMiniBossCount = (this._catTheaterMiniBossCount || 0) + 1;

            this._catTheaterMiniBossSpawned = (this._catTheaterMiniBossCount >= 2);

            this.spawnCattyMiniBoss();

        }

    }

    // Spawn one air craft of a wave-weighted tier with pilot, flying the spawn's shared plan

    spawnAirUnit(T, x, y, flight, delay) {

        const hull = window.CATTY_MARCHES?.spaceHull?.(this) || null;

        const tK = hull ? hull.tier : (flight && flight.tier ? flight.tier : (T ? T.pickAirTier(this.wave, this.currentBiome) : 'low')),

            t = this.airTargetTiers[tK] || this.airTargetTiers.low,

            a = hull ? ('space-hull-' + hull.id) : Phaser.Math.RND.pick(t.assets),

            e = this.enemies.create(x, y, a);

        const budget = window.CATTY_FIELD ? window.CATTY_FIELD.airBudget(tK, this.wave) : { hp: t.health, score: t.score };

        e.health = budget.hp;

        e.scoreValue = budget.score;

        e.setData('maxHp', budget.hp);

        e.setData('tierKey', tK);

        this.airSeen = (this.airSeen || 0) + 1;

        this.secAirSeen = (this.secAirSeen || 0) + 1;

        e.setData('isEnraged', false);

        e.setData('isErratic', false);

        e.setAngle(tK === 'elite' ? 0 : 90)

            .setScale(tK === 'heavy' ? 0.45 : tK === 'elite' ? 0.2 : tK === 'mid' ? 0.34 : 0.3)

            .setBlendMode(Phaser.BlendModes.NORMAL);

        if (t.tint) e.setTint(t.tint).setData('baseTint', t.tint);

        if (hull) {

            e.clearTint();

            e.setData('baseTint', 0xffffff);

            e.setData('spaceJob', hull.id);

            e.setScale(hull.scale);

            if (hull.bomb) e.setData('bomber', true);

        } else window.CATTY_MARCHES?.dressAir(this, e, tK);

        if (!hull && tK === 'heavy' && Math.random() < 0.45) e.setData('bomber', true);

        const role = (T && T.roleFor) ? T.roleFor(tK, this.wave) : null;

        e.setData('role', role);

        let pattern = hull ? hull.pattern : (flight ? flight.pattern : 'dive');

        if (!hull && window.CATTY_MARCHES?.wantsSpiral(tK, this.wave)) pattern = 'spiral';

        const FD = window.CATTY_FIELD;

        // v5.42: flight tempo rides the sector surge (1x at the sector's start, 3x at the quota)

        const tempo = FD ? FD.surge(this) : 1;

        if (pattern === 'dive' && tK === 'low') {

            // classic 2.05 dive: pause at 75% height, then peel off and climb away (waves up to 50);

            // speed growth stops at wave 14 and the climb-out is a fightable bank, not a 500px/s exit

            const cap = FD ? FD.flightSpeed : (v) => v;

            const baseVelocity = (T ? T.velocityForTier(tK, this.wave, t.velocity) : t.velocity) * tempo;

            e.setData('tempo', tempo);

            e.setVelocityY(cap(baseVelocity));

            if (this.wave <= 50) {

                this.time.delayedCall(1000 / tempo, () => {

                    if (e.active && e.y >= this.sys.game.config.height * 0.75) {

                        e.setVelocityY(0);

                        this.time.delayedCall(1000 / tempo, () => {

                            if (e.active) e.setVelocity(cap(Phaser.Math.RND.sign() * 70 * tempo), cap(-baseVelocity * 0.55));

                        });

                    }

                });

            }

        } else {

            T.applyFlightPattern(this, e, pattern, flight.v || T.velocityForTier(tK, this.wave, t.velocity), {

                dir: flight.dir,

                delay,

                tempo

            });

        }

        // elite birds fly themselves; everything else gets a bird pilot

        if (tK !== 'elite') {

            const p = this.airPilots.create(x, y - 10, `bird0${Phaser.Math.Between(1, 5)}`)

                .setScale(0.13).setAngle(90).setDepth(e.depth + 1)

                .setData('enemy', e);

            e.setData('pilot', p);

            const pA = this.time.addEvent({

                delay: 300,

                callback: () => p.active && (p.angle = 90 + Phaser.Math.Between(-10, 10)),

                loop: true

            });

            e.on('destroy', () => pA.remove());

            this.addPilotAnimation(p);

        }

        this.addDamageEffect(e, e.health);

        const press = FD ? FD.pressure(this.wave) : 1;

        // v5.42 heat: waveHeat climbs across sectors (rate, bullet speed, aim, extra pellets);

        // the sector surge triples the rate by the quota. The gap is re-read on every shot, so

        // craft already in the air feel the surge too.

        const heat = FD ? FD.waveHeat(this.wave) : { rate: 1, speed: 1, aim: 1, extra: 0 };

        const shotDelay = ((tK === 'heavy' ? 1500 : tK === 'elite' ? 1900 : 2400) + (1 - press) * 700) *

                (role === 'sniper' ? 1.7 : role === 'burst' ? 1.3 : 1),

            gapNow = (jitter) => (FD ? FD.shotGap(shotDelay, this) : shotDelay) * Phaser.Math.FloatBetween(1 - jitter, 1 + jitter),

            shotTint = tK === 'heavy' ? 0xff8800 : tK === 'elite' ? 0xff00ff : 0xff0000,

            shotSpeed = (tK === 'elite' ? 210 : 150) * (0.55 + 0.45 * press) * (role === 'sniper' ? 1.45 : 1) * heat.speed;

        const shootTimer = this.time.addEvent({

            delay: gapNow(0.25),

            callback: () => {

                shootTimer.delay = gapNow(0.15);

                if (FD && !FD.gunsFree(this)) return;

                if (e.active && e.y > 0 && e.x > 0 && e.x < this.sys.game.config.width &&

                    this.player && this.player.active && window.CATTY_ARCADE.canFire(e, this.player) &&

                    !(pattern === 'rear' && e.y > this.player.y)) { // planes from behind hold fire until past you

                    let b = this.enemyBullets.create(e.x, e.y + 10, 'enemyBullet');

                    const a = Phaser.Math.Angle.Between(e.x, e.y, this.player.x, this.player.y),

                        s = role === 'sniper' ? 0.03 : (1 - press * 0.72) * Math.PI / 2 * 0.8 * heat.aim,

                        rA = a + Phaser.Math.FloatBetween(-s, s);

                    this.physics.velocityFromRotation(rA, shotSpeed, b.body.velocity);

                    b.angle = Phaser.Math.RadToDeg(rA) + 180;

                    b.setScale(tK === 'heavy' ? 2 : 1.5).setTint(shotTint).setBlendMode(Phaser.BlendModes.ADD);

                    // later sectors add pellets to every volley: a tight pair at 13, a trio at 25, four at 37

                    for (let x = 1; x <= heat.extra; x++) {

                        const side = x % 2 ? 1 : -1, off = side * Math.ceil(x / 2) * 0.1;

                        const bx = this.enemyBullets.create(e.x, e.y + 10, 'enemyBullet');

                        this.physics.velocityFromRotation(rA + off, shotSpeed * 0.95, bx.body.velocity);

                        bx.angle = Phaser.Math.RadToDeg(rA + off) + 180;

                        bx.setScale(1.3).setTint(shotTint).setBlendMode(Phaser.BlendModes.ADD);

                    }

                    if (role === 'burst') this.time.delayedCall(140, () => {

                        if (!window.CATTY_ARCADE.canFire(e, this.player)) return;

                        const b3 = this.enemyBullets.create(e.x, e.y + 10, 'enemyBullet');

                        const a3 = Phaser.Math.Angle.Between(e.x, e.y, this.player.x, this.player.y);

                        this.physics.velocityFromRotation(a3, shotSpeed, b3.body.velocity);

                        b3.setScale(1.4).setTint(shotTint).setBlendMode(Phaser.BlendModes.ADD);

                    });

                    if (e.getData('bomber')) {

                        const bomb = this.enemyBullets.create(e.x, e.y + 12, 'enemyBullet');

                        bomb.setVelocity(0, 240).setTint(0xff6600).setScale(2.2);

                    }

                    // mid/heavy fan shots

                    if ((tK === 'mid' && press > 0.55) || tK === 'heavy') {

                        for (let k = -1; k <= 1; k += 2) {

                            const b2 = this.enemyBullets.create(e.x, e.y + 10, 'enemyBullet');

                            this.physics.velocityFromRotation(rA + k * 0.25, shotSpeed * 0.9, b2.body.velocity);

                            b2.setScale(1.2).setTint(shotTint).setBlendMode(Phaser.BlendModes.ADD);

                        }

                    }

                }

            },

            loop: true

        });

        e.setData('shootTimer', shootTimer);

        if (role === 'rammer') shootTimer.remove(); // a rammer carries no gun; the hull is the shot

        return e;

    }

    // Mid-wave mini-boss: scaled boss hull with sway and 5-way spread

    spawnCattyMiniBoss() {

        const x = this.sys.game.config.width / 2,

            e = this.enemies.create(x, -40, 'boss');

        // N = wave (1-based). HP = (base×10)×1.1^N with base 6. Replaces prior 6+2×wave.

        e.health = window.CATTY_KERNEL?.miniboss_hp?.(this.wave) ?? Math.floor(60 * Math.pow(1.1, this.wave));

        e.scoreValue = 800 + this.wave * 150;

        e.setData('tierKey', 'miniboss');

        e.setData('isMiniBoss', true);

        e.setAngle(180).setScale(0.45).setTint(0xaaffaa).setData('baseTint', 0xaaffaa)

            .setBlendMode(Phaser.BlendModes.NORMAL);

        window.CATTY_MARCHES?.dressMini(this, e);

        const FD = window.CATTY_FIELD;

        const tempo = FD ? FD.surge(this) : 1; // v5.42: it arrives mid-sector, already ~2x

        const heat = FD ? FD.waveHeat(this.wave) : { speed: 1 };

        e.setData('tempo', tempo);

        e.setVelocityY(60 * tempo);

        this.addDamageEffect(e, e.health);

        const banner = this.add.text(x, 80, 'MINI-BOSS!', {

            fontSize: '18px',

            fill: '#7fff00',

            fontFamily: "'Press Start 2P'",

            stroke: '#000',

            strokeThickness: 4

        }).setOrigin(0.5).setDepth(200);

        this.tweens.add({

            targets: banner,

            alpha: 0,

            y: 50,

            duration: 1800,

            onComplete: () => banner.destroy()

        });

        const miniGap = () => (FD ? FD.shotGap(900, this) : 900);

        const shootTimer = this.time.addEvent({

            delay: miniGap(),

            callback: () => {

                shootTimer.delay = miniGap();

                if (!window.CATTY_ARCADE.canFire(e, this.player) || (FD && !FD.gunsFree(this))) return;

                for (let i = -2; i <= 2; i++) {

                    const b = this.enemyBullets.create(e.x, e.y + 20, 'enemyBullet'),

                        ang = Phaser.Math.Angle.Between(e.x, e.y, this.player.x, this.player.y) + i * 0.18;

                    this.physics.velocityFromRotation(ang, (180 + this.wave * 5) * heat.speed, b.body.velocity);

                    b.setScale(1.6).setTint(0x00ff88).setBlendMode(Phaser.BlendModes.ADD);

                }

            },

            loop: true

        });

        e.setData('shootTimer', shootTimer);

        this.tweens.add({

            targets: e,

            x: x + 120,

            duration: 1600 / tempo,

            yoyo: true,

            repeat: -1,

            ease: 'Sine.easeInOut'

        });

    }

    // One roll per kill, and never a fifth token. v2.05 dropped a letter on about half of all

    // kills; v2.84 made each one expire after 12 s, and a busy sector still filled with them.

    dropPowerUp(x, y, type) {

        if (this.powerUps.countActive(true) >= 4) return;

        this.spawnPowerUp(x, y, type || Phaser.Math.RND.pick(CATTY_TOKENS));

    }

    // v5.42: one roll per kill. Each of the eight tokens keeps its 1-in-(oneIn x 8) chance, except S:

    // from the sector's halfway mark its chance climbs (CATTY_FIELD.shieldBoost, 1x -> 3x at the

    // quota, held through the boss) and drops back when the next sector opens.

    // What was wrong before: S came no more often at the end of a sector, when the guns are hottest.

    rollPowerUp(x, y, oneIn) {

        const per = 1 / (oneIn * CATTY_TOKENS.length);

        const boost = window.CATTY_FIELD ? window.CATTY_FIELD.shieldBoost(this) : 1;

        const r = Math.random();

        if (r < per * boost) return this.dropPowerUp(x, y, 'S');

        const rest = CATTY_TOKENS.filter(k => k !== 'S');

        const i = Math.floor((r - per * boost) / per);

        if (i >= 0 && i < rest.length) this.dropPowerUp(x, y, rest[i]);

    }

    // Spawn power-up at position with type

    spawnPowerUp(x, y, type) {

        const p = this.powerUps.create(x, y),

            g = this.add.graphics();

        p.setData('type', type).setData('graphics', g).setData('expires', this.time.now + 12000)

            .setData('cycleSeed', Phaser.Math.Between(0, 10800))

            .setCollideWorldBounds(true).setBounce(1)

            .setVelocity(Phaser.Math.Between(-100, 100), Phaser.Math.Between(-100, 100));

        const t = this.add.text(0, 0, type, {

            fontSize: '24px',

            fill: '#fff',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5);

        p.setData('label', t);

        p.setData('container', this.add.container(0, 0, [g, t]));

    }

    // Handle power-up collection

    collectPowerUp(p, pu) {

        const t = pu.getData('type');

        if (window.CATTY_WEAPONS?.collectCapsule(this, pu)) {

            window.CATTY_OPTIONS?.noteOtherCapsuleCollected?.(this, t);

            return;

        }

        if (t === 'O') {

            window.CATTY_OPTIONS?.collectPickup?.(this);

            pu.getData('container')?.destroy();

            pu.destroy();

            return;

        }

        if (t === 'D') {

            window.CATTY_OPTIONS?.collectArmor?.(this);

            pu.getData('container')?.destroy();

            pu.destroy();

            return;

        }

        if (t === 'R') {

            window.CATTY_FIELD?.repairHull(this, pu.x, pu.y);

            pu.getData('container')?.destroy();

            pu.destroy();

            return;

        }

        if (t === 'P') {

            window.CATTY_FIELD?.hiddenPoints(this, pu.x, pu.y);

            pu.getData('container')?.destroy();

            pu.destroy();

            return;

        }

        window.CATTY_OPTIONS?.noteOtherCapsuleCollected?.(this, t);

        if (t === 'W') {

            if (this.wideShotLevel >= 9) {

                // Innovation 3: W cannot reach Tier 9; picking up W sets it BACK to 8th!

                this.wideShotLevel = 8;

                this.updateWeaponIndicator();

                window.CATTY_FIELD?.floatText?.(this, pu.x, pu.y - 8, 'TIER VIII CAP', '#ffaa44');

                const bonusScore = 1200 + Math.max(0, this.wave - 1) * 100;

                this.score += bonusScore;

                this.updateHighScoreText?.();

                this.displayScore?.(pu.x, pu.y - 18, bonusScore, { fontSize: '24px', fill: '#ffaa44' });

            } else if (this.wideShotLevel < 8) {

                this.wideShotLevel++;

                this.updateWeaponIndicator();

                window.CATTY_FIELD?.eggFor(this, t, this.wideShotLevel);

            } else {

                const bonusScore = 1000 + Math.max(0, this.wave - 1) * 80;

                this.score += bonusScore;

                this.updateHighScoreText?.();

                this.displayScore?.(pu.x, pu.y - 18, bonusScore, { fontSize: '24px', fill: '#ffaa44' });

            }

            pu.getData('container')?.destroy();

            pu.destroy();

            return;

        }

        if (t === 'H') {

            if (this.homingMissileLevel >= 9) {

                // Innovation 3: H cannot reach Tier 9; picking up H sets it BACK to 8th!

                this.homingMissileLevel = 8;

                this.updateHomingMissileIndicator();

                window.CATTY_FIELD?.floatText?.(this, pu.x, pu.y - 8, 'TIER VIII CAP', '#ffaa44');

                const bonusScore = 1200 + Math.max(0, this.wave - 1) * 100;

                this.score += bonusScore;

                this.updateHighScoreText?.();

                this.displayScore?.(pu.x, pu.y - 18, bonusScore, { fontSize: '24px', fill: '#ffaa44' });

            } else if (this.homingMissileLevel < 8) {

                this.homingMissileLevel++;

                this.updateHomingMissileIndicator();

                window.CATTY_FIELD?.eggFor(this, t, this.homingMissileLevel);

            } else {

                const bonusScore = 1000 + Math.max(0, this.wave - 1) * 80;

                this.score += bonusScore;

                this.updateHighScoreText?.();

                this.displayScore?.(pu.x, pu.y - 18, bonusScore, { fontSize: '24px', fill: '#ffaa44' });

            }

            pu.getData('container')?.destroy();

            pu.destroy();

            return;

        }

        const [l, m] = t === 'F' ? ['fireRateLevel', 8] : ['shieldLevel', 8];

        if (this[l] < m) {

            this[l]++;

            if (t === 'S') this.updateShieldIcons();

            if (t === 'F') this.updateFireRateIndicator();

            window.CATTY_FIELD?.eggFor(this, t, this[l]);

        } else {

            const bonusScore = 1000 + Math.max(0, this.wave - 1) * 80;

            this.score += bonusScore;

            const s = this.add.text(pu.x, pu.y, bonusScore, {

                fontSize: '24px',

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5).setDepth(100);

            this.tweens.add({

                targets: s,

                y: s.y - 50,

                alpha: 0,

                duration: 1000,

                ease: 'Power1',

                onUpdate: () => {

                    const c = Phaser.Display.Color.RandomRGB();

                    s.setColor(`rgba(${c.r},${c.g},${c.b},${s.alpha})`);

                },

                onComplete: () => s.destroy()

            });

        }

        pu.getData('container').destroy();

        pu.destroy();

    }

    // Update shield indicator

    updateShieldIcons() {

        if (this.shieldLevel > 0) {

            if (!this.shieldIndicator) {

                this.shieldIndicator = this.createShieldIndicator(

                    this.sys.game.config.width - 50, 30

                );

            }

            this.shieldIndicator.setLevel(this.shieldLevel);

        } else if (this.shieldIndicator) {

            this.shieldIndicator.destroy();

            this.shieldIndicator = null;

        }

    }

    // Create shield indicator

    createShieldIndicator(x, y) {

        return this.createPowerUpIndicator(x, y, 'S');

    }

    // Update weapon indicator

    updateWeaponIndicator() {

        if (this.wideShotLevel > 0) {

            if (!this.weaponIndicator || !this.weaponIndicator.container?.scene || !this.weaponIndicator.container?.active) {

                this.weaponIndicator = this.createWeaponIndicator(

                    this.sys.game.config.width - 50, 80

                );

            }

            this.weaponIndicator?.setLevel(this.wideShotLevel);

        } else if (this.weaponIndicator) {

            this.weaponIndicator.destroy();

            this.weaponIndicator = null;

        }

    }

    // Create weapon indicator

    createWeaponIndicator(x, y) {

        return this.createPowerUpIndicator(x, y, 'W');

    }

    // Update homing missile indicator

    updateHomingMissileIndicator() {

        if (this.homingMissileLevel > 0) {

            if (!this.homingMissileIndicator || !this.homingMissileIndicator.container?.scene || !this.homingMissileIndicator.container?.active) {

                this.homingMissileIndicator = this.createHomingMissileIndicator(

                    this.sys.game.config.width - 50, 150

                );

            }

            this.homingMissileIndicator?.setLevel(this.homingMissileLevel);

        } else if (this.homingMissileIndicator) {

            this.homingMissileIndicator.destroy();

            this.homingMissileIndicator = null;

        }

    }

    // Create homing missile indicator

    createHomingMissileIndicator(x, y) {

        return this.createPowerUpIndicator(x, y, 'H');

    }

    // Update rapid fire indicator (v2.80)

    updateFireRateIndicator() {

        if (this.fireRateLevel > 0) {

            if (!this.fireRateIndicator || !this.fireRateIndicator.container?.scene || !this.fireRateIndicator.container?.active) {

                this.fireRateIndicator = this.createPowerUpIndicator(this.sys.game.config.width - 50, 210, 'F');

            }

            this.fireRateIndicator.setLevel(this.fireRateLevel);

        } else if (this.fireRateIndicator) {

            this.fireRateIndicator.destroy();

            this.fireRateIndicator = null;

        }

    }

    // Create power-up indicator (W or H)

    createPowerUpIndicator(x, y, type, compact = false) {

        if (compact) {

            const g = this.add.graphics(),

                mask = this.add.rectangle(0, 0, 14, 9, 0x08121e, 0.52),

                t = this.add.text(0, 0, '', {

                    fontSize: '8px',

                    fontFamily: "'Press Start 2P'",

                    color: '#f6f4df',

                    stroke: '#08121e',

                    strokeThickness: 3

                }).setOrigin(0.5),

                c = this.add.container(x, y, [g, mask, t]).setDepth(152);

            let level = 0;

            const phase = (type.charCodeAt(0) % 7) * 0.72;

            return {

                container: c, graphics: g, label: t,

                get level() { return level; },

                setLevel: n => { if (!t || !t.scene || !t.active) return; level = n; try { t.setText(`${type}${n}`); if (level >= 9) { t.setColor('#ffd700'); } else { t.setColor('#f6f4df'); } } catch (_) {} },

                update: time => {

                    const r = 14.2 + Math.min(level, 8) * 0.44;

                    const colors = {

                        W: window.CATTY_WEAPONS ? window.CATTY_WEAPONS.shotColor(this) : 0x79e5f5,

                        H: window.CATTY_WEAPONS ? window.CATTY_WEAPONS.missileColor(this) : 0xffd575,

                        O: window.CATTY_OPTIONS ? window.CATTY_OPTIONS.hudColor(this, time) : 0x8ef6ff,

                        D: 0xd4c4ff,

                        S: 0x92e8a6,

                        F: 0xffa2a0

                    };

                    g.clear().lineStyle(1.75, colors[type], level ? 1 : 0.55).setRotation(time / 920 + phase);

                    if (type === 'O' && window.CATTY_OPTIONS?.drawHudGlyph) {

                        window.CATTY_OPTIONS.drawHudGlyph(g, colors.O, r);

                    } else if (type === 'D' && window.CATTY_OPTIONS?.drawArmorHudGlyph) {

                        window.CATTY_OPTIONS.drawArmorHudGlyph(g, colors.D, r);

                    } else if (type === 'W') g.strokeEllipse(0, 0, (r + 4.2) * 2, 19.5);

                    else if (type === 'H') g.strokePoints([

                        { x: -4.2, y: -r }, { x: 4.2, y: -r }, { x: 4.2, y: -4.2 },

                        { x: r, y: -4.2 }, { x: r, y: 4.2 }, { x: 4.2, y: 4.2 },

                        { x: 4.2, y: r }, { x: -4.2, y: r }, { x: -4.2, y: 4.2 },

                        { x: -r, y: 4.2 }, { x: -r, y: -4.2 }, { x: -4.2, y: -4.2 }

                    ], true);

                    else if (type === 'F' || type === 'S') {

                        const n = type === 'F' ? 4 : 5;

                        g.strokePoints(Array.from({ length: n }, (_, i) => ({

                            x: Math.cos(i * Math.PI * 2 / n) * r,

                            y: Math.sin(i * Math.PI * 2 / n) * r

                        })), true);

                    }

                },

                destroy: () => c.destroy()

            };

        }

        const g = this.add.graphics(),

            t = this.add.text(0, 0, '', {

                fontSize: '16px',

                fill: '#fff',

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5),

            c = this.add.container(x, y, [g, t]).setDepth(100);

        let l = 0;

        const update = time => {

            g.clear();

            const co = Phaser.Display.Color.HSVToRGB(time / 1000 % 1, 1, 1);

            g.lineStyle(3, co.color);

            if (type === 'W') {

                g.strokeEllipse(0, 0, 20 + l * 5, 20);

            } else if (type === 'H') {

                const bL = 15 + l * 4,

                    bW = 8;

                g.strokeRect(-bW / 2, -bL / 2, bW, bL).strokeRect(-bL / 2, -bW / 2, bL, bW);

            } else if (type === 'F') {

                const r = 12 + l * 2,

                    a = time / 300;

                g.strokePoints([0, 1, 2, 3].map(k => new Phaser.Math.Vector2(

                    Math.cos(a + k * Math.PI / 2) * r, Math.sin(a + k * Math.PI / 2) * r

                )), true);

            } else if (type === 'S') {

                const r = 20 + l * 2;

                const p = new Phaser.Geom.Polygon([

                    new Phaser.Math.Vector2(0, -r),

                    new Phaser.Math.Vector2(r * 0.95, -r * 0.31),

                    new Phaser.Math.Vector2(r * 0.59, r * 0.81),

                    new Phaser.Math.Vector2(-r * 0.59, r * 0.81),

                    new Phaser.Math.Vector2(-r * 0.95, -r * 0.31)

                ]);

                const a = time / 500;

                const cosA = Math.cos(a);

                const sinA = Math.sin(a);

                const rotatedPoints = p.points.map(point => {

                    const x = point.x * cosA - point.y * sinA;

                    const y = point.x * sinA + point.y * cosA;

                    return new Phaser.Math.Vector2(x, y);

                });

                g.strokePoints(rotatedPoints, true);

            }

        };

        return {

            container: c,

            setLevel: nl => {

                if (!t || !t.scene || !t.active) return;

                l = nl;

                try {

                    t.setText(`${type}${l}`).setColor(l >= 9 ? '#ffd700' : l === 8 ? '#ff0000' : '#ffffff');

                } catch (_) {}

            },

            update,

            destroy: () => {

                c.destroy();

                g.destroy();

                t.destroy();

            }

        };

    }

    // Add UI text elements

    addText() {

        // Desktop: H-30 (v5.28). Touch/coarse: sit above the additive action bar (~H-16).

        const songY = this.sys.game.config.height - (window.CATTY_TOUCH?.device ? 48 : 30);

        this.songNameText = this.add.text(this.sys.game.config.width / 2, songY, '', {

            fontFamily: "'Press Start 2P'",

            fontSize: '12px',

            fill: '#ffffff',

            stroke: '#000000',

            strokeThickness: 2

        }).setOrigin(0.5).setDepth(100);

        this.instructionsText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height - 100,

            window.CATTY_TOUCH?.device ?

            "(Arrows or drag to move. Space or hold to shoot. Second finger for missiles)" :

            "(Use arrow keys to move and space bar to Shoot)", {

                fontSize: '24px',

                fill: '#FFF',

                fontFamily: "'Press Start 2P'",

                align: 'center',

                wordWrap: {

                    width: this.sys.game.config.width - 40

                }

            }).setOrigin(0.5).setDepth(100);

        this.input.keyboard.on('keydown', () => {

            if (this.instructionsText?.active) this.instructionsText.destroy();

        });

        this.waveText = this.add.text(10, 60, '', {

            fontSize: '12px',

            fill: '#FFF'

        }).setOrigin(0, 0).setDepth(100);

        this.targetsRemainingText = this.add.text(10, 80, '', {

            fontSize: '12px',

            fill: '#FFF'

        }).setOrigin(0, 0).setDepth(100);

        this.scoreText = this.add.text(10, 40, '', {

            fontSize: '12px',

            fill: '#FFF',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0, 0).setDepth(100);

        this.physics.resume();

    }

    // Update lives icons

    updateLivesIcons() {

        Phaser.Actions.GridAlign(this.livesIcons.getChildren(), {

            width: 10,

            height: 1,

            cellWidth: 20,

            cellHeight: 20,

            x: 16,

            y: 0

        });

    }

    // Show "Extend!" text for extra life

    showExtendText() {

        const e = this.add.text(

            this.sys.game.config.width / 2,

            this.sys.game.config.height / 2,

            'Extend!', {

                fontFamily: "'UnifrakturCook'",

                fontSize: '128px',

                fill: '#7fffd4'

            }

        ).setOrigin(0.5).setDepth(100).setScale(0.1);

        const s = cattyEmitter(this, {

            speed: 50,

            scale: {

                start: 0.1,

                end: 0

            },

            blendMode: 'ADD',

            lifespan: 500,

            frequency: 50,

            on: true

        });

        s.startFollow(e);

        this.tweens.add({

            targets: e,

            scaleX: 2,

            scaleY: 2,

            angle: 720,

            alpha: 0,

            duration: 3000,

            ease: 'Cubic.easeIn',

            onUpdate: (t, tgt) => {

                const c = Phaser.Display.Color.HSVToRGB(this.time.now / 1000 % 1, 0.6, 1);

                tgt.setTint(c.color);

            },

            onComplete: () => {

                s.stop();

                this.time.delayedCall(500, () => s.destroy());

                e.destroy();

            }

        });

    }

    // Create boss hit effect

    createBossHitEffect(x, y, t) {

        // one pooled emitter per kind with a particle ceiling (v2.74): 2.05 built a new particle system on

        // every hit and never destroyed it, so a long boss fight leaked, and a wide-shot volley on a shield

        // stacked enough additive sparks to white out the ship

        // (the ceiling is the number alive, counted by hand. Phaser 4's maxParticles still counts

        // every particle ever created, so a cap there would go silent after the first volley)

        this.hitSparks = this.hitSparks || {};

        if (this.hitSparks[t]) {

            const room = 90 - this.hitSparks[t].getAliveParticleCount();

            if (room > 0) this.hitSparks[t].explode(Math.min(20, room), x, y);

            return;

        }

        const e = this.hitSparks[t] = cattyEmitter(this, {

            speed: {

                min: 50,

                max: 150

            },

            scale: {

                start: 0.1,

                end: 0

            },

            blendMode: 'ADD',

            lifespan: 300,

            tint: t === 'shield' ? [0x00ffff, 0x00ff00, 0xffff00] : [0xffa500, 0xff4500, 0xff0000],

            on: false

        });

        e.explode(20, x, y);

    }

    // Create boss explosion effect

    createBossExplosion(x, y) {

        const e = cattyEmitter(this, {

            speed: {

                min: 100,

                max: 300

            },

            scale: {

                start: 0.2,

                end: 0

            },

            blendMode: 'ADD',

            lifespan: 800,

            tint: {

                onEmit: () => Phaser.Display.Color.RandomRGB().color

            },

            on: false

        });

        e.explode(150, x, y);

        const s = cattyEmitter(this, {

            speed: 50,

            scale: {

                start: 0.15,

                end: 0.01

            },

            blendMode: 'ADD',

            lifespan: 1200,

            frequency: 30,

            tint: {

                onEmit: () => Phaser.Display.Color.RandomRGB(100, 255).color

            },

            on: false

        });

        s.explode(50, x, y);

    }

    // Flicker screen on damage

    flickerScreen() {

        this.flickerRectangle.setVisible(true);

        this.tweens.add({

            targets: this.flickerRectangle,

            alpha: 0,

            duration: 200,

            onComplete: () => this.flickerRectangle.setVisible(false).setAlpha(1)

        });

    }

    // Display score text

    displayScore(x, y, score, style) {

        const dS = {

                fontFamily: "'Russo One'",

                fontSize: '32px',

                fill: '#ffc500'

            },

            s = this.add.text(x, y, score, {

                ...dS,

                ...style

            }).setOrigin(0.5).setDepth(100);

        if (score < 10000) {

            this.tweens.add({

                targets: s,

                y: y - 50,

                alpha: 0,

                duration: 1000,

                ease: 'Power1',

                onComplete: () => s.destroy()

            });

        }

        return s;

    }

    // Update score text

    updateScoreText() {

        if (!this.scoreText?.active) return;

        this.scoreText.setText('1UP: ' + this.score);

        const tS = this.highScores.length > 0 ? this.highScores[0].score : 0,

            iH = this.score > tS && this.score > 0;

        if (iH) {

            const c = Phaser.Display.Color.HSVToRGB(this.time.now / 1000 % 1, 1, 1).color;

            this.scoreText.setTint(c);

            this.highScoreValueText.setTint(c);

            this.highScoreValueText.setText(this.score);

        } else {

            this.scoreText.clearTint().setFill('#FFF');

            this.highScoreValueText.clearTint().setFill('#FFF');

        }

    }

    noteBestWave() {

        const prev = parseInt(CattyStore.get('bestWave'), 10) || 0;

        if ((this.wave || 1) > prev) CattyStore.set('bestWave', String(this.wave || 1));

    }

    reportRun(cleared) {

        this.noteBestWave();

        const mastery = window.CATTY_KERNEL ? window.CATTY_KERNEL.mastery_stars(this.score >>> 0, this.wave >>> 0, this.lives >>> 0) : 1;

        window.CATTY_ACHIEVEMENTS.check(this, {finished:true,mastery,cleared:!!cleared});

        window.CATTY_Y8?.onRunFinished({

            achievements: window.CATTY_ACHIEVEMENTS.progress().ids(),

            mode: this.mode,

            score: this.score >>> 0,

            wave: this.wave >>> 0,

            mastery: mastery,

            cleared: !!cleared

        });

    }

    // Y8 single-player rule: the NP build's catty-y8-ads.js asks for the between-sector break from

    // a NEXT SECTOR button and advances the wave only once the break is over. Itch and the exe do

    // not carry that file, so the wave advances at once.

    beginNextSector() {

        const go = () => {

            if (this.gameOver) return;

            this.waitingForSector = false;

            this.physics.resume();

            window.CATTY_FIELD?.closeSector(this);

            this.wave++;

            this.noteBestWave();

            this.fadeOutMusic(this.bossMusic, 2000, () => this.playRandomBackgroundMusic());

            this.updateTargetScores();

            this.updateWaveText();

            this.drawInitialTerrain(false);

            this.airTargetsToDefeat += 50; // ×10 vs v5.27 (was +5)

            this.airTargetsDefeated = 0;

            this.bossSpawned = false;

            this.updateTargetsRemainingText();

            if (this.mode === 'bossAttack') this.time.delayedCall(2500, () => this.nextAttackBoss());

        };

        if (!window.CATTY_ADS?.on?.()) {

            go();

            return;

        }

        this.waitingForSector = true;

        this.physics.pause();

        window.CATTY_ADS.sector(this, go);

    }

    // BOSS ATTACK: the next boss, no stage quota (the quota is met so the kill advances the sector as usual)

    nextAttackBoss() {

        if (this.gameOver || this.bossSpawned) return;

        this.airTargetsDefeated = this.airTargetsToDefeat;

        this.spawnBoss();

    }

    // Update wave text (BOSS ATTACK counts bosses)

    updateWaveText() {

        if (this.waveText?.active) this.waveText.setText((this.mode === 'bossAttack' ? 'Boss: ' : 'Wave: ') + this.wave);

    }

    // Update targets remaining text (BOSS ATTACK shows its clock instead)

    updateTargetsRemainingText() {

        if (!this.targetsRemainingText?.active) return;

        if (this.mode === 'bossAttack') {

            const left = Math.max(0, Math.ceil((this.attackEndsAt - this.time.now) / 1000));

            this.targetsRemainingText.setText(`Time: ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);

            return;

        }

        const r = this.airTargetsToDefeat - this.airTargetsDefeated;

        this.targetsRemainingText.setText(`Targets Remaining: ${Math.max(0, r)}`);

    }

    // Draw initial terrain with roads and rivers

    drawInitialTerrain(isScrolling = false) {

        const h = this.sys.game.config.height * 3,

            T = window.CAT_THEATER || null;

        // Catty Theater biomes: tint + banner on a new wave; scrolling redraws keep the current biome

        const biome = T ? (isScrolling ? T.biomeForWave(this.wave) : T.applyBiomeVisuals(this, this.wave)) : null,

            counts = T ? T.terrainFeatureCounts(biome) : {

                roads: 15,

                rivers: 5,

                grounds: 20,

                roadColor: 0x444444,

                riverColor: 0x1E90FF

            };

        if (!isScrolling) {

            this.terrainGraphics.clear();

            if (!biome) {

                const t = [0x5B3A29, 0x8B4513, 0x228B22, 0x556B2F, 0x6B8E23][(this.wave - 1) % 5];

                this.background1.setTint(t);

            }

            this.terrainGraphics.y = -h + this.sys.game.config.height;

            this._catTheaterMiniBossSpawned = false;

            this._catTheaterMiniBossCount = 0;

            this.groundTargets.getChildren().filter(t => t.y < 0).forEach(t => t.destroy());

        } else {

            this.terrainGraphics.clear();

            this.terrainSprites.clear(true, true);

            this.terrainGraphics.y = -h + this.sys.game.config.height;

        }

        this.terrainPoints = [];

        this.riverData = [];

        // v4.56: in play the ground is the terrain atlas (painted in catty-marches.ensure).

        // Roads, rivers and bridges are already in that picture; here we only take its stops.

        const TR = window.CATTY_TERRAIN;

        if (TR && this._terrainSpec) {

            const spec = this._terrainSpec;

            // Guard roads/rivers/points — software-GPU smoke under temp cwd can hit a

            // half-built atlas spec and throw "undefined is not iterable" / forEach on undefined.

            const roads = Array.isArray(spec.roads) ? spec.roads : [];

            const rivers = Array.isArray(spec.rivers) ? spec.rivers : [];

            roads.forEach(rd => (Array.isArray(rd && rd.points) ? rd.points : []).forEach((p, i) => {

                if (i % 2 === 0) this.terrainPoints.push({ x: p[0], y: p[1] });

            }));

            this.riverData = rivers.map(rv => ({

                path: (Array.isArray(rv && rv.points) ? rv.points : []).map(p => ({ x: p[0], y: p[1] })),

                width: 24

            }));

            this.terrainGraphics.clear();

            if (!isScrolling) {

                const stops = TR.ahead(this, ['road'], -170, 560) || [];

                for (let i = 0; i < Math.ceil(counts.grounds * 0.6) && stops.length; i++) {

                    const s = Phaser.Math.RND.pick(stops);

                    this.spawnGroundTarget({ x: s.x + Phaser.Math.Between(-8, 8), y: s.y });

                }

                this.spawnNavyBoat();

                this.spawnNavyBoat();

            }

            return;

        }

        for (let i = 0; i < counts.roads; i++) this.drawTerrainFeature(counts.roadColor, 15, 0.8, true, h);

        for (let i = 0; i < counts.rivers; i++) {

            const rW = Phaser.Math.Between(20, 50);

            this.drawTerrainFeature(counts.riverColor, rW, 0.6, false, h);

            this.riverData.push({

                path: this.lastPath,

                width: rW

            });

            if (Phaser.Math.Between(0, 1) > 0.5) {

                this.terrainGraphics.fillStyle(counts.riverColor, 0.4)

                    .fillCircle(this.lastTerrainX, this.lastTerrainY, rW * Phaser.Math.FloatBetween(1.5, 3));

            }

        }

        if (biome) {

            for (let i = 0; i < 8; i++) {

                this.terrainGraphics.fillStyle(biome.fog, 0.12).fillCircle(

                    Phaser.Math.Between(0, this.sys.game.config.width),

                    Phaser.Math.Between(0, h),

                    Phaser.Math.Between(30, 90)

                );

            }

            if (T.drawSectorMarks) T.drawSectorMarks(this.terrainGraphics, biome, this.sys.game.config.width, h);

        }

        this.drawBridges();

        const roadStops = this.terrainPoints.filter(p => p.x > 30 && p.x < this.sys.game.config.width - 30);

        const spaceHere = biome && window.CATTY_MARCHES?.isSpaceName?.(biome.name);

        if (!spaceHere) {

            for (let i = 0; i < Math.ceil(counts.grounds * 0.6) && roadStops.length; i++) {

                const s = Phaser.Math.RND.pick(roadStops);

                this.spawnGroundTarget({

                    x: s.x + Phaser.Math.Between(-10, 10),

                    y: s.y + this.terrainGraphics.y

                });

            }

            this.spawnNavyBoat();

            this.spawnNavyBoat();

        }

    }

    // Draw terrain feature (road or river)

    drawTerrainFeature(c, lW, a, isRoad, mH) {

        this.terrainGraphics.lineStyle(lW, c, a).beginPath();

        let cX = Phaser.Math.Between(0, this.sys.game.config.width),

            cY = Phaser.Math.Between(0, mH);

        this.terrainGraphics.moveTo(cX, cY);

        const s = Phaser.Math.Between(3, 8),

            p = [new Phaser.Math.Vector2(cX, cY)];

        for (let j = 0; j < s; j++) {

            if (isRoad) {

                this.terrainPoints.push({

                    x: cX,

                    y: cY

                });

                // 2.05 scattered look-alike targets here that could not be shot; they are real targets now

                if (Phaser.Math.Between(0, 10) > 9 && cX > 30 && cX < this.sys.game.config.width - 30) {

                    this.spawnGroundTarget({

                        x: cX,

                        y: cY + this.terrainGraphics.y

                    });

                }

            }

            const d = Phaser.Math.RND.pick(['horizontal', 'vertical']),

                l = Phaser.Math.Between(100, 400),

                nX = cX + (d === 'horizontal' ? Phaser.Math.RND.pick([-1, 1]) * l : 0),

                nY = cY + (d === 'vertical' ? Phaser.Math.RND.pick([-1, 1]) * l : 0);

            this.terrainGraphics.lineTo(nX, nY);

            p.push(new Phaser.Math.Vector2(nX, nY));

            cX = nX;

            cY = nY;

        }

        this.terrainGraphics.strokePath();

        this.lastTerrainX = cX;

        this.lastTerrainY = cY;

        this.lastPath = p;

    }

    // Draw bridges over rivers

    drawBridges() {

        this.terrainGraphics.lineStyle(25, 0x663300, 1);

        this.terrainPoints.forEach(rP => {

            this.riverData.forEach(r => {

                for (let i = 0; i < r.path.length - 1; i++) {

                    const rS = new Phaser.Geom.Line(r.path[i].x, r.path[i].y, r.path[i + 1].x, r.path[i + 1].y);

                    if (Phaser.Geom.Line.GetShortestDistance(rS, rP) < r.width / 2 + 10) {

                        const bL = r.path[i].x === r.path[i + 1].x ?

                            new Phaser.Geom.Line(rP.x - 20, rP.y, rP.x + 20, rP.y) :

                            new Phaser.Geom.Line(rP.x, rP.y - 20, rP.x, rP.y + 20);

                        this.terrainGraphics.strokeLineShape(bL);

                    }

                }

            });

        });

    }

    // Add exhaust effect to bullet

    addExhaust(b) {

        const e = cattyEmitter(this, {

            speed: {

                min: 50,

                max: 100

            },

            scale: {

                start: 0.05,

                end: 0

            },

            blendMode: 'ADD',

            lifespan: 200,

            tint: 0xff00ff

        });

        e.startFollow(b);

        b.on('destroy', () => {

            e.stop();

            this.time.delayedCall(200, () => e.destroy());

        });

    }

    playMusic(musicObject, pool) {

        if (this[musicObject]) this[musicObject].stop();

        const song = window.CattyMusic.pick(pool);

        // 2.05's random key change: setRate(2^(s/12)) plus detune s*100 stack, so the total rate is 2^(s/6)

        const semitones = Phaser.Math.Between(-3, 3);

        const rate = Math.pow(2, semitones / 12);

        this[musicObject] = window.CattyMusic.play(song, rate * rate, this.time.now);

        this[musicObject].on('complete', () => this.handleSongCompletion(musicObject));

        this.updateSongName(song.name);

        this.updateSongNameDisplay(this.time.now);

    }

    playRandomBackgroundMusic() {

        this.playMusic('currentBackgroundMusic', 'bgm');

    }

    playRandomBossMusic() {

        this.playMusic('bossMusic', 'boss');

    }

    playDogShipMusic() {

        this.playMusic('bossMusic', 'dogship');

    }

    handleSongCompletion(musicObject) {

        if (musicObject === 'currentBackgroundMusic' && !this.bossSpawned) {

            this.playRandomBackgroundMusic();

        }

    }

    // Fade out music

    fadeOutMusic(m, d, oC) {

        if (m && m.isPlaying) {

            this.tweens.add({

                targets: m,

                volume: 0,

                duration: d,

                onComplete: () => {

                    m.stop();

                    m.volume = 1;

                    if (oC) oC();

                }

            });

        }

    }

    // Update song name and buttons

    updateSongName(n) {

        if (this.songNameText) {

            this.songNameText.setText(n);

            const s = this.songDatabase.find(s => s.name === n);

            if (s) {

                const setup = (b, u, dT) => {

                    b.off('pointerup');

                    if (u) {

                        b.on('pointerup', () => {

                            b.setText('...');

                            cattyCopy(u).then(() => {

                                b.setText('Copied!');

                                setTimeout(() => b.setText(dT), 2000);

                            }).catch(() => b.setText(dT));

                        });

                        b.setAlpha(1);

                    } else b.setAlpha(0.3);

                };

                setup(this.spotifyButton, s.spotifyUrl, 'Copy Spotify URL');

                setup(this.soundCloudButton, s.soundCloudUrl, 'Copy SoundCloud URL');

                setup(this.appleButton, s.appleUrl, 'Copy Apple URL');

                setup(this.tidalButton, s.tidalUrl, 'Copy Tidal URL');

            }

        }

    }

    // Update song name display with notes

    updateSongNameDisplay(t) {

        if (this.songNameText?.active) {

            const c = Phaser.Display.Color.HSVToRGB(t / 2000 % 1, 0.5, 1);

            this.songNameText.setTint(c.color);

            this.sixteenthNotes.forEach((n, i) => {

                const s = i === 0 ? -1 : 1;

                n.x = this.songNameText.x + s * (this.songNameText.width / 2 + 20);

                n.y = this.songNameText.y + Math.sin(t / 200 + i * Math.PI) * 5;

                this.spotifyButton.y = this.soundCloudButton.y = this.appleButton.y =

                    this.tidalButton.y = this.songNameText.y + 20;

                const nC = Phaser.Display.Color.Interpolate.ColorWithColor(

                    new Phaser.Display.Color(220, 180, 255),

                    new Phaser.Display.Color(255, 255, 255),

                    1, Math.sin(t / 300 + i) * 0.5 + 0.5

                );

                n.setTint(nC.color);

            });

        }

    }

    winGame() {

        if (this.gameOver) return;

        this.gameOver = true;

        this.fadeOutMusic(this.bossMusic, 1000);

        const winText = this.add.text(

            this.sys.game.config.width / 2,

            this.sys.game.config.height / 2,

            'GOOD JOB!', {

                fontSize: '80px',

                fill: '#ffff00',

                fontFamily: "'Press Start 2P'",

                stroke: '#000000',

                strokeThickness: 8

            }

        ).setOrigin(0.5).setDepth(200).setScale(0);

        this.tweens.add({

            targets: winText,

            scale: 1,

            duration: 1000,

            ease: 'Elastic.easeOut',

            onComplete: () => {

                const bonusText = this.add.text(

                    this.sys.game.config.width / 2,

                    this.sys.game.config.height / 2 + 100,

                    'BONUS POINTS 5,000,000!', {

                        fontSize: '32px',

                        fill: '#ffffff',

                        fontFamily: "'Press Start 2P'",

                        stroke: '#000000',

                        strokeThickness: 6

                    }

                ).setOrigin(0.5).setDepth(200).setAlpha(0);

                this.tweens.add({

                    targets: bonusText,

                    alpha: 1,

                    duration: 500,

                    onComplete: () => {

                        this.score += 5000000;

                        this.reportRun(true);

                        this.updateHighScoreText(this.score);

                        this.updateScoreText(this.time.now);

                        this.time.delayedCall(1000, () => {

                            const newHighScoreText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height / 2 + 150, 'New High Score: ' + this.score, {

                                fontSize: '24px',

                                fill: '#ff00ff',

                                fontFamily: "'Press Start 2P'"

                            }).setOrigin(0.5).setDepth(200);

                            const masteryText = this.showCattyMastery(this.sys.game.config.height / 2 + 200);

                            this.time.delayedCall(2000, () => {

                                this.tweens.killTweensOf(masteryText);

                                [winText, bonusText, newHighScoreText, masteryText].forEach((text, index) => {

                                    this.fadeOutAndDestroy(text, index === 2 ? () => {

                                        this.physics.pause();

                                        this.enterInitials();

                                    } : null);

                                });

                            });

                        });

                    }

                });

            }

        });

    }

    // v2.20/2.30 CATTY MASTERY rating (dual-path kernel), saved as a best-ever achievement for the title screen

    showCattyMastery(y) {

        const K = window.CATTY_KERNEL,

            stars = K ? K.mastery_stars(this.score | 0, this.wave | 0, this.lives | 0) :

            (this.score >= 50000 ? 3 : (this.score >= 15000 || this.wave >= 5 ? 2 : 1));

        if (stars > (parseInt(CattyStore.get('masteryBest', 'cattyMasteryBest'), 10) || 0)) {

            CattyStore.set('masteryBest', String(stars));

        }

        const t = this.add.text(this.sys.game.config.width / 2, y, 'CATTY MASTERY ' + '★'.repeat(stars), {

            fontSize: '22px',

            fill: '#ffd700',

            fontFamily: "'Press Start 2P'",

            stroke: '#000000',

            strokeThickness: 4

        }).setOrigin(0.5).setDepth(200);

        this.tweens.add({

            targets: t,

            alpha: 0.3,

            yoyo: true,

            duration: 600,

            repeat: 6

        });

        return t;

    }

    fadeOutAndDestroy(text, onCompleteCallback) {

        this.tweens.add({

            targets: text,

            alpha: 0,

            scale: text.scale * 3,

            angle: 360,

            duration: 1500,

            ease: 'Cubic.easeIn',

            onUpdate: (tween, target) => {

                const color = Phaser.Display.Color.HSVToRGB(this.time.now / 1000 % 1, 1, 1).color;

                target.setTint(color);

            },

            onComplete: () => {

                text.destroy();

                if (onCompleteCallback) {

                    onCompleteCallback();

                }

            }

        });

    }

    // End game and show game over screen

    endGame() {

        if (this.gameOver) return;

        this.gameOver = true;

        this.reportRun(false);

        if (!this.player.active) {

            this.sound.play('gameOverSound');

        }

        this.thrust.stop();

        if (this.player.active) {

            this.explosion.explode(100, this.player.x, this.player.y);

        }

        const g = this.add.text(

            this.sys.game.config.width / 2,

            this.sys.game.config.height / 2 - 20,

            this.timeUp ? 'TIME UP' : 'Game Over', {

                fontSize: '100px',

                fill: this.timeUp ? '#ffd700' : '#FF0000',

                fontFamily: "'Press Start 2P'",

                wordWrap: {

                    width: this.sys.game.config.width - 20

                }

            }

        ).setOrigin(0.5).setDepth(100);

        window.CATTY_FIELD?.recordBoards(this);

        const mastery = this.showCattyMastery(this.sys.game.config.height / 2 + 130);

        let runText = null;

        if (window.CATTY_FIELD) {

            runText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height / 2 + 168, window.CATTY_FIELD.runLine(this), {

                fontSize: '12px',

                fill: '#fff6c8',

                fontFamily: "'Press Start 2P'",

                stroke: '#000',

                strokeThickness: 4

            }).setOrigin(0.5).setDepth(100);

        }

        this.physics.pause();

        this.bullets.clear(true, true);

        this.enemies.clear(true, true);

        this.enemyBullets.clear(true, true);

        this.boss.setVisible(false);

        this.bossBullets.clear(true, true);

        this.ordnance?.clear(true, true);

        this.currentBackgroundMusic?.stop();

        this.bossMusic?.stop();

        this.updateHighScoreText();

        let offer = null;

        const card = [g, mastery, runText];

        const finishOver = () => {

            if (!this.gameOver) return;

            this._gameOverCall = null;

            offer?.destroy();

            g.destroy();

            this.tweens.killTweensOf(mastery);

            mastery.destroy();

            const isHighScore = this.score > 0 && (this.highScores.length < 20 || this.score > (this.highScores[19]?.score || 0));

            if (isHighScore) this.enterInitials();

            else this.showHighScores();

        };

        // NP build only: catty-y8-ads.js offers an optional rewarded +1 life. It holds this card's

        // countdown while the break runs and revives only after the SDK reports a full view.

        if (window.CATTY_ADS?.on?.()) {

            offer = window.CATTY_ADS.extraLife(this, {

                live: () => this.gameOver,

                hold: () => {

                    this._gameOverCall?.remove(false);

                    this._gameOverCall = null;

                },

                later: (ms) => {

                    if (!this.gameOver) return;

                    this._gameOverCall?.remove(false);

                    this._gameOverCall = this.time.delayedCall(ms, finishOver);

                },

                revive: () => this.continueRun(card)

            });

        }

        this._gameOverCall = this.time.delayedCall(2500, finishOver);

    }

    // A rewarded continue: one life, the same sector, the same score. The boss (if any) waits for

    // the next kill, as before. v5.42: the music comes back and the run line leaves the glass;

    // the old continue played on in silence under the game-over run line.

    continueRun(card) {

        if (!this.gameOver) return false;

        this.gameOver = false;

        this._gameOverCall?.remove(false);

        this._gameOverCall = null;

        (card || []).forEach(o => {

            if (!o) return;

            this.tweens.killTweensOf(o);

            o.destroy();

        });

        this.lives = 1;

        this.livesIcons.create(40, 30, 'hero-ship1').setOrigin(0.5, 0.2).setScale(0.2).setAngle(90).setDepth(100);

        if (this.boss?.body) this.boss.body.setEnable(false);

        this.boss?.setVisible(false);

        this.bossSpawned = false;

        this.hull = window.CATTY_FIELD?.HULL_MAX ?? 10;

        window.CATTY_FIELD?.paintHull(this);

        this.groundTargetBullets?.clear(true, true); // shells still in the air from the moment of death

        // The break froze this scene, and its clock still reads the moment it froze; it jumps

        // forward on the next step. Grace counts from the live loop time, or the jump eats it.

        this.hullGraceUntil = Math.max(this.time.now, this.game.loop.now || 0) + 1500;

        this.physics.resume();

        this.thrust.start();

        this.playRandomBackgroundMusic();

        return true;

    }

    // Load high scores from local storage (each mode keeps its own table)

    loadHighScores() {

        this.highScores = loadCattyHighScores(CATTY_MODES[this.mode].scores);

    }

    // Save high scores to local storage

    saveHighScores() {

        CattyStore.set(CATTY_MODES[this.mode].scores, JSON.stringify(this.highScores));

    }

    // Add new high score

    addHighScore(s, i) {

        this.highScores.push({

            score: s,

            initials: i

        });

        this.highScores.sort((a, b) => b.score - a.score).splice(20);

        this.saveHighScores();

    }

    // Update high score text

    updateHighScoreText() {

        const t = this.highScores.length > 0 ? this.highScores[0].score : 0;

        const highScore = this.highScores.length > 0 ? this.highScores[0].score : 0;

        if (this.score > highScore) {

            this.highScoreValueText.setText(this.score);

        } else {

            this.highScoreValueText.setText(highScore);

        }

    }

    // Enter initials for high score

    enterInitials() {

        this.isEnteringInitials = true;

        const w = this.sys.game.config.width,

            h = this.sys.game.config.height;

        this.add.text(w / 2, h / 2 - 100, 'NEW HIGH SCORE!', {

            fontSize: '48px',

            fill: '#ffff00',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setDepth(100);

        this.add.text(w / 2, h / 2 - 50, 'Enter Your Initials', {

            fontSize: '24px',

            fill: '#ffffff',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setDepth(100);

        let i = ['A', 'A', 'A'],

            cI = 0,

            cS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.!@#$%^&*()_+-=[]{}|;:,.<>/?`~',

            iT = i.map((ch, idx) => this.add.text(w / 2 - 60 + idx * 60, h / 2 + 20, ch, {

                fontSize: '48px',

                fill: '#ffffff',

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5).setDepth(100)),

            uC = this.add.text(0, 0, '^', {

                fontSize: '32px',

                fill: '#ffff00',

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5).setDepth(100),

            dC = this.add.text(0, 0, 'v', {

                fontSize: '32px',

                fill: '#ffff00',

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5).setDepth(100);

        const uCh = () => {

            const t = iT[cI];

            uC.setPosition(t.x, t.y - 45);

            dC.setPosition(t.x, t.y + 45);

        };

        uCh();

        const cCh = d => {

            let cIdx = cS.indexOf(i[cI]);

            cIdx = (cIdx + d + cS.length) % cS.length;

            i[cI] = cS[cIdx];

            iT[cI].setText(i[cI]);

        };

        const uL = () => cCh(-1),

            dL = () => cCh(1),

            lL = () => {

                cI = (cI - 1 + 3) % 3;

                uCh();

            },

            rL = () => {

                cI = (cI + 1) % 3;

                uCh();

            },

            eL = () => {

                this.input.keyboard.off('keydown-UP', uL).off('keydown-DOWN', dL)

                    .off('keydown-LEFT', lL).off('keydown-RIGHT', rL).off('keydown-ENTER', eL);

                this.addHighScore(this.score, i.join(''));

                this.isEnteringInitials = false;

                this.showHighScores();

            };

        this.input.keyboard.on('keydown-UP', uL).on('keydown-DOWN', dL)

            .on('keydown-LEFT', lL).on('keydown-RIGHT', rL).on('keydown-ENTER', eL);

        // v2.55 touch: generous hit boxes, since the letters are small on a phone

        const pad = (o, p) => o.setInteractive(new Phaser.Geom.Rectangle(-p, -p, o.width + p * 2, o.height + p * 2),

            Phaser.Geom.Rectangle.Contains);

        pad(uC, 24).on('pointerup', uL);

        pad(dC, 24).on('pointerup', dL);

        iT.forEach((t, idx) => pad(t, 12).on('pointerup', () => {

            cI = idx;

            uCh();

        }));

        const ok = this.add.text(w / 2, h / 2 + 130, 'OK', {

            fontSize: '32px',

            fill: '#000000',

            backgroundColor: '#ffff00',

            padding: {

                x: 24,

                y: 12

            },

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setDepth(100);

        pad(ok, 16).on('pointerup', () => this.isEnteringInitials && eL());

    }

    // Show high score screen

    showHighScores() {

        this.scene.start('SplashScreen');

    }

    addDamageEffect(target, maxHealth) {

        target.setData('maxHealth', maxHealth);

        target.setData('damageGraphics', this.add.graphics().setDepth(target.depth + 1));

        target.on('destroy', () => {

            const graphics = target.getData('damageGraphics');

            if (graphics) {

                graphics.destroy();

            }

        });

    }

    updateDamageEffect(target) {

        const damageGraphics = target.getData('damageGraphics');

        if (!damageGraphics) return;

        damageGraphics.clear();

        const healthPercentage = target.health / target.getData('maxHealth');

        if (healthPercentage < 1) {

            const numDebris = Math.floor((1 - healthPercentage) * 10);

            for (let i = 0; i < numDebris; i++) {

                const offsetX = Phaser.Math.Between(-target.width / 4, target.width / 4);

                const offsetY = Phaser.Math.Between(-target.height / 4, target.height / 4);

                const debrisSize = Phaser.Math.Between(2, 5);

                damageGraphics.fillStyle(0x000000, 0.8);

                damageGraphics.fillCircle(offsetX, offsetY, debrisSize);

            }

        }

    }

    addTroopAnimation(troop, tier) {

        // Future implementation for troop animations

    }

    addPilotAnimation(pilot) {

        // Future implementation for pilot animations

    }

    // pause/resume around focus loss, with a PAUSED notice on the frozen frame.

    // why is 'ad' for a Y8 break, 'hidden' for a hidden tab, otherwise blur or focus.

    holdForFocus(hold, why) {

        if (why === 'ad' && hold) this._adHold = true;

        const decision = cattyAdFocus({

            adHold: !!this._adHold,

            graceUntil: this._adGraceUntil || 0,

            now: cattyNow()

        }, why === 'ad' ? (hold ? 'ad-on' : 'ad-off') : (why === 'hidden' ? 'hidden' : (hold ? 'blur' : 'focus')));

        if (!decision.allow) return;

        if (hold) {

            if (this.focusHeld || this.gameOver || this.isEnteringInitials || !this.sys.isActive()) return;

            this.focusHeld = true;

            this._muteBeforeHold = cattyMuted(this);

            cattyMute(this, true);

            this.focusText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height / 2, 'PAUSED', {

                fontSize: '48px',

                fill: '#ffffff',

                stroke: '#000000',

                strokeThickness: 8,

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5).setDepth(300);

            this.sys.pause();

        } else if (this.focusHeld && (!this.manualPaused || why === 'manual')) {

            this.focusHeld = false;

            cattyMute(this, !!this._muteBeforeHold);

            this.focusText?.destroy();

            this.sys.resume();

        }

        if (why === 'ad' && !hold) this._finishAdFocus(decision);

    }

    _finishAdFocus(decision) {

        this._adHold = false;

        this._adGraceUntil = decision.graceUntil || (cattyNow() + 400);

        if (typeof document !== 'undefined' && document.hidden) this.holdForFocus(true, 'hidden');

    }

    toggleInvulnerability() {

        this.invulnerable = !this.invulnerable;

        if (this.invulnerable) {

            // Optional: Add visual feedback for invulnerability

        } else {

            if (this.invulnerabilityGraphics) {

                this.invulnerabilityGraphics.destroy();

                this.invulnerabilityGraphics = null;

            }

        }

    }

    toggleCommandReference() {

        if (this.commandReferenceScreen) {

            this.commandReferenceScreen.destroy();

            this.commandReferenceScreen = null;

            this.physics.resume();

            if (this.currentBackgroundMusic && !this.currentBackgroundMusic.isPlaying) this.currentBackgroundMusic.resume();

            if (this.bossMusic && !this.bossMusic.isPlaying) this.bossMusic.resume();

            return;

        }

        this.physics.pause();

        if (this.currentBackgroundMusic?.isPlaying) this.currentBackgroundMusic.pause();

        if (this.bossMusic?.isPlaying) this.bossMusic.pause();

        const container = this.add.container(0, 0).setDepth(300);

        const bg = this.add.graphics({

            fillStyle: {

                color: 0x000000,

                alpha: 0.8

            }

        });

        bg.fillRect(0, 0, this.sys.game.config.width, this.sys.game.config.height);

        const title = this.add.text(this.sys.game.config.width / 2, 50, 'Command Reference', {

            fontSize: '32px',

            fill: '#ffff00',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5);

        // the dark backing goes in first so the text draws over it (2.05 added it last, dimming every

        // line), and one 14px column fits the screen (2.05's right column ran off the 800px edge)

        container.add([bg, title]);

        cattyCommandList().forEach((command, row) => {

            const [key, desc] = command.split(': ');

            const y = 92 + row * 22;

            container.add([

                this.add.text(90, y, key, {

                    fontSize: '14px',

                    fill: '#00ff00',

                    fontFamily: "'Press Start 2P'"

                }).setOrigin(0, 0.5),

                this.add.text(230, y, desc, {

                    fontSize: '14px',

                    fill: '#ffffff',

                    fontFamily: "'Press Start 2P'"

                }).setOrigin(0, 0.5)

            ]);

        });

        const returnText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height - 30, 'Press ESC to return to game', {

            fontSize: '18px',

            fill: '#ffff00',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5);

        container.add(returnText);

        this.commandReferenceScreen = container;

    }

}

class SplashScreen extends Phaser.Scene {

    constructor() {

        super({

            key: 'SplashScreen'

        });

    }

    create() {

        this.loadHighScores();

        this.background1 = this.add.tileSprite(

            0, 0, this.sys.game.config.width, this.sys.game.config.height, 'terraintarget1'

        ).setOrigin(0, 0).setDepth(-2);

        this.time.addEvent({

            delay: 16,

            callback: () => {

                this.background1.tilePositionY -= 0.5;

                window.CATTY_MARCHES?.driftClouds?.(this);

            },

            loop: true

        });

        const w = this.sys.game.config.width;

        const h = this.sys.game.config.height;

        window.CATTY_ACHIEVEMENTS.mountTitle(this);

        const scrollContainer = this.add.container(w / 2, h + 100);

        const titleString = "It's Time To Get Catty!";

        const titleStyle = {

            fontSize: '40px',

            fontFamily: "'Press Start 2P'",

            align: 'center',

            stroke: '#000000',

            strokeThickness: 8

        };

        const titleText = this.add.text(0, 0, titleString, {

            ...titleStyle,

            fill: '#ffff00'

        }).setOrigin(0.5).setScale(0.85, 1);

        titleText.setShadow(4, 4, '#ff00ff', 5, true, true);

        this.tweens.add({

            targets: titleText,

            scaleY: 0.95,

            duration: 1000,

            repeat: -1,

            yoyo: true,

            ease: 'Sine.easeInOut'

        });

        this.time.addEvent({

            delay: 50,

            callback: () => {

                const hsv = Phaser.Display.Color.HSVToRGB((this.time.now / 1000) % 1, 1, 1);

                const hsv2 = Phaser.Display.Color.HSVToRGB((this.time.now / 1000 + 0.5) % 1, 1, 1);

                titleText.setShadowColor(Phaser.Display.Color.RGBToString(hsv.r, hsv.g, hsv.b, hsv.a));

                titleText.setFill(Phaser.Display.Color.RGBToString(hsv2.r, hsv2.g, hsv2.b, hsv2.a));

            },

            loop: true

        });

        scrollContainer.add(titleText);

        const cat1 = this.add.sprite(-180, 40, 'pcat01').setScale(0.2);

        const cat2 = this.add.sprite(180, 40, 'pcat01').setScale(0.2);

        scrollContainer.add([cat1, cat2]);

        let catFrame = 1;

        this.time.addEvent({

            delay: 200,

            callback: () => {

                catFrame = (catFrame % 10) + 1;

                const frameKey = `pcat${String(catFrame).padStart(2, '0')}`;

                if (cat1.scene) cat1.setTexture(frameKey);

                if (cat2.scene) cat2.setTexture(frameKey);

            },

            loop: true

        });

        const copyrightText = this.add.text(0, 80, '(c) 2025, 2026 Douglas P Stoothoff', {

            fontSize: '16px',

            fill: '#ffffff',

            fontFamily: "'Press Start 2P'",

            align: 'center'

        }).setOrigin(0.5);

        scrollContainer.add(copyrightText);

        this.tweens.add({

            targets: copyrightText,

            alpha: 0.5,

            duration: 1000,

            repeat: -1,

            yoyo: true,

            ease: 'Sine.easeInOut',

            onUpdate: (tween, target) => {

                const hsv = Phaser.Display.Color.HSVToRGB((this.time.now / 2000) % 1, 1, 1);

                target.setTint(hsv.color);

            }

        });

        const sC = this.add.container(0, 150);

        scrollContainer.add(sC);

        this.highScores.forEach((e, i) => {

            const y = i * 20,

                rT = `${i + 1}.`.padEnd(4),

                sT = `${rT} ${e.initials}   ${e.score}`;

            sC.add(this.add.text(0, y, sT, {

                fontSize: '12px',

                fill: '#ffffff',

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5, 0).setDepth(100));

        });

        const highScoreTitleY = 150 - 30;

        const highScoreTitle = this.add.text(0, highScoreTitleY, 'DAILY CAT-CHAMPIONS', {

            fontSize: '20px',

            fill: '#000000',

            stroke: '#ffffff',

            strokeThickness: 6,

            fontFamily: "'Press Start 2P'",

            align: 'center'

        }).setOrigin(0.5);

        scrollContainer.add(highScoreTitle);

        // best-ever CATTY MASTERY achievement under the champions table

        let bestMastery = 0;

        bestMastery = parseInt(CattyStore.get('masteryBest', 'cattyMasteryBest'), 10) || 0;

        if (bestMastery > 0) {

            scrollContainer.add(this.add.text(0, 150 + this.highScores.length * 20 + 20, 'BEST CATTY MASTERY ' + '★'.repeat(bestMastery), {

                fontSize: '14px',

                fill: '#ffd700',

                stroke: '#000000',

                strokeThickness: 4,

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5));

        }

        const attackBest = loadCattyHighScores('bossAttackScores')[0];

        scrollContainer.add(this.add.text(0, 150 + this.highScores.length * 20 + 20 + (bestMastery > 0 ? 30 : 0),

            `BOSS ATTACK BEST  ${attackBest.initials}  ${attackBest.score}`, {

                fontSize: '14px',

                fill: '#7fffd4',

                stroke: '#000000',

                strokeThickness: 4,

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5));

        const roster = window.CAT_THEATER ? window.CAT_THEATER.attractRoster() : { sectors: [], air: [], ground: [] };

        let rosterY = 150 + this.highScores.length * 20 + 20 + (bestMastery > 0 ? 30 : 0) + 36;

        const bestWave = parseInt(CattyStore.get('bestWave'), 10) || 0;

        if (bestWave > 0) {

            scrollContainer.add(this.add.text(0, rosterY, 'FURTHEST SECTOR  ' + bestWave, {

                fontSize: '14px',

                fill: '#ffffff',

                stroke: '#000000',

                strokeThickness: 4,

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5));

            rosterY += 28;

        }

        const y8Note = window.CATTY_Y8?.error?.();

        if (y8Note) {

            scrollContainer.add(this.add.text(0, rosterY, y8Note, {

                fontSize: '11px',

                fill: '#ffb0b0',

                stroke: '#000000',

                strokeThickness: 3,

                fontFamily: "'Press Start 2P'",

                align: 'center',

                wordWrap: { width: w - 80 }

            }).setOrigin(0.5));

            rosterY += 48;

            window.CATTY_Y8.clearError();

        }

        const addRosterLine = (line, size, fill) => {

            scrollContainer.add(this.add.text(0, rosterY, line, {

                fontSize: size,

                fill: fill,

                stroke: '#000000',

                strokeThickness: 3,

                fontFamily: "'Press Start 2P'",

                align: 'center'

            }).setOrigin(0.5));

            rosterY += size === '16px' ? 28 : 18;

        };

        if (roster.sectors.length) {

            addRosterLine('SECTORS', '16px', '#ffd700');

            roster.sectors.forEach(name => addRosterLine(name, '12px', '#ffffff'));

            rosterY += 8;

            addRosterLine('THE OPPOSITION', '16px', '#ffd700');

            roster.air.forEach(name => addRosterLine(name, '12px', '#ffd0a0'));

            roster.ground.forEach(name => addRosterLine(name, '12px', '#c8f0ff'));

        }

        if (window.CATTY_FIELD) {

            rosterY += 8;

            window.CATTY_FIELD.boardLines().forEach(line => addRosterLine(line, '12px', '#fff6c8'));

            rosterY += 8;

            window.CATTY_FIELD.attractLines().forEach(line => addRosterLine(line.text, line.size, line.fill));

        }

        const commandTitleY = rosterY + 16;

        const commandTitle = this.add.text(0, commandTitleY, 'Command Reference', {

            fontSize: '24px',

            fill: '#000000',

            stroke: '#ffffff',

            strokeThickness: 6,

            fontFamily: "'Press Start 2P'",

            align: 'center'

        }).setOrigin(0.5);

        scrollContainer.add(commandTitle);

        const commands = cattyCommandList();

        let commandY = commandTitleY + 50;

        commands.forEach(command => {

            const [key, desc] = command.split(': ');

            const commandText = this.add.text(0, commandY, `${key}: ${desc}`, {

                fontSize: '12px',

                fill: '#000000',

                stroke: '#ffffff',

                strokeThickness: 3,

                fontFamily: "'Press Start 2P'",

                align: 'center'

            }).setOrigin(0.5);

            scrollContainer.add(commandText);

            commandY += 20;

        });

        const totalHeight = commandY + 100;

        this.tweens.add({

            targets: scrollContainer,

            y: -totalHeight,

            duration: (h + totalHeight + 100) * 15,

            ease: 'Linear',

            repeat: -1,

            onLoop: () => {

                scrollContainer.y = h + 100;

            }

        });

        const touch = window.CATTY_TOUCH;

        const enterText = this.add.text(w / 2, this.sys.game.config.height - 50, touch?.device ? 'Press Enter or tap to play' : "Press 'Enter' to Play", {

            fontSize: '20px',

            fill: '#FFF',

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setDepth(100).setInteractive();

        enterText.on('pointerup', () => {

            this.ignoreTap = true;

            begin();

        });

        this.tweens.add({

            targets: enterText,

            alpha: 0,

            duration: 500,

            ease: 'Sine.easeInOut',

            yoyo: true,

            repeat: -1

        });

        // mode selector (v2.77): fixed above the prompt while the attract scrolls; arrows, a click or a tap switch it

        this.mode = cattyMode();

        const modes = Object.keys(CATTY_MODES);

        const modeText = this.add.text(w / 2, this.sys.game.config.height - 88, '', {

            fontSize: '16px',

            fill: '#ffd700',

            stroke: '#000000',

            strokeThickness: 4,

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setDepth(100).setInteractive(new Phaser.Geom.Rectangle(0, 0, 1, 1), Phaser.Geom.Rectangle.Contains);

        const showMode = () => {

            modeText.setText(`<  ${CATTY_MODES[this.mode].label}  >`);

            modeText.input.hitArea.setTo(modeText.width / 2 - 300, -24, 600, modeText.height + 48);

        };

        const stepMode = (d) => {

            if (window.CATTY_ACHIEVEMENTS?.isOpen?.()) return;

            this.mode = modes[(modes.indexOf(this.mode) + d + modes.length) % modes.length];

            CattyStore.set('mode', this.mode);

            showMode();

        };

        showMode();

        ['LEFT', 'UP'].forEach(k => this.input.keyboard.on('keydown-' + k, () => stepMode(-1)));

        ['RIGHT', 'DOWN'].forEach(k => this.input.keyboard.on('keydown-' + k, () => stepMode(1)));

        modeText.on('pointerup', () => {

            stepMode(1);

            this.ignoreTap = true; // a tap on the selector switches the mode; it does not start the game

        });

        let playOnce = false;

        const begin = () => {

            if (playOnce || window.CATTY_ACHIEVEMENTS?.isOpen?.()) return;

            const go = () => { if (this.sys.isActive()) this.scene.start('GameScene'); };

            playOnce = true;

            // NP build only: catty-y8-ads.js runs the Play break and calls go when the break is

            // over (v5.42: not when it was merely requested). Itch and the exe start at once.

            if (!window.CATTY_ADS?.on?.()) { go(); return; }

            window.CATTY_ADS.title(this, go);

        };

        this.input.keyboard.on('keydown-ENTER', begin);

        if (touch) {

            touch.consumeTap();

            this.time.addEvent({

                delay: 50,

                loop: true,

                callback: () => {

                    if (!touch.consumeTap()) return;

                    if (window.CATTY_ACHIEVEMENTS?.isOpen?.()) return;

                    if (this.ignoreTap) {

                        this.ignoreTap = false;

                        return;

                    }

                    begin();

                }

            });

        }

        // sector look on the attract ground, from the same table the game scrolls

        if (window.CAT_THEATER?.titleLook) {

            let sector = 1;

            const parade = [0, 1, 2].map(i => this.add.sprite(w / 2 + (i - 1) * 54, h - 156, 'air01').setScale(0.1).setDepth(90));

            const sectorName = this.add.text(w / 2, h - 188, '', {

                fontSize: '11px',

                fill: '#ffe08a',

                stroke: '#000000',

                strokeThickness: 3,

                fontFamily: "'Press Start 2P'"

            }).setOrigin(0.5).setDepth(90);

            const showSector = () => {

                window.CATTY_MARCHES?.ensure(this, sector);

                const look = window.CAT_THEATER.titleLook(sector);

                if (this.textures.exists(look.terrain)) this.background1.setTexture(look.terrain);

                if (look.tint === 0xffffff && this.background1.clearTint) this.background1.clearTint();

                else this.background1.setTint(look.tint);

                sectorName.setText('SECTOR ' + sector + '  ' + look.name.toUpperCase());

                look.sample.forEach((key, i) => {

                    if (parade[i] && this.textures.exists(key)) {

                        parade[i].setTexture(key).setAngle(90).setDisplaySize(36, 36);

                    }

                });

                const span = window.CATTY_MARCHES?.COUNT || window.CAT_THEATER.BIOMES.length;

                sector = sector % span + 1;

            };

            showSector();

            this.time.addEvent({ delay: 3600, loop: true, callback: showSector });

        }

        const signIn = this.add.text(w / 2, h - 128, '', {

            fontSize: '10px',

            fill: '#ffffff',

            stroke: '#000000',

            strokeThickness: 3,

            fontFamily: "'Press Start 2P'"

        }).setOrigin(0.5).setDepth(100).setVisible(false);

        signIn.setInteractive();

        const paintSignIn = () => {

            if (!window.CATTY_Y8?.on?.()) { signIn.setVisible(false); return; }

            const who = window.CATTY_Y8.user();

            signIn.setVisible(true).setText(who && who.nickname ? who.nickname : 'Sign in to keep your score on Y8');

        };

        signIn.on('pointerup', () => {

            this.ignoreTap = true;

            if (!window.CATTY_Y8.user()) window.CATTY_Y8.login();

        });

        this.time.addEvent({ delay: 600, loop: true, callback: paintSignIn });

    }

    loadHighScores() {

        this.highScores = loadCattyHighScores();

    }

}

// Preload scene to load all game assets

class PreloadScene extends Phaser.Scene {

    constructor() {

        super({

            key: 'PreloadScene'

        });

    }

    preload() {

        window.CATTY_ACHIEVEMENTS.preload(this);

        this.load.on('progress', (v) => window.cattyBoot?.(Math.min(v, 0.95)));

        // Load WebFont script

        this.load.script('webfont', 'vendor/webfont.js');

        // Load image assets

        const images = [{

            key: 'hero-ship1',

            url: 'assets/cdn/vehicle-12.png.png'

        }, {

            key: 'bullet',

            url: 'assets/cdn/Shot5.png.png'

        }, {

            key: 'enemy-ship1',

            url: 'assets/cdn/ship_1.png.png'

        }, {

            key: 'enemyBullet',

            url: 'assets/cdn/Shot6.png.png'

        }, {

            key: 'pcat',

            url: 'assets/cdn/pcat01.jpg'

        }, {

            key: 'red',

            url: 'assets/cdn/klipartz.com.png.png'

        }, {

            key: 'background',

            url: 'assets/cdn/Starfield_01-1024x1024.png.png'

        }, {

            key: 'boss',

            url: 'assets/cdn/boss.png.png'

        }, {

            key: 'shotgreen',

            url: 'assets/cdn/shotgreen.png.png'

        }, {

            key: 'ships2',

            url: 'assets/cdn/ships2.jpg'

        }, {

            key: 'ships1',

            url: 'assets/cdn/ships1.jpg'

        }, {

            key: 'enemies4',

            url: 'assets/cdn/enemies4.jpg'

        }, {

            key: 'enemies3',

            url: 'assets/cdn/enemies3.jpg'

        }, {

            key: 'enemies2',

            url: 'assets/cdn/enemies2.jpg'

        }, {

            key: 'terraintarget1',

            url: 'assets/cdn/terraintarget1.jpg'

        }, {

            key: 'terraintarget2',

            url: 'assets/cdn/terraintarget2.jpg'

        }, {

            key: 'terraintarget3',

            url: 'assets/cdn/terraintarget3.jpg'

        }, {

            key: 'terraintarget4',

            url: 'assets/cdn/terraintarget4.jpg'

        }, {

            key: 'air07',

            url: 'assets/cdn/air07.jpg'

        }, {

            key: 'air01',

            url: 'assets/cdn/air01.jpg'

        }, {

            key: 'air04',

            url: 'assets/cdn/air04.jpg'

        }, {

            key: 'air05',

            url: 'assets/cdn/air05.jpg'

        }, {

            key: 'air02',

            url: 'assets/cdn/air02.jpg'

        }, {

            key: 'air03',

            url: 'assets/cdn/air03.jpg'

        }, {

            key: 'air06',

            url: 'assets/cdn/air06.jpg'

        }, {

            key: 'castle04',

            url: 'assets/cdn/castle04.jpg'

        }, {

            key: 'castle01',

            url: 'assets/cdn/castle01.jpg'

        }, {

            key: 'castle03',

            url: 'assets/cdn/castle03.jpg'

        }, {

            key: 'castle02',

            url: 'assets/cdn/castle02.jpg'

        }, {

            key: 'fortress05',

            url: 'assets/cdn/fortress05.jpg'

        }, {

            key: 'fortress04',

            url: 'assets/cdn/fortress04.jpg'

        }, {

            key: 'fortress03',

            url: 'assets/cdn/fortress03.jpg'

        }, {

            key: 'fortress01',

            url: 'assets/cdn/fortress01.jpg'

        }, {

            key: 'fortress02',

            url: 'assets/cdn/fortress02.jpg'

        }, {

            key: 'ground05',

            url: 'assets/cdn/ground05.jpg'

        }, {

            key: 'ground04',

            url: 'assets/cdn/ground04.jpg'

        }, {

            key: 'ground03',

            url: 'assets/cdn/ground03.jpg'

        }, {

            key: 'ground01',

            url: 'assets/cdn/ground01.jpg'

        }, {

            key: 'ground02',

            url: 'assets/cdn/ground02.jpg'

        }, {

            key: 'pcat01',

            url: 'assets/cdn/pcat01.jpg'

        }, {

            key: 'pcat02',

            url: 'assets/cdn/pcat02.jpg'

        }, {

            key: 'pcat03',

            url: 'assets/cdn/pcat03.jpg'

        }, {

            key: 'pcat04',

            url: 'assets/cdn/pcat04.jpg'

        }, {

            key: 'pcat05',

            url: 'assets/cdn/pcat05.jpg'

        }, {

            key: 'pcat06',

            url: 'assets/cdn/pcat06.jpg'

        }, {

            key: 'pcat07',

            url: 'assets/cdn/pcat07.jpg'

        }, {

            key: 'pcat08',

            url: 'assets/cdn/pcat08.jpg'

        }, {

            key: 'pcat09',

            url: 'assets/cdn/pcat09.jpg'

        }, {

            key: 'pcat10',

            url: 'assets/cdn/pcat10.jpg'

        }, {

            key: 'mouse01',

            url: 'assets/cdn/mouse01.png'

        }, {

            key: 'mouse02',

            url: 'assets/cdn/mouse02.png'

        }, {

            key: 'mouse03',

            url: 'assets/cdn/mouse03.png'

        }, {

            key: 'mouse04',

            url: 'assets/cdn/mouse04.png'

        }, {

            key: 'mouse05',

            url: 'assets/cdn/mouse05.png'

        }, {

            key: 'bird01',

            url: 'assets/cdn/bird01.png'

        }, {

            key: 'bird02',

            url: 'assets/cdn/bird02.png'

        }, {

            key: 'bird03',

            url: 'assets/cdn/bird03.png'

        }, {

            key: 'bird04',

            url: 'assets/cdn/bird04.png'

        }, {

            key: 'bird05',

            url: 'assets/cdn/bird05.png'

        }, {

            // v2.55: bundled transparent bow-down art; the hosted dogship.png has an opaque white background

            key: 'dogship',

            url: 'assets/dogship.webp'

        }];

        this.load.on('loaderror', (file) => {

            if (file.key === 'dogship' && !this.dogshipFallback) {

                this.dogshipFallback = true; // its white backdrop is keyed out with the other opaque art

                this.load.image('dogship', 'assets/cdn/dogship.png');

            }

        });

        images.forEach(({

            key,

            url

        }) => this.load.image(key, url));

        (window.CATTY_MARCHES && window.CATTY_MARCHES.plateList ? window.CATTY_MARCHES.plateList() : []).forEach(function (p) {

            this.load.image(p.key, p.url);

        }, this);

        (window.CATTY_FOLK && window.CATTY_FOLK.list ? window.CATTY_FOLK.list() : []).forEach(function (p) {

            this.load.image(p.key, p.url);

        }, this);

        // Load audio assets

        // Sound effects: the desktop exe plays the Opus twins; browsers take the bundled Ogg, then the

        // original WAV for browsers without Ogg. Music is not preloaded at all; catty-music.js streams it.

        const audio = [

            ['shootSound', 'shotsound', 'assets/cdn/shotsound.wav.wav'],

            ['gameOverSound', 'gameover', 'assets/cdn/gameover.wav.wav'],

            ['enemyExplosionSound', 'enemyexplosion', 'assets/cdn/enemyexplosion.wav.wav'],

            ['playerHitSound', 'playerhit', 'assets/cdn/playerhit.wav.wav'],

            ['bossSpawnSound', 'bossspawn', 'assets/cdn/bossspawn.wav.wav']

        ];

        audio.forEach(([key, file, wav]) => this.load.audio(key, window.dpsDesktop ? [`assets/sfx/${file}.opus`] :

            [`assets/sfx/${file}.ogg`, wav]));

        [

            'sfx_vulcan', 'sfx_laser', 'sfx_ripple', 'sfx_pink_whip', 'sfx_pink_fork', 'sfx_pink_coil', 'sfx_loom', 'sfx_gyre',

            'sfx_msl_hound', 'sfx_msl_torpedo', 'sfx_msl_mortar', 'sfx_msl_pink', 'sfx_msl_net', 'sfx_msl_pendulum',

            'sfx_blast_t0', 'sfx_blast_t1', 'sfx_blast_t2', 'sfx_blast_t3', 'sfx_rps_crit', 'sfx_rps_plink'

        ].forEach(k => this.load.audio(k, window.dpsDesktop ? [`assets/sfx/${k}.opus`] : [`assets/sfx/${k}.ogg`, `assets/sfx/${k}.wav`]));

        // Load spritesheet

        this.load.spritesheet('cat_sheet', 'assets/cdn/cat_sheet_JPG.jpg', {

            frameWidth: 36,

            frameHeight: 19

        });

        this.load.spritesheet('catty-medal', 'assets/cdn/catty-medals.png', { frameWidth: 32, frameHeight: 32 });

        this.load.spritesheet('catty-bomber', 'assets/cdn/catty-bombers.png', { frameWidth: 96, frameHeight: 56 });

        this.load.spritesheet('catty-stray', 'assets/cdn/catty-secrets.png', { frameWidth: 32, frameHeight: 32 });

        this.load.spritesheet('catty-gem', 'assets/cdn/catty-gems.png', { frameWidth: 16, frameHeight: 16 });

        this.load.spritesheet('catty-arsenal-shots', 'assets/cdn/catty-arsenal-shots.png', { frameWidth: 64, frameHeight: 64 });

        this.load.spritesheet('catty-missile-blasts', 'assets/cdn/catty-missile-blasts.png', { frameWidth: 96, frameHeight: 96 });

        this.load.spritesheet('catty-option-breeds', 'assets/cdn/catty-option-breeds.png', { frameWidth: 32, frameHeight: 32 });

        this.load.spritesheet('catty-option-shots', 'assets/cdn/catty-option-shots.png', { frameWidth: 64, frameHeight: 64 });

        this.load.bitmapFont('catty-intaglio', 'assets/cdn/catty-intaglio.png', 'assets/cdn/catty-intaglio.xml');

        this.load.bitmapFont('catty-ruled', 'assets/cdn/catty-ruled.png', 'assets/cdn/catty-ruled.xml');

        this.load.bitmapFont('catty-ordnance', 'assets/cdn/catty-ordnance.png', 'assets/cdn/catty-ordnance.xml');

        [

            'sfx_opt_pickup', 'sfx_opt_form', 'sfx_opt_codicil', 'sfx_opt_boomerang', 'sfx_opt_confetti',

            'sfx_opt_ricochet', 'sfx_opt_buzzsaw', 'sfx_opt_steplaser', 'sfx_opt_staticpuff', 'sfx_opt_pounce', 'sfx_opt_purr'

        ].forEach(k => this.load.audio(k, window.dpsDesktop ? [`assets/sfx/${k}.opus`] : [`assets/sfx/${k}.ogg`, `assets/sfx/${k}.wav`]));

    }

    // Start game scene after loading

    create() {

        const checkErr = []

            .concat(window.CAT_THEATER?.selfCheck?.() || [])

            .concat(window.CATTY_KERNEL?.selfCheck?.() || [])

            .concat(window.CATTY_Y8?.selfCheck?.() || [])

            .concat(window.CATTY_ADS?.selfCheck?.() || [])

            .concat(window.CATTY_FIELD?.selfCheck?.() || [])

            .concat(window.CATTY_FOLK?.selfCheck?.() || [])

            .concat(window.CATTY_TERRAIN?.selfCheck?.() || [])

            .concat(window.CATTY_ACHIEVEMENTS?.selfCheck?.() || [])

            .concat(window.CATTY_BOSSES?.selfCheck?.() || [])

            .concat(window.CATTY_WEAPONS?.selfCheck?.() || [])

            .concat(window.CATTY_OPTIONS?.selfCheck?.() || [])

            .concat(window.CATTY_ARCADE?.selfCheck?.() || [])

            .concat(cattyFocusSelfCheck());

        try {

            window.CattyMusic?.selfCheck?.();

        } catch (e) {

            checkErr.push('music:' + (e && e.message ? e.message : e));

        }

        if (checkErr.length) console.error('CATTY selfCheck', checkErr);

        this.keyOutBackgrounds();

        const openSplash = () => {

            if (this.splashOpened) return;

            this.splashOpened = true;

            window.cattyBoot?.(1);

            this.scene.start('SplashScreen');

        };

        if (typeof WebFont !== 'undefined' && WebFont.load) {

            WebFont.load({

                custom: {

                    families: ['Press Start 2P', 'Faster One'],

                    urls: ['vendor/fonts/fonts.css']

                },

                active: openSplash,

                inactive: openSplash

            });

        }

        this.time.delayedCall(2500, openSplash);

    }

    // v2.55: key the opaque art's backgrounds out to real alpha so sprites draw at full brightness

    // (2.05 hid them with MULTIPLY, which darkened every target and whatever sat underneath)

    keyOutBackgrounds() {

        const n = (base, count) => Array.from({

            length: count

        }, (_, i) => base + String(i + 1).padStart(2, '0'));

        const groups = [{

            keys: n('air', 7),

            tol: 40

        }, {

            keys: n('mouse', 5).concat(n('bird', 5)),

            tol: 60

        }, {

            // buildings on grass/sand: dominant border colours only, and no creeping through soft edges

            keys: n('fortress', 5).concat(n('castle', 4), n('ground', 5)),

            tol: 48,

            share: 0.08,

            step: 36

        }, {

            // the in-game cat head gets keyed copies; the attract-mode cats keep their white squares

            keys: n('pcat', 10),

            tol: 60,

            suffix: 'k'

        }];

        if (this.dogshipFallback) groups.push({

            keys: ['dogship'],

            tol: 60

        });

        groups.forEach(({

            keys,

            tol,

            share = 0.06,

            step = 0,

            suffix = ''

        }) => keys.forEach(k => {

            if (!this.textures.exists(k)) return;

            const src = this.textures.get(k).getSourceImage(),

                c = document.createElement('canvas');

            c.width = src.width;

            c.height = src.height;

            const ctx = c.getContext('2d', {

                willReadFrequently: true

            });

            ctx.drawImage(src, 0, 0);

            const img = ctx.getImageData(0, 0, c.width, c.height);

            keyOutBorderColour(img.data, c.width, c.height, tol, share, step);

            ctx.putImageData(img, 0, 0);

            if (!suffix) this.textures.remove(k);

            this.textures.addCanvas(k + suffix, c);

        }));

    }

}

// Clear the background connected to the image border: palette = border colours covering >= share of

// the border, 4-way flood fill within tol of the palette (and within step of the previous pixel), 1px feather

function keyOutBorderColour(d, w, h, tol, share, step) {

    const border = [];

    for (let x = 0; x < w; x++) border.push(x, (h - 1) * w + x);

    for (let y = 1; y < h - 1; y++) border.push(y * w, y * w + w - 1);

    const buckets = new Map();

    border.forEach(i => {

        const o = i * 4,

            k = (d[o] >> 5) << 6 | (d[o + 1] >> 5) << 3 | (d[o + 2] >> 5),

            b = buckets.get(k) || buckets.set(k, [0, 0, 0, 0]).get(k);

        b[0] += d[o];

        b[1] += d[o + 1];

        b[2] += d[o + 2];

        b[3]++;

    });

    const pal = [...buckets.values()].filter(b => b[3] >= share * border.length)

        .map(b => [b[0] / b[3], b[1] / b[3], b[2] / b[3]]),

        t2 = tol * tol,

        s2 = step * step,

        near = o => pal.some(p => (d[o] - p[0]) ** 2 + (d[o + 1] - p[1]) ** 2 + (d[o + 2] - p[2]) ** 2 <= t2),

        seen = new Uint8Array(w * h),

        q = new Int32Array(w * h);

    let head = 0,

        tail = 0;

    border.forEach(i => {

        if (!seen[i] && near(i * 4)) {

            seen[i] = 1;

            q[tail++] = i;

        }

    });

    while (head < tail) {

        const i = q[head++],

            x = i % w,

            y = (i / w) | 0;

        for (const nb of [x + 1 < w ? i + 1 : -1, x > 0 ? i - 1 : -1, y + 1 < h ? i + w : -1, y > 0 ? i - w : -1]) {

            if (nb < 0 || seen[nb] || !near(nb * 4)) continue;

            if (step && (d[nb * 4] - d[i * 4]) ** 2 + (d[nb * 4 + 1] - d[i * 4 + 1]) ** 2 + (d[nb * 4 + 2] - d[i * 4 + 2]) ** 2 > s2) continue;

            seen[nb] = 1;

            q[tail++] = nb;

        }

    }

    for (let i = 0; i < w * h; i++) {

        if (seen[i]) d[i * 4 + 3] = 0;

        else {

            const x = i % w;

            if ((x + 1 < w && seen[i + 1]) || (x > 0 && seen[i - 1]) || seen[i + w] || (i >= w && seen[i - w])) d[i * 4 + 3] >>= 1;

        }

    }

}



// Desktop Chrome rejects screen.orientation.lock, and Phaser does not catch that promise.

if (typeof screen !== 'undefined' && screen.orientation) {

    try {

        const origLock = screen.orientation.lock || (typeof ScreenOrientation !== 'undefined' && ScreenOrientation.prototype?.lock);

        const safeLock = function () {

            try {

                const res = origLock ? origLock.apply(screen.orientation, arguments) : Promise.resolve();

                if (res && typeof res.catch === 'function') {

                    return res.catch(() => {});

                }

                return Promise.resolve();

            } catch (_) {

                return Promise.resolve();

            }

        };

        try {

            Object.defineProperty(screen.orientation, 'lock', {

                value: safeLock,

                writable: true,

                configurable: true

            });

        } catch (_) {}

        if (typeof ScreenOrientation !== 'undefined' && ScreenOrientation.prototype) {

            try {

                Object.defineProperty(ScreenOrientation.prototype, 'lock', {

                    value: safeLock,

                    writable: true,

                    configurable: true

                });

            } catch (_) {}

        }

    } catch (_) {}

}

if (typeof window !== 'undefined') {

    window.addEventListener('unhandledrejection', function (e) {

        if (e && e.reason && (e.reason.name === 'NotSupportedError' || String(e.reason).includes('orientation'))) {

            e.preventDefault();

        }

    });

}



// Game configuration

const config = {

    type: Phaser.AUTO,

    parent: 'renderDiv',

    // v3 drew on whole pixels by default. v4 does not, and the sprites shimmer.

    roundPixels: true,

    scale: {

        mode: Phaser.Scale.FIT,

        autoCenter: Phaser.Scale.CENTER_BOTH

    },

    width: 800,

    height: 600,

    scene: [PreloadScene, SplashScreen, GameScene],

    physics: {

        default: 'arcade',

        arcade: {

            gravity: {

                y: 0

            },

            debug: false

        }

    }

};

window.phaserGame = new Phaser.Game(config);

