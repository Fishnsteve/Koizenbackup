
import { create } from 'zustand';
import { getDefaultActiveDecorations, getDefaultOwnedDecorations } from '@/components/shop/data';

export interface GameState {
  gameState: 'menu' | 'playing' | 'paused' | 'gameOver';
  score: number;
  level: number;
  lives: number;
  highScore: number;
  koiSize: number;
  koiSpeed: number;
  koiColor: string;
  achievements: string[];
  currency: number;
  powerUps: {
    speedBoost: number;
    magnetism: number;
    shield: number;
  };
  activePowerUps: {
    speedBoost: boolean;
    magnetism: boolean;
    shield: boolean;
  };
  premiumOverride: boolean;
  currentPond: string;
  ownedFish: string[];
  companionFish: string[];
  companionFishCounts: Record<string, number>; // PATCH v1.2: Track quantities
  maxCompanionSlots: number;
  unlockedPonds: string[];
  ownedCollectibles: string[];
  activeDecorations: string[]; // New: track which decorations are currently active in pond
  joystick: { x: number; y: number; active: boolean };
  // Speed upgrades
  speedUpgradeTier: number; // 0-5, where 0 is no upgrade
  // Fish patterns
  ownedPatterns: string[]; // Pattern IDs the player owns
  equippedPattern: string; // Currently equipped pattern ID
  // Glow upgrade
  hasGlowUpgrade: boolean; // Whether player owns the glow effect
  isGlowActive: boolean; // Whether glow is currently active
}

interface GameActions {
  startGame: () => void;
  pauseGame: () => void;
  resumeGame: () => void;
  resetGame: () => void;
  gameOver: () => void;
  updateScore: (points: number) => void;
  updateLevel: () => void;
  loseLife: () => void;
  saveHighScore: () => Promise<void>;
  loadHighScore: () => Promise<void>;
  addCurrency: (amount: number) => void;
  usePowerUp: (powerUp: keyof GameState['powerUps']) => void;
  unlockAchievement: (achievement: string) => void;
  setKoiColor: (color: string) => void;
  buyPowerUp: (powerUp: keyof GameState['powerUps']) => void;
  activatePowerUp: (powerUp: keyof GameState['activePowerUps']) => void;
  deactivatePowerUp: (powerUp: keyof GameState['activePowerUps']) => void;
  togglePremiumOverride: () => void;
  isPremiumActive: () => boolean;
  setCurrentPond: (pondId: string) => void;
  unlockPond: (pondId: string) => void;
  isPondUnlocked: (pondId: string) => boolean;
  purchaseFish: (fishColor: string) => void;
  isFishOwned: (fishColor: string) => boolean;
  addCompanionFish: (fishColor: string) => void;
  removeCompanionFish: (fishColor: string) => void;
  buyCompanionSlot: () => void;
  buyCollectible: (collectibleId: string) => void;
  isCollectibleOwned: (collectibleId: string) => boolean;
  // New decoration management methods
  toggleDecoration: (decorationId: string) => void;
  isDecorationActive: (decorationId: string) => boolean;
  // PATCH v1.2: New methods for companion management
  getCompanionCount: (fishColor: string) => number;
  addCompanionOfType: (fishColor: string) => void;
  removeCompanionOfType: (fishColor: string) => void;
  // Mobile joystick control
  setJoystick: (x: number, y: number, active: boolean) => void;
  // Speed upgrade methods
  buySpeedUpgrade: (tier: number) => void;
  getSpeedMultiplier: () => number;
  // Pattern methods
  buyPattern: (patternId: string) => void;
  equipPattern: (patternId: string) => void;
  isPatternOwned: (patternId: string) => boolean;
  // Glow methods
  buyGlowUpgrade: () => void;
  toggleGlow: () => void;
}

export const useGameStore = create<GameState & GameActions>((set, get) => ({
  // Initial state
  gameState: 'menu',
  score: 0,
  level: 1,
  lives: 3,
  highScore: 0,
  koiSize: 20,
  koiSpeed: 0.03,
  koiColor: '#ff6b35',
  achievements: [],
  currency: 1000,
  powerUps: {
    speedBoost: 0,
    magnetism: 0,
    shield: 0,
  },
  activePowerUps: {
    speedBoost: false,
    magnetism: false,
    shield: false,
  },
  premiumOverride: false,
  currentPond: 'tranquil',
  ownedFish: ['#ff6b35'],
  companionFish: [],
  companionFishCounts: {}, // PATCH v1.2: Track companion quantities
  maxCompanionSlots: 2,
  unlockedPonds: ['tranquil', 'sunset'],
  ownedCollectibles: getDefaultOwnedDecorations(),
  activeDecorations: getDefaultActiveDecorations(),
  joystick: { x: 0, y: 0, active: false },
  // Speed upgrades
  speedUpgradeTier: 0,
  // Fish patterns
  ownedPatterns: ['pattern_none'],
  equippedPattern: 'pattern_none',
  // Glow upgrade
  hasGlowUpgrade: false,
  isGlowActive: false,

  // Actions
  startGame: () => {
    console.log('Store: startGame called');
    set({
      gameState: 'playing',
      score: 0,
      level: 1,
      lives: 3,
    });
    console.log('Store: gameState set to playing');
  },

  pauseGame: () => {
    set({ gameState: 'paused' });
  },

  resumeGame: () => {
    set({ gameState: 'playing' });
  },

  resetGame: () => {
    set({
      gameState: 'menu',
      score: 0,
      level: 1,
      lives: 3,
      koiSize: 20,
      koiSpeed: 0.03,
      activePowerUps: {
        speedBoost: false,
        magnetism: false,
        shield: false,
      }
    });
  },

  gameOver: async () => {
    const state = get();
    set({ gameState: 'gameOver' });
    
    // Save high score if beaten
    if (state.score > state.highScore) {
      set({ highScore: state.score });
      await state.saveHighScore();
    }
  },

  updateScore: (points: number) => {
    const state = get();
    const newScore = state.score + points;
    set({ score: newScore });
    
    // Add currency (1 coin per 25 points - increased rate)
    if (Math.floor(newScore / 25) > Math.floor(state.score / 25)) {
      state.addCurrency(2);
    }

    // Check for score achievements
    if (newScore >= 100 && !state.achievements.includes('score_100')) {
      state.unlockAchievement('score_100');
    }
    if (newScore >= 500 && !state.achievements.includes('score_500')) {
      state.unlockAchievement('score_500');
    }
    if (state.score === 0 && newScore > 0 && !state.achievements.includes('first_orb')) {
      state.unlockAchievement('first_orb');
    }
  },

  updateLevel: () => {
    const state = get();
    const newLevel = Math.floor(state.score / 100) + 1;
    if (newLevel > state.level) {
      set({ 
        level: newLevel,
        koiSize: Math.min(state.koiSize + 2, 40),
        koiSpeed: Math.min(state.koiSpeed + 0.005, 0.1)
      });

      // Auto-unlock ponds based on level
      if (newLevel >= 5 && !state.isPondUnlocked('mystical')) {
        state.unlockPond('mystical');
      }
      if (newLevel >= 8 && !state.isPondUnlocked('emerald')) {
        state.unlockPond('emerald');
      }
      if (newLevel >= 12 && !state.isPondUnlocked('crystal')) {
        state.unlockPond('crystal');
      }

      // Check for level achievements
      if (newLevel >= 5 && !state.achievements.includes('level_5')) {
        state.unlockAchievement('level_5');
      }
      if (newLevel >= 10 && !state.achievements.includes('level_10')) {
        state.unlockAchievement('level_10');
      }
    }
  },

  loseLife: () => {
    const state = get();
    
    // Check if shield is active
    if (state.activePowerUps.shield) {
      state.deactivatePowerUp('shield');
      return; // Shield absorbed the hit
    }
    
    const newLives = state.lives - 1;
    set({ lives: newLives });
    
    if (newLives <= 0) {
      state.gameOver();
    }
  },

  saveHighScore: async () => {
    const state = get();
    try {
      localStorage.setItem('koiHighScore', state.highScore.toString());
      localStorage.setItem('zenKoiCurrentPond', state.currentPond);
      localStorage.setItem('zenKoiOwnedFish', JSON.stringify(state.ownedFish));
      localStorage.setItem('zenKoiCompanionFish', JSON.stringify(state.companionFish));
      localStorage.setItem('zenKoiCompanionFishCounts', JSON.stringify(state.companionFishCounts)); // PATCH v1.2
      localStorage.setItem('zenKoiMaxCompanionSlots', state.maxCompanionSlots.toString());
      localStorage.setItem('zenKoiUnlockedPonds', JSON.stringify(state.unlockedPonds));
      localStorage.setItem('zenKoiOwnedCollectibles', JSON.stringify(state.ownedCollectibles));
      localStorage.setItem('zenKoiCurrency', state.currency.toString());
      localStorage.setItem('zenKoiPowerUps', JSON.stringify(state.powerUps));
      localStorage.setItem('zenKoiAchievements', JSON.stringify(state.achievements));
      localStorage.setItem('zenKoiSpeedUpgradeTier', state.speedUpgradeTier.toString());
      localStorage.setItem('zenKoiOwnedPatterns', JSON.stringify(state.ownedPatterns));
      localStorage.setItem('zenKoiEquippedPattern', state.equippedPattern);
      localStorage.setItem('zenKoiHasGlowUpgrade', state.hasGlowUpgrade.toString());
      localStorage.setItem('zenKoiIsGlowActive', state.isGlowActive.toString());
      console.log('High score and game data saved:', state.highScore);
    } catch (error) {
      console.error('Error saving high score:', error);
    }
  },

  loadHighScore: async () => {
    try {
      const savedScore = localStorage.getItem('koiHighScore');
      if (savedScore) {
        set({ highScore: parseInt(savedScore, 10) });
      }
      
      const savedCurrency = localStorage.getItem('zenKoiCurrency');
      if (savedCurrency) {
        set({ currency: parseInt(savedCurrency, 10) });
      }

      // Load power-ups
      const savedPowerUps = localStorage.getItem('zenKoiPowerUps');
      if (savedPowerUps) {
        const powerUps = JSON.parse(savedPowerUps);
        set({ powerUps });
      }

      // Load achievements
      const savedAchievements = localStorage.getItem('zenKoiAchievements');
      if (savedAchievements) {
        const achievements = JSON.parse(savedAchievements);
        set({ achievements });
      }
      
      // Load premium override setting
      const savedOverride = localStorage.getItem('zenKoiPremiumOverride');
      if (savedOverride) {
        set({ premiumOverride: savedOverride === 'true' });
      }

      // Load current pond
      const savedPond = localStorage.getItem('zenKoiCurrentPond');
      if (savedPond) {
        set({ currentPond: savedPond });
      }

      // Load owned fish
      const savedOwnedFish = localStorage.getItem('zenKoiOwnedFish');
      if (savedOwnedFish) {
        const ownedFish = JSON.parse(savedOwnedFish);
        set({ ownedFish });
      }

      // Load companion fish
      const savedCompanionFish = localStorage.getItem('zenKoiCompanionFish');
      if (savedCompanionFish) {
        const companionFish = JSON.parse(savedCompanionFish);
        set({ companionFish });
      }

      // PATCH v1.2: Load companion fish counts
      const savedCompanionFishCounts = localStorage.getItem('zenKoiCompanionFishCounts');
      if (savedCompanionFishCounts) {
        const companionFishCounts = JSON.parse(savedCompanionFishCounts);
        set({ companionFishCounts });
      }

      // Load max companion slots
      const savedMaxSlots = localStorage.getItem('zenKoiMaxCompanionSlots');
      if (savedMaxSlots) {
        set({ maxCompanionSlots: parseInt(savedMaxSlots, 10) });
      }

      // Load unlocked ponds
      const savedUnlockedPonds = localStorage.getItem('zenKoiUnlockedPonds');
      if (savedUnlockedPonds) {
        const unlockedPonds = JSON.parse(savedUnlockedPonds);
        set({ unlockedPonds });
      }

      // Load owned collectibles
      const savedCollectibles = localStorage.getItem('zenKoiOwnedCollectibles');
      if (savedCollectibles) {
        const ownedCollectibles = JSON.parse(savedCollectibles);
        set({ ownedCollectibles });
      }

      // Load active decorations
      const savedActiveDecorations = localStorage.getItem('zenKoiActiveDecorations');
      if (savedActiveDecorations) {
        const activeDecorations = JSON.parse(savedActiveDecorations);
        set({ activeDecorations });
      }

      // Load speed upgrade tier
      const savedSpeedTier = localStorage.getItem('zenKoiSpeedUpgradeTier');
      if (savedSpeedTier) {
        set({ speedUpgradeTier: parseInt(savedSpeedTier, 10) });
      }

      // Load owned patterns
      const savedPatterns = localStorage.getItem('zenKoiOwnedPatterns');
      if (savedPatterns) {
        const ownedPatterns = JSON.parse(savedPatterns);
        set({ ownedPatterns });
      }

      // Load equipped pattern
      const savedEquippedPattern = localStorage.getItem('zenKoiEquippedPattern');
      if (savedEquippedPattern) {
        set({ equippedPattern: savedEquippedPattern });
      }

      // Load glow upgrade state
      const savedHasGlow = localStorage.getItem('zenKoiHasGlowUpgrade');
      if (savedHasGlow === 'true') {
        set({ hasGlowUpgrade: true });
      }
      const savedGlowActive = localStorage.getItem('zenKoiIsGlowActive');
      if (savedGlowActive === 'true') {
        set({ isGlowActive: true });
      }
    } catch (error) {
      console.error('Error loading high score:', error);
    }
  },

  addCurrency: (amount: number) => {
    const state = get();
    const newCurrency = Math.max(0, state.currency + amount);
    set({ currency: newCurrency });
    
    localStorage.setItem('zenKoiCurrency', newCurrency.toString());
    console.log('Currency updated:', newCurrency);
  },

  usePowerUp: (powerUp: keyof GameState['powerUps']) => {
    const state = get();
    if (state.powerUps[powerUp] > 0) {
      const newPowerUps = {
        ...state.powerUps,
        [powerUp]: state.powerUps[powerUp] - 1
      };
      set({ powerUps: newPowerUps });
      
      // Save power-ups
      localStorage.setItem('zenKoiPowerUps', JSON.stringify(newPowerUps));
      
      state.activatePowerUp(powerUp);
    }
  },

  unlockAchievement: (achievement: string) => {
    const state = get();
    if (!state.achievements.includes(achievement)) {
      const newAchievements = [...state.achievements, achievement];
      set({ achievements: newAchievements });
      
      // Save achievements
      localStorage.setItem('zenKoiAchievements', JSON.stringify(newAchievements));
      
      // Reward coins for achievements
      state.addCurrency(25);
    }
  },

  setKoiColor: (color: string) => {
    // Allow main fish and companion fish of same type to coexist
    set({ koiColor: color });
  },

  buyPowerUp: (powerUp: keyof GameState['powerUps']) => {
    const state = get();
    const newPowerUps = {
      ...state.powerUps,
      [powerUp]: state.powerUps[powerUp] + 1
    };
    set({ powerUps: newPowerUps });
    
    // Save power-ups
    localStorage.setItem('zenKoiPowerUps', JSON.stringify(newPowerUps));
  },

  activatePowerUp: (powerUp: keyof GameState['activePowerUps']) => {
    set({
      activePowerUps: {
        ...get().activePowerUps,
        [powerUp]: true
      }
    });

    // Auto-deactivate after duration
    setTimeout(() => {
      get().deactivatePowerUp(powerUp);
    }, 30000); // 30 seconds
  },

  deactivatePowerUp: (powerUp: keyof GameState['activePowerUps']) => {
    set({
      activePowerUps: {
        ...get().activePowerUps,
        [powerUp]: false
      }
    });
  },

  // Mobile joystick
  setJoystick: (x: number, y: number, active: boolean) => {
    set({ joystick: { x, y, active } });
  },

  // Premium override methods
  togglePremiumOverride: () => {
    const state = get();
    const newOverride = !state.premiumOverride;
    set({ premiumOverride: newOverride });
    localStorage.setItem('zenKoiPremiumOverride', newOverride.toString());
    console.log('Premium override toggled:', newOverride);
  },

  isPremiumActive: () => {
    const state = get();
    const savedPremium = localStorage.getItem('zenKoiPremium') === 'true';
    return savedPremium || state.premiumOverride;
  },

  // Pond management with persistence
  setCurrentPond: (pondId: string) => {
    set({ currentPond: pondId });
    localStorage.setItem('zenKoiCurrentPond', pondId);
  },

  unlockPond: (pondId: string) => {
    const state = get();
    if (!state.unlockedPonds.includes(pondId)) {
      const newUnlockedPonds = [...state.unlockedPonds, pondId];
      set({ unlockedPonds: newUnlockedPonds });
      localStorage.setItem('zenKoiUnlockedPonds', JSON.stringify(newUnlockedPonds));
    }
  },

  isPondUnlocked: (pondId: string) => {
    const state = get();
    return state.unlockedPonds.includes(pondId);
  },

  // PATCH v1.2: Updated fish purchase for unlimited companions
  purchaseFish: (fishColor: string) => {
    const state = get();
    
    // Always add to owned fish (allows multiple of same color)
    const newOwnedFish = [...state.ownedFish, fishColor];
    set({ ownedFish: newOwnedFish });
    localStorage.setItem('zenKoiOwnedFish', JSON.stringify(newOwnedFish));
    
    // Auto-add as companion and track count
    if (state.koiColor !== fishColor && state.companionFish.length < state.maxCompanionSlots) {
      state.addCompanionOfType(fishColor);
    }
  },

  isFishOwned: (fishColor: string) => {
    const state = get();
    return state.ownedFish.includes(fishColor);
  },

  // Companion fish system
  addCompanionFish: (fishColor: string) => {
    const state = get();
    if (state.companionFish.length < state.maxCompanionSlots) {
      const newCompanionFish = [...state.companionFish, fishColor];
      set({ companionFish: newCompanionFish });
      localStorage.setItem('zenKoiCompanionFish', JSON.stringify(newCompanionFish));
    }
  },

  removeCompanionFish: (fishColor: string) => {
    const state = get();
    const newCompanionFish = state.companionFish.filter(color => color !== fishColor);
    set({ companionFish: newCompanionFish });
    localStorage.setItem('zenKoiCompanionFish', JSON.stringify(newCompanionFish));
  },

  // Updated for 100 companion slots
  buyCompanionSlot: () => {
    const state = get();
    if (state.maxCompanionSlots < 100) {
      const newMaxSlots = state.maxCompanionSlots + 1;
      set({ maxCompanionSlots: newMaxSlots });
      localStorage.setItem('zenKoiMaxCompanionSlots', newMaxSlots.toString());
    }
  },

  // Collectibles system
  buyCollectible: (collectibleId: string) => {
    const state = get();
    if (!state.ownedCollectibles.includes(collectibleId)) {
      const newOwnedCollectibles = [...state.ownedCollectibles, collectibleId];
      set({ ownedCollectibles: newOwnedCollectibles });
      localStorage.setItem('zenKoiOwnedCollectibles', JSON.stringify(newOwnedCollectibles));
    }
  },

  isCollectibleOwned: (collectibleId: string) => {
    const state = get();
    return state.ownedCollectibles.includes(collectibleId);
  },

  // PATCH v1.2: New companion management methods
  getCompanionCount: (fishColor: string) => {
    const state = get();
    return state.companionFishCounts[fishColor] || 0;
  },

  addCompanionOfType: (fishColor: string) => {
    const state = get();
    
    // Add to active companions if there's space
    if (state.companionFish.length < state.maxCompanionSlots) {
      const newCompanionFish = [...state.companionFish, fishColor];
      set({ companionFish: newCompanionFish });
      localStorage.setItem('zenKoiCompanionFish', JSON.stringify(newCompanionFish));
    }
    
    // Update count
    const newCounts = {
      ...state.companionFishCounts,
      [fishColor]: (state.companionFishCounts[fishColor] || 0) + 1
    };
    set({ companionFishCounts: newCounts });
    localStorage.setItem('zenKoiCompanionFishCounts', JSON.stringify(newCounts));
  },

  removeCompanionOfType: (fishColor: string) => {
    const state = get();
    
    // Remove one instance from active companions
    const companionIndex = state.companionFish.indexOf(fishColor);
    if (companionIndex !== -1) {
      const newCompanionFish = [...state.companionFish];
      newCompanionFish.splice(companionIndex, 1);
      set({ companionFish: newCompanionFish });
      localStorage.setItem('zenKoiCompanionFish', JSON.stringify(newCompanionFish));
    }
    
    // Update count
    const currentCount = state.companionFishCounts[fishColor] || 0;
    if (currentCount > 0) {
      const newCounts = {
        ...state.companionFishCounts,
        [fishColor]: currentCount - 1
      };
      set({ companionFishCounts: newCounts });
      localStorage.setItem('zenKoiCompanionFishCounts', JSON.stringify(newCounts));
    }
  },

  // New decoration management methods
  toggleDecoration: (decorationId: string) => {
    const state = get();
    const isCurrentlyActive = state.activeDecorations.includes(decorationId);
    
    let newActiveDecorations;
    if (isCurrentlyActive) {
      // Remove from active decorations
      newActiveDecorations = state.activeDecorations.filter(id => id !== decorationId);
    } else {
      // Add to active decorations (if owned)
      if (state.ownedCollectibles.includes(decorationId)) {
        newActiveDecorations = [...state.activeDecorations, decorationId];
      } else {
        return; // Can't activate decoration that isn't owned
      }
    }
    
    set({ activeDecorations: newActiveDecorations });
    localStorage.setItem('zenKoiActiveDecorations', JSON.stringify(newActiveDecorations));
  },

  isDecorationActive: (decorationId: string) => {
    const state = get();
    return state.activeDecorations.includes(decorationId);
  },

  // Speed upgrade methods
  buySpeedUpgrade: (tier: number) => {
    const state = get();
    if (tier > state.speedUpgradeTier && tier <= 5) {
      set({ speedUpgradeTier: tier });
      localStorage.setItem('zenKoiSpeedUpgradeTier', tier.toString());
    }
  },

  getSpeedMultiplier: () => {
    const state = get();
    // Return multiplier based on tier (1.0, 1.1, 1.25, 1.5, 1.75, 2.0)
    const multipliers = [1.0, 1.1, 1.25, 1.5, 1.75, 2.0];
    return multipliers[state.speedUpgradeTier] || 1.0;
  },

  // Pattern methods
  buyPattern: (patternId: string) => {
    const state = get();
    if (!state.ownedPatterns.includes(patternId)) {
      const newOwnedPatterns = [...state.ownedPatterns, patternId];
      set({ ownedPatterns: newOwnedPatterns });
      localStorage.setItem('zenKoiOwnedPatterns', JSON.stringify(newOwnedPatterns));
    }
  },

  equipPattern: (patternId: string) => {
    const state = get();
    if (state.ownedPatterns.includes(patternId)) {
      set({ equippedPattern: patternId });
      localStorage.setItem('zenKoiEquippedPattern', patternId);
    }
  },

  isPatternOwned: (patternId: string) => {
    const state = get();
    return state.ownedPatterns.includes(patternId);
  },

  // Glow methods
  buyGlowUpgrade: () => {
    const state = get();
    if (!state.hasGlowUpgrade) {
      set({ hasGlowUpgrade: true, isGlowActive: true });
      localStorage.setItem('zenKoiHasGlowUpgrade', 'true');
      localStorage.setItem('zenKoiIsGlowActive', 'true');
    }
  },

  toggleGlow: () => {
    const state = get();
    if (state.hasGlowUpgrade) {
      const newValue = !state.isGlowActive;
      set({ isGlowActive: newValue });
      localStorage.setItem('zenKoiIsGlowActive', newValue.toString());
    }
  },
}));
