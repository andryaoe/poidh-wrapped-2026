class WrappedSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private nextNoteTime = 0;
  private tick = 0;
  private muted = false;
  private running = false;

  // 124 BPM, 16th-note step duration in seconds (presisi hardware audio)
  private readonly STEP_SEC = 60 / 124 / 4;
  private readonly LOOKAHEAD_SEC = 0.12;

  // Progresi pop euforik: D -> A -> Bm -> G
  private bars = [
    { bass: 146.83, chord: [293.66, 369.99, 440.0, 587.33] }, // D major
    { bass: 110.0, chord: [220.0, 277.18, 329.63, 440.0] },   // A major
    { bass: 123.47, chord: [246.94, 293.66, 369.99, 493.88] }, // B minor
    { bass: 98.0, chord: [196.0, 246.94, 293.66, 392.0] },    // G major
  ];

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.72;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    if (this.ctx.state !== "running") {
      this.ctx.resume().catch(() => {});
      try {
        const silent = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = silent;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch {}
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    const ctx = this.ensureContext();
    if (ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.72, ctx.currentTime, 0.03);
    }
    return this.muted;
  }

  private triggerKick(time: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(140, time);
    osc.frequency.exponentialRampToValueAtTime(45, time + 0.09);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.28, time + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.15);
  }

  private triggerHat(time: number, isSnare = false) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = isSnare ? "bandpass" : "highpass";
    filter.frequency.setValueAtTime(isSnare ? 1900 : 7000, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(isSnare ? 0.08 : 0.04, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + (isSnare ? 0.1 : 0.04));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    src.start(time);
    src.stop(time + (isSnare ? 0.11 : 0.045));
  }

  private triggerBass(time: number, freq: number) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(920, time);
    filter.frequency.exponentialRampToValueAtTime(260, time + 0.14);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.09, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.16);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.17);
  }

  private triggerPluck(time: number, freq: number, vol = 0.045, dur = 0.2) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2800, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(vol, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  private scheduleStep(stepIndex: number, time: number) {
    const stepInBar = stepIndex % 16;
    const barIdx = Math.floor(stepIndex / 16) % this.bars.length;
    const bar = this.bars[barIdx];

    // 4-on-the-floor kick terkunci presisi di step 0, 4, 8, 12
    if (stepInBar % 4 === 0) {
      this.triggerKick(time);
    }

    // Clap/snare di beat 2 & 4
    if (stepInBar === 4 || stepInBar === 12) {
      this.triggerHat(time, true);
    }

    // Off-beat hi-hat di sela-sela kick (step 2, 6, 10, 14)
    if (stepInBar % 4 === 2) {
      this.triggerHat(time, false);
    }

    // Bouncy octave bassline
    if (stepInBar % 2 === 0) {
      const isUp = stepInBar % 4 === 2;
      this.triggerBass(time, isUp ? bar.bass * 2 : bar.bass);
    }

    // Syncopated chord stabs
    if (stepInBar === 0 || stepInBar === 6 || stepInBar === 10) {
      bar.chord.slice(0, 3).forEach((f) => this.triggerPluck(time, f, 0.03, 0.22));
    }

    // Bright arpeggio lead
    const arpPattern = [0, 2, 1, 3, 2, 3, 1, 2];
    if (stepInBar % 2 === 0) {
      const note = bar.chord[arpPattern[(stepInBar / 2) % arpPattern.length]];
      this.triggerPluck(time, note * 2, 0.035, 0.15);
    }
  }

  public unlock() {
    this.ensureContext();
  }

  public startAmbientLoop() {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (this.running) {
      if (ctx.state !== "running") {
        ctx.resume().catch(() => {});
      }
      return;
    }
    this.running = true;
    this.tick = 0;
    this.nextNoteTime = ctx.currentTime + 0.06;

    const scheduler = () => {
      if (!this.running || !this.ctx) return;
      if (this.ctx.state !== "running") return;

      // Jika tab sempat tidur lama, reset nextNoteTime agar tidak menumpuk
      if (this.nextNoteTime < this.ctx.currentTime - 0.2) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }

      while (this.nextNoteTime < this.ctx.currentTime + this.LOOKAHEAD_SEC) {
        this.scheduleStep(this.tick, this.nextNoteTime);
        this.nextNoteTime += this.STEP_SEC;
        this.tick += 1;
      }
    };

    scheduler();
    this.schedulerTimer = setInterval(scheduler, 25);
  }

  public stopAmbientLoop() {
    this.running = false;
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  public playSlideSfx() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.07);

    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playRevealChime() {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const notes = [587.33, 739.99, 880.0, 1174.66];
    const now = ctx.currentTime;

    notes.forEach((freq, i) => {
      this.triggerPluck(now + i * 0.055, freq, 0.065, 0.35);
    });
  }
}

export const soundEngine = new WrappedSoundEngine();
