class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
    }

    init(data) {
        this.modo = data.modo || 1;
    }

    create() {
        // Barra vida X-Wing — solo texto, sin rectángulos con física
        this.add.text(16, 16, '✦ X-WING', {
            fontSize: '13px', fill: '#ff4400', fontFamily: 'Courier New'
        });

        // Corazones vida
        this.corazones = [];
        for (let i = 0; i < 3; i++) {
            let c = this.add.text(620 + i * 36, 10, '❤️', {
                fontSize: '22px'
            });
            this.corazones.push(c);
        }

        // Barra TIE
        this.add.text(16, 58, '✦ TIE', {
            fontSize: '13px', fill: '#00ee44', fontFamily: 'Courier New'
        });
        this.bgVidaT = this.add.rectangle(16, 78, 150, 14, 0x003300).setOrigin(0, 0);
        this.barraVidaT = this.add.rectangle(16, 78, 150, 14, 0x00ee44).setOrigin(0, 0);

        // Puntuación
        this.textoPuntuacion = this.add.text(400, 16, 'DISTANCIA: 0m', {
            fontSize: '16px', fill: '#FFE81F', fontFamily: 'Courier New'
        }).setOrigin(0.5, 0);

        // Impactos Death Star
        this.textoImpactos = this.add.text(400, 38, '', {
            fontSize: '14px', fill: '#aaaaff', fontFamily: 'Courier New'
        }).setOrigin(0.5, 0).setVisible(false);

        // Controles
        this.add.text(784, 16, 'WASD+ESP', {
            fontSize: '11px', fill: '#555555', fontFamily: 'Courier New'
        }).setOrigin(1, 0);

        if (this.modo === 2) {
            this.add.text(784, 30, '↑↓←→+ENT', {
                fontSize: '11px', fill: '#334444', fontFamily: 'Courier New'
            }).setOrigin(1, 0);
            this.add.text(400, 585, '— MODO 2 JUGADORES —', {
                fontSize: '13px', fill: '#FFE81F', fontFamily: 'Courier New'
            }).setOrigin(0.5, 1);
        }
    }

    actualizarHUD(datos) {
        // Corazones X-Wing
        if (this.corazones) {
            for (let i = 0; i < 3; i++) {
                this.corazones[i].setText(i < datos.vidaXWing ? '❤️' : '🖤');
            }
        }

        // Barra TIE
        if (this.barraVidaT) {
            let pctT = datos.vidaTIE / 100;
            this.barraVidaT.width = 150 * pctT;
            this.barraVidaT.fillColor = pctT > 0.5 ? 0x00ee44 : pctT > 0.25 ? 0xffaa00 : 0xff2200;
        }

        // Puntuación
        this.textoPuntuacion.setText('DISTANCIA: ' + datos.puntuacion + 'm');

        // Impactos Death Star
        if (datos.deathStarActiva) {
            this.textoImpactos.setVisible(true);
            this.textoImpactos.setText('💥 IMPACTOS: ' + datos.impactos + ' / ' + datos.impactosMax);
        }
    }
}