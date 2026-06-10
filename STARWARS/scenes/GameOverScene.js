class GameOverScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameOverScene' });
    }

    init(data) {
        this.victoria = data.victoria;
        this.puntuacion = data.puntuacion;
        this.modo = data.modo;
    }

    preload() {
        if (!this.textures.exists('espacio_go'))
            this.textures.addCanvas('espacio_go', crearFondoEstrellado(800, 600));
    }

    create() {
        this.fondo = this.add.tileSprite(400, 300, 800, 600, 'espacio_go');

        if (this.victoria) {
            this.add.text(400, 160, '¡VICTORIA!', {
                fontSize: '56px',
                fill: '#FFE81F',
                fontFamily: 'Courier New',
                stroke: '#aa8800',
                strokeThickness: 4
            }).setOrigin(0.5);

            this.add.text(400, 250, 'LA ESTRELLA DE LA MUERTE\nHA SIDO DESTRUIDA', {
                fontSize: '22px',
                fill: '#ffffff',
                fontFamily: 'Courier New',
                align: 'center'
            }).setOrigin(0.5);

            this.add.text(400, 330, '¡QUE LA FUERZA TE ACOMPAÑE!', {
                fontSize: '16px',
                fill: '#88aaff',
                fontFamily: 'Courier New'
            }).setOrigin(0.5);

        } else {
            this.add.text(400, 160, 'GAME OVER', {
                fontSize: '56px',
                fill: '#ff2200',
                fontFamily: 'Courier New',
                stroke: '#880000',
                strokeThickness: 4
            }).setOrigin(0.5);

            this.add.text(400, 260, 'EL IMPERIO HA GANADO', {
                fontSize: '24px',
                fill: '#aaaaaa',
                fontFamily: 'Courier New'
            }).setOrigin(0.5);

            this.add.text(400, 310, 'La galaxia cae en la oscuridad...', {
                fontSize: '16px',
                fill: '#555555',
                fontFamily: 'Courier New'
            }).setOrigin(0.5);
        }

        this.add.text(400, 390, 'DISTANCIA: ' + this.puntuacion + 'm', {
            fontSize: '18px',
            fill: '#FFE81F',
            fontFamily: 'Courier New'
        }).setOrigin(0.5);

        this.crearBoton(400, 460, '► VOLVER AL MENÚ', () => {
            this.scene.stop('GameScene');
            this.scene.stop('UIScene');
            this.scene.start('MenuScene');
        });

        this.crearBoton(400, 525, '► JUGAR DE NUEVO', () => {
            this.scene.stop('UIScene');
            this.scene.start('GameScene', { modo: this.modo });
            this.scene.launch('UIScene', { modo: this.modo });
        });
    }

    crearBoton(x, y, texto, callback) {
        let bg = this.add.rectangle(x, y, 300, 42, 0x000000, 0.7)
            .setStrokeStyle(2, 0xFFE81F);
        let label = this.add.text(x, y, texto, {
            fontSize: '18px', fill: '#FFE81F', fontFamily: 'Courier New'
        }).setOrigin(0.5);
        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerover', () => {
            bg.setFillStyle(0xFFE81F, 0.2);
            label.setStyle({ fill: '#ffffff' });
        });
        bg.on('pointerout', () => {
            bg.setFillStyle(0x000000, 0.7);
            label.setStyle({ fill: '#FFE81F' });
        });
        bg.on('pointerdown', callback);
    }

    update() {
        this.fondo.tilePositionY -= 1;
    }
}