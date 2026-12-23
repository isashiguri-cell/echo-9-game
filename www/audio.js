// Процедурный звуковой движок на Web Audio API (без внешних mp3 файлов)
const SoundEngine = {
  ctx: null,
  enabled: false,
  droneOsc: null,

  toggle() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    this.enabled = !this.enabled;
    const btn = document.getElementById('btn-sound');
    if (this.enabled) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.startAmbient();
      btn.textContent = '🔊 ЗВУК';
    } else {
      this.stopAmbient();
      btn.textContent = '🔇 ЗВУК';
    }
  },

  startAmbient() {
    if (!this.ctx || this.droneOsc) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 46; // Глубокий гул подводной станции

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 110;

    gain.gain.value = 0.06;
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    this.droneOsc = osc;
  },

  stopAmbient() {
    if (this.droneOsc) {
      this.droneOsc.stop();
      this.droneOsc.disconnect();
      this.droneOsc = null;
    }
  },

  playBeep(freq = 520, duration = 0.08, type = 'sine') {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.09, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  },

  playChronoShift() {
    if (!this.enabled || !this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(780, this.ctx.currentTime + 0.25);
    osc.frequency.exponentialRampToValueAtTime(95, this.ctx.currentTime + 0.55);
    gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.55);
  },

  playAlert() {
    this.playBeep(260, 0.16, 'sawtooth');
    setTimeout(() => this.playBeep(190, 0.22, 'sawtooth'), 170);
  }
};

document.getElementById('btn-sound').onclick = () => SoundEngine.toggle();
