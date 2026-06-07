import { create } from 'zustand';

export interface VisualSettings {
  // Water effects
  rippleIntensity: number;
  causticsEnabled: boolean;
  causticsIntensity: number;
  reflectionsEnabled: boolean;
  particleDensity: number;
  
  // Fish behavior
  fishSpeed: number;
  tailWiggle: number;
  companionFollowDistance: number;
  
  // Atmosphere
  ambientBrightness: number;
  colorSaturation: number;
  
  // Performance
  reducedMotion: boolean;
  highQualityEffects: boolean;
  
  // UI
  showParticles: boolean;
  showRipples: boolean;
  showCaustics: boolean;
}

export interface GameSettings extends VisualSettings {
  // Audio (from original)
  enabled: boolean;
  masterVolume: number;
  waterVolume: number;
  musicVolume: number;
  effectsVolume: number;
  chimesVolume: number;
  birdsVolume: number;
}

interface SettingsActions {
  updateSetting: <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => void;
  resetToDefaults: () => void;
  loadSettings: () => void;
  saveSettings: () => void;
}

const defaultSettings: GameSettings = {
  // Audio
  enabled: true,
  masterVolume: 0.7,
  waterVolume: 0.5,
  musicVolume: 0.4,
  effectsVolume: 0.6,
  chimesVolume: 0.3,
  birdsVolume: 0.4,
  
  // Water effects
  rippleIntensity: 0.8,
  causticsEnabled: true,
  causticsIntensity: 0.7,
  reflectionsEnabled: true,
  particleDensity: 0.6,
  
  // Fish behavior
  fishSpeed: 0.5,
  tailWiggle: 0.7,
  companionFollowDistance: 0.5,
  
  // Atmosphere
  ambientBrightness: 0.8,
  colorSaturation: 0.7,
  
  // Performance
  reducedMotion: false,
  highQualityEffects: true,
  
  // UI
  showParticles: true,
  showRipples: true,
  showCaustics: true,
};

export const useSettingsStore = create<GameSettings & SettingsActions>((set, get) => ({
  ...defaultSettings,

  updateSetting: (key, value) => {
    set({ [key]: value });
    get().saveSettings();
  },

  resetToDefaults: () => {
    set(defaultSettings);
    get().saveSettings();
  },

  loadSettings: () => {
    try {
      const saved = localStorage.getItem('zenKoiSettings');
      if (saved) {
        const parsed = JSON.parse(saved);
        set({ ...defaultSettings, ...parsed });
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  },

  saveSettings: () => {
    try {
      const state = get();
      const settingsToSave: GameSettings = {
        enabled: state.enabled,
        masterVolume: state.masterVolume,
        waterVolume: state.waterVolume,
        musicVolume: state.musicVolume,
        effectsVolume: state.effectsVolume,
        chimesVolume: state.chimesVolume,
        birdsVolume: state.birdsVolume,
        rippleIntensity: state.rippleIntensity,
        causticsEnabled: state.causticsEnabled,
        causticsIntensity: state.causticsIntensity,
        reflectionsEnabled: state.reflectionsEnabled,
        particleDensity: state.particleDensity,
        fishSpeed: state.fishSpeed,
        tailWiggle: state.tailWiggle,
        companionFollowDistance: state.companionFollowDistance,
        ambientBrightness: state.ambientBrightness,
        colorSaturation: state.colorSaturation,
        reducedMotion: state.reducedMotion,
        highQualityEffects: state.highQualityEffects,
        showParticles: state.showParticles,
        showRipples: state.showRipples,
        showCaustics: state.showCaustics,
      };
      localStorage.setItem('zenKoiSettings', JSON.stringify(settingsToSave));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  },
}));
