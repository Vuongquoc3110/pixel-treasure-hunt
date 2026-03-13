// ============================================
// SOUND.JS - Simple Web Audio Sound Effects
// ============================================

const Sound = {
    ctx: null,
    enabled: true,
    volume: 0.3,

    init() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            this.enabled = false;
        }
    },

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    },

    play(type) {
        if (!this.enabled || !this.ctx) return;
        this.resume();

        switch (type) {
            case 'pickup': this._playTone(800, 0.1, 'sine', 0.2); setTimeout(() => this._playTone(1000, 0.1, 'sine', 0.15), 80); break;
            case 'coin': this._playTone(1200, 0.08, 'square', 0.15); setTimeout(() => this._playTone(1600, 0.08, 'square', 0.1), 60); break;
            case 'key': this._playTone(600, 0.15, 'triangle', 0.2); setTimeout(() => this._playTone(900, 0.15, 'triangle', 0.15), 100); setTimeout(() => this._playTone(1200, 0.15, 'triangle', 0.1), 200); break;
            case 'door': this._playTone(200, 0.3, 'sawtooth', 0.15); setTimeout(() => this._playTone(300, 0.2, 'sawtooth', 0.1), 150); break;
            case 'hurt': this._playTone(200, 0.2, 'sawtooth', 0.25); setTimeout(() => this._playTone(150, 0.2, 'sawtooth', 0.2), 100); break;
            case 'attack': this._playTone(400, 0.08, 'sawtooth', 0.2); this._playTone(600, 0.06, 'square', 0.15); break;
            case 'enemy_hit': this._playTone(300, 0.1, 'square', 0.2); setTimeout(() => this._playTone(200, 0.15, 'square', 0.15), 50); break;
            case 'enemy_die': this._playTone(500, 0.1, 'square', 0.2); setTimeout(() => this._playTone(400, 0.1, 'square', 0.15), 80); setTimeout(() => this._playTone(200, 0.2, 'square', 0.1), 160); break;
            case 'chest': this._playTone(400, 0.1, 'triangle', 0.2); setTimeout(() => this._playTone(600, 0.1, 'triangle', 0.2), 100); setTimeout(() => this._playTone(800, 0.1, 'triangle', 0.2), 200); setTimeout(() => this._playTone(1200, 0.2, 'triangle', 0.15), 300); break;
            case 'stairs': this._playTone(300, 0.15, 'sine', 0.2); setTimeout(() => this._playTone(400, 0.15, 'sine', 0.2), 100); setTimeout(() => this._playTone(500, 0.15, 'sine', 0.2), 200); setTimeout(() => this._playTone(600, 0.3, 'sine', 0.15), 300); break;
            case 'victory': this._playVictory(); break;
            case 'gameover': this._playTone(400, 0.3, 'sawtooth', 0.2); setTimeout(() => this._playTone(300, 0.3, 'sawtooth', 0.2), 200); setTimeout(() => this._playTone(200, 0.5, 'sawtooth', 0.15), 400); break;
            case 'dialog': this._playTone(600, 0.05, 'square', 0.1); break;
            case 'no_key': this._playTone(200, 0.15, 'square', 0.2); setTimeout(() => this._playTone(180, 0.15, 'square', 0.15), 120); break;
            case 'treasure': this._playTreasure(); break;
        }
    },

    _playTone(freq, duration, type = 'sine', vol = 0.2) {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        gain.gain.setValueAtTime(vol * this.volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + duration);
    },

    _playVictory() {
        const notes = [523, 659, 784, 1047, 784, 1047, 1319];
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 0.2, 'triangle', 0.2), i * 120);
        });
    },

    _playTreasure() {
        const notes = [262, 330, 392, 523, 659, 784, 1047, 1319, 1568];
        notes.forEach((freq, i) => {
            setTimeout(() => this._playTone(freq, 0.25, 'triangle', 0.25 - i * 0.02), i * 100);
        });
    },
};
