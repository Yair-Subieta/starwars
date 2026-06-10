class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    preload() {
        if (!this.textures.exists('espacio_menu'))
            this.textures.addCanvas('espacio_menu', crearFondoEstrellado(800, 600));
        if (!this.textures.exists('logo'))
            this.textures.addCanvas('logo', crearLogo());
        if (!this.textures.exists('xwing_menu'))
            this.textures.addCanvas('xwing_menu', crearGraficoXWing8bit());
        if (!this.textures.exists('tie_menu'))
            this.textures.addCanvas('tie_menu', crearGraficoTie8bit());
    }

    create() {
        this.fondo = this.add.tileSprite(400, 300, 800, 600, 'espacio_menu');

        this.logo = this.add.image(400, 120, 'logo').setScale(0.9).setAlpha(0);
        this.tweens.add({
            targets: this.logo,
            alpha: 1,
            duration: 2000,
            ease: 'Power2'
        });

        this.add.text(400, 210, 'PERSECUCIÓN EN EL ESPACIO', {
            fontSize: '18px',
            fill: '#FFE81F',
            fontFamily: 'Courier New',
            letterSpacing: 4
        }).setOrigin(0.5);

        let xwingDeco = this.add.image(150, 350, 'xwing_menu').setScale(2);
        this.tweens.add({
            targets: xwingDeco,
            y: 360,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        let tieDeco = this.add.image(650, 350, 'tie_menu').setScale(2);
        this.tweens.add({
            targets: tieDeco,
            y: 340,
            duration: 1800,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        let linea = this.add.graphics();
        linea.lineStyle(1, 0xFFE81F, 0.5);
        linea.lineBetween(200, 260, 600, 260);

        this.crearBoton(400, 320, '► 1 JUGADOR', () => {
            this.scene.start('GameScene', { modo: 1 });
            this.scene.launch('UIScene', { modo: 1 });
        });

        this.crearBoton(400, 390, '► 2 JUGADORES', () => {
            this.scene.start('GameScene', { modo: 2 });
            this.scene.launch('UIScene', { modo: 2 });
        });

        this.add.text(400, 470, '1P: WASD mover  |  ESPACIO disparar', {
            fontSize: '13px', fill: '#aaaaaa', fontFamily: 'Courier New'
        }).setOrigin(0.5);

        this.add.text(400, 495, '2P: FLECHAS mover  |  ENTER disparar', {
            fontSize: '13px', fill: '#aaaaaa', fontFamily: 'Courier New'
        }).setOrigin(0.5);

        this.add.text(400, 535, 'Destruye la Estrella de la Muerte para ganar', {
            fontSize: '13px', fill: '#FFE81F', fontFamily: 'Courier New'
        }).setOrigin(0.5);

        let creditos = this.add.text(400, 570, '--- INSERTA MONEDA ---', {
            fontSize: '14px', fill: '#ffffff', fontFamily: 'Courier New'
        }).setOrigin(0.5);
        this.tweens.add({
            targets: creditos,
            alpha: 0,
            duration: 700,
            yoyo: true,
            repeat: -1
        });
    }

    crearBoton(x, y, texto, callback) {
        let bg = this.add.rectangle(x, y, 280, 44, 0x000000, 0.6)
            .setStrokeStyle(2, 0xFFE81F);

        let label = this.add.text(x, y, texto, {
            fontSize: '20px',
            fill: '#FFE81F',
            fontFamily: 'Courier New'
        }).setOrigin(0.5);

        bg.setInteractive({ useHandCursor: true });
        bg.on('pointerover', () => {
            bg.setFillStyle(0xFFE81F, 0.2);
            label.setStyle({ fill: '#ffffff' });
        });
        bg.on('pointerout', () => {
            bg.setFillStyle(0x000000, 0.6);
            label.setStyle({ fill: '#FFE81F' });
        });
        bg.on('pointerdown', callback);
    }

    update() {
        this.fondo.tilePositionY -= 1.5;
        this.fondo.tilePositionX -= 0.2;
    }
}

// ─── FUNCIONES GRÁFICAS COMPARTIDAS ───

function crearFondoEstrellado(w, h) {
    let canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    let ctx = canvas.getContext('2d');
    ctx.fillStyle = '#030318';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
        let x = Math.random() * w;
        let y = Math.random() * h;
        let r = Math.random() * 1.5 + 0.3;
        let alpha = Math.random() * 0.8 + 0.2;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.fill();
    }
    let grad = ctx.createRadialGradient(200, 150, 0, 200, 150, 200);
    grad.addColorStop(0, 'rgba(0,50,120,0.15)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    return canvas;
}

function crearLogo() {
    let canvas = document.createElement('canvas');
    canvas.width = 500; canvas.height = 100;
    let ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFE81F';
    ctx.font = 'bold 56px "Courier New"';
    ctx.textAlign = 'center';
    ctx.shadowColor = '#FFE81F';
    ctx.shadowBlur = 20;
    ctx.fillText('STAR WARS', 250, 70);
    return canvas;
}

function crearGraficoXWing8bit() {
    let canvas = document.createElement('canvas');
    canvas.width = 48; canvas.height = 48;
    let ctx = canvas.getContext('2d');
    const pixels = [
        [0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0],
        [0,0,0,0,0,0,1,2,2,1,0,0,0,0,0,0],
        [0,0,0,0,0,1,1,2,2,1,1,0,0,0,0,0],
        [0,0,0,0,1,1,1,2,2,1,1,1,0,0,0,0],
        [3,0,0,1,1,1,1,2,2,1,1,1,1,0,0,3],
        [3,3,1,1,1,1,1,2,2,1,1,1,1,1,3,3],
        [3,3,3,1,1,1,1,2,2,1,1,1,1,3,3,3],
        [0,3,3,0,1,1,1,2,2,1,1,1,0,3,3,0],
        [0,0,3,0,0,1,1,1,1,1,1,0,0,3,0,0],
        [0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0],
        [0,0,0,0,0,0,4,4,4,4,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,4,4,0,0,0,0,0,0,0],
    ];
    const colores = ['transparent','#c8c8c8','#3399ff','#ff4400','#ff8800'];
    pixels.forEach((fila, row) => {
        fila.forEach((val, col) => {
            if (val === 0) return;
            ctx.fillStyle = colores[val];
            ctx.fillRect(col * 3, row * 3, 3, 3);
        });
    });
    return canvas;
}

function crearGraficoTie8bit() {
    let canvas = document.createElement('canvas');
    canvas.width = 48; canvas.height = 48;
    let ctx = canvas.getContext('2d');
    const pixels = [
        [1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,1,0,0,0,2,2,2,2,2,2,0,0,0,1,1],
        [1,1,0,0,2,2,2,2,2,2,2,2,0,0,1,1],
        [1,1,0,0,2,2,3,3,3,3,2,2,0,0,1,1],
        [1,1,1,1,2,2,3,4,4,3,2,2,1,1,1,1],
        [1,1,1,1,2,2,3,4,4,3,2,2,1,1,1,1],
        [1,1,0,0,2,2,3,3,3,3,2,2,0,0,1,1],
        [1,1,0,0,2,2,2,2,2,2,2,2,0,0,1,1],
        [1,1,0,0,0,2,2,2,2,2,2,0,0,0,1,1],
        [1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
        [1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
    ];
    const colores = ['transparent','#2a2a3a','#4a5568','#718096','#00ee44'];
    pixels.forEach((fila, row) => {
        fila.forEach((val, col) => {
            if (val === 0) return;
            ctx.fillStyle = colores[val];
            ctx.fillRect(col * 3, row * 3, 3, 3);
        });
    });
    return canvas;
}

function crearGraficoAsteroide8bit() {
    let canvas = document.createElement('canvas');
    canvas.width = 40; canvas.height = 40;
    let ctx = canvas.getContext('2d');
    const pixels = [
        [0,0,1,1,1,1,0,0],
        [0,1,1,2,1,1,1,0],
        [1,1,2,1,1,1,1,1],
        [1,1,1,1,2,1,1,1],
        [1,2,1,1,1,1,1,1],
        [1,1,1,2,1,1,1,1],
        [0,1,1,1,1,1,1,0],
        [0,0,1,1,1,1,0,0],
    ];
    const colores = ['transparent','#7a6a5a','#4a3a2a'];
    pixels.forEach((fila, row) => {
        fila.forEach((val, col) => {
            if (val === 0) return;
            ctx.fillStyle = colores[val];
            ctx.fillRect(col * 5, row * 5, 5, 5);
        });
    });
    return canvas;
}

function crearDeathStar() {
    let canvas = document.createElement('canvas');
    canvas.width = 120; canvas.height = 120;
    let ctx = canvas.getContext('2d');
    let grad = ctx.createRadialGradient(55, 45, 5, 60, 60, 55);
    grad.addColorStop(0, '#aaaaaa');
    grad.addColorStop(0.6, '#555566');
    grad.addColorStop(1, '#222233');
    ctx.beginPath();
    ctx.arc(60, 60, 55, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#888899';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(5, 60);
    ctx.lineTo(115, 60);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(38, 38, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#333344';
    ctx.fill();
    ctx.strokeStyle = '#666677';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(38, 38, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#222233';
    ctx.fill();
    ctx.strokeStyle = '#666677';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(20 + i * 15, 65);
        ctx.lineTo(25 + i * 15, 90);
        ctx.stroke();
    }
    return canvas;
}

function crearLaserRojo() {
    let canvas = document.createElement('canvas');
    canvas.width = 6; canvas.height = 20;
    let ctx = canvas.getContext('2d');
    let grad = ctx.createLinearGradient(0, 0, 0, 20);
    grad.addColorStop(0, '#ff0000');
    grad.addColorStop(0.5, '#ff6600');
    grad.addColorStop(1, '#ff0000');
    ctx.fillStyle = grad;
    ctx.fillRect(1, 0, 4, 20);
    ctx.fillStyle = 'rgba(255,100,0,0.4)';
    ctx.fillRect(0, 0, 6, 20);
    return canvas;
}

function crearLaserVerde() {
    let canvas = document.createElement('canvas');
    canvas.width = 6; canvas.height = 20;
    let ctx = canvas.getContext('2d');
    let grad = ctx.createLinearGradient(0, 0, 0, 20);
    grad.addColorStop(0, '#00ff00');
    grad.addColorStop(0.5, '#88ff00');
    grad.addColorStop(1, '#00ff00');
    ctx.fillStyle = grad;
    ctx.fillRect(1, 0, 4, 20);
    ctx.fillStyle = 'rgba(0,255,0,0.4)';
    ctx.fillRect(0, 0, 6, 20);
    return canvas;
}

function crearExplosion() {
    let canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    let ctx = canvas.getContext('2d');
    let grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.3, '#ffff00');
    grad.addColorStop(0.6, '#ff6600');
    grad.addColorStop(1, 'rgba(255,0,0,0)');
    ctx.beginPath();
    ctx.arc(32, 32, 30, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    return canvas;
}

function crearSonidoLaser() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.15);
    } catch(e) {}
}

function crearSonidoExplosion() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const bufferSize = ctx.sampleRate * 0.4;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.5, ctx.currentTime);
        source.connect(gain);
        gain.connect(ctx.destination);
        source.start();
    } catch(e) {}
}

function crearSonidoHit() {
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.2);
    } catch(e) {}
}