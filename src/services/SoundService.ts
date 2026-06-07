export interface SoundSettings {
  masterVolume: number;
  waterVolume: number;
  chimesVolume: number;
  musicVolume: number;
  birdsVolume: number;
  effectsVolume: number;
  enabled: boolean;
}

export class SoundService {
  private audioContext: AudioContext | null = null;
  private gainNodes: { [key: string]: GainNode } = {};
  private oscillators: { [key: string]: OscillatorNode[] } = {};
  private settings: SoundSettings = {
    masterVolume: 0.7,
    waterVolume: 0.2, // Reduced from 0.4 to be less annoying
    chimesVolume: 0.6,
    musicVolume: 0.3,
    birdsVolume: 0.4,
    effectsVolume: 0.4, // Reduced from 0.8 for more subtle effects
    enabled: true
  };

  constructor() {
    // Don't initialize immediately - wait for user interaction
  }

  private async initializeAudioContext() {
    if (this.audioContext) return;

    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      // Resume context if it's suspended
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      this.createGainNodes();
      console.log('Audio context initialized and ready');
    } catch (error) {
      console.warn('Audio context not supported:', error);
    }
  }

  private createGainNodes() {
    if (!this.audioContext) return;

    const soundTypes = ['master', 'water', 'chimes', 'music', 'birds', 'effects'];
    soundTypes.forEach(type => {
      this.gainNodes[type] = this.audioContext!.createGain();
      if (type === 'master') {
        this.gainNodes[type].connect(this.audioContext!.destination);
      } else {
        this.gainNodes[type].connect(this.gainNodes.master);
      }
    });

    this.updateVolumes();
  }

  private updateVolumes() {
    // Audio context / gain graph may not be ready yet (especially on mobile where
    // AudioContext creation is blocked until a user gesture). In that case, just
    // keep settings in memory and apply later when gain nodes exist.
    const master = this.gainNodes.master;
    if (!master) return;

    if (!this.settings.enabled) {
      master.gain.value = 0;
      return;
    }

    // Guard each node individually in case some nodes weren't created.
    master.gain.value = this.settings.masterVolume;
    this.gainNodes.water && (this.gainNodes.water.gain.value = this.settings.waterVolume);
    this.gainNodes.chimes && (this.gainNodes.chimes.gain.value = this.settings.chimesVolume);
    this.gainNodes.music && (this.gainNodes.music.gain.value = this.settings.musicVolume);
    this.gainNodes.birds && (this.gainNodes.birds.gain.value = this.settings.birdsVolume);
    this.gainNodes.effects && (this.gainNodes.effects.gain.value = this.settings.effectsVolume);
  }

  public updateSettings(newSettings: Partial<SoundSettings>) {
    this.settings = { ...this.settings, ...newSettings };
    this.updateVolumes();
    this.saveSettings();
  }

  public getSettings(): SoundSettings {
    return { ...this.settings };
  }

  private saveSettings() {
    try {
      localStorage.setItem('zenKoiSoundSettings', JSON.stringify(this.settings));
    } catch (error) {
      console.warn('Could not save sound settings:', error);
    }
  }

  public async loadSettings() {
    // Initialize audio context on first load
    await this.initializeAudioContext();

    try {
      const saved = localStorage.getItem('zenKoiSoundSettings');
      if (saved) {
        this.settings = { ...this.settings, ...JSON.parse(saved) };
        this.updateVolumes();
      }
    } catch (error) {
      console.warn('Could not load sound settings:', error);
    }
  }

  public startWaterSounds() {
    if (!this.audioContext || !this.settings.enabled) return;

    this.stopSounds('water');
    this.oscillators.water = [];

    // Create layered water sounds
    const frequencies = [120, 180, 240, 320];
    frequencies.forEach((freq, index) => {
      const oscillator = this.audioContext!.createOscillator();
      const filter = this.audioContext!.createBiquadFilter();

      oscillator.type = 'sine';
      oscillator.frequency.value = freq + Math.random() * 20;

      filter.type = 'lowpass';
      filter.frequency.value = 400 + Math.random() * 200;
      filter.Q.value = 0.5;

      oscillator.connect(filter);
      filter.connect(this.gainNodes.water);

      // Gentle amplitude modulation
      const lfo = this.audioContext!.createOscillator();
      const lfoGain = this.audioContext!.createGain();
      lfo.frequency.value = 0.1 + Math.random() * 0.2;
      lfoGain.gain.value = 0.3;

      lfo.connect(lfoGain);
      lfoGain.connect(oscillator.frequency);

      oscillator.start();
      lfo.start();

      this.oscillators.water.push(oscillator);
    });
  }

  public startChimes() {
    if (!this.audioContext || !this.settings.enabled) return;

    // Create soft chimes at random intervals
    const createChime = () => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();

      const frequencies = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      oscillator.frequency.value = frequencies[Math.floor(Math.random() * frequencies.length)];
      oscillator.type = 'sine';

      envelope.gain.setValueAtTime(0, this.audioContext!.currentTime);
      envelope.gain.linearRampToValueAtTime(0.1, this.audioContext!.currentTime + 0.1);
      envelope.gain.exponentialRampToValueAtTime(0.001, this.audioContext!.currentTime + 3);

      oscillator.connect(envelope);
      envelope.connect(this.gainNodes.chimes);

      oscillator.start();
      oscillator.stop(this.audioContext!.currentTime + 3);

      // Schedule next chime
      setTimeout(createChime, (Math.random() * 15 + 10) * 1000);
    };

    createChime();
  }

  public startBirdSounds() {
    if (!this.audioContext || !this.settings.enabled) return;

    const createBirdCall = () => {
      const oscillator = this.audioContext!.createOscillator();
      const envelope = this.audioContext!.createGain();
      const filter = this.audioContext!.createBiquadFilter();

      oscillator.type = 'sine';
      filter.type = 'bandpass';
      filter.frequency.value = 2000 + Math.random() * 1000;
      filter.Q.value = 5;

      // Create bird-like frequency sweep
      const startFreq = 1500 + Math.random() * 1000;
      const endFreq = startFreq + (Math.random() - 0.5) * 500;

      oscillator.frequency.setValueAtTime(startFreq, this.audioContext!.currentTime);
      oscillator.frequency.linearRampToValueAtTime(endFreq, this.audioContext!.currentTime + 0.3);

      envelope.gain.setValueAtTime(0, this.audioContext!.currentTime);
      envelope.gain.linearRampToValueAtTime(0.05, this.audioContext!.currentTime + 0.05);
      envelope.gain.exponentialRampToValueAtTime(0.001, this.audioContext!.currentTime + 0.3);

      oscillator.connect(filter);
      filter.connect(envelope);
      envelope.connect(this.gainNodes.birds);

      oscillator.start();
      oscillator.stop(this.audioContext!.currentTime + 0.3);

      // Schedule next bird call
      setTimeout(createBirdCall, (Math.random() * 20 + 15) * 1000);
    };

    createBirdCall();
  }

  // Enhanced sound effects methods - MADE MUCH MORE SUBTLE
  public async playOrbCollectionSound() {
    await this.initializeAudioContext();
    if (!this.audioContext || !this.settings.enabled) return;

    console.log('Playing subtle zen orb collection sound');

    // Create very subtle, soft bell-like sound
    const oscillator1 = this.audioContext.createOscillator();
    const oscillator2 = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();

    // Harmonious frequencies for zen feeling
    oscillator1.frequency.value = 523.25; // C5
    oscillator2.frequency.value = 659.25; // E5
    oscillator1.type = 'sine';
    oscillator2.type = 'sine';

    // Soft lowpass filter for warmth
    filter.type = 'lowpass';
    filter.frequency.value = 1500; // Reduced for softer sound
    filter.Q.value = 0.5; // Reduced for gentler filtering

    // Very gentle envelope for extremely subtle zen-like fade
    envelope.gain.setValueAtTime(0, this.audioContext.currentTime);
    envelope.gain.linearRampToValueAtTime(0.06, this.audioContext.currentTime + 0.08); // Much quieter
    envelope.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.8); // Shorter duration

    oscillator1.connect(filter);
    oscillator2.connect(filter);
    filter.connect(envelope);
    envelope.connect(this.gainNodes.effects || this.audioContext.destination);

    oscillator1.start();
    oscillator2.start();
    oscillator1.stop(this.audioContext.currentTime + 0.8); // Shorter
    oscillator2.stop(this.audioContext.currentTime + 0.8); // Shorter
  }

  public async playClickSound() {
    await this.initializeAudioContext();
    if (!this.audioContext || !this.settings.enabled) return;

    console.log('Playing click sound');
    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();

    oscillator.frequency.value = 600;
    oscillator.type = 'square';

    envelope.gain.setValueAtTime(0, this.audioContext.currentTime);
    envelope.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
    envelope.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.1);

    oscillator.connect(envelope);
    envelope.connect(this.gainNodes.effects || this.audioContext.destination);

    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + 0.1);
  }

  public async playMovementSound() {
    await this.initializeAudioContext();
    if (!this.audioContext || !this.settings.enabled) return;

    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();

    oscillator.frequency.value = 200 + Math.random() * 100;
    oscillator.type = 'sine';

    filter.type = 'lowpass';
    filter.frequency.value = 300;
    filter.Q.value = 1;

    envelope.gain.setValueAtTime(0, this.audioContext.currentTime);
    envelope.gain.linearRampToValueAtTime(0.03, this.audioContext.currentTime + 0.05);
    envelope.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);

    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(this.gainNodes.effects || this.audioContext.destination);

    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + 0.3);
  }

  // New pond change sound effect method
  public async playPondChangeSound() {
    await this.initializeAudioContext();
    if (!this.audioContext || !this.settings.enabled) return;

    console.log('Playing pond change sound');

    const oscillator = this.audioContext.createOscillator();
    const envelope = this.audioContext.createGain();

    oscillator.frequency.value = 440; // A4 note, you can adjust
    oscillator.type = 'triangle'; // softer than square or sine

    envelope.gain.setValueAtTime(0, this.audioContext.currentTime);
    envelope.gain.linearRampToValueAtTime(0.08, this.audioContext.currentTime + 0.05);
    envelope.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + 0.3);

    oscillator.connect(envelope);
    envelope.connect(this.gainNodes.effects || this.audioContext.destination);

    oscillator.start();
    oscillator.stop(this.audioContext.currentTime + 0.3);
  }

  public startBackgroundMusic() {
    if (!this.audioContext || !this.settings.enabled) return;

    // Create a simple ambient drone
    const oscillator1 = this.audioContext.createOscillator();
    const oscillator2 = this.audioContext.createOscillator();
    const filter = this.audioContext.createBiquadFilter();

    oscillator1.frequency.value = 60; // Low C
    oscillator2.frequency.value = 90; // Low G
    oscillator1.type = 'sine';
    oscillator2.type = 'sine';

    filter.type = 'lowpass';
    filter.frequency.value = 200;
    filter.Q.value = 0.5;

    oscillator1.connect(filter);
    oscillator2.connect(filter);
    filter.connect(this.gainNodes.music);

    oscillator1.start();
    oscillator2.start();

    if (!this.oscillators.music) this.oscillators.music = [];
    this.oscillators.music.push(oscillator1, oscillator2);
  }

  public playCollectionSound() {
    this.playOrbCollectionSound();
  }

  private stopSounds(type: string) {
    if (this.oscillators[type]) {
      this.oscillators[type].forEach(osc => {
        try {
          osc.stop();
        } catch (e) {
          // Oscillator might already be stopped
        }
      });
      this.oscillators[type] = [];
    }
  }

  public startAmbientSounds() {
    this.startWaterSounds();
    this.startChimes();
    this.startBirdSounds();
    this.startBackgroundMusic();
  }

  public stopAllSounds() {
    Object.keys(this.oscillators).forEach(type => {
      this.stopSounds(type);
    });
  }

  public destroy() {
    this.stopAllSounds();
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}

// Global sound service instance
export const soundService = new SoundService();
