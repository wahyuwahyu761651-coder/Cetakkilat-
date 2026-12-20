// Pleasant offline Web Audio API Lo-Fi / Chill instrumental synth engine
// so the Spotify-style player actually plays real music with zero external CORS failures.

const CHORD_PROGRESSIONS: number[][][] = [
  // 0: Warm Lo-Fi (Fmaj7 - Em7 - Dm7 - Cmaj7)
  [[174.61, 220, 261.63, 329.63], [164.81, 196, 246.94, 293.66], [146.83, 174.61, 220, 261.63], [130.81, 164.81, 196, 246.94]],
  // 1: Rainy Piano (Am7 - Fmaj7 - Cmaj7 - G6)
  [[220, 261.63, 329.63, 392], [174.61, 220, 261.63, 329.63], [130.81, 164.81, 196, 246.94], [196, 246.94, 293.66, 329.63]],
  // 2: Tropical Breeze (Gmaj7 - Bm7 - Em7 - Cmaj7)
  [[196, 246.94, 293.66, 369.99], [246.94, 293.66, 369.99, 440], [164.81, 196, 246.94, 293.66], [130.81, 164.81, 196, 246.94]],
  // 3: Midnight Lo-Fi (Dm9 - G13 - Cmaj9 - A7)
  [[146.83, 174.61, 220, 261.63], [196, 246.94, 329.63, 349.23], [130.81, 164.81, 196, 293.66], [220, 277.18, 329.63, 392]],
  // 4: Dream Cosmos (Emaj7 - C#m7 - Amaj7 - B6)
  [[164.81, 207.65, 246.94, 311.13], [138.59, 164.81, 207.65, 246.94], [220, 277.18, 329.63, 415.3], [246.94, 311.13, 369.99, 415.3]],
  // 5: Focus Groove (Cmaj7 - Dmin7 - Emin7 - Fmaj7)
  [[130.81, 164.81, 196, 246.94], [146.83, 174.61, 220, 261.63], [164.81, 196, 246.94, 293.66], [174.61, 220, 261.63, 329.63]],
];

export class StudioSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private timerId: number | null = null;
  private step = 0;
  private bpm = 74;
  private moodKey = 0;
  private volume = 0.45;
  private playing = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
      this.filter = this.ctx.createBiquadFilter();
      this.filter.type = 'lowpass';
      this.filter.frequency.value = 1850;
      this.filter.Q.value = 0.6;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.42;

      this.filter.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(vol: number) {
    this.volume = Math.min(1, Math.max(0, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.42, this.ctx.currentTime, 0.05);
    }
  }

  public start(moodKey = 0, bpm = 74) {
    this.stop();
    this.moodKey = moodKey % CHORD_PROGRESSIONS.length;
    this.bpm = bpm;
    this.playing = true;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const beatMs = Math.round((60 / this.bpm) * 1000 * 0.5); // eighth-note step
    this.playStep();
    this.timerId = window.setInterval(() => {
      if (!this.playing) return;
      this.playStep();
    }, beatMs);
  }

  public stop() {
    this.playing = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private playStep() {
    const ctx = this.ctx;
    const target = this.filter;
    if (!ctx || !target) return;

    const now = ctx.currentTime;
    const chords = CHORD_PROGRESSIONS[this.moodKey];
    const bar = Math.floor(this.step / 8) % chords.length;
    const stepInBar = this.step % 8;
    const chord = chords[bar];

    // Warm chord pad on beat 1
    if (stepInBar === 0) {
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.value = (idx - 1.5) * 4;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(0.11 / chord.length + 0.025, now + 0.14);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
        osc.connect(g);
        g.connect(target);
        osc.start(now);
        osc.stop(now + 2.9);
      });
    }

    // Soft electric piano arpeggio / melody
    if (stepInBar === 2 || stepInBar === 5 || (this.moodKey % 2 === 1 && stepInBar === 7)) {
      const noteFreq = chord[(stepInBar + bar) % chord.length] * 2;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(noteFreq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.95);
      osc.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 1.0);
    }

    // Deep mellow kick pulse on 0 and 4
    if (stepInBar === 0 || (stepInBar === 4 && this.bpm >= 74)) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(g);
      g.connect(target);
      osc.start(now);
      osc.stop(now + 0.22);
    }

    // Gentle brushed hi-hat tick
    if (stepInBar % 2 === 1 && this.masterGain) {
      const bufSize = Math.floor(ctx.sampleRate * 0.035);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5200;
      const g = ctx.createGain();
      g.gain.value = 0.025;
      noise.connect(hp);
      hp.connect(g);
      g.connect(this.masterGain);
      noise.start(now);
    }

    this.step += 1;
  }
}

export const synthEngine = new StudioSynthEngine();
