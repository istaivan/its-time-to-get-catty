class Example extends Phaser.Scene {
    constructor() {
        super();
    }

    preload() {
        this.load.script('webfont', 'https://ajax.googleapis.com/ajax/libs/webfont/1.6.26/webfont.js');
        this.load.image('hero-ship1', 'https://play.rosebud.ai/assets/vehicle-12.png.png?lZoN');
        this.load.image('bullet', 'https://play.rosebud.ai/assets/Shot5.png.png?V0Xq');
        this.load.image('enemy-ship1', 'https://play.rosebud.ai/assets/ship_1.png.png?RB43');
        this.load.image('enemyBullet', 'https://play.rosebud.ai/assets/Shot6.png.png?Xpby');
        this.load.image('pcat', 'https://play.rosebud.ai/assets/pcat01.jpg?kpT6');
        this.load.image('red', 'https://play.rosebud.ai/assets/klipartz.com.png.png?wYCW');
        this.load.image('background', 'https://play.rosebud.ai/assets/Starfield_01-1024x1024.png.png?CxIK');
        this.load.audio('shootSound', 'https://play.rosebud.ai/assets/shotsound.wav.wav?aTTF');
        this.load.audio('gameOverSound', 'https://play.rosebud.ai/assets/gameover.wav.wav?FaYq');
        this.load.audio('backgroundMusic', 'https://play.rosebud.ai/assets/backgroundmusic.mp3.mp3?vXOy');
        this.load.audio('enemyExplosionSound', 'https://play.rosebud.ai/assets/enemyexplosion.wav.wav?7Lz5');
        this.load.audio('playerHitSound', 'https://play.rosebud.ai/assets/playerhit.wav.wav?zNIf');
        this.load.image('boss', 'https://play.rosebud.ai/assets/boss.png.png?vkSN');
        this.load.image('shotgreen', 'https://play.rosebud.ai/assets/shotgreen.png.png?lCSE');
        this.load.audio('bossSpawnSound', 'https://play.rosebud.ai/assets/bossspawn.wav.wav?tIvy');
        this.load.audio('bgm1', 'https://play.rosebud.ai/assets/bgm1.mp3?haDG');
        this.load.audio('bgm2', 'https://play.rosebud.ai/assets/bgm2.mp3?Ck63');
        this.load.audio('bgm3', 'https://play.rosebud.ai/assets/bgm3.mp3?5K3I');
        this.load.audio('bgm4', 'https://play.rosebud.ai/assets/bgm4.mp3?vRPD');
        this.load.audio('bgm5', 'https://play.rosebud.ai/assets/bgm5.mp3?1ajO');
        this.load.audio('bossmusic1', 'https://play.rosebud.ai/assets/bossmusic1.mp3?E6Qs');
        this.load.audio('bossmusic2', 'https://play.rosebud.ai/assets/bossmusic2.mp3?9HzM');
        this.load.audio('bossmusic3', 'https://play.rosebud.ai/assets/bossmusic3.mp3?79LB');
        this.load.audio('bossmusic4', 'https://play.rosebud.ai/assets/bossmusic4.mp3?A8If');
        this.load.audio('bossmusic5', 'https://play.rosebud.ai/assets/bossmusic5.mp3?r1ZU');
        this.load.image('ships2', 'https://play.rosebud.ai/assets/ships2.jpg?nqYU');
        this.load.image('ships1', 'https://play.rosebud.ai/assets/ships1.jpg?NrqY');
        this.load.image('enemies4', 'https://play.rosebud.ai/assets/enemies4.jpg?Vhg1');
        this.load.image('enemies3', 'https://play.rosebud.ai/assets/enemies3.jpg?WdUd');
        this.load.image('enemies2', 'https://play.rosebud.ai/assets/enemies2.jpg?arte');
        this.load.image('terraintarget1', 'https://play.rosebud.ai/assets/terraintarget1.jpg?a0nt');
        this.load.spritesheet('cat_sheet', 'https://play.rosebud.ai/assets/cat_sheet JPG.jpg?YmtH', {
            frameWidth: 36,
            frameHeight: 19
        });
        this.load.image('air07', 'https://play.rosebud.ai/assets/air07.jpg?4O8T');
        this.load.image('air01', 'https://play.rosebud.ai/assets/air01.jpg?9bA3');
        this.load.image('air04', 'https://play.rosebud.ai/assets/air04.jpg?7kpZ');
        this.load.image('air05', 'https://play.rosebud.ai/assets/air05.jpg?9m4c');
        this.load.image('air02', 'https://play.rosebud.ai/assets/air02.jpg?IwF4');
        this.load.image('air03', 'https://play.rosebud.ai/assets/air03.jpg?OUuW');
        this.load.image('air06', 'https://play.rosebud.ai/assets/air06.jpg?ALYZ');
        this.load.image('castle04', 'https://play.rosebud.ai/assets/castle04.jpg?G0Q2');
        this.load.image('castle01', 'https://play.rosebud.ai/assets/castle01.jpg?4zMo');
        this.load.image('castle03', 'https://play.rosebud.ai/assets/castle03.jpg?b9kI');
        this.load.image('castle02', 'https://play.rosebud.ai/assets/castle02.jpg?54ru');
        this.load.image('fortress05', 'https://play.rosebud.ai/assets/fortress05.jpg?bnLw');
        this.load.image('fortress04', 'https://play.rosebud.ai/assets/fortress04.jpg?nLKQ');
        this.load.image('fortress03', 'https://play.rosebud.ai/assets/fortress03.jpg?iuY9');
        this.load.image('fortress01', 'https://play.rosebud.ai/assets/fortress01.jpg?Y3kV');
        this.load.image('fortress02', 'https://play.rosebud.ai/assets/fortress02.jpg?sr4h');
        this.load.image('ground05', 'https://play.rosebud.ai/assets/ground05.jpg?VIx5');
        this.load.image('ground04', 'https://play.rosebud.ai/assets/ground04.jpg?SWx5');
        this.load.image('ground03', 'https://play.rosebud.ai/assets/ground03.jpg?Dnhm');
        this.load.image('ground01', 'https://play.rosebud.ai/assets/ground01.jpg?EjyQ');
        this.load.image('ground02', 'https://play.rosebud.ai/assets/ground02.jpg?n44E');
        this.load.image('pcat01', 'https://play.rosebud.ai/assets/pcat01.jpg?kpT6');
        this.load.image('pcat02', 'https://play.rosebud.ai/assets/pcat02.jpg?ckGO');
        this.load.image('pcat03', 'https://play.rosebud.ai/assets/pcat03.jpg?1Fy9');
        this.load.image('pcat04', 'https://play.rosebud.ai/assets/pcat04.jpg?umkm');
        this.load.image('pcat05', 'https://play.rosebud.ai/assets/pcat05.jpg?zLSx');
        this.load.image('pcat06', 'https://play.rosebud.ai/assets/pcat06.jpg?mZt7');
        this.load.image('pcat07', 'https://play.rosebud.ai/assets/pcat07.jpg?yYwT');
        this.load.image('pcat08', 'https://play.rosebud.ai/assets/pcat08.jpg?awag');
        this.load.image('pcat09', 'https://play.rosebud.ai/assets/pcat09.jpg?lpHc');
        this.load.image('pcat10', 'https://play.rosebud.ai/assets/pcat10.jpg?2ns5');
        this.load.image('mouse01', 'https://play.rosebud.ai/assets/mouse01.png?3w11');
        this.load.image('mouse02', 'https://play.rosebud.ai/assets/mouse02.png?IFXf');
        this.load.image('mouse03', 'https://play.rosebud.ai/assets/mouse03.png?6zl8');
        this.load.image('mouse04', 'https://play.rosebud.ai/assets/mouse04.png?igOQ');
        this.load.image('mouse05', 'https://play.rosebud.ai/assets/mouse05.png?iIx8');
        this.load.image('bird01', 'https://play.rosebud.ai/assets/bird01.png?HoE5');
        this.load.image('bird02', 'https://play.rosebud.ai/assets/bird02.png?NdfY');
        this.load.image('bird03', 'https://play.rosebud.ai/assets/bird03.png?DELo');
        this.load.image('bird04', 'https://play.rosebud.ai/assets/bird04.png?O1kg');
        this.load.image('bird05', 'https://play.rosebud.ai/assets/bird05.png?mwW8');
    }

    create() {
        WebFont.load({
            google: {
                families: ['Press Start 2P', 'Russo One', 'UnifrakturCook']
            },
            active: () => {
                this.addText();
                if (this.waveText) this.waveText.setFontFamily("'Press Start 2P'");
                if (this.targetsRemainingText) this.targetsRemainingText.setFontFamily("'Press Start 2P'");
                this.updateScoreText();
                this.updateWaveText();
                this.updateTargetsRemainingText();
                this.updateLivesIcons();
            }
        });
        this.physics.pause();
        // Create boss off-screen and set its properties
        this.boss = this.physics.add.image(this.sys.game.config.width / 2, -200, 'boss');
        this.boss.setDepth(1).setAngle(180);
        this.boss.health = 10; // Add this line to set boss health
        this.boss.setCollideWorldBounds(true);
        this.boss.setVisible(false);
        this.bossSpawned = false; // Add this line to create bossSpawned property and set it to false
        this.bossShields = 0;
        this.wave = 1;
        this.airTargetsToDefeat = 20;
        this.airTargetsDefeated = 0;
        this.wideShotLevel = 0;
        this.homingMissileLevel = 0;
        this.homingMissileIndicator = null;
        this.shieldLevel = 0;
        this.nextLifeScore = 30000;
        this.songDatabase = [{
            name: 'Wah-Wah Walk (Fast Timing Guitar Predominant)',
            spotifyUrl: 'https://open.spotify.com/track/087r592zIAocCgT9XTlZeP',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/wah-wah-walk-fast-timing-guitar-predominant'
        }, {
            name: 'Moebius Cul-De-Sac',
            spotifyUrl: 'https://open.spotify.com/track/7uRuhcRo3afARY1yMSxHwD',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/moebius-cul-de-sac'
        }, {
            name: 'Into The Mousy Girls',
            spotifyUrl: 'https://open.spotify.com/track/2UPTGJ2qr2S08QtGk6vfdJ',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/into-the-mousy-girls'
        }, {
            name: 'Journey Of Doubt',
            spotifyUrl: 'https://open.spotify.com/track/6fdF7bwCM7JpQn8OS3fap2',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/journey-of-doubt'
        }, {
            name: 'Heady Enigma',
            spotifyUrl: 'https://open.spotify.com/track/5qnzonJOEjCv6mFVl4HtEi',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/heady-enigma'
        }, {
            name: 'Boss Stage Karen',
            spotifyUrl: 'https://open.spotify.com/track/0TjTAcrt6Id2XS8wFgR88B',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/boss-stage-karen'
        }, {
            name: 'This Is Making Me Positively Truculent',
            spotifyUrl: 'https://open.spotify.com/track/4Hx2VUYNuOz6WxStaC1dBC',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/this-is-making-me-positively-truculent'
        }, {
            name: 'Angst Nearing The Ides',
            spotifyUrl: 'https://open.spotify.com/track/11HRYfQ6pD6S1EBQrFBeMJ',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/angst-nearing-the-ides'
        }, {
            name: 'Toxoplasma Of Rage',
            spotifyUrl: 'https://open.spotify.com/track/02TPTePxopunfEgX8ZTzUD',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/toxoplasma-of-rage'
        }, {
            name: 'Dealing With Incarnate Mockery (Alpha Remaster)',
            spotifyUrl: 'https://open.spotify.com/track/4yhlAZE6E1OAqueLsD2M5w',
            soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/dealing-with-incarnate-mockery-alpha-remaster'
        }, ];
        this.bossSpawnSound = this.sound.add('bossSpawnSound');
        this.bossBullets = this.physics.add.group({
            defaultKey: 'shotgreen',
        });
        this.bossRespawnCount = 0;
        this.backgroundMusic = this.sound.add('backgroundMusic', {
            loop: true
        });
        this.backgroundMusic.play();
        this.background1 = this.add.tileSprite(0, 0, this.sys.game.config.width, this.sys.game.config.height, 'terraintarget1');
        this.background1.setOrigin(0, 0).setDepth(-2);
        this.player = this.physics.add.image(50, this.sys.game.config.height / 2, 'hero-ship1');
        this.player.setDepth(1);
        this.player.setCollideWorldBounds(true);
        this.player.angle = 0;
        this.player.setScale(0.8);
        this.bullets = this.physics.add.group({
            defaultKey: 'bullet',
        });
        this.enemyBullets = this.physics.add.group({
            defaultKey: 'enemyBullet',
        });
        this.enemies = this.physics.add.group({
            defaultKey: 'enemy-ship1',
        });
        this.groundTargets = this.physics.add.group();
        this.groundTargetBullets = this.physics.add.group();
        this.terrainGraphics = this.add.graphics();
        this.terrainGraphics.setDepth(-3);
        this.powerUps = this.physics.add.group();
        this.shieldIcons = this.add.group();
        this.airPilots = this.physics.add.group();
        this.lowTierTroops = this.physics.add.group();
        this.midTierTroops = this.physics.add.group();
        this.highTierTroops = this.physics.add.group();
        this.shieldIndicator = null;
        this.airTargetTiers = {
            'low': {
                assets: ['air01', 'air02', 'air03', 'air04', 'air05', 'air06', 'air07'],
                health: 1,
                score: 10,
                velocity: 200
            }
        };
        this.groundTargetTiers = {
            'low': {
                assets: ['ground01', 'ground02', 'ground03', 'ground04', 'ground05'],
                health: 1,
                score: 50
            },
            'mid': {
                assets: ['fortress01', 'fortress02', 'fortress03', 'fortress04', 'fortress05'],
                health: 3,
                score: 1400
            },
            'high': {
                assets: ['castle01', 'castle02', 'castle03', 'castle04'],
                health: 5,
                score: 200
            }
        };
        this.cursorKeys = this.input.keyboard.createCursorKeys();
        this.xKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
        this.sKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
        this.wKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
        this.mKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
        this.hKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);
        this.rKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
        this.physics.add.collider(this.bullets, this.enemies, this.hitEnemy, (bullet, enemy) => {
            return bullet.isHoming !== true;
        }, this);
        this.physics.add.collider(this.player, this.enemies, this.loseLife, null, this);
        this.physics.add.collider(this.player, this.enemyBullets, this.loseLife, null, this);
        this.physics.add.collider(this.player, this.groundTargetBullets, this.loseLife, null, this);
        this.physics.add.collider(this.groundTargets, this.bullets, this.hitGroundTarget, (groundTarget, bullet) => {
            return bullet.isHoming === true;
        }, this);
        this.physics.add.collider(this.player, this.powerUps, this.collectPowerUp, null, this);
        this.thrust = this.add.particles('red').createEmitter({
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
        this.explosion = this.add.particles('red').createEmitter({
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
        this.lives = 9;
        this.livesIcons = this.add.group({
            key: 'hero-ship1',
            repeat: this.lives - 1,
            setScale: {
                x: 0.5,
                y: 0.5
            }
        });
        this.livesIcons.getChildren().forEach(icon => {
            icon.setOrigin(0.5, 0.2);
            icon.setScale(0.2);
            icon.angle = 90;
        });
        this.score = 0;
        // Add collider between player and boss bullets
        this.physics.add.collider(this.player, this.bossBullets, this.loseLife, null, this);
        // Add collider between player bullets and boss
        this.physics.add.collider(this.boss, this.bullets, this.hitBoss, null, this);
        // Add collider between player and boss
        this.physics.add.collider(this.player, this.boss, this.loseLife, null, this);
        this.gameOver = false;
        this.physics.resume();
        this.flickerRectangle = this.add.rectangle(0, 0, this.sys.game.config.width, this.sys.game.config.height, 0xFFFFFF).setOrigin(0, 0).setVisible(false);
        this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER).on('down', function() {
            if (this.gameOver) {
                this.scene.restart();
            }
        }, this);
        this.lastFired = 0;
        this.catHead = this.add.sprite(this.player.x, this.player.y - 10, 'pcat');
        this.catHead.setScale(0.15);
        this.catHead.setDepth(2);
        this.catFrame = 1;
        this.time.addEvent({
            delay: 200,
            callback: () => {
                this.catFrame = (this.catFrame % 10) + 1;
                const frameName = this.catFrame < 10 ? `pcat0${this.catFrame}` : `pcat${this.catFrame}`;
                this.catHead.setTexture(frameName);
            },
            loop: true
        });
        this.drawInitialTerrain();
    }

    update(time) {
        this.background1.tilePositionY -= 1;

        if (!this.gameOver) {
            this.player.setVelocity(0, 0);
            if (this.cursorKeys.up.isDown) this.player.y -= 5;
            if (this.cursorKeys.down.isDown) this.player.y += 5;
            if (this.cursorKeys.left.isDown) this.player.x -= 5;
            if (this.cursorKeys.right.isDown) this.player.x += 5;
            if (this.cursorKeys.space.isDown && time > this.lastFired) this.shootBullet(time);
            if (this.xKey.isDown && time > this.lastFired) this.shootMissile(time);
            if (Phaser.Input.Keyboard.JustDown(this.sKey)) {
                this.shieldLevel = Math.min(this.shieldLevel + 1, 8);
                this.updateShieldIcons();
            }
            if (Phaser.Input.Keyboard.JustDown(this.wKey)) {
                this.wideShotLevel = Math.min(this.wideShotLevel + 1, 8);
                if (this.wideShotLevel > 0) this.updateWeaponIndicator();
            }
            if (Phaser.Input.Keyboard.JustDown(this.mKey)) {
                this.homingMissileLevel = Math.min(this.homingMissileLevel + 1, 8);
            }
            if (Phaser.Input.Keyboard.JustDown(this.hKey)) {
                this.homingMissileLevel = Math.min(this.homingMissileLevel + 1, 8);
                this.updateHomingMissileIndicator();
            }
            if (Phaser.Input.Keyboard.JustDown(this.rKey)) {
                if (this.airTargetsToDefeat - this.airTargetsDefeated >= 5) {
                    this.airTargetsDefeated += 5;
                }
            }
            this.thrust.setPosition(this.player.x, this.player.y + 50);
            this.catHead.setPosition(this.player.x, this.player.y - 10);
        }
        this.airPilots.getChildren().forEach(pilot => {
            const enemy = pilot.getData('enemy');
            if (enemy && enemy.active) {
                pilot.setPosition(enemy.x, enemy.y - 10);
            } else {
                pilot.destroy();
            }
        });
        this.lowTierTroops.getChildren().forEach(troop => {
            const target = troop.getData('target');
            if (target && target.active) {
                troop.setPosition(target.x, target.y);
            } else {
                troop.destroy();
            }
        });
        this.midTierTroops.getChildren().forEach(troop => {
            const target = troop.getData('target');
            if (target && target.active) {
                troop.setPosition(target.x, target.y);
            } else {
                troop.destroy();
            }
        });
        this.highTierTroops.getChildren().forEach(troop => {
            const target = troop.getData('target');
            if (target && target.active) {
                troop.setPosition(target.x, target.y);
            } else {
                troop.destroy();
            }
        });
        this.groundTargets.getChildren().forEach(target => {
            const road = target.getData('road');
            if (road) {
                road.y += 1;
            }
        });
        this.terrainGraphics.y += 1;
        if (this.terrainGraphics.y > 0) {
            this.terrainGraphics.y = -this.sys.game.config.height * 2;
            this.drawInitialTerrain(true);
        }
        if (!this.gameOver && Phaser.Math.Between(0, 100) > 98) {
            this.spawnAirTarget();
        }

        this.bullets.children.each(function(bullet) {
            if (bullet.isHoming) {
                if (bullet.target && bullet.target.active) {
                    this.physics.moveToObject(bullet, bullet.target, 400);
                    const angleToTarget = Phaser.Math.Angle.Between(bullet.x, bullet.y, bullet.target.x, bullet.target.y);
                    bullet.setAngle(Phaser.Math.RadToDeg(angleToTarget));
                } else {
                    if (bullet.y < 0 || bullet.y > this.sys.game.config.height) {
                        const fins = bullet.getData('fins');
                        if (fins) fins.destroy();
                        bullet.destroy();
                    }
                }
            } else {
                if (bullet.y < 0) bullet.destroy();
            }
        }, this);
        this.enemies.children.each(function(enemy) {
            if (enemy.y > this.sys.game.config.height) {
                const pilot = enemy.getData('pilot');
                if (pilot) pilot.destroy();
                enemy.destroy();
            }
        }, this);
        this.enemyBullets.children.each(function(enemyBullet) {
            if (enemyBullet.y > this.sys.game.config.height) enemyBullet.destroy();
        }, this);
        if (!this.gameOver && Phaser.Math.Between(0, 300) > 295) {
            this.spawnGroundTarget();
        }
        // Update boss movement

        this.bossBullets.children.each(function(bullet) {
            if (bullet.x < 0) bullet.destroy();
        }, this);

        this.updateScoreText();
        this.updateWaveText();
        this.updateTargetsRemainingText();
        if (this.score > this.nextLifeScore) {
            this.lives++;
            this.nextLifeScore += 30000;
            const newLifeIcon = this.livesIcons.create(0, 0, 'hero-ship1');
            newLifeIcon.setOrigin(0.5, 0.2).setScale(0.2).setAngle(90);
            this.updateLivesIcons();
            this.showExtendText();
        }
        this.groundTargetBullets.children.each(function(bullet) {
            if (bullet.isScudMissile && bullet.active) {
                if (this.player && this.player.active) {
                    const angleToPlayer = Phaser.Math.Angle.Between(bullet.x, bullet.y, this.player.x, this.player.y);
                    let targetAngle = Phaser.Math.RadToDeg(angleToPlayer);
                    let currentAngle = Phaser.Math.RadToDeg(bullet.body.velocity.angle());
                    let newAngle = Phaser.Math.Angle.RotateTo(Phaser.Math.DegToRad(currentAngle), angleToPlayer, 0.005); // 0.005 is the turn rate
                    this.physics.velocityFromAngle(Phaser.Math.RadToDeg(newAngle), 200, bullet.body.velocity);
                    bullet.setAngle(Phaser.Math.RadToDeg(newAngle) + 90);
                }
            }
            if (bullet.y > this.sys.game.config.height + 100 || bullet.y < -100 || bullet.x < -100 || bullet.x > this.sys.game.config.width + 100) bullet.destroy();
        }, this);
        this.groundTargets.children.each(function(target) {
            if (target.y > this.sys.game.config.height + 50) {
                const road = target.getData('road');
                if (road) road.destroy();
                target.destroy();
            }
        }, this);
        this.powerUps.children.each(function(powerUp) {
            const graphics = powerUp.getData('graphics');
            const type = powerUp.getData('type');
            const container = powerUp.getData('container');
            container.setPosition(powerUp.x, powerUp.y);
            graphics.clear();
            const color = Phaser.Display.Color.HSVToRGB(time / 1000 % 1, 1, 1);
            graphics.lineStyle(4, color.color);
            graphics.fillStyle(color.color, 0.3);
            if (type === 'W') {
                graphics.strokeCircle(0, 0, 20);
            } else if (type === 'H') {
                const triangle = new Phaser.Geom.Triangle.BuildEquilateral(0, -3, 30);
                Phaser.Geom.Triangle.Rotate(triangle, Math.sin(time / 200) * 0.1);
                graphics.strokeTriangleShape(triangle);
            } else if (type === 'S') {
                const pentagon = new Phaser.Geom.Polygon([0, -20, 19, -6, 12, 16, -12, 16, -19, -6]);
                const angle = time / 500;
                const rotatedPoints = pentagon.points.map(p => {
                    const sin = Math.sin(angle);
                    const cos = Math.cos(angle);
                    const x = p.x * cos - p.y * sin;
                    const y = p.x * sin + p.y * cos;
                    return new Phaser.Geom.Point(x, y);
                });
                graphics.strokePoints(rotatedPoints, true);
            }
        }, this);
        if (this.shieldIndicator) {
            this.shieldIndicator.update(time);
        }
        if (this.weaponIndicator) this.weaponIndicator.update(time);
        this.updateWeaponIndicator();
        if (this.homingMissileIndicator) this.homingMissileIndicator.update(time);
        this.updateBossShields(time);
    }

    spawnBoss() {
        if (!this.gameOver && !this.bossSpawned) {
            this.bossSpawned = true;
            this.bossShields = this.wave;
            this.boss.shieldHealth = this.bossShields > 0 ? 10 : 0;
            const warningText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height / 2, 'WARNING! HERE COMES THE STRONG ONE!', {
                fontSize: '32px',
                fill: '#ff0000',
                fontFamily: "'Press Start 2P'"
            }).setOrigin(0.5);
            this.tweens.add({
                targets: warningText,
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
                },
                onUpdate: () => {
                    const color = Phaser.Display.Color.RandomRGB();
                    warningText.setColor(`rgb(${color.r},${color.g},${color.b})`);
                },
                onComplete: () => {
                    warningText.destroy();
                    this.time.delayedCall(1000, () => {
                        this.boss.setActive(true).setVisible(true).body.setEnable(true);
                        if (!this.boss.shieldGraphics) {
                            this.boss.shieldGraphics = this.add.graphics();
                            this.boss.shieldGraphics.setDepth(this.boss.depth + 1);
                        }
                        this.boss.health = 10 + this.wave * 2;
                        this.boss.speed = 5 + this.bossRespawnCount;
                        this.boss.setPosition(this.sys.game.config.width / 2, 100);
                        this.tweens.add({
                            targets: this.boss,
                            x: {
                                from: 100,
                                to: this.sys.game.config.width - 100
                            },
                            duration: 4000,
                            ease: 'Sine.easeInOut',
                            yoyo: true,
                            loop: -1
                        });
                        this.bossShootTimer = this.time.addEvent({
                            delay: 1000,
                            callback: this.shootBossBullet,
                            callbackScope: this,
                            loop: true
                        });
                    });
                }
            });
        }
    }
    updateBossShields(time) {
        if (this.boss.shieldGraphics && this.boss.active) {
            this.boss.shieldGraphics.clear();
            this.boss.shieldGraphics.setPosition(this.boss.x, this.boss.y);
            if (this.bossShields > 0) {
                const aspectRatio = this.boss.scaleX / this.boss.scaleY;
                const baseRadius = (this.boss.width * this.boss.scaleX) / 2;
                for (let i = 0; i < this.bossShields; i++) {
                    const radius = baseRadius + 20 + (i * 15);
                    const rotationAngle = time / (2000 + i * 200);
                    const points = [];
                    for (let j = 0; j < 8; j++) {
                        const angle = (j / 8) * 2 * Math.PI;
                        const pX = Math.cos(angle) * radius;
                        const pY = Math.sin(angle) * radius / aspectRatio;
                        points.push(new Phaser.Geom.Point(pX, pY));
                    }

                    const octagon = new Phaser.Geom.Polygon(points);
                    const sin = Math.sin(rotationAngle);
                    const cos = Math.cos(rotationAngle);
                    for (const point of octagon.points) {
                        const x = point.x * cos - point.y * sin;
                        const y = point.x * sin + point.y * cos;
                        point.x = x;
                        point.y = y;
                    }
                    const color = Phaser.Display.Color.HSVToRGB((time / 3000 + i * 0.1) % 1, 1, 1);
                    this.boss.shieldGraphics.lineStyle(3, color.color, 0.9);
                    this.boss.shieldGraphics.strokePoints(octagon.points, true);
                }
            }
        }
    }
    shootBullet(time) {
        this.lastFired = time + 250;
        this.sound.play('shootSound');
        const baseAngle = -90;
        const spread = 10;
        for (let i = 0; i <= this.wideShotLevel; i++) {
            let bullet = this.bullets.create(this.player.x, this.player.y - 50, 'bullet');
            const angle = baseAngle + (i - this.wideShotLevel / 2) * spread;
            this.physics.velocityFromAngle(angle, 400, bullet.body.velocity);
            bullet.setAngle(angle);
            bullet.setScale(2);
            if (this.wideShotLevel === 8) {
                this.addShimmerEffect(bullet);
            }
        }
    }
    shootMissile(time) {
        const targets = this.groundTargets.getChildren().filter(target => target.active);
        targets.sort((a, b) => {
            const distanceA = Phaser.Math.Distance.Between(this.player.x, this.player.y, a.x, a.y);
            const distanceB = Phaser.Math.Distance.Between(this.player.x, this.player.y, b.x, b.y);
            return distanceA - distanceB;
        });
        const numMissiles = Math.min(targets.length, this.homingMissileLevel + 1);
        for (let i = 0; i < numMissiles; i++) {
            let bullet = this.bullets.create(this.player.x, this.player.y - 50, 'bullet');
            bullet.isHoming = true;
            bullet.target = targets[i];
            bullet.setScale(0.5, 1.5);
            const angleToTarget = Phaser.Math.Angle.Between(bullet.x, bullet.y, bullet.target.x, bullet.target.y);
            bullet.setAngle(Phaser.Math.RadToDeg(angleToTarget));
            const darkness = 1 - (this.homingMissileLevel / 8);
            const tint = Phaser.Display.Color.GetColor(255 * darkness, 255 * darkness, 255 * darkness);
            bullet.setTint(tint);
            this.addMissileFins(bullet);
            if (this.homingMissileLevel === 8) {
                this.addBrightShimmerEffect(bullet);
            }
        }
        this.lastFired = time + 250;
        this.sound.play('shootSound');
    }
    addShimmerEffect(bullet) {
        const emitter = this.add.particles('red').createEmitter({
            speed: 10,
            scale: {
                start: 0.05,
                end: 0
            },
            blendMode: 'ADD',
            lifespan: 200,
            frequency: 50,
            tint: [0xff0000, 0x00ff00, 0x0000ff, 0xffff00]
        });
        emitter.startFollow(bullet);
        this.time.delayedCall(1000, () => {
            if (emitter) {
                emitter.stop();
            }
        });
    }
    addMissileFins(bullet) {
        const fins = this.add.graphics();
        bullet.setData('fins', fins);
        const updateFins = () => {
            if (!bullet.active) {
                fins.destroy();
                if (bullet.getData('finUpdater')) {
                    bullet.getData('finUpdater').destroy();
                }
                return;
            }
            fins.clear();
            fins.lineStyle(2, 0xffffff, 1);

            const angle = Phaser.Math.DegToRad(bullet.angle);
            const bodyLength = bullet.height * bullet.scaleY / 2;
            const finLength = 10;
            const finAngle = Math.PI / 1.5;
            const rearOffsetX = Math.cos(angle) * bodyLength;
            const rearOffsetY = Math.sin(angle) * bodyLength;
            const fin1RearX = bullet.x - rearOffsetX + Math.cos(angle + finAngle) * finLength;
            const fin1RearY = bullet.y - rearOffsetY + Math.sin(angle + finAngle) * finLength;
            const fin2RearX = bullet.x - rearOffsetX + Math.cos(angle - finAngle) * finLength;
            const fin2RearY = bullet.y - rearOffsetY + Math.sin(angle - finAngle) * finLength;
            const frontOffsetX = Math.cos(angle) * bodyLength;
            const frontOffsetY = Math.sin(angle) * bodyLength;
            const fin1FrontX = bullet.x + frontOffsetX + Math.cos(angle + finAngle) * finLength;
            const fin1FrontY = bullet.y + frontOffsetY + Math.sin(angle + finAngle) * finLength;
            const fin2FrontX = bullet.x + frontOffsetX + Math.cos(angle - finAngle) * finLength;
            const fin2FrontY = bullet.y + frontOffsetY + Math.sin(angle - finAngle) * finLength;
            fins.beginPath();
            fins.moveTo(bullet.x - rearOffsetX, bullet.y - rearOffsetY);
            fins.lineTo(fin1RearX, fin1RearY);
            fins.moveTo(bullet.x - rearOffsetX, bullet.y - rearOffsetY);
            fins.lineTo(fin2RearX, fin2RearY);
            fins.moveTo(bullet.x + frontOffsetX, bullet.y + frontOffsetY);
            fins.lineTo(fin1FrontX, fin1FrontY);
            fins.moveTo(bullet.x + frontOffsetX, bullet.y + frontOffsetY);
            fins.lineTo(fin2FrontX, fin2FrontY);
            fins.strokePath();
        };
        const finUpdater = this.time.addEvent({
            delay: 16,
            loop: true,
            callback: updateFins,
            callbackScope: this
        });
        bullet.setData('finUpdater', finUpdater);
    }
    addBrightShimmerEffect(bullet) {
        const emitter = this.add.particles('red').createEmitter({
            speed: 10,
            scale: {
                start: 0.1,
                end: 0
            },
            blendMode: 'ADD',
            lifespan: 200,
            frequency: 50,
            tint: [0xff0000, 0x00ff00, 0x0000ff, 0xffff00]
        });
        emitter.startFollow(bullet);
        this.time.delayedCall(1000, () => {
            if (emitter) {
                emitter.stop();
            }
        });
    }
    shootBossBullet() {
        if (this.boss.visible) {
            const patternType = this.wave % 4; // Cycle through 4 patterns
            switch (patternType) {
                case 0: // Simple spread
                    for (let i = 0; i < this.wave; i++) {
                        let angle = 90 + (i - (this.wave - 1) / 2) * 15;
                        this.createBossBullet(this.boss.x, this.boss.y, angle);
                    }
                    break;
                case 1: // Spiral
                    let spiralAngle = (this.time.now / 10) % 360;
                    for (let i = 0; i < this.wave; i++) {
                        this.createBossBullet(this.boss.x, this.boss.y, spiralAngle + i * (360 / Math.max(1, this.wave)));
                    }
                    break;
                case 2: // Targeted burst
                    if (this.player && this.player.active) {
                        const angleToPlayer = Phaser.Math.RadToDeg(Phaser.Math.Angle.Between(this.boss.x, this.boss.y, this.player.x, this.player.y));
                        for (let i = 0; i < this.wave; i++) {
                            this.createBossBullet(this.boss.x, this.boss.y, angleToPlayer + (i - (this.wave - 1) / 2) * 5);
                        }
                    }
                    break;
                case 3: // Chaotic random shots
                    for (let i = 0; i < this.wave * 2; i++) {
                        this.createBossBullet(this.boss.x, this.boss.y, Phaser.Math.Between(0, 360));
                    }
                    break;
            }
        }
    }
    createBossBullet(x, y, angle) {
        let bullet = this.bossBullets.create(x, y, 'shotgreen');
        this.physics.velocityFromAngle(angle, 200 + this.wave * 10, bullet.body.velocity);
        bullet.setAngle(angle - 90);
        bullet.setScale(0.5 + this.wave * 0.05);
        bullet.setBlendMode(Phaser.BlendModes.ADD);
        const initialTint = Phaser.Display.Color.HSVToRGB(0, 1, 1).color;
        bullet.setTint(initialTint);
        this.tweens.add({
            targets: bullet,
            props: {
                tint: {
                    getStart: () => initialTint,
                    getEnd: () => Phaser.Display.Color.HSVToRGB(1, 1, 1).color,
                }
            },
            duration: 500 + Math.random() * 500,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1,
            onUpdate: (tween, target) => {
                const h = (this.time.now / (2000 - this.wave * 100)) % 1;
                const color = Phaser.Display.Color.HSVToRGB(h, 1, 1);
                target.setTint(color.color);
            }
        });
        if (this.wave > 2) {
            const emitter = this.add.particles('red').createEmitter({
                speed: 20,
                scale: {
                    start: 0.2,
                    end: 0
                },
                blendMode: 'ADD',
                lifespan: 300,
                frequency: 100 - this.wave * 10,
            });
            emitter.startFollow(bullet);
            this.time.delayedCall(2000, () => emitter.stop());
        }
    }

    hitEnemy(bullet, enemy) {
        bullet.destroy();
        enemy.health--;
        if (enemy.health <= 0) {
            const scoreGain = Math.floor(enemy.scoreValue + this.wave * 5 + Phaser.Math.Between(-5, 5));
            this.score += scoreGain;
            this.displayScore(enemy.x, enemy.y, scoreGain);
            this.airTargetsDefeated++;
            const pilot = enemy.getData('pilot');
            if (pilot) pilot.destroy();
            enemy.destroy();
            this.sound.play('enemyExplosionSound');
            this.explosion.explode(15, enemy.x, enemy.y);
            if (Phaser.Math.Between(1, 5) === 1) {
                this.spawnPowerUp(enemy.x, enemy.y, 'W');
            } else if (Phaser.Math.Between(1, 5) === 1) {
                this.spawnPowerUp(enemy.x, enemy.y, 'S');
            }
            if (!this.bossSpawned && this.airTargetsToDefeat > 0 && this.airTargetsDefeated >= this.airTargetsToDefeat) {
                this.spawnBoss();
            }
        } else {
            enemy.setTint(0xff0000);
            this.time.delayedCall(100, () => {
                if (enemy.active) {
                    enemy.clearTint();
                }
            });
        }
    }

    hitBoss(boss, bullet) {
        bullet.destroy();
        if (this.bossShields > 0) {
            boss.shieldHealth--;

            if (boss.shieldHealth <= 0) {
                this.bossShields--;
                if (this.bossShields > 0) {
                    boss.shieldHealth = 10;
                }
            }
            this.sound.play('playerHitSound');
            this.createBossHitEffect(boss.x, boss.y, 'shield');
        } else {
            boss.health--;
            boss.setTint(0xff0000);
            this.time.delayedCall(100, () => {
                if (boss.active) boss.clearTint();
            });
            this.createBossHitEffect(boss.x, boss.y, 'hull');
            if (boss.health <= 0) {
                boss.setVisible(false);
                boss.setActive(false);
                boss.body.setEnable(false);
                if (this.bossShootTimer) {
                    this.bossShootTimer.destroy();
                }
                if (this.boss.shieldGraphics) {
                    this.boss.shieldGraphics.clear();
                }
                const scoreGain = 11200 * this.wave + Phaser.Math.Between(-1000, 1000);
                this.score += scoreGain;
                const scoreText = this.displayScore(boss.x, boss.y, scoreGain, {
                    fontFamily: "'Russo One'",
                    fontSize: '96px',
                    fill: '#000000',
                    stroke: '#ffffff',
                    strokeThickness: 6
                });
                this.tweens.add({
                    targets: scoreText,
                    y: boss.y - 150,
                    alpha: 0,
                    scale: 3,
                    duration: 2500,
                    ease: 'Cubic.easeIn',
                    onComplete: () => {
                        scoreText.destroy();
                    }
                });
                this.createBossExplosion(boss.x, boss.y);
                this.sound.play('enemyExplosionSound');
                this.bossRespawnCount++;
                if (!this.gameOver) {
                    if (this.airTargetsDefeated >= this.airTargetsToDefeat) {
                        this.wave++;
                        this.drawInitialTerrain(false);
                        this.airTargetsToDefeat += 5;
                        this.airTargetsDefeated = 0;
                        this.bossSpawned = false; // Reset the boss spawned flag
                    }
                }
            } else {
                this.sound.play('enemyExplosionSound');
            }
        }
    }

    loseLife(player, enemyOrBullet) {
        enemyOrBullet.destroy();
        if (this.shieldLevel > 0) {
            this.shieldLevel--;
            this.updateShieldIcons();
            this.flickerScreen();
            this.sound.play('playerHitSound');
            return;
        }
        this.lives--;
        const children = this.livesIcons.getChildren();
        if (children.length > 0) {
            children[children.length - 1].destroy();
        }
        this.flickerScreen();
        this.sound.play('playerHitSound');
        if (this.lives <= 0) {
            this.gameOver = true;
            this.sound.play('gameOverSound');
            this.thrust.stop();
            this.explosion.explode(100, this.player.x, this.player.y);
            this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height / 2 - 20, 'Game Over', {
                fontSize: '100px',
                fill: '#FFF',
                fontFamily: "'Press Start 2P'"
            }).setOrigin(0.5);
            this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height / 2 + 50, "(Press 'Enter' to Restart)", {
                fontSize: '20px',
                fill: '#FFF',
                fontFamily: "'Press Start 2P'"
            }).setOrigin(0.5);
            this.physics.pause();
            this.bullets.clear(true, true);
            this.enemies.clear(true, true);
            this.enemyBullets.clear(true, true);
            this.boss.setVisible(false);
            this.bossBullets.clear(true, true);
            this.backgroundMusic.stop();
        }
    }

    flickerScreen() {
        this.flickerRectangle.setVisible(true);
        this.tweens.add({
            targets: this.flickerRectangle,
            alpha: 0,
            duration: 200,
            onComplete: () => {
                this.flickerRectangle.setVisible(false);
                this.flickerRectangle.setAlpha(1);
            }
        });
    }
    createBossHitEffect(x, y, type) {
        const tint = (type === 'shield') ? [0x00ffff, 0x00ff00, 0xffff00] : [0xffa500, 0xff4500, 0xff0000];
        const hitEffect = this.add.particles('red').createEmitter({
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
            tint: tint,
            on: false,
        });
        hitEffect.explode(20, x, y);
    }
    createBossExplosion(x, y) {
        const explosion = this.add.particles('red').createEmitter({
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
                onEmit: () => {
                    return Phaser.Display.Color.RandomRGB().color;
                }
            },
            on: false,
        });
        explosion.explode(150, x, y);
        const shimmer = this.add.particles('red').createEmitter({
            speed: 50,
            scale: {
                start: 0.15,
                end: 0.01
            },
            blendMode: 'ADD',
            lifespan: 1200,
            frequency: 30,
            tint: {
                onEmit: () => {
                    return Phaser.Display.Color.RandomRGB(100, 255).color;
                }
            },
            on: false,
        });
        shimmer.explode(50, x, y);
    }
    spawnGroundTarget() {
        if (!this.terrainPoints || this.terrainPoints.length === 0) return;
        const spawnPoint = Phaser.Math.RND.pick(this.terrainPoints);
        const x = spawnPoint.x + Phaser.Math.Between(-10, 10);
        const y = spawnPoint.y;
        const tierKey = Phaser.Math.RND.weightedPick(['low', 'mid', 'high'], [0.5, 0.3, 0.2]);
        const tier = this.groundTargetTiers[tierKey];
        const assetKey = Phaser.Math.RND.pick(tier.assets);
        const groundTarget = this.groundTargets.create(x, y, assetKey);
        groundTarget.health = tier.health;
        groundTarget.scoreValue = tier.score;
        groundTarget.tierKey = tierKey;
        groundTarget.setVelocityY(60);
        groundTarget.setDepth(-1);
        groundTarget.setScale(0.75);
        groundTarget.setBlendMode(Phaser.BlendModes.MULTIPLY);
        const bodyRadius = groundTarget.width * 0.3;
        groundTarget.body.setCircle(
            bodyRadius,
            (groundTarget.width / 2) - bodyRadius,
            (groundTarget.height / 2) - bodyRadius
        );
        if (tierKey === 'low' || tierKey === 'mid') {
            const troopKey = `mouse0${Phaser.Math.Between(1, 5)}`;
            const troop = this.lowTierTroops.create(x, y, troopKey);
            troop.setData('target', groundTarget);
            troop.setScale(0.1);
            troop.setDepth(groundTarget.depth + 1);
            this.addShimmerEffect(troop);
            this.addTroopAnimation(troop, 'low');
            this.time.addEvent({
                delay: 200,
                callback: () => {
                    troop.setX(troop.x + Phaser.Math.Between(-2, 2));
                },
                loop: true
            });
        } else if (tierKey === 'high') {
            for (let i = 0; i < 3; i++) {
                const troopKey = Phaser.Math.RND.pick(['mouse', 'bird']) + `0${Phaser.Math.Between(1, 5)}`;
                const troop = this.highTierTroops.create(x + (i * 20) - 20, y, troopKey);
                troop.setData('target', groundTarget);
                troop.setScale(0.1);
                troop.setDepth(groundTarget.depth + 1);
                this.addShimmerEffect(troop);
                this.addTroopAnimation(troop, 'high');
                this.time.addEvent({
                    delay: 200,
                    callback: () => {
                        troop.setX(troop.x + Phaser.Math.Between(-2, 2));
                    },
                    loop: true
                });
            }
        }
        this.time.addEvent({
            delay: 2000,
            callback: () => {
                if (groundTarget.active) {
                    let bullet = this.groundTargetBullets.create(groundTarget.x, groundTarget.y, 'enemyBullet');
                    if (this.player && this.player.active) {
                        if (groundTarget.tierKey === 'mid' || groundTarget.tierKey === 'high') {
                            bullet.isScudMissile = true;
                            bullet.setTint(0x0000ff); // Blue tint
                            this.addShimmerEffect(bullet);
                            this.addExhaust(bullet);
                            this.physics.velocityFromAngle(-90, 200, bullet.body.velocity); // Initially shoots up
                            bullet.setAngle(0);
                        } else {
                            this.physics.moveToObject(bullet, this.player, 200);
                            bullet.angle = Phaser.Math.RadToDeg(Phaser.Math.Angle.Between(bullet.x, bullet.y, this.player.x, this.player.y));
                            bullet.setTint(0x00ff00);
                        }
                    }
                }
            },
            loop: true
        });
    }
    hitGroundTarget(groundTarget, bullet) {
        bullet.destroy();
        groundTarget.health--;
        if (groundTarget.health <= 0) {
            const scoreGain = Math.floor(groundTarget.scoreValue + this.wave * 10 + Phaser.Math.Between(-10, 10));
            this.score += scoreGain;
            let fontSize = '32px';
            if (groundTarget.tierKey === 'mid') {
                fontSize = '48px';
            } else if (groundTarget.tierKey === 'high') {
                fontSize = '40px';
            }
            this.displayScore(groundTarget.x, groundTarget.y, scoreGain, {
                fontSize: fontSize
            });
            const road = groundTarget.getData('road');
            if (road) road.destroy();
            this.lowTierTroops.getChildren().forEach(t => {
                if (t.getData('target') === groundTarget) t.destroy();
            });
            this.midTierTroops.getChildren().forEach(t => {
                if (t.getData('target') === groundTarget) t.destroy();
            });
            this.highTierTroops.getChildren().forEach(t => {
                if (t.getData('target') === groundTarget) t.destroy();
            });
            groundTarget.destroy();
            this.sound.play('enemyExplosionSound');
            let explosionSize, numParticles, fireballTints, fireballLifespan, fireballSpeed;
            switch (groundTarget.tierKey) {
                case 'low':
                    explosionSize = {
                        start: 0.05,
                        end: 0
                    };
                    numParticles = 20;
                    fireballTints = [0xffa500];
                    fireballLifespan = 300;
                    fireballSpeed = 100;
                    break;
                case 'mid':
                    explosionSize = {
                        start: 0.08,
                        end: 0
                    };
                    numParticles = 40;
                    fireballTints = [0xffa500, 0xff4500];
                    fireballLifespan = 500;
                    fireballSpeed = 150;
                    break;
                case 'high':
                    explosionSize = {
                        start: 0.12,
                        end: 0
                    };
                    numParticles = 60;
                    fireballTints = [0xffa500, 0xff4500, 0xff0000];
                    fireballLifespan = 700;
                    fireballSpeed = 200;
                    break;
            }
            const groundExplosion = this.add.particles('red').createEmitter({
                speed: {
                    min: 50,
                    max: 150
                },
                angle: {
                    min: 240,
                    max: 300
                },
                scale: {
                    start: explosionSize.start * 1.5,
                    end: 0
                },
                blendMode: 'NORMAL',
                lifespan: 400,
                tint: [0x654321, 0x8B4513, 0xA0522D],
                on: false,
            });
            groundExplosion.explode(numParticles, groundTarget.x, groundTarget.y);
            const fireballExplosion = this.add.particles('red').createEmitter({
                speed: fireballSpeed,
                angle: {
                    min: 225,
                    max: 315
                },
                scale: explosionSize,
                blendMode: 'ADD',
                lifespan: fireballLifespan,
                tint: fireballTints,
                on: false,
            });
            fireballExplosion.explode(numParticles / 2, groundTarget.x, groundTarget.y);
            if (Phaser.Math.Between(1, 5) === 1) {
                this.spawnPowerUp(groundTarget.x, groundTarget.y, 'H');
            } else if (Phaser.Math.Between(1, 5) === 1) {
                this.spawnPowerUp(groundTarget.x, groundTarget.y, 'S');
            }
        } else {
            groundTarget.setTint(0xff0000);
            this.time.delayedCall(100, () => {
                if (groundTarget.active) {
                    groundTarget.clearTint();
                }
            });
        }
    }
    spawnAirTarget() {
        const tierKey = 'low';
        const tier = this.airTargetTiers[tierKey];
        const assetKey = Phaser.Math.RND.pick(tier.assets);
        const x = Phaser.Math.Between(50, this.sys.game.config.width - 50);
        const enemy = this.enemies.create(x, 0, assetKey);
        enemy.health = tier.health;
        enemy.scoreValue = tier.score;
        enemy.setVelocityY(tier.velocity);
        enemy.setAngle(90);
        enemy.setScale(0.25);
        enemy.setBlendMode(Phaser.BlendModes.MULTIPLY);
        const pilotKey = `bird0${Phaser.Math.Between(1, 5)}`;
        const pilot = this.airPilots.create(x, 0 - 10, pilotKey);
        pilot.setScale(0.13);
        pilot.setAngle(90);
        pilot.setDepth(enemy.depth + 1);
        pilot.setData('enemy', enemy);
        enemy.setData('pilot', pilot);
        this.time.addEvent({
            delay: 300,
            callback: () => {
                if (pilot.active) {
                    pilot.angle = 90 + Phaser.Math.Between(-10, 10);
                }
            },
            loop: true
        });
        this.addPilotAnimation(pilot);
        const shootTimer = this.time.addEvent({
            delay: 2000,
            callback: () => {
                if (enemy.active) {
                    if (this.player && this.player.active) {
                        let enemyBullet = this.enemyBullets.create(enemy.x, enemy.y + 10, 'enemyBullet');
                        const angle = Phaser.Math.Angle.Between(enemy.x, enemy.y, this.player.x, this.player.y);
                        const spread = Math.max(0, (1 - this.wave * 0.1)) * Math.PI / 2;
                        const randomAngle = angle + Phaser.Math.FloatBetween(-spread, spread);
                        this.physics.velocityFromRotation(randomAngle, 200, enemyBullet.body.velocity);
                        enemyBullet.angle = Phaser.Math.RadToDeg(randomAngle) + 180;
                        enemyBullet.setScale(1.5);
                        enemyBullet.setTint(0xff0000);
                        enemyBullet.setBlendMode(Phaser.BlendModes.ADD);
                    }
                } else {
                    shootTimer.destroy();
                }
            },
            callbackScope: this,
            loop: true
        });
    }
    spawnPowerUp(x, y, type) {
        const powerUp = this.powerUps.create(x, y);
        const graphics = this.add.graphics();
        powerUp.setData('type', type);
        powerUp.setData('graphics', graphics);
        powerUp.setCollideWorldBounds(true);
        powerUp.setBounce(1);
        powerUp.setVelocity(Phaser.Math.Between(-100, 100), Phaser.Math.Between(-100, 100));
        const text = this.add.text(0, 0, type, {
            fontSize: '24px',
            fill: '#fff',
            fontFamily: "'Press Start 2P'"
        }).setOrigin(0.5);
        const container = this.add.container(0, 0, [graphics, text]);
        powerUp.setData('container', container);
    }
    collectPowerUp(player, powerUp) {
        const type = powerUp.getData('type');
        let level, maxLevel;
        if (type === 'W') {
            level = 'wideShotLevel';
            maxLevel = 8;
            if (type === 'W') this.updateWeaponIndicator();
            if (type === 'H') this.updateHomingMissileIndicator();
        } else if (type === 'H') {
            level = 'homingMissileLevel';
            maxLevel = 8;
            this.updateHomingMissileIndicator();
        } else if (type === 'S') {
            level = 'shieldLevel';
            maxLevel = 8;
        }
        if (this[level] < maxLevel) {
            this[level]++;
            if (type === 'W') this.updateWeaponIndicator();
            if (type === 'H') this.updateHomingMissileIndicator();
            if (type === 'S') {
                this.updateShieldIcons();
            }
        } else {
            this.score += 1000;
            const scoreText = this.add.text(powerUp.x, powerUp.y, '1000', {
                fontSize: '24px',
                fontFamily: "'Press Start 2P'"
            }).setOrigin(0.5);
            this.tweens.add({
                targets: scoreText,
                y: scoreText.y - 50,
                alpha: 0,
                duration: 1000,
                ease: 'Power1',
                onUpdate: () => {
                    const color = Phaser.Display.Color.RandomRGB();
                    scoreText.setColor(`rgba(${color.r},${color.g},${color.b},${scoreText.alpha})`);
                },
                onComplete: () => {
                    scoreText.destroy();
                }
            });
        }
        powerUp.getData('container').destroy();
        powerUp.destroy();
    }
    updateShieldIcons() {
        if (this.shieldLevel > 0) {
            if (!this.shieldIndicator) {
                this.shieldIndicator = this.createShieldIndicator(this.sys.game.config.width - 50, 30);
            }
            this.shieldIndicator.setLevel(this.shieldLevel);
        } else {
            if (this.shieldIndicator) {
                this.shieldIndicator.destroy();
                this.shieldIndicator = null;
            }
        }
    }
    createShieldIndicator(x, y) {
        const graphics = this.add.graphics();
        const text = this.add.text(0, 0, '', {
            fontSize: '16px',
            fill: '#fff',
            fontFamily: "'Press Start 2P'"
        }).setOrigin(0.5);
        const container = this.add.container(x, y, [graphics, text]);
        let level = 0;
        const update = (time) => {
            graphics.clear();
            const radius = 20 + (level * 2);
            const points = [];
            for (let i = 0; i < 5; i++) {
                const angle = (i / 5) * 2 * Math.PI;
                points.push(new Phaser.Geom.Point(Math.cos(angle) * radius, Math.sin(angle) * radius));
            }
            const pentagon = new Phaser.Geom.Polygon(points);
            const rotationAngle = time / 500;
            const rotatedPoints = pentagon.points.map(p => {
                const sin = Math.sin(rotationAngle);
                const cos = Math.cos(rotationAngle);
                const rotX = p.x * cos - p.y * sin;
                const rotY = p.x * sin + p.y * cos;
                return new Phaser.Geom.Point(rotX, rotY);
            });
            const color = Phaser.Display.Color.HSVToRGB(time / 2000 % 1, 0.8, 1);
            graphics.lineStyle(3, color.color);
            graphics.strokePoints(rotatedPoints, true);
        };
        return {
            setLevel: (newLevel) => {
                level = newLevel;
                text.setText(`S${level}`);
                if (level === 8) {
                    text.setColor('#ff0000');
                } else {
                    text.setColor('#ffffff');
                }
            },
            update,
            destroy: () => {
                container.destroy();
            }
        };
    }
    updateWeaponIndicator() {
        if (this.wideShotLevel > 0) {
            if (!this.weaponIndicator) {
                this.weaponIndicator = this.createWeaponIndicator(this.sys.game.config.width - 50, 80);
            }
            if (this.weaponIndicator) {
                this.weaponIndicator.setLevel(this.wideShotLevel);
            }
        } else {
            if (this.weaponIndicator) {
                this.weaponIndicator.destroy();
                this.weaponIndicator = null;
            }
        }
    }
    createWeaponIndicator(x, y) {
        const graphics = this.add.graphics();
        const text = this.add.text(0, 0, '', {
            fontSize: '16px',
            fill: '#fff',
            fontFamily: "'Press Start 2P'"
        }).setOrigin(0.5);
        const container = this.add.container(x, y, [graphics, text]);
        let level = 0;
        const update = (time) => {
            graphics.clear();
            const color = Phaser.Display.Color.HSVToRGB(time / 1000 % 1, 1, 1);
            graphics.lineStyle(4, color.color);
            const width = 20 + level * 5;
            const height = 20;
            graphics.strokeEllipse(0, 0, width, height);
        };
        return {
            setLevel: (newLevel) => {
                level = newLevel;
                if (text.active) {
                    text.setText(`W${level}`);
                    if (level === 8) {
                        text.setColor('#ff0000');
                    } else {
                        text.setColor('#ffffff');
                    }
                }
            },
            update,
            destroy: () => {
                container.destroy();
            }
        };
    }
    updateHomingMissileIndicator() {
        if (this.homingMissileLevel > 0) {
            if (!this.homingMissileIndicator) {
                this.homingMissileIndicator = this.createHomingMissileIndicator(this.sys.game.config.width - 50, 150);
            }
            this.homingMissileIndicator.setLevel(this.homingMissileLevel);
        } else {
            if (this.homingMissileIndicator) {
                this.homingMissileIndicator.destroy();
                this.homingMissileIndicator = null;
            }
        }
    }
    createHomingMissileIndicator(x, y) {
        const graphics = this.add.graphics();
        const text = this.add.text(0, 0, '', {
            fontSize: '12px',
            fill: '#fff',
            fontFamily: "'Press Start 2P'"
        }).setOrigin(0.5, 0.5);
        const container = this.add.container(x, y, [graphics, text]);
        let level = 0;
        const update = (time) => {
            graphics.clear();
            const color = Phaser.Display.Color.HSVToRGB(time / 1000 % 1, 1, 1);
            graphics.fillStyle(color.color, 0.3);
            graphics.lineStyle(3, color.color);
            const barLength = 15 + level * 4;
            const barWidth = 8;
            // Vertical bar
            graphics.fillRect(-barWidth / 2, -barLength / 2, barWidth, barLength);
            graphics.strokeRect(-barWidth / 2, -barLength / 2, barWidth, barLength);
            // Horizontal bar
            graphics.fillRect(-barLength / 2, -barWidth / 2, barLength, barWidth);
            graphics.strokeRect(-barLength / 2, -barWidth / 2, barLength, barWidth);
        };
        return {
            setLevel: (newLevel) => {
                level = newLevel;
                text.setText(`H${level}`);
                text.setFontSize(14);
                text.setScale(1, 1 + (level - 1) * 0.2);
                if (level === 8) {
                    text.setColor('#ff0000');
                } else {
                    text.setColor('#ffffff');
                }
            },
            update,
            destroy: () => {
                container.destroy();
            }
        };
    }
    addText() {
        // Add instructions text
        this.instructionsText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height - 100,
            "(Use arrow keys to move and space bar to Shoot)", {
                fontSize: '24px',
                fill: '#FFF',
                fontFamily: "'Press Start 2P'"
            });
        this.instructionsText.setOrigin(0.5, 0.5);
        // Remove instructions text when any key is pressed
        this.input.keyboard.on('keydown', () => {
            if (this.instructionsText && this.instructionsText.active) {
                this.instructionsText.destroy();
            }
        });
        this.waveText = this.add.text(this.sys.game.config.width / 2, 50, 'Wave: 1', {
            fontSize: '24px',
            fill: '#FFF'
        }).setOrigin(0.5);
        this.targetsRemainingText = this.add.text(this.sys.game.config.width / 2, 80, `Targets Remaining: ${this.airTargetsToDefeat - this.airTargetsDefeated}`, {
            fontSize: '18px',
            fill: '#FFF'
        }).setOrigin(0.5);
        this.scoreText = this.add.text(0, 0, 'Score: 0', {
            fontSize: '32px',
            fill: '#FFF',
            fontFamily: "'Press Start 2P'"
        });
        this.scoreText.setOrigin(0.5, 0);
        this.scoreText.setPosition(this.sys.game.config.width / 2, 16);
        this.physics.resume();
    }
    updateLivesIcons() {
        Phaser.Actions.GridAlign(this.livesIcons.getChildren(), {
            width: 10,
            cellWidth: 30,
            x: 10,
            y: this.scoreText.y
        });
    }
    showExtendText() {
        const extendText = this.add.text(this.sys.game.config.width / 2, this.sys.game.config.height / 2, 'Extend!', {
            fontFamily: "'UnifrakturCook'",
            fontSize: '128px',
            fill: '#7fffd4'
        }).setOrigin(0.5).setDepth(100);
        extendText.setScale(0.1);
        const shimmer = this.add.particles('red').createEmitter({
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
        shimmer.startFollow(extendText);
        this.tweens.add({
            targets: extendText,
            scaleX: 2,
            scaleY: 2,
            angle: 720,
            alpha: 0,
            duration: 3000,
            ease: 'Cubic.easeIn',
            onUpdate: (tween, target) => {
                const h = (this.time.now / 1000) % 1;
                const color = Phaser.Display.Color.HSVToRGB(h, 0.6, 1);
                target.setTint(color.color);
            },
            onComplete: () => {
                shimmer.stop();
                this.time.delayedCall(500, () => shimmer.manager.destroy());
                extendText.destroy();
            }
        });
    }
    drawInitialTerrain(isScrolling = false) {
        const height = this.sys.game.config.height * 3;
        if (!isScrolling) {
            this.terrainGraphics.clear();
            const earthTones = [0x5B3A29, 0x8B4513, 0x228B22, 0x556B2F, 0x6B8E23];
            const tint = earthTones[(this.wave - 1) % earthTones.length];
            this.background1.setTint(tint);
            this.terrainGraphics.y = -height + this.sys.game.config.height;
        } else {
            this.terrainGraphics.clear();
            this.terrainGraphics.y = -height + this.sys.game.config.height;
        }

        this.terrainPoints = [];
        this.riverData = [];
        const width = this.sys.game.config.width;
        // Roads first
        for (let i = 0; i < 15; i++) {
            this.drawTerrainFeature(0x444444, 15, 0.8, true, height);
        }
        // Then Rivers and Pools
        for (let i = 0; i < 5; i++) {
            let riverWidth = Phaser.Math.Between(20, 50);
            this.drawTerrainFeature(0x1E90FF, riverWidth, 0.6, false, height);
            this.riverData.push({
                path: this.lastPath,
                width: riverWidth
            });
            if (Phaser.Math.Between(0, 1) > 0.5) {
                this.terrainGraphics.fillStyle(0x1E90FF, 0.4);
                this.terrainGraphics.fillCircle(this.lastTerrainX, this.lastTerrainY, riverWidth * Phaser.Math.FloatBetween(1.5, 3));
            }
        }
        this.drawBridges();
        for (let i = 0; i < 20; i++) {
            this.spawnGroundTarget();
        }
    }
    drawTerrainFeature(color, lineWidth, alpha, isRoad, mapHeight) {
        this.terrainGraphics.lineStyle(lineWidth, color, alpha);
        this.terrainGraphics.beginPath();
        let currentX = Phaser.Math.Between(0, this.sys.game.config.width);
        let currentY = Phaser.Math.Between(0, mapHeight);
        this.terrainGraphics.moveTo(currentX, currentY);
        let segments = Phaser.Math.Between(3, 8);
        let path = [new Phaser.Geom.Point(currentX, currentY)];
        for (let j = 0; j < segments; j++) {
            if (isRoad) this.terrainPoints.push({
                x: currentX,
                y: currentY
            });
            const direction = Phaser.Math.RND.pick(['horizontal', 'vertical']);
            const length = Phaser.Math.Between(100, 400);
            const nextX = currentX + (direction === 'horizontal' ? Phaser.Math.RND.pick([-1, 1]) * length : 0);
            const nextY = currentY + (direction === 'vertical' ? Phaser.Math.RND.pick([-1, 1]) * length : 0);
            this.terrainGraphics.lineTo(nextX, nextY);
            path.push(new Phaser.Geom.Point(nextX, nextY));
            currentX = nextX;
            currentY = nextY;
        }
        this.terrainGraphics.strokePath();
        this.lastTerrainX = currentX;
        this.lastTerrainY = currentY;
        this.lastPath = path;
    }
    drawBridges() {
        this.terrainGraphics.lineStyle(25, 0x663300, 1); // Bridge color
        this.terrainPoints.forEach(roadPoint => {
            this.riverData.forEach(river => {
                for (let i = 0; i < river.path.length - 1; i++) {
                    const riverSegment = new Phaser.Geom.Line(river.path[i].x, river.path[i].y, river.path[i + 1].x, river.path[i + 1].y);
                    const distance = Phaser.Geom.Line.GetShortestDistance(riverSegment, roadPoint);
                    if (distance < (river.width / 2 + 10)) {
                        let bridgeLine = new Phaser.Geom.Line();
                        if (river.path[i].x === river.path[i + 1].x) { // Vertical river
                            bridgeLine.setTo(roadPoint.x - 20, roadPoint.y, roadPoint.x + 20, roadPoint.y);
                        } else { // Horizontal river
                            bridgeLine.setTo(roadPoint.x, roadPoint.y - 20, roadPoint.x, roadPoint.y + 20);
                        }
                        this.terrainGraphics.strokeLineShape(bridgeLine);
                    }
                }
            });
        });
    }
    addExhaust(bullet) {
        const exhaust = this.add.particles('red').createEmitter({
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
        exhaust.startFollow(bullet);
        bullet.on('destroy', () => {
            exhaust.stop();
            this.time.delayedCall(200, () => exhaust.manager.destroy());
        });
    }
    displayScore(x, y, score, style) {
        const defaultStyle = {
            fontFamily: "'Russo One'",
            fontSize: '32px',
            fill: '#ffc500'
        };
        const scoreText = this.add.text(x, y, score, {
            ...defaultStyle,
            ...style
        }).setOrigin(0.5);
        if (score < 10000) {
            this.tweens.add({
                targets: scoreText,
                y: y - 50,
                alpha: 0,
                duration: 1000,
                ease: 'Power1',
                onComplete: () => {
                    scoreText.destroy();
                }
            });
        }
        return scoreText;
    }
    updateScoreText() {
        if (this.scoreText && this.scoreText.active) {
            this.scoreText.setText('Score: ' + this.score);
        }
    }
    updateWaveText() {
        if (this.waveText && this.waveText.active) {
            this.waveText.setText('Wave: ' + this.wave);
        }
    }
    updateTargetsRemainingText() {
        if (this.targetsRemainingText && this.targetsRemainingText.active) {
            const remainingTargets = this.airTargetsToDefeat - this.airTargetsDefeated;
            this.targetsRemainingText.setText(`Targets Remaining: ${Math.max(0, remainingTargets)}`);
        }
    }
    addTroopAnimation(troop, tier) {
        const animationContainer = this.add.container(troop.x, troop.y);
        troop.setData('animationContainer', animationContainer);
        const walkCycle = this.tweens.add({
            targets: troop,
            y: troop.y + Phaser.Math.Between(2, 5),
            duration: Phaser.Math.Between(300, 700),
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        if (tier === 'low' || tier === 'high') {
            const launcher = this.add.graphics();
            animationContainer.add(launcher);
            const launcherTween = this.tweens.add({
                targets: {
                    angle: 0
                },
                angle: 360,
                duration: 2000,
                repeat: -1,
                onUpdate: () => {
                    launcher.clear();
                    launcher.fillStyle(0x555555, 1);
                    launcher.x = 10;
                    launcher.rotation = Phaser.Math.DegToRad(launcherTween.getValue());
                    launcher.fillRect(-5, -2, 10, 4);
                }
            });
            troop.on('destroy', () => {
                walkCycle.stop();
                launcherTween.stop();
                animationContainer.destroy();
            });
        } else {
            troop.on('destroy', () => {
                walkCycle.stop();
                animationContainer.destroy();
            });
        }
        const target = troop.getData('target');
        const troopUpdater = this.time.addEvent({
            delay: 16,
            callback: () => {
                if (target && target.active) {
                    animationContainer.setPosition(target.x, target.y);
                } else {
                    troop.destroy();
                    troopUpdater.destroy();
                }
            },
            loop: true
        });
    }
    addPilotAnimation(pilot) {
        const animationContainer = this.add.container(pilot.x, pilot.y);
        pilot.setData('animationContainer', animationContainer);
        const consoleGraphics = this.add.graphics();
        animationContainer.add(consoleGraphics);
        this.tweens.add({
            targets: pilot,
            props: {
                x: {
                    value: '+=2',
                    duration: 300,
                    yoyo: true,
                    ease: 'Sine.easeInOut'
                },
            },
            repeat: -1
        });

        const consoleUpdater = this.time.addEvent({
            delay: 50,
            callback: () => {
                consoleGraphics.clear();
                // Yoke stick
                consoleGraphics.fillStyle(0x333333, 1);
                consoleGraphics.fillCircle(0, 5, 3);
                // Instrument console
                consoleGraphics.fillStyle(0x777777, 1);
                consoleGraphics.fillRect(-8, 8, 16, 4);
                // Blinking lights
                if (Math.random() > 0.5) {
                    consoleGraphics.fillStyle(Phaser.Math.RND.pick([0xff0000, 0x00ff00, 0x0000ff]), 1);
                    consoleGraphics.fillCircle(Phaser.Math.Between(-7, 7), 10, 1);
                }
            },
            loop: true
        });
        pilot.on('destroy', () => {
            consoleUpdater.destroy();
            animationContainer.destroy();
        });

        const enemy = pilot.getData('enemy');
        const pilotUpdater = this.time.addEvent({
            delay: 16,
            callback: () => {
                if (enemy && enemy.active) {
                    animationContainer.setPosition(enemy.x, enemy.y - 10);
                } else {
                    pilot.destroy();
                    pilotUpdater.destroy();
                }
            },
            loop: true
        });
    }
}
const container = document.getElementById('renderDiv');
const config = {
    type: Phaser.AUTO,
    parent: 'renderDiv',
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    width: 800,
    height: 600,
    scene: Example,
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