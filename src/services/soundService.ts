import { errorTracker } from './errorTracker';

// Web Audio API Sound Effects Synthesizer with 3D Spatial Audio
class SoundService {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    // Load muted state from localStorage if it exists
    const stored = localStorage.getItem('blackjack_muted');
    if (stored) {
      this.muted = stored === 'true';
    }
  }

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    localStorage.setItem('blackjack_muted', String(muted));
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Helper to connect spatial panning nodes to the output destination
   */
  private connectSpatial(
    ctx: AudioContext,
    gainNode: GainNode,
    panValue: number,
    sweepToPan?: number,
    sweepDuration?: number
  ) {
    try {
      if (ctx.createStereoPanner) {
        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(panValue, ctx.currentTime);
        if (sweepToPan !== undefined && sweepDuration !== undefined) {
          panner.pan.linearRampToValueAtTime(sweepToPan, ctx.currentTime + sweepDuration);
        }
        gainNode.connect(panner);
        panner.connect(ctx.destination);
      } else {
        gainNode.connect(ctx.destination);
      }
    } catch {
      gainNode.connect(ctx.destination);
    }
  }

  // Play a chip placing sound (short, metallic click - center/slight left)
  public playChip() {
    if (this.muted) return;
    try {
      const audioCtx = this.init();
      const now = audioCtx.currentTime;

      // Chip 1 (High click)
      const osc1 = audioCtx.createOscillator();
      const gain1 = audioCtx.createGain();
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(1500, now);
      osc1.frequency.exponentialRampToValueAtTime(800, now + 0.05);

      gain1.gain.setValueAtTime(0.15, now);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc1.connect(gain1);
      this.connectSpatial(audioCtx, gain1, -0.15); // Slightly left where the betting spot sits
      
      osc1.start(now);
      osc1.stop(now + 0.05);

      // Chip 2 (Slightly delayed lower resonance)
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(400, now + 0.01);
      osc2.frequency.exponentialRampToValueAtTime(150, now + 0.06);

      gain2.gain.setValueAtTime(0.08, now + 0.01);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc2.connect(gain2);
      this.connectSpatial(audioCtx, gain2, -0.15);
      
      osc2.start(now + 0.01);
      osc2.stop(now + 0.06);
    } catch (e) {
      errorTracker.addLog('ERR_SOUND_INIT', e);
      console.warn("Failed to play sound: ", e);
    }
  }

  // Play card draw sound (short swipe, friction noise - coming from deck shoe on the right)
  public playCardDraw() {
    if (this.muted) return;
    try {
      const audioCtx = this.init();
      const now = audioCtx.currentTime;
      const duration = 0.15;

      const bufferSize = audioCtx.sampleRate * duration;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1000, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + duration);
      filter.Q.setValueAtTime(2.0, now);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      this.connectSpatial(audioCtx, gain, 0.7); // Spatial pan = +0.7 (deck stack on the right)

      noise.start(now);
      noise.stop(now + duration);
    } catch (e) {
      errorTracker.addLog('ERR_SOUND_INIT', e);
      console.warn("Failed to play sound: ", e);
    }
  }

  // Play card shuffle sound (rapid flicks - right side)
  public playShuffle() {
    if (this.muted) return;
    try {
      const audioCtx = this.init();
      const now = audioCtx.currentTime;
      const numFlicks = 10;
      
      for (let i = 0; i < numFlicks; i++) {
        const startTime = now + (i * 0.08);
        const duration = 0.05;

        const bufferSize = audioCtx.sampleRate * duration;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let j = 0; j < bufferSize; j++) {
          data[j] = Math.random() * 2 - 1;
        }

        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(i % 2 === 0 ? 800 : 1200, startTime);
        filter.Q.setValueAtTime(1.5, startTime);

        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.08, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

        noise.connect(filter);
        filter.connect(gain);
        this.connectSpatial(audioCtx, gain, 0.7); // Shuffle occurs on the deck shoe (right)

        noise.start(startTime);
        noise.stop(startTime + duration);
      }
    } catch (e) {
      errorTracker.addLog('ERR_SOUND_INIT', e);
      console.warn("Failed to play sound: ", e);
    }
  }

  // Play standard round win sound (cheerful arpeggio sweeping to the right)
  public playWin() {
    if (this.muted) return;
    try {
      const audioCtx = this.init();
      const now = audioCtx.currentTime;

      const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
      notes.forEach((freq, index) => {
        const time = now + index * 0.08;
        
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);

        osc.connect(gain);
        // Sweeps panning from center (0.0) to right (0.8) during playback
        this.connectSpatial(audioCtx, gain, 0.0, 0.8, 0.3);
        
        osc.start(time);
        osc.stop(time + 0.3);
      });
    } catch (e) {
      errorTracker.addLog('ERR_SOUND_INIT', e);
      console.warn("Failed to play sound: ", e);
    }
  }

  // Play standard round lose sound (gloomy declining slide sweeping to the left)
  public playLose() {
    if (this.muted) return;
    try {
      const audioCtx = this.init();
      const now = audioCtx.currentTime;

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(90, now + 0.5);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, now);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      osc.connect(filter);
      filter.connect(gain);
      // Sweeps panning from center (0.0) to left (-0.8)
      this.connectSpatial(audioCtx, gain, 0.0, -0.8, 0.5);

      osc.start(now);
      osc.stop(now + 0.5);
    } catch (e) {
      errorTracker.addLog('ERR_SOUND_INIT', e);
      console.warn("Failed to play sound: ", e);
    }
  }

  // Play Blackjack win sound (fanfare chords panning across channels)
  public playBlackjack() {
    if (this.muted) return;
    try {
      const audioCtx = this.init();
      const now = audioCtx.currentTime;

      const notes = [
        [329.63, 392.00, 523.25], // C Major
        [349.23, 440.00, 587.33], // D Minor
        [392.00, 493.88, 587.33], // G Major
        [523.25, 659.25, 783.99], // C Major (High octave)
      ];

      notes.forEach((chord, chordIdx) => {
        const time = now + chordIdx * 0.12;
        const dur = chordIdx === 3 ? 0.6 : 0.15;

        chord.forEach((freq, noteIdx) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();

          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, time);

          gain.gain.setValueAtTime(0.07, time);
          gain.gain.exponentialRampToValueAtTime(0.001, time + dur);

          osc.connect(gain);
          
          // Spatial spread: Left speaker, center speaker, right speaker
          const pan = noteIdx === 0 ? -0.7 : noteIdx === 1 ? 0.0 : 0.7;
          this.connectSpatial(audioCtx, gain, pan);

          osc.start(time);
          osc.stop(time + dur);
        });
      });
    } catch (e) {
      errorTracker.addLog('ERR_SOUND_INIT', e);
      console.warn("Failed to play sound: ", e);
    }
  }

  // Play achievement unlock sound (sparkling, high-pitched ascending sweep panned left-to-right)
  public playAchievement() {
    if (this.muted) return;
    try {
      const audioCtx = this.init();
      const now = audioCtx.currentTime;
      
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98]; // C5, E5, G5, C6, E6, G6
      notes.forEach((freq, index) => {
        const time = now + index * 0.055;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, time);
        
        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);
        
        osc.connect(gain);
        
        // Sweep panning from left (-0.8) to right (+0.8) sequentially
        const panVal = -0.8 + (index * 0.32);
        this.connectSpatial(audioCtx, gain, panVal);
        
        osc.start(time);
        osc.stop(time + 0.35);
      });
    } catch (e) {
      console.warn("Failed to play achievement sound: ", e);
    }
  }
}

export const soundService = new SoundService();
export default soundService;
