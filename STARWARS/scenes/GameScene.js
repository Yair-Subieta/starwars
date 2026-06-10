class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init(data) {
        this.modo = data.modo || 1;
        this.vidaXWing = 3;
        this.vidaTIE = 100;
        this.puntuacion = 0;
        this.juegoTerminado = false;
        this.deathStarActiva = false;
        this.deathStar = null;
        this.dispararDeathStarEvent = null;
        this.impactosDeathStar = 0;
        this.impactosNecesarios = 10;
        this.tiempoUltimoDisparoX = 0;
        this.tiempoUltimoDisparoT = 0;
        this.cooldownDisparo = 300;
        this.colisionTIEActiva = false;
        this.asteroidesPausados = true;
        this.audioCtx = null;
        this.invencible = false;
    }

    getAudioCtx() {
        if (!this.audioCtx || this.audioCtx.state === 'closed') {
            try { this.audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
            catch(e) { return null; }
        }
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        return this.audioCtx;
    }

    sonidoLaser() {
        try {
            const ctx = this.getAudioCtx(); if (!ctx) return;
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.connect(gain); gain.connect(ctx.destination);
            osc.frequency.setValueAtTime(1200, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.15);
            gain.gain.setValueAtTime(0.2, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
            osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.15);
        } catch(e) {}
    }

    sonidoExplosion() {
        try {
            const ctx = this.getAudioCtx(); if (!ctx) return;
            const bufferSize = Math.floor(ctx.sampleRate * 0.4);
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++)
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
            const source = ctx.createBufferSource();
            source.buffer = buffer;
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.4, ctx.currentTime);
            source.connect(gain); gain.connect(ctx.destination);
            source.start();
        } catch(e) {}
    }

    sonidoHit() {
        try {
            const ctx = this.getAudioCtx(); if (!ctx) return;
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = 'sawtooth';
            osc.connect(gain); gain.connect(ctx.destination);
            osc.frequency.setValueAtTime(300, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.2);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
            osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.2);
        } catch(e) {}
    }

    preload() {
        if (!this.textures.exists('espacio'))
            this.textures.addCanvas('espacio', crearFondoEstrellado(800, 600));
        if (!this.textures.exists('xwing'))
            this.textures.addCanvas('xwing', crearGraficoXWing8bit());
        if (!this.textures.exists('tie'))
            this.textures.addCanvas('tie', crearGraficoTie8bit());
        if (!this.textures.exists('asteroide'))
            this.textures.addCanvas('asteroide', crearGraficoAsteroide8bit());
        if (!this.textures.exists('deathstar'))
            this.textures.addCanvas('deathstar', crearDeathStar());
        if (!this.textures.exists('laser_rojo'))
            this.textures.addCanvas('laser_rojo', crearLaserRojo());
        if (!this.textures.exists('laser_verde'))
            this.textures.addCanvas('laser_verde', crearLaserVerde());
        if (!this.textures.exists('explosion'))
            this.textures.addCanvas('explosion', crearExplosion());
    }

    create() {
        this.fondo = this.add.tileSprite(400, 300, 800, 600, 'espacio');

        this.xWing = this.physics.add.sprite(400, 420, 'xwing').setScale(2);
        this.xWing.setCollideWorldBounds(true);
        this.xWing.setBodySize(36, 36);
        this.xWing.setDepth(5);

        this.tieFighter = this.physics.add.sprite(400, 560, 'tie').setScale(2);
        this.tieFighter.setCollideWorldBounds(true);
        this.tieFighter.setBodySize(36, 36);
        this.tieFighter.setDepth(5);

        // Grupos con createMultiple para preallocate y evitar body null
        this.lasersXWing = this.physics.add.group({
            defaultKey: 'laser_rojo',
            maxSize: 20
        });
        this.lasersTIE = this.physics.add.group({
            defaultKey: 'laser_verde',
            maxSize: 20
        });
        this.lasersDeathStar = this.physics.add.group({
            defaultKey: 'laser_verde',
            maxSize: 20
        });
        this.asteroides = this.physics.add.group();

        // Láseres TIE quitan vida
        this.physics.add.overlap(this.lasersTIE, this.xWing, (laser) => {
            if (!laser?.active || this.invencible) return;
            laser.setActive(false); laser.setVisible(false);
            this.quitarVida();
        });

        // Láseres DeathStar quitan vida
        this.physics.add.overlap(this.lasersDeathStar, this.xWing, (laser) => {
            if (!laser?.active || this.invencible) return;
            laser.setActive(false); laser.setVisible(false);
            this.quitarVida();
        });

        // Láseres X-Wing destruyen asteroides
        this.physics.add.overlap(this.lasersXWing, this.asteroides, (laser, ast) => {
            if (!laser?.active || !ast?.active) return;
            laser.setActive(false); laser.setVisible(false);
            this.explotar(ast.x, ast.y);
            ast.destroy();
            this.sonidoExplosion();
        });

        // Láseres X-Wing dañan TIE solo modo 2P
        this.physics.add.overlap(this.lasersXWing, this.tieFighter, (laser) => {
            if (!laser?.active) return;
            if (this.modo === 2) {
                laser.setActive(false); laser.setVisible(false);
                this.recibirDanioTIE(10);
                this.sonidoHit();
            }
        });

        // Asteroide quita vida
        this.physics.add.overlap(this.xWing, this.asteroides, (nave, ast) => {
            if (!ast?.active || this.invencible) return;
            ast.destroy();
            this.quitarVida();
        });

        // Controles P1
        this.cursoresP1 = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.W,
            down: Phaser.Input.Keyboard.KeyCodes.S,
            left: Phaser.Input.Keyboard.KeyCodes.A,
            right: Phaser.Input.Keyboard.KeyCodes.D,
            fire: Phaser.Input.Keyboard.KeyCodes.SPACE
        });

        // Controles P2
        this.cursoresP2 = this.input.keyboard.addKeys({
            up: Phaser.Input.Keyboard.KeyCodes.UP,
            down: Phaser.Input.Keyboard.KeyCodes.DOWN,
            left: Phaser.Input.Keyboard.KeyCodes.LEFT,
            right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
            fire: Phaser.Input.Keyboard.KeyCodes.ENTER
        });

        // Countdown 3-2-1
        let cuenta = this.add.text(400, 300, '3', {
            fontSize: '100px',
            fill: '#FFE81F',
            fontFamily: 'Courier New',
            stroke: '#aa8800',
            strokeThickness: 4
        }).setOrigin(0.5).setDepth(10);

        this.tweens.add({ targets: cuenta, alpha: 0.3, duration: 800, yoyo: true, repeat: -1 });
        this.time.delayedCall(1000, () => { if (cuenta?.active) { cuenta.setText('2'); cuenta.setAlpha(1); }});
        this.time.delayedCall(2000, () => { if (cuenta?.active) { cuenta.setText('1'); cuenta.setAlpha(1); }});
        this.time.delayedCall(3000, () => {
            if (cuenta?.active) cuenta.destroy();
            this.colisionTIEActiva = true;
            this.asteroidesPausados = false;
        });

        // Generador asteroides
        this.time.addEvent({
            delay: 1200,
            callback: this.generarAsteroide,
            callbackScope: this,
            loop: true
        });

        // Puntuación y trigger Death Star
        this.time.addEvent({
            delay: 100,
            callback: () => {
                if (!this.juegoTerminado) {
                    this.puntuacion += 1;
                    if (this.puntuacion >= 50 && !this.deathStarActiva) {
                        this.aparecerDeathStar();
                    }
                }
            },
            loop: true
        });

        this.scene.launch('UIScene', { modo: this.modo });
    }

    update(time) {
        if (this.juegoTerminado) return;
        if (!this.xWing) return;

        this.fondo.tilePositionY -= 3;

        // FORZAR posición y visibilidad X-Wing cada frame
        this.xWing.x = Phaser.Math.Clamp(this.xWing.x, 30, 770);
        this.xWing.y = Phaser.Math.Clamp(this.xWing.y, 30, 570);
        if (!this.invencible) {
            this.xWing.setVisible(true);
            this.xWing.setActive(true);
        }

        // Movimiento X-Wing
        this.xWing.setVelocity(0);
        if (this.cursoresP1.left.isDown) this.xWing.setVelocityX(-300);
        else if (this.cursoresP1.right.isDown) this.xWing.setVelocityX(300);
        if (this.cursoresP1.up.isDown) this.xWing.setVelocityY(-250);
        else if (this.cursoresP1.down.isDown) this.xWing.setVelocityY(250);

        // Disparo X-Wing
        if (this.cursoresP1.fire.isDown && time > this.tiempoUltimoDisparoX + this.cooldownDisparo) {
            this.dispararXWing();
            this.tiempoUltimoDisparoX = time;
        }

        // TIE jugador 2 o IA
        if (this.modo === 2) {
            if (this.tieFighter?.active) {
                this.tieFighter.x = Phaser.Math.Clamp(this.tieFighter.x, 30, 770);
                this.tieFighter.y = Phaser.Math.Clamp(this.tieFighter.y, 30, 570);
                this.tieFighter.setVelocity(0);
                if (this.cursoresP2.left.isDown) this.tieFighter.setVelocityX(-300);
                else if (this.cursoresP2.right.isDown) this.tieFighter.setVelocityX(300);
                if (this.cursoresP2.up.isDown) this.tieFighter.setVelocityY(-250);
                else if (this.cursoresP2.down.isDown) this.tieFighter.setVelocityY(250);
                if (this.cursoresP2.fire.isDown && time > this.tiempoUltimoDisparoT + this.cooldownDisparo) {
                    this.dispararTIE();
                    this.tiempoUltimoDisparoT = time;
                }
            }
        } else {
            this.moverTIEIA();
            if (time > this.tiempoUltimoDisparoT + 1500) {
                this.dispararTIE();
                this.tiempoUltimoDisparoT = time;
            }
        }

        // Colisión TIE con X-Wing modo 1P por distancia
        if (this.modo === 1 && this.colisionTIEActiva && !this.invencible) {
            if (this.tieFighter?.active) {
                let dist = Phaser.Math.Distance.Between(
                    this.xWing.x, this.xWing.y,
                    this.tieFighter.x, this.tieFighter.y
                );
                if (dist < 35 && !this.juegoTerminado) {
                    this.terminarJuego(false);
                }
            }
        }

        // Detección impactos Death Star por distancia
        if (this.deathStarActiva && this.deathStar && !this.juegoTerminado) {
            this.lasersXWing.children.iterate(laser => {
                if (!laser?.active) return;
                let dist = Phaser.Math.Distance.Between(
                    laser.x, laser.y,
                    this.deathStar.x, this.deathStar.y
                );
                if (dist < 65) {
                    laser.setActive(false); laser.setVisible(false);
                    this.impactosDeathStar++;
                    this.explotar(
                        this.deathStar.x + Phaser.Math.Between(-40, 40),
                        this.deathStar.y + Phaser.Math.Between(-40, 40)
                    );
                    this.sonidoExplosion();
                    this.tweens.add({
                        targets: this.deathStar,
                        x: this.deathStar.x + Phaser.Math.Between(-8, 8),
                        duration: 80, yoyo: true
                    });
                    if (this.impactosDeathStar >= this.impactosNecesarios) {
                        this.terminarJuego(true);
                    }
                }
            });
        }

        // Limpiar fuera de pantalla
        this.lasersXWing.children.iterate(l => {
            if (l?.active && l.y < -30) { l.setActive(false); l.setVisible(false); }
        });
        this.lasersTIE.children.iterate(l => {
            if (l?.active && l.y > 630) { l.setActive(false); l.setVisible(false); }
        });
        this.lasersDeathStar.children.iterate(l => {
            if (l?.active && l.y > 630) { l.setActive(false); l.setVisible(false); }
        });
        this.asteroides.children.iterate(a => {
            if (a?.active && a.y > 650) a.destroy();
        });

        // Actualizar HUD
        const uiScene = this.scene.get('UIScene');
        if (uiScene?.actualizarHUD) {
            uiScene.actualizarHUD({
                vidaXWing: this.vidaXWing,
                vidaTIE: this.vidaTIE,
                puntuacion: this.puntuacion,
                impactos: this.impactosDeathStar,
                impactosMax: this.impactosNecesarios,
                deathStarActiva: this.deathStarActiva,
                modo: this.modo
            });
        }
    }

    dispararXWing() {
        if (!this.xWing?.visible) return;
        try {
            let laser = this.lasersXWing.get(this.xWing.x, this.xWing.y - 30, 'laser_rojo');
            if (!laser) return;
            laser.setActive(true);
            laser.setVisible(true);
            laser.setDepth(4);
            if (!laser.body) this.physics.world.enable(laser);
            if (laser.body) {
                laser.body.reset(this.xWing.x, this.xWing.y - 30);
                laser.body.allowGravity = false;
                laser.body.velocity.y = -600;
            }
            this.sonidoLaser();
        } catch(e) {}
    }

    dispararTIE() {
        if (!this.tieFighter?.active) return;
        try {
            let laser = this.lasersTIE.get(this.tieFighter.x, this.tieFighter.y + 30, 'laser_verde');
            if (!laser) return;
            laser.setActive(true);
            laser.setVisible(true);
            laser.setDepth(4);
            if (!laser.body) this.physics.world.enable(laser);
            if (laser.body) {
                laser.body.reset(this.tieFighter.x, this.tieFighter.y + 30);
                laser.body.allowGravity = false;
                laser.body.velocity.y = 500;
            }
            this.sonidoLaser();
        } catch(e) {}
    }

    moverTIEIA() {
        if (!this.tieFighter?.active || !this.tieFighter.body) return;
        if (!this.xWing) return;

        if (this.tieFighter.x < this.xWing.x - 10) this.tieFighter.setVelocityX(160);
        else if (this.tieFighter.x > this.xWing.x + 10) this.tieFighter.setVelocityX(-160);
        else this.tieFighter.setVelocityX(0);

        let distY = this.xWing.y - this.tieFighter.y;
        if (distY > 80) this.tieFighter.setVelocityY(-60);
        else this.tieFighter.setVelocityY(this.xWing.body.velocity.y * 0.5);
    }

    generarAsteroide() {
        if (this.juegoTerminado || this.asteroidesPausados) return;
        try {
            let x = Phaser.Math.Between(40, 760);
            let ast = this.asteroides.create(x, -40, 'asteroide').setScale(1.5);
            if (ast?.body) {
                ast.setVelocityY(Phaser.Math.Between(180, 350));
                ast.setAngularVelocity(Phaser.Math.Between(-80, 80));
                ast.body.allowGravity = false;
                ast.setDepth(3);
            }
        } catch(e) {}
    }

    aparecerDeathStar() {
        this.deathStarActiva = true;
        this.deathStar = this.add.image(400, -80, 'deathstar').setScale(1.2).setDepth(2);

        this.tweens.add({
            targets: this.deathStar,
            y: 100,
            duration: 3000,
            ease: 'Power2'
        });

        this.dispararDeathStarEvent = this.time.addEvent({
            delay: 2000,
            callback: () => {
                if (this.juegoTerminado || !this.deathStarActiva || !this.deathStar) return;
                try {
                    for (let i = -1; i <= 1; i++) {
                        let px = this.deathStar.x + i * 30;
                        let py = this.deathStar.y + 65;
                        let laser = this.lasersDeathStar.get(px, py, 'laser_verde');
                        if (!laser) continue;
                        laser.setActive(true);
                        laser.setVisible(true);
                        laser.setDepth(4);
                        if (!laser.body) this.physics.world.enable(laser);
                        if (laser.body) {
                            laser.body.reset(px, py);
                            laser.body.allowGravity = false;
                            laser.body.velocity.y = 380;
                        }
                    }
                    this.sonidoLaser();
                } catch(e) {}
            },
            loop: true
        });
    }

    explotar(x, y) {
        try {
            let exp = this.add.image(x, y, 'explosion').setScale(0.5).setAlpha(1).setDepth(6);
            this.tweens.add({
                targets: exp,
                scaleX: 2, scaleY: 2, alpha: 0,
                duration: 400,
                onComplete: () => { if (exp?.active) exp.destroy(); }
            });
        } catch(e) {}
    }

    quitarVida() {
        if (this.juegoTerminado || this.invencible) return;

        this.vidaXWing--;
        this.sonidoHit();
        this.cameras.main.shake(120, 0.015);

        if (this.vidaXWing <= 0) {
            this.explotar(this.xWing.x, this.xWing.y);
            this.sonidoExplosion();
            this.xWing.setVisible(false);
            this.invencible = true;
            this.time.delayedCall(600, () => this.terminarJuego(false));
            return;
        }

        // Invencibilidad + flash parpadeante
        this.invencible = true;
        let flashCount = 0;
        this.time.addEvent({
            delay: 100,
            repeat: 9,
            callback: () => {
                if (!this.xWing) return;
                this.xWing.setVisible(flashCount % 2 === 0);
                flashCount++;
            }
        });
        this.time.delayedCall(1000, () => {
            this.invencible = false;
            if (this.xWing) {
                this.xWing.setVisible(true);
                this.xWing.clearTint();
            }
        });
    }

    recibirDanioTIE(cantidad) {
        if (this.juegoTerminado) return;
        this.vidaTIE = Math.max(0, this.vidaTIE - cantidad);
        if (this.tieFighter?.active) {
            this.tieFighter.setTint(0xff0000);
            this.time.delayedCall(250, () => {
                if (this.tieFighter?.active) this.tieFighter.clearTint();
            });
        }
        if (this.vidaTIE <= 0) this.terminarJuego(true);
    }

    terminarJuego(victoria) {
        if (this.juegoTerminado) return;
        this.juegoTerminado = true;
        this.physics.pause();

        if (this.dispararDeathStarEvent) this.dispararDeathStarEvent.remove();

        if (victoria && this.deathStar) {
            for (let i = 0; i < 10; i++) {
                this.time.delayedCall(i * 120, () => {
                    if (!this.deathStar) return;
                    this.explotar(
                        this.deathStar.x + Phaser.Math.Between(-55, 55),
                        this.deathStar.y + Phaser.Math.Between(-55, 55)
                    );
                    this.sonidoExplosion();
                });
            }
        }

        this.time.delayedCall(1800, () => {
            this.scene.stop('UIScene');
            this.scene.start('GameOverScene', {
                victoria: victoria,
                puntuacion: this.puntuacion,
                modo: this.modo
            });
        });
    }
}