
class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private failAudio: HTMLAudioElement | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    // Preload the fail sound
    if (!this.failAudio) {
      this.failAudio = new Audio('https://www.myinstants.com/media/sounds/toasty.mp3');
      this.failAudio.load();
    }
  }

  toggle(val?: boolean) {
    this.enabled = val !== undefined ? val : !this.enabled;
    return this.enabled;
  }

  private createOscillator(type: OscillatorType, freq: number, duration: number, volume: number) {
    if (!this.ctx || !this.enabled) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playBlip() {
    this.createOscillator('square', 600, 0.1, 0.1);
  }

  playChomp() {
    if (!this.ctx || !this.enabled) return;
    this.createOscillator('triangle', 150, 0.2, 0.3);
    this.createOscillator('square', 800, 0.05, 0.1);
    
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
    noise.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    noise.start();
  }

  playMash() {
    this.createOscillator('sine', 80, 0.2, 0.4);
  }

  playCrash() {
    if (!this.enabled) return;
    
    // Play the external MP3 exclusively for the failure sound
    if (this.failAudio) {
      this.failAudio.currentTime = 0;
      this.failAudio.play().catch(e => console.warn("MP3 play blocked by browser:", e));
    }
  }

  playLevelUp() {
    if (!this.ctx || !this.enabled) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        this.createOscillator('square', freq, 0.3, 0.1);
      }, i * 100);
    });
  }
}

export const sfx = new SoundEngine();
