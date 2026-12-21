interface NoteEvent {
  freq: number;
  bass?: number;
  beats: number;
}

// Gentle music-box arrangement of Jingle Bells (chorus) in F major / C major
const JINGLE_BELLS_MELODY: NoteEvent[] = [
  // E E E
  { freq: 659.25, bass: 261.63, beats: 1 },
  { freq: 659.25, beats: 1 },
  { freq: 659.25, bass: 329.63, beats: 2 },
  // E E E
  { freq: 659.25, bass: 261.63, beats: 1 },
  { freq: 659.25, beats: 1 },
  { freq: 659.25, bass: 329.63, beats: 2 },
  // E G C D E
  { freq: 659.25, bass: 261.63, beats: 1 },
  { freq: 783.99, beats: 1 },
  { freq: 523.25, bass: 329.63, beats: 1.5 },
  { freq: 587.33, beats: 0.5 },
  { freq: 659.25, bass: 261.63, beats: 4 },
  // F F F F
  { freq: 698.46, bass: 293.66, beats: 1 },
  { freq: 698.46, beats: 1 },
  { freq: 698.46, bass: 349.23, beats: 1.5 },
  { freq: 698.46, beats: 0.5 },
  // F E E E E
  { freq: 698.46, bass: 261.63, beats: 1 },
  { freq: 659.25, beats: 1 },
  { freq: 659.25, bass: 329.63, beats: 1 },
  { freq: 659.25, beats: 0.5 },
  { freq: 659.25, beats: 0.5 },
  // E D D E D G
  { freq: 659.25, bass: 293.66, beats: 1 },
  { freq: 587.33, beats: 1 },
  { freq: 587.33, bass: 246.94, beats: 1 },
  { freq: 659.25, beats: 1 },
  { freq: 587.33, bass: 293.66, beats: 2 },
  { freq: 783.99, bass: 246.94, beats: 2 },
  // E E E
  { freq: 659.25, bass: 261.63, beats: 1 },
  { freq: 659.25, beats: 1 },
  { freq: 659.25, bass: 329.63, beats: 2 },
  // E E E
  { freq: 659.25, bass: 261.63, beats: 1 },
  { freq: 659.25, beats: 1 },
  { freq: 659.25, bass: 329.63, beats: 2 },
  // E G C D E
  { freq: 659.25, bass: 261.63, beats: 1 },
  { freq: 783.99, beats: 1 },
  { freq: 523.25, bass: 329.63, beats: 1.5 },
  { freq: 587.33, beats: 0.5 },
  { freq: 659.25, bass: 261.63, beats: 4 },
  // F F F F
  { freq: 698.46, bass: 293.66, beats: 1 },
  { freq: 698.46, beats: 1 },
  { freq: 698.46, bass: 349.23, beats: 1.5 },
  { freq: 698.46, beats: 0.5 },
  // F E E E E
  { freq: 698.46, bass: 261.63, beats: 1 },
  { freq: 659.25, beats: 1 },
  { freq: 659.25, bass: 329.63, beats: 1 },
  { freq: 659.25, beats: 0.5 },
  { freq: 659.25, beats: 0.5 },
  // G G F D C
  { freq: 783.99, bass: 246.94, beats: 1 },
  { freq: 783.99, beats: 1 },
  { freq: 698.46, bass: 293.66, beats: 1 },
  { freq: 587.33, beats: 1 },
  { freq: 523.25, bass: 261.63, beats: 4 },
  // Soft breathing pause before loop
  { freq: 0, beats: 2 },
];

class FestiveAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmGain: GainNode | null = null;
  private muted = false;
  private bgmRunning = false;
  private bgmTimer: number | null = null;
  private noteIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(this.muted ? 0 : 0.042, this.ctx.currentTime);
        this.bgmGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(muted ? 0 : 0.042, now, 0.06);
    }
    if (!muted) {
      this.startBgm();
    }
  }

  public unlockAndStartBgm() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.muted) {
      this.startBgm();
    }
  }

  public startBgm() {
    if (this.bgmRunning || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;
    this.bgmRunning = true;
    this.scheduleNextNote();
  }

  public stopBgm() {
    this.bgmRunning = false;
    if (this.bgmTimer !== null) {
      window.clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  private playMusicBoxNote(freq: number, durSec: number, vol = 0.85) {
    const ctx = this.ctx;
    if (!ctx || !this.bgmGain || freq <= 0) return;

    const now = ctx.currentTime;

    // Warm bell fundamental
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(vol, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 1.45);
    osc.connect(env);
    env.connect(this.bgmGain);
    osc.start(now);
    osc.stop(now + durSec * 1.55);

    // Subtle music-box crystalline overtone
    const overtone = ctx.createOscillator();
    const overEnv = ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);
    overEnv.gain.setValueAtTime(0.0001, now);
    overEnv.gain.linearRampToValueAtTime(vol * 0.16, now + 0.01);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, now + durSec * 0.75);
    overtone.connect(overEnv);
    overEnv.connect(this.bgmGain);
    overtone.start(now);
    overtone.stop(now + durSec * 0.85);
  }

  private scheduleNextNote() {
    if (!this.bgmRunning) return;
    if (this.muted) {
      this.bgmRunning = false;
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx) {
      this.bgmRunning = false;
      return;
    }

    const beatMs = 310; // Gentle relaxed tempo (~96 BPM half-note feel)
    const event = JINGLE_BELLS_MELODY[this.noteIndex];
    const durationSec = (event.beats * beatMs) / 1000;

    if (event.freq > 0) {
      this.playMusicBoxNote(event.freq, Math.max(0.32, durationSec), 0.78);
    }
    if (event.bass) {
      this.playMusicBoxNote(event.bass, Math.max(0.65, durationSec * 1.5), 0.36);
    }

    this.noteIndex = (this.noteIndex + 1) % JINGLE_BELLS_MELODY.length;
    this.bgmTimer = window.setTimeout(
      () => this.scheduleNextNote(),
      event.beats * beatMs
    );
  }

  private playSfx(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.06,
    startOffset = 0,
    endFreq?: number
  ) {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playJump() {
    this.playSfx(330, 0.14, 'triangle', 0.055, 0, 560);
  }

  public playDuck() {
    this.playSfx(260, 0.08, 'sine', 0.035, 0, 190);
  }

  public playCollectGift() {
    this.playSfx(659.25, 0.12, 'triangle', 0.06, 0);
    this.playSfx(987.77, 0.18, 'sine', 0.055, 0.05);
  }

  public playCollectStar() {
    this.playSfx(783.99, 0.14, 'sine', 0.065, 0);
    this.playSfx(1046.5, 0.18, 'sine', 0.065, 0.06);
    this.playSfx(1318.51, 0.28, 'triangle', 0.06, 0.12);
  }

  public playCrash() {
    this.playSfx(185, 0.24, 'sawtooth', 0.05, 0, 68);
    this.playSfx(130, 0.3, 'triangle', 0.06, 0.04, 52);
  }

  public playOpenCard() {
    this.playSfx(523.25, 0.22, 'sine', 0.055, 0);
    this.playSfx(659.25, 0.22, 'sine', 0.055, 0.09);
    this.playSfx(783.99, 0.26, 'sine', 0.055, 0.18);
    this.playSfx(1046.5, 0.45, 'triangle', 0.06, 0.27);
  }

  public playClick() {
    this.playSfx(520, 0.06, 'sine', 0.04, 0, 640);
  }
}

export const festiveAudio = new FestiveAudioEngine();
