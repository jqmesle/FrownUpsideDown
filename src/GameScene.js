class GameScene extends Phaser.Scene {
    constructor() {
        super('GameScene');
    }

    preload() {
        this.load.image('blue_body_circle', 'assets/blue_body_circle.png');
        this.load.image('blue_body_rhombus', 'assets/blue_body_rhombus.png');
        this.load.image('blue_body_square', 'assets/blue_body_square.png');
        this.load.image('green_body_circle', 'assets/green_body_circle.png');
        this.load.image('green_body_rhombus', 'assets/green_body_rhombus.png');
        this.load.image('green_body_square', 'assets/green_body_square.png');
        this.load.image('pink_body_circle', 'assets/pink_body_circle.png');
        this.load.image('pink_body_rhombus', 'assets/pink_body_rhombus.png');
        this.load.image('pink_body_square', 'assets/pink_body_square.png');
        this.load.image('purple_body_circle', 'assets/purple_body_circle.png');
        this.load.image('purple_body_rhombus', 'assets/purple_body_rhombus.png');
        this.load.image('purple_body_square', 'assets/purple_body_square.png');
        this.load.image('red_body_circle', 'assets/red_body_circle.png');
        this.load.image('red_body_rhombus', 'assets/red_body_rhombus.png');
        this.load.image('red_body_square', 'assets/red_body_square.png');
        this.load.image('yellow_body_circle', 'assets/yellow_body_circle.png');
        this.load.image('yellow_body_rhombus', 'assets/yellow_body_rhombus.png');
        this.load.image('yellow_body_square', 'assets/yellow_body_square.png');
        this.load.image('face_smile_open_eye', 'assets/face_smile_open_eye.png');
        this.load.image('face_smile_open_eye_2', 'assets/face_smile_open_eye_2.png');
        this.load.image('face_smile_open_eye_3', 'assets/face_smile_open_eye_3.png');
        this.load.image('face_smile_closed_eye', 'assets/face_smile_closed_eye.png');
        this.load.image('face_frown_open_eye', 'assets/face_frown_open_eye.png');
        this.load.image('face_frown_open_eye_2', 'assets/face_frown_open_eye_2.png');
        this.load.image('face_frown_closed_eye', 'assets/face_frown_closed_eye.png');
        this.load.image('face_frown_closed_eye_2', 'assets/face_frown_closed_eye_2.png');
        this.load.image('face_grimace_open_eye', 'assets/face_grimace_open_eye.png');
    }

    create() {
        this.level = 1;
        this.score = 0;
        this.totalScore = 0;
        this.faceObjects = [];
        this.frownCount = 0;
        this.moves = 0;
        this.levelStartTime = 0;
        this.isTransitioning = false;

        this.colors = ['blue', 'green', 'pink', 'purple', 'red', 'yellow'];
        this.shapes = ['circle', 'rhombus', 'square'];
        this.smileFaces = [
            'face_smile_open_eye',
            'face_smile_open_eye_2',
            'face_smile_open_eye_3',
            'face_smile_closed_eye'
        ];
        this.frownFaces = [
            'face_frown_open_eye',
            'face_frown_open_eye_2',
            'face_frown_closed_eye',
            'face_frown_closed_eye_2'
        ];

        this.bgColors = [
            0xf0f4f8, 0xe8f5e9, 0xfff3e0, 0xfce4ec,
            0xe3f2fd, 0xf3e5f5, 0xe0f2f1, 0xfff8e1
        ];

        this.startLevel();
    }

    getLevelConfig(level) {
        const totalFaces = 8 + level * 4;
        const frownCount = 2 + Math.floor(level * 1.5);
        const scale = Math.max(0.25, 0.55 - level * 0.03);
        const driftSpeed = Math.min(30, level * 5);
        return { totalFaces, frownCount, scale, driftSpeed };
    }

    startLevel() {
        this.faceObjects = [];
        this.frownCount = 0;
        this.moves = 0;
        this.isTransitioning = false;
        this.levelStartTime = this.time.now;

        const config = this.getLevelConfig(this.level);
        const bgColor = this.bgColors[(this.level - 1) % this.bgColors.length];
        this.cameras.main.setBackgroundColor(bgColor);

        this.createHUD(config);
        this.spawnFaces(config);
    }

    createHUD(config) {
        if (this.hudGroup) this.hudGroup.destroy(true);
        this.hudGroup = this.add.group();

        const hudBg = this.add.rectangle(400, 0, 800, 50, 0x000000, 0.55);
        hudBg.setOrigin(0.5, 0);

        const levelText = this.add.text(16, 14, `Level ${this.level}`, {
            fontFamily: 'Arial Black, Arial',
            fontSize: '22px',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3
        });

        const frownText = this.add.text(400, 14, `Frownies: ${config.frownCount}`, {
            fontFamily: 'Arial Black, Arial',
            fontSize: '22px',
            color: '#ff8a80',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(0.5, 0);

        const scoreText = this.add.text(784, 14, `Score: ${this.totalScore}`, {
            fontFamily: 'Arial Black, Arial',
            fontSize: '22px',
            color: '#ffff8d',
            stroke: '#000000',
            strokeThickness: 3
        }).setOrigin(1, 0);

        this.hudGroup.add(hudBg);
        this.hudGroup.add(levelText);
        this.hudGroup.add(frownText);
        this.hudGroup.add(scoreText);

        this.frownText = frownText;
        this.scoreText = scoreText;
    }

    spawnFaces(config) {
        const padding = 60;
        const topMargin = 60;
        const occupied = [];

        for (let i = 0; i < config.totalFaces; i++) {
            const isFrown = i < config.frownCount;
            const color = this.colors[Phaser.Math.Between(0, this.colors.length - 1)];
            const shape = this.shapes[Phaser.Math.Between(0, this.shapes.length - 1)];
            const bodyKey = `${color}_body_${shape}`;
            const faceKey = isFrown
                ? this.frownFaces[Phaser.Math.Between(0, this.frownFaces.length - 1)]
                : this.smileFaces[Phaser.Math.Between(0, this.smileFaces.length - 1)];

            const pos = this.findOpenPosition(config.scale, padding, topMargin, occupied);
            occupied.push(pos);

            const body = this.add.image(pos.x, pos.y, bodyKey).setScale(config.scale);
            const face = this.add.image(pos.x, pos.y, faceKey).setScale(config.scale);

            const faceObj = {
                body,
                face,
                isFrown,
                x: pos.x,
                y: pos.y,
                vx: config.driftSpeed > 0 ? (Phaser.Math.FloatBetween(-1, 1) * config.driftSpeed) : 0,
                vy: config.driftSpeed > 0 ? (Phaser.Math.FloatBetween(-1, 1) * config.driftSpeed) : 0,
                originalScale: config.scale,
                bobOffset: Phaser.Math.FloatBetween(0, Math.PI * 2),
                bobSpeed: Phaser.Math.FloatBetween(1.5, 3)
            };

            if (isFrown) this.frownCount++;

            const handleClick = () => {
                if (this.isTransitioning) return;
                if (faceObj.isFrown) {
                    faceObj.isFrown = false;
                    const newFaceKey = this.smileFaces[Phaser.Math.Between(0, this.smileFaces.length - 1)];
                    face.setTexture(newFaceKey);
                    this.frownCount--;
                    this.moves++;

                    const points = 100 + Math.max(0, 50 - this.moves) * 2;
                    this.score += points;
                    this.totalScore += points;

                    this.showFloatingText(faceObj.x, faceObj.y - 30, `+${points}`, '#4cff88');
                    this.spawnParticles(faceObj.x, faceObj.y, 0x4cff88);

                    this.tweens.add({
                        targets: [body, face],
                        scaleX: config.scale * 1.3,
                        scaleY: config.scale * 1.3,
                        duration: 100,
                        yoyo: true,
                        ease: 'Back.easeOut'
                    });

                    this.updateHUD();

                    if (this.frownCount <= 0) {
                        this.levelComplete();
                    }
                } else {
                    this.score = Math.max(0, this.score - 25);
                    this.totalScore = Math.max(0, this.totalScore - 25);
                    this.showFloatingText(faceObj.x, faceObj.y - 30, '-25', '#ff5252');
                    this.tweens.add({
                        targets: [body, face],
                        x: faceObj.x + 5,
                        duration: 50,
                        yoyo: true,
                        repeat: 3
                    });
                    this.updateHUD();
                }
            };

            body.setInteractive({ useHandCursor: true });
            face.setInteractive({ useHandCursor: true });
            body.on('pointerdown', handleClick);
            face.on('pointerdown', handleClick);

            this.faceObjects.push(faceObj);
        }

        this.updateHUD();
    }

    findOpenPosition(scale, padding, topMargin, occupied) {
        const bodyRadius = 64 * scale;
        const faceRadius = 48 * scale;
        const minDist = (bodyRadius + faceRadius) * 2;
        const maxX = 800 - padding;
        const maxY = 600 - padding;
        const minY = topMargin + padding;

        for (let attempt = 0; attempt < 200; attempt++) {
            const x = Phaser.Math.FloatBetween(padding, maxX);
            const y = Phaser.Math.FloatBetween(minY, maxY);
            let tooClose = false;
            for (const pos of occupied) {
                if (Phaser.Math.Distance.Between(x, y, pos.x, pos.y) < minDist) {
                    tooClose = true;
                    break;
                }
            }
            if (!tooClose) return { x, y };
        }
        return {
            x: Phaser.Math.FloatBetween(padding, maxX),
            y: Phaser.Math.FloatBetween(minY, maxY)
        };
    }

    updateHUD() {
        this.frownText.setText(`Frownies: ${this.frownCount}`);
        this.scoreText.setText(`Score: ${this.totalScore}`);
    }

    showFloatingText(x, y, message, color) {
        const text = this.add.text(x, y, message, {
            fontFamily: 'Arial Black, Arial',
            fontSize: '20px',
            color: color,
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);

        this.tweens.add({
            targets: text,
            y: y - 60,
            alpha: 0,
            duration: 900,
            ease: 'Power2',
            onComplete: () => text.destroy()
        });
    }

    spawnParticles(x, y, color) {
        for (let i = 0; i < 8; i++) {
            const angle = (Math.PI * 2 / 8) * i;
            const dist = 40;
            const particle = this.add.circle(x, y, 4, color);
            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                alpha: 0,
                scale: 0.2,
                duration: 500,
                ease: 'Power2',
                onComplete: () => particle.destroy()
            });
        }
    }

    levelComplete() {
        this.isTransitioning = true;

        const elapsed = ((this.time.now - this.levelStartTime) / 1000).toFixed(1);
        const timeBonus = Math.max(0, Math.floor(500 - parseFloat(elapsed) * 20));
        this.totalScore += timeBonus;

        const overlay = this.add.rectangle(400, 300, 800, 600, 0x000000, 0.5);
        overlay.setInteractive();
        overlay.setDepth(100);

        const panel = this.add.rectangle(400, 260, 420, 260, 0x1a237e, 0.92)
            .setStrokeStyle(4, 0xffff8d)
            .setDepth(101);

        const title = this.add.text(400, 170, `Level ${this.level} Complete!`, {
            fontFamily: 'Arial Black, Arial',
            fontSize: '32px',
            color: '#ffff8d',
            stroke: '#000000',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(102);

        const stats = this.add.text(400, 230, `Time: ${elapsed}s   |   Time Bonus: +${timeBonus}`, {
            fontFamily: 'Arial',
            fontSize: '18px',
            color: '#ffffff'
        }).setOrigin(0.5).setDepth(102);

        const totalLabel = this.add.text(400, 270, `Total Score: ${this.totalScore}`, {
            fontFamily: 'Arial Black, Arial',
            fontSize: '22px',
            color: '#4cff88',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5).setDepth(102);

        const nextLevel = this.add.text(400, 330, 'Click for Next Level', {
            fontFamily: 'Arial Black, Arial',
            fontSize: '20px',
            color: '#80d8ff'
        }).setOrigin(0.5).setDepth(102);

        this.tweens.add({
            targets: nextLevel,
            alpha: 0.4,
            duration: 600,
            yoyo: true,
            repeat: -1
        });

        overlay.on('pointerdown', () => {
            overlay.destroy();
            panel.destroy();
            title.destroy();
            stats.destroy();
            totalLabel.destroy();
            nextLevel.destroy();
            for (const fo of this.faceObjects) {
                fo.body.destroy();
                fo.face.destroy();
            }
            this.hudGroup.destroy(true);
            this.level++;
            this.score = 0;
            this.startLevel();
        });
    }

    update(time, delta) {
        if (this.isTransitioning) return;

        const dt = delta / 1000;
        const padding = 20;
        const topMargin = 55;

        for (const fo of this.faceObjects) {
            if (fo.vx !== 0 || fo.vy !== 0) {
                fo.x += fo.vx * dt;
                fo.y += fo.vy * dt;

                const halfW = (64 * fo.originalScale) + padding;
                const halfH = (64 * fo.originalScale) + padding;

                if (fo.x < halfW) { fo.x = halfW; fo.vx *= -1; }
                if (fo.x > 800 - halfW) { fo.x = 800 - halfW; fo.vx *= -1; }
                if (fo.y < topMargin + halfH) { fo.y = topMargin + halfH; fo.vy *= -1; }
                if (fo.y > 600 - halfH) { fo.y = 600 - halfH; fo.vy *= -1; }

                fo.body.setPosition(fo.x, fo.y);
                fo.face.setPosition(fo.x, fo.y);
            }

            const bob = Math.sin(time / 1000 * fo.bobSpeed + fo.bobOffset) * 2;
            fo.body.y = fo.y + bob;
            fo.face.y = fo.y + bob;
        }
    }
}
