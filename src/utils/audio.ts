// Web Audio API Synthesizer for Zero-Dependency Retro Y2K & Collage Sound FX

class SoundEffects {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Click / Button tactile feedback
  playClick() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(960, ctx.currentTime + 0.04);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch {}
  }

  // Point-by-point tally sound (pitch rises with each point for intense drama!)
  playPointTick(currentPoint: number) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Pitch rises as votes accumulate (from 350Hz up to 1100Hz)
      const baseFreq = Math.min(350 + currentPoint * 75, 1200);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.25, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {}
  }

  // Countdown tick
  playTick(isFinal = false) {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = isFinal ? 'square' : 'sine';
      osc.frequency.setValueAtTime(isFinal ? 880 : 540, ctx.currentTime);

      gain.gain.setValueAtTime(isFinal ? 0.25 : 0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + (isFinal ? 0.25 : 0.1));

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + (isFinal ? 0.26 : 0.11));
    } catch {}
  }

  // Dramatic Drumroll
  private drumInterval: number | null = null;

  startDrumroll() {
    this.stopDrumroll();
    const ctx = this.getContext();
    if (!ctx) return;

    this.drumInterval = window.setInterval(() => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(80 + Math.random() * 50, ctx.currentTime);

        gain.gain.setValueAtTime(0.14, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.07);
      } catch {}
    }, 65);
  }

  stopDrumroll() {
    if (this.drumInterval !== null) {
      clearInterval(this.drumInterval);
      this.drumInterval = null;
    }
  }

  // Victory Fanfare with retro Y2K synth vibes
  playFanfare() {
    this.stopDrumroll();
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const notes = [
        { freq: 523.25, time: 0, dur: 0.14 },      // C5
        { freq: 659.25, time: 0.14, dur: 0.14 },   // E5
        { freq: 783.99, time: 0.28, dur: 0.18 },   // G5
        { freq: 1046.50, time: 0.46, dur: 0.7 },   // C6
      ];

      notes.forEach(({ freq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + time);

        gain.gain.setValueAtTime(0.16, ctx.currentTime + time);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + time);
        osc.stop(ctx.currentTime + time + dur + 0.05);
      });
    } catch {}
  }

  // Vote cast stamp sound
  playVoteCast() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(45, ctx.currentTime + 0.12);

      gain.gain.setValueAtTime(0.28, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.13);
    } catch {}
  }

  // --- FUN REACTION SOUNDS ---

  // DJ Air Horn (Iconic Y2K MLG hype horn)
  playAirHorn() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const bursts = [0, 0.1, 0.22];
      bursts.forEach((startOffset) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';

        // Classic air horn fundamental frequencies
        osc1.frequency.setValueAtTime(466.16, ctx.currentTime + startOffset); // Bb4
        osc2.frequency.setValueAtTime(622.25, ctx.currentTime + startOffset); // Eb5

        const dur = startOffset === 0.22 ? 0.22 : 0.08;
        gain.gain.setValueAtTime(0.18, ctx.currentTime + startOffset);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + startOffset + dur);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start(ctx.currentTime + startOffset);
        osc2.start(ctx.currentTime + startOffset);
        osc1.stop(ctx.currentTime + startOffset + dur + 0.02);
        osc2.stop(ctx.currentTime + startOffset + dur + 0.02);
      });
    } catch {}
  }

  // Comical Clown Horn (Honk Honk!)
  playClownHorn() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const honks = [0, 0.12];
      honks.forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, ctx.currentTime + offset);
        osc.frequency.exponentialRampToValueAtTime(270, ctx.currentTime + offset + 0.09);

        gain.gain.setValueAtTime(0.24, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + offset + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + 0.11);
      });
    } catch {}
  }

  // Cartoon Spring Boing
  playBoing() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(640, ctx.currentTime + 0.18);
      osc.frequency.exponentialRampToValueAtTime(380, ctx.currentTime + 0.35);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.38);
    } catch {}
  }

  // Retro 8-bit Laser Pew!
  playLaser() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1100, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.19);
    } catch {}
  }

  // Bubble / Pop Sound
  playPop() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + 0.05);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.07);
    } catch {}
  }

  // Sad Trombone (Wah-Wah-Wah)
  playSadTrombone() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const notes = [
        { freq: 280, endFreq: 260, time: 0, dur: 0.16 },
        { freq: 260, endFreq: 240, time: 0.18, dur: 0.16 },
        { freq: 240, endFreq: 180, time: 0.36, dur: 0.35 },
      ];

      notes.forEach(({ freq, endFreq, time, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + time);
        osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + time + dur);

        gain.gain.setValueAtTime(0.16, ctx.currentTime + time);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + time + dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + time);
        osc.stop(ctx.currentTime + time + dur + 0.02);
      });
    } catch {}
  }

  // Applause clap burst
  playApplause() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const claps = [0, 0.04, 0.09, 0.14, 0.19, 0.25];
      claps.forEach((t) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(180 + Math.random() * 120, ctx.currentTime + t);

        gain.gain.setValueAtTime(0.2, ctx.currentTime + t);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + t + 0.04);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + 0.05);
      });
    } catch {}
  }

  // Y2K Magic Sparkle / Chime
  playSparkle() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const freqs = [1046.5, 1318.5, 1567.98, 2093.0]; // C6, E6, G6, C7
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        const t = idx * 0.06;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, ctx.currentTime + t);

        gain.gain.setValueAtTime(0.18, ctx.currentTime + t);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + t + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + 0.16);
      });
    } catch {}
  }

  // TV Commercial Break Jingle (Retro Broadcast bumper)
  playCommercialJingle() {
    try {
      const ctx = this.getContext();
      if (!ctx) return;
      const notes = [
        { f: 523.25, t: 0 },    // C5
        { f: 659.25, t: 0.1 },  // E5
        { f: 783.99, t: 0.2 },  // G5
        { f: 1046.50, t: 0.3 }, // C6
        { f: 880.00, t: 0.42 }, // A5
        { f: 1046.50, t: 0.54 } // C6 (accent)
      ];

      notes.forEach(({ f, t }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, ctx.currentTime + t);

        gain.gain.setValueAtTime(0.2, ctx.currentTime + t);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + t + 0.18);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + t);
        osc.stop(ctx.currentTime + t + 0.2);
      });
    } catch {}
  }

  // Reaction Sound Dispatcher
  playReactionSound(emoji: string) {
    switch (emoji) {
      case '🏆':
        this.playFanfare();
        break;
      case '🔥':
        this.playAirHorn();
        break;
      case '🤡':
        this.playClownHorn();
        break;
      case '🚀':
        this.playLaser();
        break;
      case '😱':
      case '🤯':
        this.playBoing();
        break;
      case '💀':
      case '💩':
        this.playSadTrombone();
        break;
      case '🎉':
      case '🍿':
        this.playPop();
        break;
      case '👏':
        this.playApplause();
        break;
      case '💅':
        this.playSparkle();
        break;
      default:
        this.playClick();
        break;
    }
  }
}

export const sound = new SoundEffects();
