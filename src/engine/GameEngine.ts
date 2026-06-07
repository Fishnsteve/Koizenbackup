import { perlin2D } from '../utils/perlin';
import { DecorationRenderer, Decoration } from '../components/decorations/DecorationRenderer';
import { DecorationManager } from '../components/decorations/DecorationManager';
import { FluidFishEngine, FluidFishState } from './FluidFishEngine';
import { PerformanceManager } from './PerformanceManager';
import { StaticLayerCache } from './StaticLayerCache';
import { WaterBackgroundRenderer } from './renderers/WaterBackgroundRenderer';
import { LilyPadRenderer, LilyPad } from './renderers/LilyPadRenderer';
import { PondFloorRenderer, PondFloorElement } from './renderers/PondFloorRenderer';
import { PlantRenderer, Plant } from './renderers/PlantRenderer';
import { RippleRenderer, Ripple, ZenPopEffect } from './renderers/RippleRenderer';
import { ParallaxGardenRenderer, ParallaxLayer } from './renderers/ParallaxGardenRenderer';
import { OrbRenderer, Orb } from './renderers/OrbRenderer';


export interface TurbulenceParticle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  layer: number;
  color?: string;
}

export interface GameEngineCallbacks {
  onScoreUpdate: (points: number) => void;
  onLifeLost: () => void;
  onAchievement: (achievement: string) => void;
  onLevelUp: (level: number) => void;
}

export interface GameStateUpdate {
  score: number;
  level: number;
  lives: number;
  koiSize: number;
  koiSpeed: number;
  koiColor: string;
  isPlaying: boolean;
  activePowerUps?: {
    speedBoost: boolean;
    magnetism: boolean;
    shield: boolean;
  };
  currentPond?: string;
  companionFish?: string[];
  activeDecorations?: string[];
  companionBehaviorSettings?: {
    roamRadius: number;
    personalityStrength: number;
    orbSeekingEnabled: boolean;
    ripplesEnabled: boolean;
    idleBehaviorEnabled: boolean;
  };
  orbSettings?: {
    maxSimultaneousOrbs: number;
    spawnRate: number;
    zenPopAnimation: boolean;
    rippleOnCollection: boolean;
  };
  joystick?: { x: number; y: number; active: boolean };
  equippedPattern?: string;
  speedUpgradeTier?: number;
  isGlowActive?: boolean;
}

// Enhanced fish personality definitions with MORE distinct behaviors
const FISH_PERSONALITIES = {
  '#ff6b35': { // Classic Orange - Friendly
    name: 'Friendly',
    eagerness: 1,
    fatigueRate: 0.25,
    restTime: 0,
    curiosity: 0.5,
    spinChance: 0,
    investigateRadius: 500,
    hesitationTime: 0,
    exploreChance: 0.05,
    randomMoveChance: 0.1,
    behaviorDescription: 'Energetic and highly responsive',
    followDistance:  Math.random()*20,
    followDelay: 0.1,
    roamDistance: 80,
    roamSpeed: 0.3,
    orbSeekChance: 0.4,
    specialBehavior: 'none'
  },
  '#4169e1': { // Royal Blue - Calm
    name: 'Calm',
    eagerness: Math.random()*0.5+0.5,
    fatigueRate: 0.05,
    restTime: 4000,
    curiosity: 0.02,
    spinChance: 0,
    investigateRadius: 100,
    hesitationTime: 800,
    exploreChance: 0.05,
    randomMoveChance: 0.03,
    behaviorDescription: 'Very slow and graceful',
    followDistance:  90,
    followDelay: 0.4,
    roamDistance: 450,
    roamSpeed: 0.3,
    orbSeekChance: 0.15,
    specialBehavior: 'hesitation'
  },
  '#ffd700': { // Golden - Curious (Premium Fast)
    name: 'Curious',
    eagerness: Math.random()*1+1,
    fatigueRate: 0.03,
    restTime: 150,
    curiosity: 0.6,
    spinChance: 0,
    investigateRadius: 200,
    hesitationTime: 0,
    exploreChance: 0.4,
    randomMoveChance: 0.02,
    behaviorDescription: 'Premium fast explorer',
    followDistance:  45,
    followDelay: 0,
    roamDistance: 1400,
    roamSpeed: 0.05,
    orbSeekChance: 0.7,
    specialBehavior: 'orb_seeking'
  },
  '#50c878': { // Emerald - Peaceful
    name: 'Peaceful',
    eagerness: Math.random()*0.7+0.8,
    fatigueRate: 0.02,
    restTime: 5000,
    curiosity: 0.5,
    spinChance: 0,
    investigateRadius: 40,
    hesitationTime: 0,
    exploreChance: 0.06,
    randomMoveChance: 0.001,
    behaviorDescription: 'Extremely slow and serene',
    followDistance:  150,
    followDelay: 0.5,
    roamDistance: 40,
    roamSpeed: 0.2,
    orbSeekChance: 0.1,
    specialBehavior: 'none'
  },
  '#8a2be2': { // Purple - Playful (Enhanced with spins and wiggles)
    name: 'Playful',
    eagerness: Math.random()*0.5+1,
    fatigueRate: 0.2,
    restTime: 2500,
    curiosity: 0.9,
    spinChance: 0.3,
    investigateRadius: 200,
    hesitationTime: 0,
    exploreChance: 0.015,
    randomMoveChance: 0.02,
    behaviorDescription: 'Playful with spins and wiggles',
    followDistance:  80,
    followDelay: 0.01,
    roamDistance: 700,
    roamSpeed: 0.5,
    orbSeekChance: 0.3,
    specialBehavior: 'playful_spins'
  },
  '#ff69b4': { // Pink - Shy (Hides under lily pads)
    name: 'Shy',
    eagerness: Math.random()*0.4+0.6,
    fatigueRate: 0.15,
    restTime: 3800,
    curiosity: 0.85,
    spinChance: 0,
    investigateRadius: 700,
    hesitationTime: 1,
    exploreChance: 0.04,
    randomMoveChance: 0.01,
    behaviorDescription: 'Hesitant and seeks lily pad shelter',
    followDistance:  100,
    followDelay: 0.5,
    roamDistance: 6000,
    roamSpeed: 0.4,
    orbSeekChance: 0.2,
    specialBehavior: 'lily_pad_hiding'
  },
  '#c0c0c0': { // Silver - Wise (Independent orb seeker)
    name: 'Wise',
    eagerness: Math.random()*0.8+0.6,
    fatigueRate: 0.1,
    restTime: 350,
    curiosity: 0.9,
    spinChance: 0,
    investigateRadius: 500,
    hesitationTime: 0,
    exploreChance: 0.03,
    randomMoveChance: 0.2,
    behaviorDescription: 'Independent orb seeker',
    followDistance: Math.random() * 90,
    followDelay: 0.35,
    roamDistance: 1000,
    roamSpeed: 0.4,
    orbSeekChance: 0.5,
    specialBehavior: 'independent_orb_seeking'
  }
};

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: GameEngineCallbacks;
  private animationId: number | null = null;
  private isRunning = false;
  private time = 0;
  private lastFrameTime: number | null = null;
  private frameTime: number = 0; // Cached current frame time
  private timeScale = 1;
  private currentPond = 'tranquil';
  private lastCompanionFishHash: string = ''; // Cache for companion comparison
  // Inside GameEngine class
public getCtx(): CanvasRenderingContext2D {
  return this.ctx;
}

public getKoi() {
  return this.koi;
}

public getCompanionFish() {
  return this.companionFish;
}

public getBackgroundFish() {
  return this.backgroundFish;
}

public getOrbs() {
  return this.orbs;
}

  public renderFluidFish(state: FluidFishState, opacity: number = 1.0): void {
  this.drawFluidFish(state, opacity);
}

public renderLilyPads(layer: number): void {
  this.drawLilyPads(layer);
}

public renderRipples(): void {
  this.drawRipples();
}

  
  // Performance optimization systems
  private performanceManager: PerformanceManager | null = null;
  private staticLayerCache: StaticLayerCache = new StaticLayerCache();
  private fluidFishEngine: FluidFishEngine = new FluidFishEngine();
  
  // Camera system for open pond experience
  private camera = {
    x: 0,
    y: 0,
    smoothing: 0.05,  // How smoothly camera follows (lower = smoother)
  };
  
  // World dimensions (much larger than canvas)
  private worldWidth = 2000;  // 3x larger than typical canvas
  private worldHeight = 1100; // 3x larger than typical canvas
  
  // User input tracking for companion behavior
  private lastUserInputTime = 0;
  private userInputCooldown = 3000; // 3 seconds before companions resume roaming
  private isUserIdle = true;

  // Fish-specific growth data - PERSISTENT ACROSS SWITCHES
  private fishGrowthData: Record<string, {
    size: number;
    experience: number;
    level: number;
  }> = {};

  // Enhanced fish behavior tracking
  private fishState = {
    fatigue: 0,
    maxFatigue: 100,
    isResting: false,
    restStartTime: 0,
    lastMoveTime: 0,
    rapidMovementCount: 0,
    circlingDetection: [] as Array<{x: number, y: number, time: number}>,
    personalityMultiplier: 1,
    isSpinning: false,
    spinStartTime: 0,
    spinDuration: 5000,
    isInvestigating: false,
    investigateTarget: { x: 0, y: 0 },
    investigateStartTime: 0,
    hesitationStartTime: 0,
    isHesitating: false,
    lastTargetChange: 0,
    owned: false,
    lastMovementTime: 0,
    movementSpeed: 0
  };

  private koi = {
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    velocityX: 0,
    velocityY: 0,
    size: 10,
    speed: 5,
    color: '#ff6b35',
    angle: 0,
    bodyWave: 0,
    tailWave: 0,
    shimmer: 0,
    waveOffset: Math.random() * Math.PI * 2,
    shimmerOffset: Math.random() * Math.PI * 2,
    waveSpeed: 0.002 + Math.random() * 0.0015,
    shimmerSpeed: 0.004 + Math.random() * 0.002,
    fluidState: null as FluidFishState | null
  };

  // Enhanced companion fish with personality-specific behaviors
  private companionFish: Array<{
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    velocityX: number;
    velocityY: number;
    size: number;
    color: string;
    angle: number;
    speed: number;
    bodyWave: number;
    shimmer: number;
    followDelay: number;
    followDistance: number;
    personality: any;
    lastMainFishPos: Array<{x: number, y: number, time: number}>;
    orbTarget: {x: number, y: number} | null;
    idleTarget: {x: number, y: number} | null;
    idleTimer: number;
    roamCenter: {x: number, y: number};
    hesitationTimer: number;
    isHesitating: boolean;
    // New personality-specific behavior states
    spinTimer: number;
    isSpinning: boolean;
    wiggleTimer: number;
    seekingLilyPad: boolean;
    lilyPadTarget: {x: number, y: number} | null;
    lastRippleTime: number;
    independentOrbTimer: number;
    // Procedural animation properties
    waveOffset: number;
    shimmerOffset: number;
    waveSpeed: number;
    shimmerSpeed: number;
    // Fluid fish properties
    fluidState: FluidFishState | null;
    // Animation properties for spawning
    isNewSpawn?: boolean;
    spawnAnimation?: {
      startTime: number;
      duration: number;
      originalTargetX: number;
      originalTargetY: number;
    } | null;
  }> = [];

  private backgroundFish: Array<{
    x: number;
    y: number;
    targetX: number;
    targetY: number;
    velocityX: number;
    velocityY: number;
    size: number;
    color: string;
    angle: number;
    speed: number;
    bodyWave: number;
    changeDirectionTimer: number;
    shimmer: number;
    // Procedural animation properties
    waveOffset: number;
    shimmerOffset: number;
    waveSpeed: number;
    shimmerSpeed: number;
    // Fluid fish properties
    fluidState: FluidFishState | null;
  }> = [];

  private orbs: Array<{
    x: number;
    y: number;
    size: number;
    color: string;
    pulse: number;
    glow: number;
    velocityX?: number;
    velocityY?: number;

  baseHue: number;          // NEW — starting hue for bioluminescence
  shimmerOffset: number; 
  }> = [];

  // Enhanced lily pads with interaction tracking and visual variants
  private lilyPads: Array<{
    x: number;
    y: number;
    baseX: number;
    baseY: number;
    size: number;
    shape: 'oval' | 'round' | 'leaf' | 'heart';
    rotation: number;
    sway: number;
    swaySpeed: number;
    displacement: {x: number, y: number};
    displacementDecay: number;
    lastInteraction: number;
    flowerType: 'none' | 'single' | 'double';
    flowerColor: string;
    naturalSway: number;
    naturalSwaySpeed: number;
    layer:number;
  }> = [];

  // Natural depth elements for enhanced pond floor
  private pondFloor: Array<{
    x: number;
    y: number;
    type: 'rock' | 'pebble' | 'sand_patch' | 'moss' | 'silt' | 'driftwood' | 'shell';
    size: number;
    color: string;
    opacity: number;
    depth: number;
    rotation: number;
    texture: number;
    shimmer: number;
    organicShape: Array<{x: number, y: number}>;
  }> = [];

// Parallax plant garden system
  private parallaxLayers: Array<{
    depth: number; // 0-5, where 0 is closest (fastest movement)
    speed: number; // Movement speed multiplier
    scale: number; // Visual scale for depth effect
    blur: number; // Blur amount for depth of field
    brightness: number; // Brightness adjustment for distance
    plants: Array<{
      x: number;
      y: number;
      type: 'flower' | 'grass' | 'leaf' | 'long-grass';
      variant: number; // 1-3 for flowers, determines specific flower type
      size: number;
      rotation: number;
      animationOffset: number; // Stagger animations
      glowIntensity: number;
      swayOffset: number;
      bloomDelay: number;
      color: string;
      naturalSway: number;
    }>;
    offset: { x: number; y: number }; // Current parallax offset
  }> = [];

  // Pointer tracking for enhanced parallax
  private pointerState = {
    x: 0,
    y: 0,
    lastX: 0,
    lastY: 0,
    isActive: false,
    smoothingFactor: 0.1
  };

  private joystick = { x: 0, y: 0, active: false };

  // Parallax system state
  private parallaxState = {
    scrollOffset: 0,
    enabled: true,
    lastScrollTime: 0,
    gyroscopeEnabled: false,
    deviceOrientation: { alpha: 0, beta: 0, gamma: 0 }
  };

  
  private plants: Array<{
    x: number;
    y: number;
    height: number;
    segments: Array<{ x: number; y: number; sway: number }>;
    swaySpeed: number;
    color: string;
  }> = [];

  private ripples: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
    growth: number;
  }> = [];

  private turbulenceParticles: TurbulenceParticle[] = [];
  private prevTailPositions: Map<number, { x: number; y: number }> = new Map();
  private turbulenceParticleCounter = 0;

  // Fish layer spiraling state for weaving around parallax trees
  private fishLayerState: Map<string, {
    currentLayer: 3 | 4; // Fish renders at layer 3 (front) or 4 (behind)
    readyToToggle: boolean;
    lastTreeEdgeX: number;
  }> = new Map();
  
  // Tree boundaries for parallax layer 3 (manually defined for spiraling effect)
  private readonly TREE_EDGE_X = 1200; // Main tree position in world coordinates
  private readonly TREE_CLEARANCE = 150; // Distance fish must travel past tree to toggle
  private readonly SAFE_TOGGLE_DISTANCE = 200; // Distance needed before allowing next toggle

  private lightRays: Array<{
    x: number;
    y: number;
    angle: number;
    length: number;
    alpha: number;
    shimmer: number;
  }> = [];

  // Zen pop effects for orb collection
  private zenPopEffects: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
    growth: number;
    lifetime: number;
  }> = [];

  private gameState: GameStateUpdate = {
    score: 0,
    level: 1,
    lives: 3,
    koiSize: 20,
    koiSpeed: 0.3,
    koiColor: '#ff6b35',
    isPlaying: false,
    activePowerUps: {
      speedBoost: false,
      magnetism: false,
      shield: false,
    },
    currentPond: 'tranquil',
    companionFish: [],
    companionBehaviorSettings: {
      roamRadius: 150,
      personalityStrength: 1.2,
      orbSeekingEnabled: true,
      ripplesEnabled: true,
      idleBehaviorEnabled: true
    },
    orbSettings: {
      maxSimultaneousOrbs: 611, // Restored to original value
      spawnRate: 0.8,
      zenPopAnimation: true,
      rippleOnCollection: true
    }
  };

  // Decoration management system
  private decorationManager: DecorationManager;

  constructor(canvas: HTMLCanvasElement, callbacks: GameEngineCallbacks, performanceManager?: PerformanceManager) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context from canvas');
    }
    this.ctx = ctx;

    // Initialize performance manager if provided
    if (performanceManager) {
      this.performanceManager = performanceManager;
      console.log('🚀 GameEngine: Performance optimization enabled for 4K displays');
    }

    // Initialize decoration system
    this.decorationManager = new DecorationManager(canvas.width, canvas.height);
    this.decorationManager.loadFromStorage('zenKoiDecorationPlacements');

    this.initializeGame();
    this.setupEventListeners();
    console.log('GameEngine initialized successfully');
  }

  private initializeGame() {
    // Set initial koi position to center of WORLD (not just canvas)
    this.koi.x = this.worldWidth / 2;
    this.koi.y = this.worldHeight / 2;
    this.koi.targetX = this.koi.x;
    this.koi.targetY = this.koi.y;
    
    // Initialize camera to follow the koi
    this.camera.x = this.koi.x - this.canvas.width / 2;
    this.camera.y = this.koi.y - this.canvas.height / 2;
    
    // Initialize fluid fish state for main koi
    this.koi.fluidState = FluidFishEngine.createFishState(this.koi.x, this.koi.y, this.koi.size, this.koi.color);
    
    // Generate initial environment
    this.generateOrbs();
    this.generateBackgroundFish();
    this.generateLilyPads();
    this.generatePlants();
    this.generateLightRays();
     // Parallax garden will be generated in generateParallaxLayers
    this.generatePondFloor();
    console.log('Game initialized - Koi position:', this.koi.x, this.koi.y);
  }

  private initializeFishGrowthData(color: string) {
    if (!this.fishGrowthData[color]) {
      this.fishGrowthData[color] = {
        size: 10, // Base size
        experience: 0,
        level: 1
      };
    }
  }

  private getCurrentFishSize(): number {
    const growth = this.fishGrowthData[this.koi.color];
    return growth ? growth.size : this.koi.size;
  }

  private updateFishGrowth(experienceGain: number) {
    this.initializeFishGrowthData(this.koi.color);
    const growth = this.fishGrowthData[this.koi.color];
    
    growth.experience += experienceGain;
    const newLevel = Math.floor(growth.experience / 100) + 1;
    
    if (newLevel > growth.level) {
      growth.level = newLevel;
      growth.size = 10 + (newLevel - 1) * 0.2; // Grow by 2 pixels per level
      this.callbacks.onLevelUp(newLevel);
    }
    
    this.koi.size = growth.size;
  }

  // Apply color variations to ALL fish including main koi
  private applyFishColorVariation(baseColor: string, fishType: 'main' | 'companion' | 'background', uniqueId: string): string {
    // Main fish gets subtle variation, companions get more variation
    const variationIntensity = fishType === 'main' ? 0.3 : (fishType === 'companion' ? 0.8 : 0.5);
    
    // Create deterministic but unique variations
    const hash = uniqueId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const hueShift = ((hash % 30) - 15) * variationIntensity; // ±15° hue variation scaled by intensity
    const brightnessShift = (((hash >> 8) % 20) - 10) * variationIntensity; // ±10% brightness variation scaled
    
    // Convert hex to HSL, apply variations, convert back
    const hex = baseColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;
    
    let h = 0;
    if (diff !== 0) {
      if (max === r) h = ((g - b) / diff) % 6;
      else if (max === g) h = (b - r) / diff + 2;
      else h = (r - g) / diff + 4;
    }
    h = (h * 60 + hueShift + 360) % 360;
    
    const l = (max + min) / 2;
    const s = diff === 0 ? 0 : diff / (1 - Math.abs(2 * l - 1));
    
    const adjustedL = Math.max(0.1, Math.min(0.9, l + brightnessShift / 100));
    
    // Convert HSL back to hex
    const c = (1 - Math.abs(2 * adjustedL - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = adjustedL - c / 2;
    
    let rNew = 0, gNew = 0, bNew = 0;
    if (h >= 0 && h < 60) {
      rNew = c; gNew = x; bNew = 0;
    } else if (h >= 60 && h < 120) {
      rNew = x; gNew = c; bNew = 0;
    } else if (h >= 120 && h < 180) {
      rNew = 0; gNew = c; bNew = x;
    } else if (h >= 180 && h < 240) {
      rNew = 0; gNew = x; bNew = c;
    } else if (h >= 240 && h < 300) {
      rNew = x; gNew = 0; bNew = c;
    } else {
      rNew = c; gNew = 0; bNew = x;
    }
    
    const rFinal = Math.round((rNew + m) * 255);
    const gFinal = Math.round((gNew + m) * 255);
    const bFinal = Math.round((bNew + m) * 255);
    
    return `#${((rFinal << 16) | (gFinal << 8) | bFinal).toString(16).padStart(6, '0')}`;
  }

  private getBaseFishType(color: string): string {
    // Base fish type colors that correspond to personalities
    const baseTypes = ['#ff6b35', '#4169e1', '#ffd700', '#50c878', '#8a2be2', '#ff69b4', '#c0c0c0'];
    
    // If it's already a base type, return it
    if (baseTypes.includes(color)) {
      return color;
    }
    
    // Map known palette name patterns to base types
    const paletteToBase: Record<string, string> = {
      'Classic Orange': '#ff6b35',
      'Royal Blue': '#4169e1', 
      'Golden': '#ffd700',
      'Emerald': '#50c878',
      'Purple Majesty': '#8a2be2',
      'Sunset Pink': '#ff69b4',
      'Mystical Silver': '#c0c0c0'
    };
    
    // For palette colors, we need to determine which base type they belong to
    // This is a simple heuristic based on color similarity
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // Determine base type by color characteristics
    if (r > g && r > b && (r - g) > 30) {
      // Red-dominant colors -> Orange or Pink
      return g > 100 ? '#ff6b35' : '#ff69b4'; // Orange if green component high, else pink
    } else if (b > r && b > g) {
      // Blue-dominant colors
      return '#4169e1'; // Royal Blue
    } else if (r > 200 && g > 200 && b < 100) {
      // Yellow-dominant colors
      return '#ffd700'; // Golden
    } else if (g > r && g > b) {
      // Green-dominant colors
      return '#50c878'; // Emerald
    } else if (r > 100 && b > 100 && g < r && g < b) {
      // Purple colors
      return '#8a2be2'; // Purple
    } else if (Math.abs(r - g) < 30 && Math.abs(g - b) < 30 && Math.abs(r - b) < 30) {
      // Gray/silver colors
      return '#c0c0c0'; // Silver
    }
    
    // Default fallback
    return '#ff6b35';
  }

  private generateCompanionFish() {
    console.log('GameEngine: generateCompanionFish called with:', this.gameState.companionFish);
    this.companionFish = [];
    
    if (!this.gameState.companionFish) {
      console.log('GameEngine: No companion fish in game state');
      return;
    }

    const validCompanions = this.gameState.companionFish;
    console.log('GameEngine: Processing', validCompanions.length, 'companion fish');

    validCompanions.forEach((companionColor, index) => {
      this.createCompanionFish(companionColor, index, validCompanions.length, false);
    });
    
    console.log(`GameEngine: Total companion fish created: ${this.companionFish.length}`);
  }

  private createCompanionFish(companionColor: string, index: number, totalCompanions: number, withAnimation: boolean = false) {
    // Determine base type → personality
    const baseType = this.getBaseFishType(companionColor);
    const personality = FISH_PERSONALITIES[baseType as keyof typeof FISH_PERSONALITIES];

    if (!personality) {
      console.log(`GameEngine: No personality found for base type ${baseType} (from color ${companionColor})`);
      return;
    }

    // Preserve growth data (size) for base type
    this.initializeFishGrowthData(baseType);
    const companionSize = this.fishGrowthData[baseType].size;

    let x, y;
    
    if (withAnimation) {
      // Spawn from side of screen for animated entry
      const spawnSide = Math.random() < 0.5 ? 'left' : 'right';
      if (spawnSide === 'left') {
        x = this.camera.x - 100; // Off screen left
      } else {
        x = this.camera.x + this.canvas.width + 100; // Off screen right
      }
      y = this.koi.y + (Math.random() - 0.5) * 200; // Near main fish Y position
    } else {
      // Default orbital placement
      const angle = (index / totalCompanions) * Math.PI * 2;
      const distance = personality.followDistance;
      x = this.koi.x + Math.cos(angle) * distance;
      y = this.koi.y + Math.sin(angle) * distance;
    }

    // Create companion fish object
    const companion = {
      x,
      y,
      targetX: this.koi.x,
      targetY: this.koi.y,
      velocityX: 0,
      velocityY: 0,
      size: companionSize,
      color: companionColor,
      angle: 0,
      speed: 0.2 * personality.eagerness,
      bodyWave: Math.random() * Math.PI * 2,
      shimmer: Math.random() * Math.PI * 2,
      followDelay: personality.followDelay,
      followDistance: personality.followDistance,
      personality,
      lastMainFishPos: [],
      orbTarget: null,
      idleTarget: null,
      idleTimer: 0,
      roamCenter: { x: this.koi.x, y: this.koi.y },
      hesitationTimer: 0,
      isHesitating: false,
      // Extra personality states
      spinTimer: 0,
      isSpinning: false,
      wiggleTimer: 0,
      seekingLilyPad: false,
      lilyPadTarget: null,
      lastRippleTime: 0,
      independentOrbTimer: Math.random() * 300 + 200,
      // Procedural animation props
      waveOffset: Math.random() * Math.PI * 2,
      shimmerOffset: Math.random() * Math.PI * 2,
      waveSpeed: 0.002 + Math.random() * 0.002,
      shimmerSpeed: 0.003 + Math.random() * 0.002,
      // Animation properties
      isNewSpawn: withAnimation,
      spawnAnimation: withAnimation ? {
        startTime: Date.now(),
        duration: 2000, // 2 second entry animation
        originalTargetX: this.koi.x + Math.cos((index / totalCompanions) * Math.PI * 2) * personality.followDistance,
        originalTargetY: this.koi.y + Math.sin((index / totalCompanions) * Math.PI * 2) * personality.followDistance
      } : null,
      // Fluid fish state
      fluidState: FluidFishEngine.createFishState(x, y, companionSize, companionColor)
    };

    // Push new companion fish entity
    this.companionFish.push(companion);
    
    // Create entry ripple effect
    if (withAnimation) {
      this.ripples.push({
        x,
        y,
        radius: 0,
        alpha: 0.4,
        growth: 2.5
      });
    }
  }

  private spawnCompanionFishWithAnimation(oldCompanions: string[], newCompanions: string[]) {
    // Find new companions (those in newCompanions but not in oldCompanions)
    const newlyAdded = newCompanions.filter(color => !oldCompanions.includes(color));
    
    // Find removed companions
    const removed = oldCompanions.filter(color => !newCompanions.includes(color));
    
    if (removed.length > 0) {
      // Remove companions that are no longer in the list
      this.companionFish = this.companionFish.filter(companion => 
        newCompanions.includes(companion.color)
      );
    }
    
    if (newlyAdded.length > 0) {
      // Add new companions with animation
      const currentCompanionCount = this.companionFish.length;
      
      newlyAdded.forEach((companionColor, index) => {
        const totalIndex = currentCompanionCount + index;
        this.createCompanionFish(companionColor, totalIndex, newCompanions.length, true);
      });
    } else if (removed.length === 0 && oldCompanions.length === 0) {
      // Full generation on game start (when old list was empty)
      this.generateCompanionFish();
    }
  }

  private findNearestOrb(fishX: number, fishY: number, maxDistance: number = 120) {
    let nearest = null;
    let minDistance = maxDistance;

    this.orbs.forEach(orb => {
      const dx = orb.x - fishX;
      const dy = orb.y - fishY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < minDistance) {
        minDistance = distance;
        nearest = orb;
      }
    });

    return nearest;
  }

  private findNearestLilyPad(fishX: number, fishY: number, maxDistance: number = 500) {
    let nearest = null;
    let minDistance = maxDistance;

    this.lilyPads.forEach(pad => {
      const dx = pad.x - fishX;
      const dy = pad.y - fishY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < minDistance) {
        minDistance = distance;
        nearest = { x: pad.x, y: pad.y };
      }
    });

    return nearest;
  }

  private checkLilyPadCollisions() {
    // Check fish interactions with lily pads - different impact levels for different fish types
    const mainFish = { x: this.koi.x, y: this.koi.y, size: this.koi.size, velocityX: this.koi.velocityX, velocityY: this.koi.velocityY, type: 'main' };
    const companions = this.companionFish.map(f => ({ x: f.x, y: f.y, size: f.size, velocityX: f.velocityX, velocityY: f.velocityY, type: 'companion' }));
    const backgroundFish = this.backgroundFish.map(f => ({ x: f.x, y: f.y, size: f.size, velocityX: f.velocityX, velocityY: f.velocityY, type: 'background' }));
    
    const allFish = [mainFish, ...companions, ...backgroundFish];

    this.lilyPads.forEach(pad => {
      allFish.forEach(fish => {
        const dx = fish.x - pad.x;
        const dy = fish.y - pad.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // If fish is close enough to lily pad
        if (distance < (fish.size + pad.size) * 0.8) {
          const currentTime = Date.now();
          
          // Different impact levels based on fish type
          let impactMultiplier = 1.0;
          if (fish.type === 'companion') {
            impactMultiplier = 0.4; // Companions have less impact
          } else if (fish.type === 'background') {
            impactMultiplier = 0.1; // Background fish have minimal impact
          }
          
          const velocity = Math.sqrt(fish.velocityX * fish.velocityX + fish.velocityY * fish.velocityY);
          const impactForce = velocity * fish.size * 0.6 * impactMultiplier;
          
          // Reduced threshold for easier lily pad response
          if (impactForce > 0.01 || velocity > 0.5) {
            // Increased displacement limits for more visible movement
            const maxDisplacement = 2.0;
            const newDisplacementX = fish.velocityX * impactForce * 1.5;
            const newDisplacementY = fish.velocityY * impactForce * 1.5;
            
            pad.displacement.x += Math.max(-maxDisplacement, Math.min(maxDisplacement, newDisplacementX));
            pad.displacement.y += Math.max(-maxDisplacement, Math.min(maxDisplacement, newDisplacementY));
            pad.lastInteraction = currentTime;
            
            // Create ripple at lily pad
          //this.createRipple(pad.x, pad.y);
          }
        }
      });
    });
  }

  private setupEventListeners() {
    const handlePointerEvent = (e: MouseEvent | TouchEvent) => {
      if (!this.isRunning) return;
      
      e.preventDefault();
      const rect = this.canvas.getBoundingClientRect();
      let clientX, clientY;

      if (e instanceof TouchEvent && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      } else if (e instanceof MouseEvent) {
        clientX = e.clientX;
        clientY = e.clientY;
      } else {
        return;
      }

      const newTargetX = (clientX - rect.left) + this.camera.x;
      const newTargetY = (clientY - rect.top) + this.camera.y;
      
      const currentTime = Date.now();
      
      // Mark user input time for companion behavior
      this.lastUserInputTime = currentTime;
      
      const personality = FISH_PERSONALITIES[this.koi.color as keyof typeof FISH_PERSONALITIES];

      // Shy fish hesitation behavior
      if (personality?.name === 'Shy' && currentTime - this.fishState.lastTargetChange < personality.hesitationTime) {
        if (!this.fishState.isHesitating) {
          this.fishState.isHesitating = true;
          this.fishState.hesitationStartTime = currentTime;
        }
        return;
      }

      // Smart fish behavior - detect rapid movements
      const distance = Math.sqrt(
        Math.pow(newTargetX - this.koi.targetX, 2) + 
        Math.pow(newTargetY - this.koi.targetY, 2)
      );

      // Check for rapid movement
      if (currentTime - this.fishState.lastMoveTime < 100 && distance > 100) {
        this.fishState.rapidMovementCount++;
        if (this.fishState.rapidMovementCount > 3) {
          this.fishState.fatigue += 15;
        }
      } else {
        this.fishState.rapidMovementCount = Math.max(0, this.fishState.rapidMovementCount - 1);
      }

      this.fishState.lastMoveTime = currentTime;
      this.fishState.lastTargetChange = currentTime;
      this.fishState.isHesitating = false;

      // Only update target if fish isn't too fatigued or resting
      if (!this.fishState.isResting && this.fishState.fatigue < this.fishState.maxFatigue) {
        this.koi.targetX = newTargetX;
        this.koi.targetY = newTargetY;
        
        // Create ripple effect at touch/click point
        this.createRipple(newTargetX, newTargetY);
      }
    };

    this.canvas.addEventListener('mousedown', handlePointerEvent);
    this.canvas.addEventListener('mousemove', handlePointerEvent);
    this.canvas.addEventListener('touchstart', handlePointerEvent);
    this.canvas.addEventListener('touchmove', handlePointerEvent);
  }

 private generateOrbs() {
  // Reduced orb count for performance
  const maxOrbs = Math.min(this.gameState.orbSettings?.maxSimultaneousOrbs || 50, 30);
  const targetCount = Math.min(maxOrbs, Math.max(35, Math.floor(this.worldWidth / 40)));

  while (this.orbs.length < targetCount) {
    const baseHue = Math.random() * 60 + 180; // starting hue
    this.orbs.push({
      x: 20 + Math.random() * (this.worldWidth - 40),
      y: 20 + Math.random() * (this.worldHeight - 60),
      size: 8 + Math.random() * 12,
      baseHue: Math.floor(Math.random() * 360), // give each orb a starting hue

      color: `hsl(${baseHue}, 70%, 60%)`,
      pulse: Math.random() * Math.PI * 2,
      glow: Math.random() * Math.PI * 2,
      shimmerOffset: Math.random() * 1000, // unique phase for smooth desync
      velocityX: 0,
      velocityY: 0
    });
  }
}


  private generateBackgroundFish() {
    // Reduced background fish count for performance
    const fishCount = Math.min(1, Math.max(1, Math.floor(this.worldWidth / 300)));
    const colors = ['#4A90E2', '#7ED321', '#F5A623', '#BD10E0'];
    
    for (let i = 0; i < fishCount; i++) {
      this.backgroundFish.push({
        x: Math.random() * this.worldWidth,
        y: Math.random() * this.worldHeight,
        targetX: Math.random() * this.worldWidth,
        targetY: Math.random() * this.worldHeight,
        velocityX: 0,
        velocityY: 0,
        size: 5 + Math.random() * 125, // Reduced size variance
        color: colors[i % colors.length],
        angle: 0,
        speed: 0.008 + Math.random() * 0.009,
        bodyWave: Math.random() * Math.PI * 2,
        changeDirectionTimer: Math.random() * 400 + 300,
        shimmer: Math.random() * Math.PI * 2,
        // Procedural animation properties
        waveOffset: Math.random() * Math.PI * 2,
        shimmerOffset: Math.random() * Math.PI * 2,
        waveSpeed: 0.002 + Math.random() * 0.002,
        shimmerSpeed: 0.003 + Math.random() * 0.002,
        // Fluid fish properties
        fluidState: FluidFishEngine.createFishState(
          Math.random() * this.worldWidth,
          Math.random() * this.worldHeight,
          5 + Math.random() * 40,
          colors[i % colors.length]
        )
      });
    }
  }

  private generateLilyPads() {
    // Optimized lily pad count for performance
    const padCount = Math.min(1000, Math.max(8, Math.floor(this.worldWidth / 50)));
    for (let i = 0; i < padCount; i++) {
      const x = Math.random() * this.worldWidth;
      const y = Math.random() * this.worldHeight;
      
      // Determine flower type randomly
      const flowerRandom = Math.random();
      let flowerType: 'none' | 'single' | 'double';
      if (flowerRandom < 0.4) flowerType = 'none';
      else if (flowerRandom < 0.8) flowerType = 'single';
      else flowerType = 'double';
      
      const flowerColors = ['#FF69B4', '#FF1493', '#FFB6C1', '#FFC0CB'];
      const padShapes = ['oval', 'round', 'leaf', 'heart'] as const;
      const layer = Math.floor(Math.random() * 3); // 0 = back, 1 = mid, 2 = front
      this.lilyPads.push({
        x: x,
        y: y,
        baseX: x,
        baseY: y,
        size: 40 + Math.random() * 106,
        shape: padShapes[Math.floor(Math.random() * padShapes.length)],
        rotation: Math.random() * Math.PI * 2,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.02 + Math.random() * 0.03, // Increased sway speed
        displacement: { x: 0, y: 0 },
        displacementDecay: 0.95,
        lastInteraction: 0,
        flowerType,
        flowerColor: flowerColors[Math.floor(Math.random() * flowerColors.length)],
        naturalSway: Math.random() * Math.PI * 2,
        naturalSwaySpeed: 0.01 + Math.random() * 0.02,
        layer : Math.floor(Math.random() * 3) // 0 = back, 1 = mid, 2 = front
      });
    }
  }

  // Remove old lily spawning - lilies are now persistent in world coordinates

  private generatePlants() {
    const plantCount = Math.min(2028, Math.max(10, Math.floor(this.worldWidth / 120)));
    for (let i = 0; i < plantCount; i++) {
      const segments = [];
      const baseX = Math.random() * this.worldWidth;
      const baseY = this.worldHeight - 1;
      const height = 25 + Math.random() * 600;
      
      for (let j = 0; j < 20; j++) {
        segments.push({
          x: baseX + Math.sin(j * 0.4) * (j * 1.5),
          y: baseY - (j * height / 6),
          sway: Math.random() * Math.PI * 2
        });
      }

      this.plants.push({
        x: baseX,
        y: baseY,
        height,
        segments,
        swaySpeed: 0.008 + Math.random() * 0.15,
        color: `hsl(${115 + Math.random() * 35}, 55%, ${25 + Math.random() * 20}%)`
      });
    }
  }

  private generateLightRays() {
    const rayCount = Math.min(20, Math.max(10, Math.floor(this.worldWidth / 100)));
    for (let i = 0; i < rayCount; i++) {
      this.lightRays.push({
        x: Math.random() * this.worldWidth,
        y: -50,
        angle: (Math.PI / 2) + (Math.random() - 0.5) * 0.4,
        length: 120 + Math.random() * 180,
        alpha: 0.08 + Math.random() * 0.15,
        shimmer: Math.random() * Math.PI * 2
      });
    }
  }

  private generatePondFloor() {
    const elementCount = Math.floor((this.worldWidth * this.worldHeight) / 8000);
    
    for (let i = 0; i < elementCount; i++) {
      const type = this.getRandomFloorType();
      const x = Math.random() * this.worldWidth;
      const y = Math.random() * this.worldHeight;
      const depth = Math.random();
      
      this.pondFloor.push({
        x,
        y,
        type,
        size: this.getFloorElementSize(type),
        color: this.getFloorElementColor(type, depth),
        opacity: this.getFloorElementOpacity(type, depth),
        depth,
        rotation: Math.random() * Math.PI * 2,
        texture: Math.random(),
        shimmer: Math.random() * Math.PI * 2,
        organicShape: this.generateOrganicShape(type)
      });
    }
  }

  private getRandomFloorType(): 'rock' | 'pebble' | 'sand_patch' | 'moss' | 'silt' | 'driftwood' | 'shell' {
    const types = ['rock', 'pebble', 'sand_patch', 'moss', 'silt', 'driftwood', 'shell'] as const;
    const weights = [15, 25, 20, 12, 15, 8, 5]; // Weighted distribution
    
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    let random = Math.random() * totalWeight;
    
    for (let i = 0; i < types.length; i++) {
      random -= weights[i];
      if (random <= 0) return types[i];
    }
    return 'pebble';
  }

  private getFloorElementSize(type: string): number {
    switch (type) {
      case 'rock': return 8 + Math.random() * 25;
      case 'pebble': return 3 + Math.random() * 8;
      case 'sand_patch': return 15 + Math.random() * 40;
      case 'moss': return 10 + Math.random() * 20;
      case 'silt': return 12 + Math.random() * 30;
      case 'driftwood': return 20 + Math.random() * 45;
      case 'shell': return 4 + Math.random() * 12;
      default: return 5;
    }
  }

  private getFloorElementColor(type: string, depth: number): string {
    const darken = Math.floor(depth * 40);
    
    switch (type) {
      case 'rock':
        return `hsl(${45 + Math.random() * 15}, ${20 + Math.random() * 15}%, ${25 - darken + Math.random() * 15}%)`;
      case 'pebble':
        return `hsl(${35 + Math.random() * 30}, ${15 + Math.random() * 20}%, ${30 - darken + Math.random() * 20}%)`;
      case 'sand_patch':
        return `hsl(${45 + Math.random() * 20}, ${25 + Math.random() * 15}%, ${45 - darken + Math.random() * 15}%)`;
      case 'moss':
        return `hsl(${90 + Math.random() * 40}, ${35 + Math.random() * 25}%, ${20 - darken + Math.random() * 15}%)`;
      case 'silt':
        return `hsl(${25 + Math.random() * 15}, ${30 + Math.random() * 15}%, ${15 - darken + Math.random() * 10}%)`;
      case 'driftwood':
        return `hsl(${30 + Math.random() * 20}, ${25 + Math.random() * 20}%, ${20 - darken + Math.random() * 15}%)`;
      case 'shell':
        return `hsl(${0 + Math.random() * 30}, ${5 + Math.random() * 15}%, ${65 - darken + Math.random() * 20}%)`;
      default:
        return `hsl(0, 0%, ${50 - darken}%)`;
    }
  }

  private getFloorElementOpacity(type: string, depth: number): number {
    const baseOpacity = {
      rock: 0.4,
      pebble: 0.35,
      sand_patch: 0.25,
      moss: 0.3,
      silt: 0.2,
      driftwood: 0.35,
      shell: 0.4
    }[type] || 0.3;
    
    return baseOpacity * (1 - depth * 0.6) + Math.random() * 0.1;
  }

  private generateOrganicShape(type: string): Array<{x: number, y: number}> {
    const points = [];
    const numPoints = type === 'sand_patch' ? 8 : type === 'moss' ? 12 : 6;
    
    for (let i = 0; i < numPoints; i++) {
      const angle = (i / numPoints) * Math.PI * 2;
      const radius = 0.7 + Math.random() * 0.6; // Organic variation
      const jitter = (Math.random() - 0.5) * 0.3; // Additional randomness
      
      points.push({
        x: Math.cos(angle) * (radius + jitter),
        y: Math.sin(angle) * (radius + jitter)
      });
    }
    
    return points;
  }
    
  // Parallax Garden System Implementation
  private initializeParallaxGarden() {
    // Create 5 parallax layers with different depths
    for (let depth = 0; depth < 5; depth++) {
      const layer = {
        depth,
        speed: this.calculateLayerSpeed(depth),
        scale: this.calculateLayerScale(depth),
        blur: this.calculateLayerBlur(depth),
        brightness: this.calculateLayerBrightness(depth),
        plants: [],
        offset: { x: 0, y: 0 }
      }; 

      // Generate plants for this layer
      this.generateLayerPlants(layer, depth);
      this.parallaxLayers.push(layer);
    } 

    // Setup parallax event listeners
    this.setupParallaxListeners();
  } 

  private calculateLayerSpeed(depth: number): number {
    // Closer layers (depth 0) move faster, further layers (depth 4) move slower
    return 1 - (depth * 0.2); // 1.0, 0.8, 0.6, 0.4, 0.2
  } 

  private calculateLayerScale(depth: number): number {
    // Closer layers are larger, further layers are smaller
    return 1.2 - (depth * 0.2); // 1.2, 1.0, 0.8, 0.6, 0.4
  } 

  private calculateLayerBlur(depth: number): number {
    // Further layers have more blur for depth of field effect
    return depth * 0.5; // 0, 0.5, 1.0, 1.5, 2.0
  } 

  private calculateLayerBrightness(depth: number): number {
    // Further layers are slightly dimmer
    return 1 - (depth * 0.1); // 1.0, 0.9, 0.8, 0.7, 0.6
  } 

  private generateLayerPlants(layer: any, depth: number) {
    const plantDensity = Math.max(1, 8 - depth * 2); // Fewer plants in background
    const plantCount = Math.floor((this.worldWidth / 20) * plantDensity); 

    const flowerColors = [
      '#65e6cc', '#40bbab', '#a7ffee', '#39c6d6', // Cyan/teal flowers
      '#159faa', '#079097', '#6bf0ff', '#23f0ff'  // Blue/aqua variants
    ]; 

    for (let i = 0; i < plantCount; i++) {
      const x = Math.random() * this.worldWidth;
      const y = this.worldHeight - 50 - Math.random() * 200; // Near pond floor
      
      // Determine plant type based on layer depth
      let plantType: 'flower' | 'grass' | 'leaf' | 'long-grass';
      const typeRandom = Math.random();
      
      if (depth <= 1) {
        // Front layers get prominent flowers
        plantType = typeRandom < 0.6 ? 'flower' : (typeRandom < 0.8 ? 'grass' : 'leaf');
      } else {
        // Back layers get more grass and leaves
        plantType = typeRandom < 0.3 ? 'flower' : (typeRandom < 0.7 ? 'grass' : 'long-grass');
      } 

      const plant = {
        x,
        y,
        type: plantType,
        variant: Math.floor(Math.random() * 3) + 1, // 1, 2, or 3
        size: (0.5 + Math.random() * 0.8) * layer.scale,
        rotation: Math.random() * Math.PI * 2,
        animationOffset: Math.random() * 4000, // Stagger animations
        glowIntensity: 0.3 + Math.random() * 0.4,
        swayOffset: Math.random() * Math.PI * 2,
        bloomDelay: Math.random() * 2000 + depth * 500,
        color: flowerColors[Math.floor(Math.random() * flowerColors.length)],
        naturalSway: Math.random() * Math.PI * 2
      }; 

      layer.plants.push(plant);
    }
  } 

  private setupParallaxListeners() {
    // Mouse/touch movement for enhanced parallax
    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      let clientX: number, clientY: number;
      
      if (e instanceof MouseEvent) {
        clientX = e.clientX;
        clientY = e.clientY;
      } else {
        const touch = e.touches[0];
        if (!touch) return;
        clientX = touch.clientX;
        clientY = touch.clientY;
      } 

      // Convert to normalized coordinates (-1 to 1)
      const rect = this.canvas.getBoundingClientRect();
      const normalizedX = (clientX - rect.left) / rect.width * 2 - 1;
      const normalizedY = (clientY - rect.top) / rect.height * 2 - 1; 

      // Smooth pointer tracking
      this.pointerState.x += (normalizedX - this.pointerState.x) * this.pointerState.smoothingFactor;
      this.pointerState.y += (normalizedY - this.pointerState.y) * this.pointerState.smoothingFactor;
      this.pointerState.isActive = true;
    }; 

    // Scroll-based parallax
    const handleScroll = () => {
      this.parallaxState.scrollOffset += 1;
      this.parallaxState.lastScrollTime = Date.now();
    }; 

    // Device orientation for mobile
    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (e) => {
        this.parallaxState.deviceOrientation = {
          alpha: e.alpha || 0,
          beta: e.beta || 0,
          gamma: e.gamma || 0
        };
        this.parallaxState.gyroscopeEnabled = true;
      });
    } 

    this.canvas.addEventListener('mousemove', handlePointerMove);
    this.canvas.addEventListener('touchmove', handlePointerMove);
    window.addEventListener('scroll', handleScroll);
  } 

  private updateParallaxLayers() {
    if (!this.parallaxState.enabled) return; 

    const time = performance.now();
    const currentTime = Date.now(); 

    // Base movement from camera/scroll
    const baseMoveX = this.camera.x * 0.1;
    const baseMoveY = this.camera.y * 0.1; 

    // Pointer-based movement (subtle)
    const pointerInfluence = this.pointerState.isActive ? 0.3 : 0;
    const pointerMoveX = this.pointerState.x * 20 * pointerInfluence;
    const pointerMoveY = this.pointerState.y * 10 * pointerInfluence; 

    // Device orientation movement (mobile)
    let orientationMoveX = 0;
    let orientationMoveY = 0;
    if (this.parallaxState.gyroscopeEnabled) {
      orientationMoveX = (this.parallaxState.deviceOrientation.gamma || 0) * 0.5;
      orientationMoveY = (this.parallaxState.deviceOrientation.beta || 0) * 0.3;
    } 

    this.parallaxLayers.forEach((layer, index) => {
      // Calculate layer-specific movement
      const layerMoveX = (baseMoveX + pointerMoveX + orientationMoveX) * layer.speed;
      const layerMoveY = (baseMoveY + pointerMoveY + orientationMoveY) * layer.speed; 

      // Smooth layer offset transitions
      layer.offset.x += (layerMoveX - layer.offset.x) * 0.1;
      layer.offset.y += (layerMoveY - layer.offset.y) * 0.1; 

      // Update plant animations within layer
      layer.plants.forEach((plant: any) => {
        // Natural swaying animation
        plant.naturalSway = Math.sin(time * 0.001 + plant.swayOffset) * 0.02;
        
        // Bloom animation for flowers
        if (plant.type === 'flower') {
          const bloomTime = time - plant.bloomDelay;
          if (bloomTime > 0) {
            plant.glowIntensity = 0.4 + Math.sin(bloomTime * 0.002) * 0.2;
          }
        }
      });
    }); 

    // Gradually reduce pointer influence when not active
    if (currentTime - this.parallaxState.lastScrollTime > 2000) {
      this.pointerState.isActive = false;
    }
  } 

  // REMOVED: Old parallax garden - now handled by ParallaxGardenRenderer

  // REMOVED: Old parallax plant - now handled by ParallaxGardenRenderer

  private drawParallaxFlower(plant: any, time: number) {
    const bloomProgress = Math.max(0, Math.min(1, (time - plant.bloomDelay) / 2000));
    const glowPulse = Math.sin(time * 0.003 + plant.animationOffset) * 0.3 + 0.7;
    
    // Draw flower stem
    this.ctx.strokeStyle = '#14757a';
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, 0);
    this.ctx.lineTo(0, -30);
    this.ctx.stroke(); 

    // Draw flower petals (based on variant)
    this.ctx.save();
    this.ctx.translate(0, -30);
    this.ctx.scale(bloomProgress, bloomProgress); 

    const petalCount = plant.variant === 1 ? 4 : plant.variant === 2 ? 6 : 8;
    const petalSize = plant.variant === 1 ? 8 : plant.variant === 2 ? 6 : 5; 

    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      
      this.ctx.save();
      this.ctx.rotate(angle);
      this.ctx.translate(0, -petalSize); 

      // Draw petal with glow
      const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, petalSize);
      gradient.addColorStop(0, plant.color);
      gradient.addColorStop(1, `${plant.color}80`);
      
      this.ctx.fillStyle = gradient;
      this.ctx.shadowBlur = 5 * plant.glowIntensity * glowPulse;
      this.ctx.shadowColor = plant.color;
      
      this.ctx.beginPath();
      this.ctx.ellipse(0, 0, petalSize * 0.8, petalSize * 1.2, 0, 0, Math.PI * 2);
      this.ctx.fill();
      
      this.ctx.restore();
    } 

    // Draw flower center
    this.ctx.shadowBlur = 8 * plant.glowIntensity * glowPulse;
    this.ctx.shadowColor = '#fffb00';
    this.ctx.fillStyle = '#fff';
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 3, 0, Math.PI * 2);
    this.ctx.fill(); 

    this.ctx.restore();
  } 

  private drawParallaxGrass(plant: any, time: number) {
    const swayIntensity = Math.sin(time * 0.002 + plant.swayOffset) * 0.1;
    
    // Draw grass blades
    const bladeCount = 3 + plant.variant;
    for (let i = 0; i < bladeCount; i++) {
      const angle = (i - bladeCount / 2) * 0.3;
      const height = 15 + Math.random() * 10;
      
      this.ctx.save();
      this.ctx.rotate(angle + swayIntensity);
      
      this.ctx.strokeStyle = plant.color;
      this.ctx.lineWidth = 1.5;
      this.ctx.lineCap = 'round';
      
      this.ctx.beginPath();
      this.ctx.moveTo(0, 0);
      this.ctx.quadraticCurveTo(
        Math.sin(swayIntensity) * 3,
        -height / 2,
        Math.sin(swayIntensity) * 2,
        -height
      );
      this.ctx.stroke();
      
      this.ctx.restore();
    }
  } 

  private drawParallaxLeaf(plant: any, time: number) {
    const flutter = Math.sin(time * 0.004 + plant.swayOffset) * 0.2;
    
    this.ctx.save();
    this.ctx.rotate(flutter);
    this.ctx.scale(1 + flutter * 0.1, 1 - flutter * 0.05);
    
    // Draw leaf shape
    this.ctx.fillStyle = plant.color;
    this.ctx.shadowBlur = 3;
    this.ctx.shadowColor = plant.color;
    
    this.ctx.beginPath();
    this.ctx.ellipse(0, -10, 8, 15, 0, 0, Math.PI * 2);
    this.ctx.fill();
    
    // Draw leaf vein
    this.ctx.strokeStyle = `${plant.color}cc`;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(0, -20);
    this.ctx.lineTo(0, 0);
    this.ctx.stroke();
    
    this.ctx.restore();
  } 

  // REMOVED: Old parallax long grass - now handled by ParallaxGardenRenderer

  // Removed parallax system for performance optimization

  // Removed all parallax drawing methods for performance optimization

 private createRipple(x: number, y: number) {
  if (!isFinite(x) || !isFinite(y)) return;

  const addRipple = (
    radius: number,
    alpha: number,
    growth: number,
    delay = 0
  ) => {
    setTimeout(() => {
      this.ripples.push({
        x,
        y,
        radius,
        alpha,
        growth,
      });
    }, delay);
  };

  // Base ripple
  addRipple(0, 0.4, 2.5);

  // Echo ripples (for zen bloom effect)
  addRipple(5, 0.2, 1.8, 150);
  addRipple(15, 0.1, 1.2, 300);
 }

  private createZenPopEffect(x: number, y: number) {
    // Create beautiful zen pop effect
    this.zenPopEffects.push({
      x,
      y,
      radius: 0,
      alpha: 0.3,
      growth: 3,
      lifetime: 60
    });
    
    // Create multiple ripples for zen effect
    this.ripples.push({
      x,
      y,
      radius: 0,
      alpha: 0.6,
      growth: 2.5
    });
    
    setTimeout(() => {
      this.ripples.push({
        x,
        y,
        radius: 5,
        alpha: 0.4,
        growth: 1.8
      });
    }, 150);
    
    setTimeout(() => {
      this.ripples.push({
        x,
        y,
        radius: 15,
        alpha: 0.2,
        growth: 1.2
      });
    }, 300);
  }

  private createCompanionRipple(companion: any) {
    const currentTime = Date.now();
    
    // Only create ripples if enough time has passed
    if (currentTime - companion.lastRippleTime < 500) return;
    
    const speed = Math.sqrt(companion.velocityX * companion.velocityX + companion.velocityY * companion.velocityY);
    
    // Create ripples based on personality and movement
    const personality = companion.personality;
    let rippleChance = 0.003;
    let rippleIntensity = 0.2;
    
    if (personality.name === 'Playful') {
      rippleChance = 0.006;
      rippleIntensity = 0.3;
    } else if (personality.name === 'Wise') {
      rippleChance = 0.002;
      rippleIntensity = 0.15;
    } else if (personality.name === 'Curious') {
      rippleChance = 0.004;
      rippleIntensity = 0.25;
    }
    
    // Only create ripples if fish is moving and randomly based on personality
    if (speed > 0.3 && Math.random() < rippleChance) {
      this.ripples.push({
        x: companion.x - companion.velocityX * 8,
        y: companion.y - companion.velocityY * 8,
        radius: 0,
        alpha: Math.min(rippleIntensity, speed * 0.1),
        growth: 1 + speed * 0.15
      });
      companion.lastRippleTime = currentTime;
    }
  }

  private createMovementRipple() {
    // Create ripples based on fish movement speed
    const currentTime = Date.now();
    const speed = Math.sqrt(this.koi.velocityX * this.koi.velocityX + this.koi.velocityY * this.koi.velocityY);
    
    // Only create ripples if fish is moving fast enough and some time has passed
    if (speed > 0.5 && currentTime - this.fishState.lastMovementTime > 200) {
      this.ripples.push({
        x: this.koi.x - this.koi.velocityX * 10,
        y: this.koi.y - this.koi.velocityY * 10,
        radius: 0,
        alpha: Math.min(0.3, speed * 0.1),
        growth: 1 + speed * 0.2
      });
      this.fishState.lastMovementTime = currentTime;
    }
  }

  private updateKoi() {
    const currentTime = Date.now();
    const personality = FISH_PERSONALITIES[this.koi.color as keyof typeof FISH_PERSONALITIES];

    // Ensure fish has growth data and apply current size
    this.initializeFishGrowthData(this.koi.color);
    this.koi.size = this.getCurrentFishSize();

    // Handle resting behavior with proper timer
    if (this.fishState.isResting) {
      const restDuration = personality?.restTime || 3000;
      if (currentTime - this.fishState.restStartTime > restDuration) {
        this.fishState.isResting = false;
        this.fishState.fatigue = Math.max(0, this.fishState.fatigue - 50);
      } else {
        // Fish moves very slowly while resting
        const time = performance.now();
        this.koi.bodyWave = Math.sin(time * this.koi.waveSpeed * 0.3 + this.koi.waveOffset) * Math.PI;
        this.koi.shimmer = Math.sin(time * this.koi.shimmerSpeed * 0.3 + this.koi.shimmerOffset);
        return;
      }
    }

    // Handle spinning behavior (MUCH more controlled)
    if (this.fishState.isSpinning) {
      if (currentTime - this.fishState.spinStartTime > this.fishState.spinDuration) {
        this.fishState.isSpinning = false;
      } else {
        this.koi.angle += 0.08;
        const time = performance.now();
        this.koi.bodyWave = Math.sin(time * this.koi.waveSpeed * 2 + this.koi.waveOffset) * Math.PI;
        this.koi.shimmer = Math.sin(time * this.koi.shimmerSpeed * 2 + this.koi.shimmerOffset);
        return;
      }
    }

    // Handle hesitation behavior
    if (this.fishState.isHesitating) {
      const hesitationDuration = personality?.hesitationTime || 0;
      if (currentTime - this.fishState.hesitationStartTime > hesitationDuration) {
        this.fishState.isHesitating = false;
      } else {
        // Fish barely moves while hesitating
        const time = performance.now();
        this.koi.bodyWave = Math.sin(time * this.koi.waveSpeed * 0.5 + this.koi.waveOffset) * Math.PI;
        this.koi.shimmer = Math.sin(time * this.koi.shimmerSpeed * 0.5 + this.koi.shimmerOffset);
        return;
      }
    }

    // Check if fish needs to rest
    if (this.fishState.fatigue >= this.fishState.maxFatigue && !this.fishState.isResting) {
      this.fishState.isResting = true;
      this.fishState.restStartTime = currentTime;
      return;
    }

    // NEW: Orb craving behavior - main fish subtly attracted to nearby orbs
    const nearestOrb = this.findNearestOrb(this.koi.x, this.koi.y, 100);
    let targetX = this.koi.targetX;
    let targetY = this.koi.targetY;
    
    if (nearestOrb && currentTime - this.fishState.lastMoveTime > 1000) {
      // Blend towards orb when no recent player input
      const orbInfluence = 0.1;
      targetX += (nearestOrb.x - this.koi.targetX) * orbInfluence;
      targetY += (nearestOrb.y - this.koi.targetY) * orbInfluence;
    }

    // Joystick influence (additional control)
    if (this.joystick.active) {
      const push = 300; // pixels
      targetX = this.koi.x + this.joystick.x * push;
      targetY = this.koi.y + this.joystick.y * push;
      this.lastUserInputTime = currentTime;
    }

    // Personality-based random behaviors (MUCH more controlled)
    if (personality) {
      // Hesitation for shy/wise fish on target changes
      if ((personality.name === 'Shy' || personality.name === 'Wise') && 
          personality.hesitationTime > 0 &&
          currentTime - this.fishState.lastTargetChange < personality.hesitationTime) {
        if (!this.fishState.isHesitating) {
          this.fishState.isHesitating = true;
          this.fishState.hesitationStartTime = currentTime;
        }
        return;
      }

      // MUCH more controlled spinning for playful fish
      if (personality.name === 'Playful' && 
          Math.random() < personality.spinChance && 
          !this.fishState.isSpinning &&
          currentTime - this.fishState.lastMoveTime > 1000) {
        this.fishState.isSpinning = true;
        this.fishState.spinStartTime = currentTime;
        this.fishState.spinDuration = 600 + Math.random() * 200;
        return;
      }

      // Curious fish explore randomly (less frequent)
      if (personality.name === 'Curious' && 
          Math.random() < personality.exploreChance &&
          currentTime - this.fishState.lastMoveTime > 3000) {
        this.koi.targetX = Math.random() * this.worldWidth;
        this.koi.targetY = Math.random() * this.worldHeight;
        this.fishState.lastTargetChange = currentTime;
      }

      // Random movements for friendly/playful fish (very occasional)
      if ((personality.name === 'Friendly' || personality.name === 'Playful') && 
          Math.random() < personality.randomMoveChance &&
          currentTime - this.fishState.lastMoveTime > 2000) {
        const randomAngle = Math.random() * Math.PI * 2;
        const randomDistance = 30 + Math.random() * 200;
        this.koi.targetX = this.koi.x + Math.cos(randomAngle) * randomDistance;
        this.koi.targetY = this.koi.y + Math.sin(randomAngle) * randomDistance;

const margin = 500; // or tweak until edges look natural

// Clamp target (destination)
//this.koi.targetX = Math.max(0, Math.min(this.worldWidth - margin, this.koi.targetX));
//this.koi.targetY = Math.max(0, Math.min(this.worldHeight - margin, this.koi.targetY));

// Clamp actual koi position (so it doesn't go through unfinished screen edges)
//this.koi.x = Math.max(margin, Math.min(this.worldWidth*0.5 - margin, this.koi.x));
//this.koi.y = Math.max(margin, Math.min(this.worldHeight*0.5 - margin, this.koi.y));
//
//this.fishState.lastTargetChange = currentTime;
        
        // Keep within bounds
        this.koi.targetX = Math.max(10, Math.min(this.worldWidth - 10, this.koi.targetX));
        this.koi.targetY = Math.max(10, Math.min(this.worldHeight - 10, this.koi.targetY));
        this.fishState.lastTargetChange = currentTime;
      }
    }

    // Gradual fatigue recovery when not being moved rapidly
    if (currentTime - this.fishState.lastMoveTime > 2000) {
      this.fishState.fatigue = Math.max(0, this.fishState.fatigue - 0.5);
    }

    // Smooth movement with personality-based responsiveness
    const dx = targetX - this.koi.x;
    const dy = targetY - this.koi.y;
    
    // Apply speed boost if active + shop speed upgrade
    let speedMultiplier = this.gameState.activePowerUps?.speedBoost ? 2 : 1;
    // Apply shop speed upgrade multiplier (1.0 to 2.0 based on tier)
    const shopSpeedMultipliers = [1.0, 1.1, 1.25, 1.5, 1.75, 2.0];
    const shopSpeedTier = (this.gameState as any).speedUpgradeTier || 0;
    speedMultiplier *= shopSpeedMultipliers[shopSpeedTier] || 1.0;
    speedMultiplier *= personality?.eagerness || 1;
    
    // Apply fatigue effect
    const fatigueMultiplier = 1 - (this.fishState.fatigue / this.fishState.maxFatigue) * 0.7;
    speedMultiplier *= fatigueMultiplier;
    
    // Apply easing for natural movement with personality - SLOWER
    const baseEasing = 0.015 * this.timeScale; // Normalize by frame time
    const personalityEasing = personality ? baseEasing * personality.eagerness : baseEasing;
    const easing = personalityEasing * speedMultiplier;
    
    this.koi.velocityX += (dx * easing - this.koi.velocityX) * (0.08 * this.timeScale); // time-normalized
    this.koi.velocityY += (dy * easing - this.koi.velocityY) * (0.08 * this.timeScale);
    
    this.koi.x += this.koi.velocityX * this.timeScale;
    this.koi.y += this.koi.velocityY * this.timeScale;
    
    // Create movement-based ripples
    this.createMovementRipple();
    
    // Update angle based on velocity direction with smoother transitions
    if (Math.abs(this.koi.velocityX) > 0.05 || Math.abs(this.koi.velocityY) > 0.05) {
      const targetAngle = Math.atan2(this.koi.velocityY, this.koi.velocityX);
      const angleDiff = targetAngle - this.koi.angle;
      const normalizedAngleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
      this.koi.angle += normalizedAngleDiff * 0.1;
    }

    // Update swimming animation with time-based procedural animation
    const time = performance.now();
    const speedMultiplier2 = personality ? (1 + personality.eagerness) * speedMultiplier : speedMultiplier;
    this.koi.bodyWave = Math.sin(time * this.koi.waveSpeed * speedMultiplier2 + this.koi.waveOffset) * Math.PI;
    this.koi.shimmer = Math.sin(time * this.koi.shimmerSpeed * speedMultiplier2 + this.koi.shimmerOffset);
  }

  private updateCompanionFish() {
    const currentTime = Date.now();
    const isUserInputActive = (currentTime - this.lastUserInputTime) < this.userInputCooldown;

    this.companionFish.forEach((companion, index) => {
      if (!companion || !companion.personality) return;
      
      // Handle spawn animation for new companions
      if (companion.spawnAnimation) {
        const elapsed = currentTime - companion.spawnAnimation.startTime;
        const progress = Math.min(elapsed / companion.spawnAnimation.duration, 1);
        
        if (progress < 1) {
          // Animate from spawn position to target position
          const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
          companion.targetX = companion.x + (companion.spawnAnimation.originalTargetX - companion.x) * easeProgress;
          companion.targetY = companion.y + (companion.spawnAnimation.originalTargetY - companion.y) * easeProgress;
          
          // Increase speed during spawn animation
          companion.speed = 0.4 * companion.personality.eagerness;
        } else {
          // Animation complete, remove animation state
          companion.spawnAnimation = null;
          companion.isNewSpawn = false;
          companion.speed = 0.2 * companion.personality.eagerness; // Reset to normal speed
        }
      }
      
      const personality = companion.personality;
      
      // PRESERVE COMPANION SIZE - Update from growth data
      this.initializeFishGrowthData(companion.color);
      companion.size = this.fishGrowthData[companion.color].size;
      
      // Store main fish position history for following behavior
      companion.lastMainFishPos.push({
        x: this.koi.x,
        y: this.koi.y,
        time: currentTime
      });

      // Keep only recent positions (based on follow delay)
      const delayMs = companion.followDelay * 100;
      const cutoffTime = currentTime - delayMs;
      companion.lastMainFishPos = companion.lastMainFishPos.filter(pos => pos.time > cutoffTime);

      let targetX, targetY;

      if (isUserInputActive) {
        // USER INPUT ACTIVE: Return to following formation
        if (companion.lastMainFishPos.length > 0) {
          const followPos = companion.lastMainFishPos[0];
          const angle = (index * (Math.PI * 2 / this.companionFish.length)) + this.time * 0.2;
          const offsetX = Math.cos(angle) * companion.followDistance;
          const offsetY = Math.sin(angle) * companion.followDistance;
          
          targetX = followPos.x + offsetX;
          targetY = followPos.y + offsetY;
        } else {
          targetX = this.koi.x;
          targetY = this.koi.y;
        }
        
        // Clear idle targets when following
        companion.idleTarget = null;
        companion.orbTarget = null;
        companion.seekingLilyPad = false;
        companion.lilyPadTarget = null;
        
      } else {
        // NO USER INPUT: Enhanced personality-based roaming
        
        // Update roam center periodically
        if (Math.random() < 0.001) {
          companion.roamCenter.x = this.koi.x;
          companion.roamCenter.y = this.koi.y;
        }

        // Personality-specific behaviors during idle time
        if (personality.specialBehavior === 'lily_pad_hiding' && !companion.seekingLilyPad) {
          // Pink fish seeks lily pads when idle
          if (Math.random() < 0.01) {
            const nearestPad = this.findNearestLilyPad(companion.x, companion.y, 150);
            if (nearestPad) {
              companion.seekingLilyPad = true;
              companion.lilyPadTarget = nearestPad;
            }
          }
        }

        if (personality.specialBehavior === 'independent_orb_seeking') {
          // Silver fish independently seeks orbs
          companion.independentOrbTimer--;
          if (companion.independentOrbTimer <= 0) {
            const nearestOrb = this.findNearestOrb(companion.x, companion.y, 200);
            if (nearestOrb) {
              companion.orbTarget = { x: nearestOrb.x, y: nearestOrb.y };
            }
            companion.independentOrbTimer = Math.random() * 400 + 200;
          }
        }

        if (personality.specialBehavior === 'playful_spins') {
          // Purple fish does playful behaviors
          companion.spinTimer--;
          if (companion.spinTimer <= 0 && !companion.isSpinning) {
            if (Math.random() < 0.01) {
              companion.isSpinning = true;
              companion.spinTimer = 60 + Math.random() * 40;
            } else {
              companion.spinTimer = Math.random() * 300 + 100;
            }
          }
          
          // Wiggle behavior
          if (Math.random() < 0.008) {
            companion.wiggleTimer = 30 + Math.random() * 20;
          }
        }

        // Handle spinning animation
        if (companion.isSpinning) {
          companion.spinTimer--;
          companion.angle += 0.15;
          if (companion.spinTimer <= 0) {
            companion.isSpinning = false;
            companion.spinTimer = Math.random() * 400 + 200;
          }
        }

        // Enhanced orb seeking behavior
        if (!companion.orbTarget && !companion.seekingLilyPad) {
          const nearestOrb = this.findNearestOrb(companion.x, companion.y, personality.investigateRadius);
          if (nearestOrb && Math.random() < personality.orbSeekChance * 0.01) {
            companion.orbTarget = { x: nearestOrb.x, y: nearestOrb.y };
            companion.idleTarget = null;
          }
        }

        // Personality-based hesitation
        if (personality.hesitationTime > 0 && !companion.isHesitating && Math.random() < 0.003) {
          companion.isHesitating = true;
          companion.hesitationTimer = personality.hesitationTime;
        }

        if (companion.isHesitating) {
          companion.hesitationTimer -= 16;
          if (companion.hesitationTimer <= 0) {
            companion.isHesitating = false;
          }
          // Don't move while hesitating
          targetX = companion.x;
          targetY = companion.y;
        } else if (companion.seekingLilyPad && companion.lilyPadTarget) {
          // Seek lily pad (shy behavior)
          targetX = companion.lilyPadTarget.x;
          targetY = companion.lilyPadTarget.y;
          
          // Check if reached lily pad
          const dx = companion.lilyPadTarget.x - companion.x;
          const dy = companion.lilyPadTarget.y - companion.y;
          if (Math.sqrt(dx * dx + dy * dy) < 40) {
            companion.seekingLilyPad = false;
            companion.lilyPadTarget = null;
            // Stay near lily pad for a while
            companion.idleTimer = 200 + Math.random() * 300;
          }
        } else if (companion.orbTarget) {
          // Seek orb
          targetX = companion.orbTarget.x;
          targetY = companion.orbTarget.y;
          
          // Check if reached orb
          const dx = companion.orbTarget.x - companion.x;
          const dy = companion.orbTarget.y - companion.y;
          if (Math.sqrt(dx * dx + dy * dy) < 30) {
            companion.orbTarget = null;
          }
        } else {
          // Generate new idle target or use existing
          if (!companion.idleTarget || companion.idleTimer <= 0) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * personality.roamDistance;
            
            companion.idleTarget = {
              x: companion.roamCenter.x + Math.cos(angle) * distance,
              y: companion.roamCenter.y + Math.sin(angle) * distance
            };
            
            // Keep within canvas bounds
            companion.idleTarget.x = Math.max(50, Math.min(this.worldWidth - 50, companion.idleTarget.x));
            companion.idleTarget.y = Math.max(50, Math.min(this.worldHeight - 50, companion.idleTarget.y));
            
            companion.idleTimer = 100 + Math.random() * 200;
          }
          
          companion.idleTimer--;
          targetX = companion.idleTarget.x;
          targetY = companion.idleTarget.y;

          // Add wiggle effect for playful fish
          if (companion.wiggleTimer > 0) {
            companion.wiggleTimer--;
            targetX += Math.sin(companion.wiggleTimer * 0.3) * 100;
            targetY += Math.cos(companion.wiggleTimer * 0.3) * 100;
          }
        }
      }

      // Update companion target
      companion.targetX = targetX;
      companion.targetY = targetY;

      // Smooth movement with enhanced personality differences
      const dx = companion.targetX - companion.x;
      const dy = companion.targetY - companion.y;
      
      const personalitySpeed = personality.roamSpeed * (isUserInputActive ? 1.5 : 1.0);
      const easing = 0.02 * personality.eagerness * personalitySpeed * this.timeScale;
      companion.velocityX += (dx * easing - companion.velocityX) * (0.08 * this.timeScale);
      companion.velocityY += (dy * easing - companion.velocityY) * (0.08 * this.timeScale);
      
      companion.x += companion.velocityX * this.timeScale;
      companion.y += companion.velocityY * this.timeScale;
      
      // Create ripples for companion fish based on personality
      this.createCompanionRipple(companion);
      
      // Update angle based on movement (unless spinning)
      if (!companion.isSpinning && (Math.abs(companion.velocityX) > 0.05 || Math.abs(companion.velocityY) > 0.05)) {
        const targetAngle = Math.atan2(companion.velocityY, companion.velocityX);
        const angleDiff = targetAngle - companion.angle;
        const normalizedAngleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
        companion.angle += normalizedAngleDiff * 0.08;
      }

      // Update animations with time-based procedural animation
      const time = performance.now();
      const speedMultiplier = 1 + personality.eagerness;
      companion.bodyWave = Math.sin(time * companion.waveSpeed * speedMultiplier + companion.waveOffset) * Math.PI;
      companion.shimmer = Math.sin(time * companion.shimmerSpeed * speedMultiplier + companion.shimmerOffset);
    });
  }

  private updateBackgroundFish() {
    this.backgroundFish.forEach(fish => {
      // More natural, slower movement
      const dx = fish.targetX - fish.x;
      const dy = fish.targetY - fish.y;
      
      const easing = 0.02 * this.timeScale;
      fish.velocityX += (dx * easing - fish.velocityX) * (0.08 * this.timeScale);
      fish.velocityY += (dy * easing - fish.velocityY) * (0.08 * this.timeScale);
      
      fish.x += fish.velocityX * this.timeScale;
      fish.y += fish.velocityY;
      
      // Smoother angle transitions
      if (Math.abs(fish.velocityX) > 0.05 || Math.abs(fish.velocityY) > 0.05) {
        const targetAngle = Math.atan2(fish.velocityY, fish.velocityX);
        const angleDiff = targetAngle - fish.angle;
        const normalizedAngleDiff = Math.atan2(Math.sin(angleDiff), Math.cos(angleDiff));
        fish.angle += normalizedAngleDiff * 0.08;
      }

      // Time-based procedural animations
      const time = performance.now();
      fish.bodyWave = Math.sin(time * fish.waveSpeed + fish.waveOffset) * Math.PI;
      fish.shimmer = Math.sin(time * fish.shimmerSpeed + fish.shimmerOffset);

      // Change direction less frequently for more natural behavior
      fish.changeDirectionTimer--;
      if (fish.changeDirectionTimer <= 0) {
        fish.targetX = Math.random() * this.worldWidth;
        fish.targetY = Math.random() * this.worldHeight;
        fish.changeDirectionTimer = Math.random() * 500 + 400;
      }
    });
  }

  private updateOrbs() {
    // Handle magnet power-up effect
    if (this.gameState.activePowerUps?.magnetism) {
      this.orbs.forEach(orb => {
        const dx = this.koi.x - orb.x;
        const dy = this.koi.y - orb.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Attract orbs within 150 pixels
        if (distance < 500 && distance > 0) {
          const attractionForce = 0.85;
          const normalizedDx = dx / distance;
          const normalizedDy = dy / distance;
          
          orb.velocityX = (orb.velocityX || 0) + normalizedDx * attractionForce;
          orb.velocityY = (orb.velocityY || 0) + normalizedDy * attractionForce;
          
      // Apply velocity with damping
      orb.x += orb.velocityX * 0.8 * this.timeScale;
      orb.y += orb.velocityY * 0.8 * this.timeScale;
          
          // Apply damping to prevent infinite acceleration
          orb.velocityX *= 0.95;
          orb.velocityY *= 0.95;
        }
      });
    } else {

      
      // Reset orb velocities when magnet is not active
      this.orbs.forEach(orb => {
        const dx = this.koi.x - orb.x;
        const dy = this.koi.y - orb.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Attract orbs within 150 pixels
        if (distance < 50 && distance > 0) {
          const attractionForce = 0.85;
          const normalizedDx = dx / distance;
          const normalizedDy = dy / distance;
          
          orb.velocityX = (orb.velocityX || 0) + normalizedDx * attractionForce;
          orb.velocityY = (orb.velocityY || 0) + normalizedDy * attractionForce;
          
      // Apply velocity with damping
      orb.x += orb.velocityX * 0.8 * this.timeScale;
      orb.y += orb.velocityY * 0.8 * this.timeScale;
          
          // Apply damping to prevent infinite acceleration
          orb.velocityX *= 0.95;
          orb.velocityY *= 0.95;
        }
      });
    }
  }

  private updateEnvironment() {
    this.time += 0.016;

    // Update lily pads with ENHANCED NATURAL MOVEMENT and bump response
    this.lilyPads.forEach((pad, index) => {
      // Natural gentle swaying - always active
      pad.sway += pad.swaySpeed;
      pad.naturalSway += pad.naturalSwaySpeed;
      
      // Controlled drift with speed limits
      const currentTime = Date.now();
      if (currentTime - pad.lastInteraction < 9000) { // 8 seconds after interaction
        // Continue drifting away from impact with decay
        pad.displacement.x *= pad.displacementDecay;
        pad.displacement.y *= pad.displacementDecay;
        
        // Apply drift momentum with increased speed limits for better visibility
        const maxDriftSpeed = 0.2; // Increased maximum drift speed
        const driftX = Math.max(-maxDriftSpeed, Math.min(maxDriftSpeed, pad.displacement.x * 0.15));
        const driftY = Math.max(-maxDriftSpeed, Math.min(maxDriftSpeed, pad.displacement.y * 0.15));
        
        pad.baseX += driftX;
        pad.baseY += driftY;
      }
      
      // Enhanced position update with natural movement and sway
      const naturalMovementX = Math.sin(pad.naturalSway) * 2.5;
      const naturalMovementY = Math.cos(pad.naturalSway * 0.8) * 1.8;
      const swayMovementX = Math.sin(pad.sway) * 2.0;
      const swayMovementY = Math.cos(pad.sway * 0.7) * 1.2;
      
      pad.x = pad.baseX + naturalMovementX + swayMovementX;
      pad.y = pad.baseY + naturalMovementY + swayMovementY;
      
      // Gentle rotation with natural variation
      pad.rotation += 0.001 + Math.sin(pad.naturalSway * 0.5) * 0.005;
    });

    // Keep lily pads within world bounds (no removal based on camera view)
    this.lilyPads.forEach(pad => {
      // Keep lily pads within world bounds
      if (pad.baseX < 0) pad.baseX = 0;
      if (pad.baseX > this.worldWidth) pad.baseX = this.worldWidth;
      if (pad.baseY < 0) pad.baseY = 0;
      if (pad.baseY > this.worldHeight) pad.baseY = this.worldHeight;
    });

    // Update plants
    this.plants.forEach(plant => {
      plant.segments.forEach((segment, index) => {
        segment.sway += plant.swaySpeed;
        const swayAmount = Math.sin(segment.sway) * (index * 0.4);
        segment.x = plant.x + swayAmount;
      });
    });

    // Update ripples
    this.ripples = this.ripples.filter(ripple => {
      ripple.radius += ripple.growth;
      ripple.alpha -= 0.015;
      return ripple.alpha > 0;
    });

    // Update zen pop effects
    this.zenPopEffects = this.zenPopEffects.filter(effect => {
      effect.radius += effect.growth;
      effect.alpha -= 0.02;
      effect.lifetime--;
      return effect.lifetime > 0 && effect.alpha > 0;
    });

    // Update light rays
    this.lightRays.forEach(ray => {
      ray.shimmer += 0.015;
    });
    
    // Check lily pad collisions
    this.checkLilyPadCollisions();
  }

  private checkCollisions() {
    // Check main koi collisions - use HEAD position for orb collection
    if (this.koi.fluidState && this.koi.fluidState.spine[0]) {
      const head = this.koi.fluidState.spine[0];
      const headRadius = this.koi.size * 0.4; // Head collection area
      
      for (let i = this.orbs.length - 1; i >= 0; i--) {
        const orb = this.orbs[i];
        const dx = head.x - orb.x;
        const dy = head.y - orb.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < headRadius + orb.size) {
          // Collect orb with enhanced zen effects
          this.createRipple(orb.x, orb.y);
          
          // Dispatch orb collection event for visual effects
          window.dispatchEvent(new CustomEvent('orb-collected', {
            detail: { 
              x: orb.x, 
              y: orb.y, 
              value: orb.size,
              color: orb.color
            }
          }));
          
          // Play zen collection sound
          try {
            import('../services/SoundService')
              .then(({ soundService }) => {
                soundService.playOrbCollectionSound();
              })
              .catch((err) => {
                console.warn('Failed to play orb sound:', err);
              });
          } catch (e) {
            console.warn('Error triggering sound:', e);
          }
          
          this.orbs.splice(i, 1);
          const points = Math.floor(orb.size);
          this.callbacks?.onScoreUpdate?.(points);
          
          // Add experience to current fish
          this.updateFishGrowth(points);
          
          console.log('Orb collected! Points:', points);
          
          // Generate new orb
          this.generateOrbs();
          continue;
        }
    }

    }
    
    // Check companion fish collisions - also use HEAD position
    this.companionFish.forEach(companion => {
      if (companion.fluidState && companion.fluidState.spine[0]) {
        const head = companion.fluidState.spine[0];
        const headRadius = companion.size * 0.4; // Head collection area
        
        for (let i = this.orbs.length - 1; i >= 0; i--) {
          const orb = this.orbs[i];
          const dx = head.x - orb.x;
          const dy = head.y - orb.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < headRadius + orb.size) {
            // Companion collected orb with zen effects
            this.createRipple(orb.x, orb.y);
            
            // Dispatch orb collection event for visual effects
            window.dispatchEvent(new CustomEvent('orb-collected', {
              detail: { 
                x: orb.x, 
                y: orb.y, 
                value: orb.size,
                color: orb.color
              }
            }));
            
            // Play zen collection sound
            try {
              import('../services/SoundService')
                .then(({ soundService }) => {
                  soundService.playOrbCollectionSound();
                })
                .catch((err) => {
                  console.warn('Failed to play orb sound:', err);
                });
            } catch (e) {
              console.warn('Error triggering sound:', e);
            }
            
            this.orbs.splice(i, 1);
            const points = Math.floor(orb.size * 0.5);
            this.callbacks?.onScoreUpdate?.(points);
            
            // Add experience to companion fish
            this.initializeFishGrowthData(companion.color);
            const growth = this.fishGrowthData[companion.color];
            growth.experience += points;
            const newLevel = Math.floor(growth.experience / 100) + 1;
            if (newLevel > growth.level) {
              growth.level = newLevel;
              growth.size = 10 + (newLevel - 1) * 0.2;
              companion.size = growth.size;
            }
            
            console.log('Companion collected orb! Points:', points);
            
            // Generate new orb
            this.generateOrbs();
            break;
          }
      }
    }
    });
  }

  private getPondGradient(): string[] {
    switch (this.currentPond) {
      case 'sunset':
        return ['#FF8C42', '#FF6B35', '#E55100', '#D84315'];
      case 'mystical':
        return ['#8B5CF6', '#7C3AED', '#6D28D9', '#5B21B6'];
      case 'emerald':
        return ['#10B981', '#059669', '#047857', '#065F46'];
      case 'crystal':
        return ['#06B6D4', '#0891B2', '#0E7490', '#155E75'];
      default: // tranquil
        return ['#4A90E2', '#357ABD', '#2C5F8A', '#1E3A5F'];
    }
  }
  
private drawWaterSpecs(layer: number) {
  const { ctx, canvas, time } = this;
  const centerX = this.worldWidth / 2;
  const centerY = this.worldHeight / 2;

  // 1. 🌌 Deep Gradient Base
  const colors = this.getPondGradient();
  const gradient = ctx.createRadialGradient(
    centerX, centerY, 0,
    centerX, centerY, Math.max(this.worldWidth, this.worldHeight) / 2
  );
  gradient.addColorStop(0, colors[0]);
  gradient.addColorStop(0.4, colors[1]);
  gradient.addColorStop(0.8, colors[2]);
  gradient.addColorStop(1, colors[3]);

  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = gradient;
 ctx.fillRect(0, 0, this.worldWidth, this.worldHeight);
  ctx.restore();

  // 2. 🪨 SVG-Style Parallax Rocks/Plants (paper cut layers)
  const parallaxLayers = [
    { speed: 0.1, color: 'rgba(10,20,30,0.3)', height: 280 },
    { speed: 0.2, color: 'rgba(20,30,40,0.25)', height: 220 },
    { speed: 0.35, color: 'rgba(30,45,55,0.18)', height: 160 },
    { speed: 0.5, color: 'rgba(40,60,70,0.1)', height: 120 },
  ];

  for (let i = 0; i < parallaxLayers.length; i++) {
    const p = parallaxLayers[i];
    const offsetX = -this.camera.x * p.speed;
    const offsetY = -this.camera.y * p.speed;
    const waveHeight = p.height;
    const segmentWidth = 300;
    const yBase = this.worldHeight - waveHeight;

    ctx.save();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(offsetX, this.worldHeight);

    for (let x = offsetX; x <= this.worldWidth + segmentWidth; x += segmentWidth) {
      const waveY = yBase + Math.sin((x + time * 30 + i * 100) * 0.01) * 20;
  //    ctx.lineTo(x, waveY);
    }

    ctx.lineTo(this.worldWidth + offsetX, this.worldHeight);
    ctx.closePath();
 //   ctx.fill();
    ctx.restore();
  }

  // 3. 🌊 Ripple Glow Rings
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 20; i++) {
    const angle = time * 0.2 + i;
    const x = centerX + Math.sin(angle) * (60 + i * 2.5);
    const y = centerY + Math.cos(angle * 0.9) * (40 + i * 2);
    const radius = 15 + Math.sin(time * 0.5 + i) * 6;
    const alpha = 0.04 + (Math.sin(time * 0.4 + i) + 1) * 0.04;

    ctx.globalAlpha = alpha;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.lineWidth = 0.4 + Math.sin(time + i) * 0.2;
    ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';
    ctx.shadowBlur = 4;

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 4. ✨ Sparkle Particles
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const sparkleCount = 90;
  for (let i = 0; i < sparkleCount; i++) {
    const x = (i * 157) % this.worldWidth;
    const y = (i * 89 + time * 40) % this.worldHeight;
    const flicker = Math.abs(Math.sin(time * 0.1 + i));
    const alpha = 0.03 + flicker * 0.07;
    const size =    flicker * 10;


    ctx.globalAlpha = alpha*0.4;
    ctx.fillStyle = 'white';
    ctx.shadowBlur = 13;
    ctx.shadowColor = 'white';
    ctx.beginPath();
    ctx.ellipse(x, y,  Math.abs(Math.sin(size))*size*30, size*0.5, 0, 0, Math.PI * 2);
    ctx.ellipse(x*3, -y*2,  size, size, 0, 0, Math.PI * 2);
  //  ctx.fill();
    
     const sizes =    size * 0.3;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
      ctx.ellipse(x, y,  sizes, sizes, 0, 0, Math.PI * 2);
  //   ctx.fill();
  }

    // --- ✨ Sparkle particles ---
  const sparkleCounts = 40;
  for (let j = 0; j < sparkleCounts; j++) {
    const sparkleX = (j * 197) % canvas.width*2; // pseudo-random spread
    const sparkleY = (j * 89 + time * 40) % canvas.height;
    const flicker = Math.abs(Math.sin(time * 3 + j));
    const alpha = 0.05 + flicker * 0.08;
    const size = 0.5 + flicker * 10.5;

    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(sparkleX, sparkleY, size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 5. 🫧 Shimmer Tiles (Fake Caustics)
  ctx.save();
  ctx.globalCompositeOperation = 'lighten';
  const tileSize = 30;
  const startX = Math.max(0, this.camera.x - tileSize);
  const endX = Math.min(this.worldWidth, this.camera.x + canvas.width + tileSize);
  const startY = Math.max(0, this.camera.y - tileSize);
  const endY = Math.min(this.worldHeight, this.camera.y + canvas.height + tileSize);

  for (let y = startY; y < endY; y += tileSize) {
    for (let x = startX; x < endX; x += tileSize) {
      const offset = Math.sin((x + y) * 0.05 + time * 0.5);
      const brightness = 220 + offset * 35;
      const alpha = 0.03 + offset * 0.02;

 //     ctx.fillStyle = `rgba(${brightness}, ${brightness + 25}, 255, ${alpha})`;
   //   ctx.fillRect(x, y, tileSize, tileSize);
    }
  }
  ctx.restore();
}

  private drawLightRays() {
    this.lightRays.forEach(ray => {
      this.ctx.save();
      this.ctx.translate(ray.x, ray.y);
      this.ctx.rotate(ray.angle);
      
      const gradient = this.ctx.createLinearGradient(0, 0, 0, ray.length);
      gradient.addColorStop(0, `rgba(255, 255, 255, ${ray.alpha * (0.5 + Math.sin(ray.shimmer) * 0.3)})`);
      gradient.addColorStop(0.5, `rgba(255, 255, 255, ${ray.alpha * 0.3})`);
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(-5, 0, 10, ray.length);
      this.ctx.restore();
    });
  }

  private drawLilyPads(layer: number) {
  this.lilyPads
    .filter(pad => pad.layer === layer)
    .forEach(pad => {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.rotate(pad.rotation + Math.sin(pad.sway) * 0.03);

    // 🌿 Draw pad base shape
ctx.save();

const currentTime = Date.now();
const timeSinceInteraction = currentTime - pad.lastInteraction;
const interactionFade = Math.max(0, 5 - (timeSinceInteraction / 1000));

const isFresh = timeSinceInteraction < 500;

// Color fades from vibrant to earthy
ctx.fillStyle = isFresh ? '#4A7C2E' : '#31571d';

// 🌿 Realistic shadow
ctx.shadowOffsetX = 0;//f4
ctx.shadowOffsetY = 0; //f6
ctx.shadowBlur = 0 + interactionFade * 0;   //f*4
//ctx.shadowColor = `rgba(0, 0, 0, ${(0.2 + interactionFade * 0.1).toFixed(2)})`;
ctx.shadowColor = `rgba(0, 0, 0, ${(0.0 + interactionFade * 0).toFixed(2)})`;

      const rippleDuration = 1000;
const rippleProgress = Math.max(0,(Date.now() - pad.lastInteraction) / rippleDuration);

if (rippleProgress < 1) {
  const rippleAlpha = 0.25 * (1 - rippleProgress); // fades out
  const rippleRadius = pad.size * (1 + rippleProgress * 1.5); // expands gently

  ctx.beginPath();

  switch (pad.shape) {
    case 'round':
        ctx.arc(0, 0, rippleRadius*0.7, 0, Math.PI * 2);
    break;
  case 'leaf':
    ctx.moveTo(0, -rippleRadius);
    ctx.quadraticCurveTo(rippleRadius * 0.8, -rippleRadius * 0.3, rippleRadius * 0.6, rippleRadius * 0.4);
    ctx.quadraticCurveTo(0, rippleRadius * 0.8, -rippleRadius * 0.6, rippleRadius * 0.4);
    ctx.quadraticCurveTo(-rippleRadius * 0.8, -rippleRadius * 0.3, -rippleRadius * 0.15, -rippleRadius * 0.9);
    ctx.lineTo(0, 0);
    ctx.lineTo(0, -rippleRadius);
    break;

  case 'heart': {
    const size = rippleRadius * 0.8;
    ctx.moveTo(0, size * 0.5);
    ctx.bezierCurveTo(-size * 0.8, -size * 0.3, -size * 0.8, -size * 0.8, 0, -size * 0.2);
    ctx.bezierCurveTo(size * 0.8, -size * 0.8, size * 0.8, -size * 0.3, 0, size * 0.5);
    break;
  }

  default:
    ctx.ellipse(0, 0, rippleRadius, rippleRadius * 0.8, 0, 0, Math.PI * 2);
    }
      
  ctx.strokeStyle = `rgba(255, 255, 255, ${rippleAlpha.toFixed(2)})`;
  ctx.lineWidth = 1.5;
  ctx.globalCompositeOperation = 'lighter'; // makes it shimmer subtly
  ctx.stroke();
  ctx.globalCompositeOperation = 'source-over';
}

      ctx.beginPath();

    switch (pad.shape) {
      case 'round':
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, pad.size, Math.PI * 0.1, Math.PI * 1.6);
        ctx.lineTo(0,0);
    //    const size = pad.size * 1;
    //    ctx.moveTo(-size * 0.233, -size * 0.26);
    //    ctx.bezierCurveTo(-size * 1.274, size * 0.712, size * 1.59, size * 0.238, size * 0.082, -size * 0.317);
    //    ctx.quadraticCurveTo(size * 1, -size * 1, 0, 0);
    //    ctx.lineTo(-size * 0.233, -size * 0.26);
        break;
      case 'leaf':
        ctx.moveTo(0, -pad.size);
        ctx.quadraticCurveTo(pad.size * 0.8, -pad.size * 0.3, pad.size * 0.6, pad.size * 0.4);
        ctx.quadraticCurveTo(0, pad.size * 0.8, -pad.size * 0.6, pad.size * 0.4);
        ctx.quadraticCurveTo(-pad.size * 0.8, -pad.size * 0.3, -pad.size * 0.15, -pad.size * 0.9);
        ctx.lineTo(0,0);
        ctx.lineTo(0, -pad.size);
        break;
      case 'heart': {
        const size = pad.size * 0.8;
        ctx.moveTo(0, size * 0.5);
        ctx.bezierCurveTo(-size * 0.8, -size * 0.3, -size * 0.8, -size * 0.8, 0, -size * 0.2);
        ctx.bezierCurveTo(size * 0.8, -size * 0.8, size * 0.8, -size * 0.3, 0, size * 0.5);
        break;
      }
      default:
        ctx.moveTo(0,0)
        ctx.ellipse(0, 0, pad.size, pad.size * 0.8, 0, Math.PI*0.2, Math.PI * 2);
    }

    ctx.fill();
            // 🌿 ADD BORDER
　　　ctx.strokeStyle = '#1f3c0d'; // dark green outline
　　　ctx.lineWidth = 2;           // thickness
　　　ctx.stroke();                // draws the border
    ctx.restore();

    // ✨ Highlight
    ctx.shadowBlur = 0;
    ctx.shadowColor = '#4A7C2E';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.beginPath();
    switch (pad.shape) {
      case 'round':
        ctx.moveTo(-pad.size * 0.2, -pad.size * 0.2);
        ctx.arc(-pad.size * 0.2, -pad.size * 0.2, pad.size * 0.6, 0, Math.PI * 1.44);
        break;
      case 'leaf':
        ctx.moveTo(0, -pad.size * 0.8);
        ctx.quadraticCurveTo(pad.size * 0.5, -pad.size * 0.2, pad.size * 0.4, pad.size * 0.25);
        ctx.quadraticCurveTo(0, pad.size * 0.5, -pad.size * 0.4, pad.size * 0.25);
        ctx.quadraticCurveTo(-pad.size * 0.5, -pad.size * 0.2, 0, -pad.size * 0.8);
        break;
      case 'heart': {
        const innerSize = pad.size * 0.8 * 0.7;
        ctx.moveTo(0, innerSize * 0.5);
        ctx.bezierCurveTo(-innerSize * 0.8, -innerSize * 0.3, -innerSize * 0.8, -innerSize * 0.8, 0, -innerSize * 0.2);
        ctx.bezierCurveTo(innerSize * 0.8, -innerSize * 0.8, innerSize * 0.8, -innerSize * 0.3, 0, innerSize * 0.5);
        break;
      }
      default:
        ctx.ellipse(-pad.size * 0.2, -pad.size * 0.2, pad.size * 0.6, pad.size * 0.5, 0, Math.PI * 0.2, Math.PI * 2);
    }
    ctx.fill();
      
   //stoopid triangle notch
    ctx.fillStyle='#244014';
    ctx.beginPath();
ctx.moveTo(pad.size * 0.8, 0);
ctx.lineTo(0, 0);
      ctx.quadraticCurveTo(pad.size * 0.6, pad.size * 0.3, pad.size * 0.8, 0);
    ctx.fill();

      
    // 🍴 Nibble notch (animated wiggle)
    ctx.save();
    // Clip to pad shape before cutting
    ctx.beginPath();
    switch (pad.shape) {
      case 'round':
      ctx.moveTo(0, 0);
        ctx.arc(0, 0, pad.size, 0, Math.PI * 1.68);
        break;
      case 'leaf':
        ctx.moveTo(0, -pad.size);
        ctx.quadraticCurveTo(pad.size * 0.8, -pad.size * 0.3, pad.size * 0.6, pad.size * 0.4);
        ctx.quadraticCurveTo(0, pad.size * 0.8, -pad.size * 0.6, pad.size * 0.4);
        ctx.quadraticCurveTo(-pad.size * 0.8, -pad.size * 0.3, 0, -pad.size);
        break;
      case 'heart': {
        const clipSize = pad.size * 0.8;
        ctx.moveTo(0, clipSize * 0.5);
        ctx.bezierCurveTo(-clipSize * 0.8, -clipSize * 0.3, -clipSize * 0.8, -clipSize * 0.8, 0, -clipSize * 0.2);
        ctx.bezierCurveTo(clipSize * 0.8, -clipSize * 0.8, clipSize * 0.8, -clipSize * 0.3, 0, clipSize * 0.5);
        break;
      }
      default:
        ctx.ellipse(0, 0, pad.size, pad.size * 0.8, 0, 0, Math.PI * 2);
    }
    ctx.clip();

    // 🌀 Animate nibble with slight wiggle (for realism)
const nibbleWiggle = Math.sin(currentTime / 300 + pad.y) * 6;
const notchRadius = pad.size * 0.8;
const notchX = pad.size * 0.9 + nibbleWiggle;
const notchY = nibbleWiggle;

 ctx.globalCompositeOperation = 'destination-out';
ctx.beginPath();
      ctx.globalAlpha = 0.4;
ctx.arc( -notchX*0.33,notchX *0.39, notchRadius*0.08, 0, Math.PI * 2);
        ctx.fill();
      
      ctx.beginPath();
      ctx.globalAlpha = 0.4;
ctx.arc( -notchX*0.35,notchX *0.35, notchRadius*0.06, 0, Math.PI * 2); 
      ctx.fill();
      
      ctx.beginPath();
ctx.arc( -notchX*0.36,notchX *0.35, notchRadius*0.04, 0, Math.PI * 2); 
ctx.fill();


      //MINI CIRCLE 2
    ctx.beginPath();
      ctx.globalAlpha = 0.3;
ctx.arc( -notchX*0.75,0, notchRadius*0.12, 0, Math.PI * 2);
ctx.fill();
       ctx.beginPath();
      ctx.globalAlpha = 0.6;
ctx.arc( -notchX*0.75,0, notchRadius*0.10, 0, Math.PI * 2);
ctx.fill();
       ctx.beginPath();
      ctx.globalAlpha = 0.8;
ctx.arc( -notchX*0.75,0, notchRadius*0.08, 0, Math.PI * 2);
ctx.fill();
//stoopid triangle notch clip
    ctx.save();
    ctx.beginPath();
ctx.moveTo(pad.size * 0.8, 0);
ctx.lineTo(0, 0);
      ctx.quadraticCurveTo(pad.size * 0.6, pad.size * 0.3, pad.size * 0.8, 0);
    ctx.clip();
      
       //MINI CIRCLE 3
    ctx.beginPath();
      ctx.globalAlpha = 0.3;
ctx.arc( notchX*0.75,notchY, notchRadius*0.12, 0, Math.PI * 2);
ctx.fill();
       ctx.beginPath();
      ctx.globalAlpha = 0.3;
ctx.arc( notchX*0.75,0, notchRadius*0.10, 0, Math.PI * 2);
ctx.fill();
       ctx.beginPath();
      ctx.globalAlpha = 0.3;
ctx.arc( notchX*0.75,notchX, notchRadius*0.08, 0, Math.PI * 2);
ctx.fill();
ctx.restore();     //restore stoopidnotch clip
      
      //ZUMBO CIRCLE
ctx.beginPath();
      ctx.globalAlpha = 0.4;
ctx.arc(-notchX, notchX, notchRadius*0.8, 0, Math.PI * 2);
ctx.fill();
ctx.globalCompositeOperation = 'source-over';

    ctx.restore();

    // 🌸 Draw flowers
    if (pad.flowerType !== 'none') {
      const flowerSize = pad.size * 0.15;
      const flowerX = pad.size * 0.2;
      const flowerY = -pad.size * 0.1;

      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(flowerX, flowerY, flowerSize * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pad.flowerColor;
      const petalCount = pad.flowerType === 'single' ? 5 : 8;

      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2;
        const petalX = flowerX + Math.cos(angle) * flowerSize * 0.8;
        const petalY = flowerY + Math.sin(angle) * flowerSize * 0.8;
        ctx.beginPath();
        ctx.ellipse(petalX, petalY, flowerSize * 0.4, flowerSize * 0.2, angle, 0, Math.PI * 2);
        ctx.fill();
      }

      if (pad.flowerType === 'double') {
        const flower2X = -pad.size * 0.3;
        const flower2Y = pad.size * 0.2;

        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(flower2X, flower2Y, flowerSize * 0.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pad.flowerColor;
        for (let i = 0; i < 5; i++) {
          const angle = (i / 5) * Math.PI * 2;
          const petalX = flower2X + Math.cos(angle) * flowerSize * 0.6;
          const petalY = flower2Y + Math.sin(angle) * flowerSize * 0.6;
          ctx.beginPath();
          ctx.ellipse(petalX, petalY, flowerSize * 0.3, flowerSize * 0.15, angle, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore(); // un-translate
  });
}

  // REMOVED: Old plant rendering - now handled by PlantRenderer

  // REMOVED: Old pond floor rendering - now handled by PondFloorRenderer

  // REMOVED: Old shape drawing methods - now handled by PondFloorRenderer

  private drawRipples() {
  const time = performance.now() * 0.001;

  this.ripples.forEach((ripple, i) => {
    if (!isFinite(ripple.x) || !isFinite(ripple.y) || !isFinite(ripple.radius)) return;

    // Safe Perlin noise
    const noiseX = perlin2D(ripple.x * 0.01 + time, ripple.y * 0.01 + time) || 0;
    const noiseY = perlin2D(ripple.x * 0.01 - time, ripple.y * 0.01 - time) || 0;
    const noiseR = perlin2D(time, i * 10) || 0;

    const offsetX = noiseX * 2;
    const offsetY = noiseY * 2;
    const radiusWiggle = ripple.radius + noiseR * 1.5;

    const alphaNoise = 0.5 + (perlin2D(time * 0.5, i * 10) || 0) * 0.5;
    const dynamicAlpha = ripple.alpha * alphaNoise;

    if (!isFinite(radiusWiggle) || !isFinite(dynamicAlpha)) return;

    // Base ripple
    this.ctx.strokeStyle = `rgba(255, 255, 255, ${dynamicAlpha})`;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(ripple.x + offsetX, ripple.y + offsetY, radiusWiggle, 0, Math.PI * 2);
    this.ctx.stroke();

    // Secondary ripple
    if (ripple.radius > 20) {
      this.ctx.strokeStyle = `rgba(255, 255, 255, ${dynamicAlpha * 0.5})`;
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.arc(ripple.x + offsetX, ripple.y + offsetY, radiusWiggle + 10, 0, Math.PI * 2);
      this.ctx.stroke();
    }
  });
  }

  private drawZenPopEffects() {
    // Use the extracted renderer for zen pop effects
    RippleRenderer.drawZenPopEffects(this.ctx, this.zenPopEffects);
  }

  private createBubbleTrail(fishState: FluidFishState, fishId: number): void {
    const spine = fishState.spine;
    if (!spine || spine.length === 0) return;

    const tail = spine[spine.length - 1];
    if (!tail) return;

    const prevTailPos = this.prevTailPositions.get(fishId);
    
    if (prevTailPos) {
      // Calculate tail movement speed
      const speed = Math.hypot(tail.x - prevTailPos.x, tail.y - prevTailPos.y);
      
      // Create bubbles if tail is moving fast enough
      if (speed > 1.5) {
        const particleCount = Math.min(3, Math.floor(speed / 2));
        
        for (let i = 0; i < particleCount; i++) {
          this.turbulenceParticles.push({
            id: this.turbulenceParticleCounter++,
            x: tail.x + (Math.random() - 0.5) * 10,
            y: tail.y + (Math.random() - 0.5) * 10,
            // Kick particles in opposite direction of tail movement
            vx: -(tail.x - prevTailPos.x) * 0.2 + (Math.random() - 0.5) * 0.4,
            vy: -(tail.y - prevTailPos.y) * 0.2 + (Math.random() - 0.5) * 0.4,
            life: 0,
            maxLife: 500 + Math.random() * 500,
            size: Math.random() * 1.5 + 0.5,
            layer: 0,
            color: fishState.color
          });
        }
      }
    }
    
    // Store current tail position for next frame
    this.prevTailPositions.set(fishId, { x: tail.x, y: tail.y });
  }

  private updateTurbulenceParticles(): void {
    const deltaTime = 16; // ~60fps
    
    // Update each particle
    for (let i = this.turbulenceParticles.length - 1; i >= 0; i--) {
      const particle = this.turbulenceParticles[i];
      if (!particle) continue;
      
      // Update position
      particle.x += particle.vx;
      particle.y += particle.vy;
      
      // Apply drag
      particle.vx *= 0.98;
      particle.vy *= 0.98;
      
      // Slight upward drift (bubbles rise)
      particle.vy -= 0.02;
      
      // Update life
      particle.life += deltaTime;
      
      // Remove dead particles
      if (particle.life >= particle.maxLife) {
        this.turbulenceParticles.splice(i, 1);
      }
    }
  }

  private updateFishLayerToggle(fishId: string, fishX: number): void {
    // Initialize state for this fish if it doesn't exist
    if (!this.fishLayerState.has(fishId)) {
      this.fishLayerState.set(fishId, {
        currentLayer: 3, // Start in front of layer 3
        readyToToggle: true,
        lastTreeEdgeX: this.TREE_EDGE_X
      });
    }

    const state = this.fishLayerState.get(fishId)!;
    
    // Adjust tree position for parallax (layer 3 moves at speed 0.35 relative to camera)
    const parallaxSpeed = 0.35;
    const treeEdgeOnScreen = this.TREE_EDGE_X - this.camera.x * parallaxSpeed;
    
    // Check if fish has moved far enough from tree to be ready for next toggle
    const distanceFromTree = Math.abs(fishX - treeEdgeOnScreen);
    if (distanceFromTree > this.SAFE_TOGGLE_DISTANCE) {
      state.readyToToggle = true;
    }
    
    // Toggle from layer 3 to 4 (going behind tree)
    if (state.currentLayer === 3 && fishX > treeEdgeOnScreen + this.TREE_CLEARANCE && state.readyToToggle) {
      state.currentLayer = 4;
      state.readyToToggle = false;
      state.lastTreeEdgeX = treeEdgeOnScreen;
    }
    // Toggle from layer 4 to 3 (coming in front of tree)
    else if (state.currentLayer === 4 && fishX < treeEdgeOnScreen - this.TREE_CLEARANCE && state.readyToToggle) {
      state.currentLayer = 3;
      state.readyToToggle = false;
      state.lastTreeEdgeX = treeEdgeOnScreen;
    }
  }

  private drawTurbulenceParticles(): void {
    this.turbulenceParticles.forEach(particle => {
      this.ctx.save();
      
      // Fade out as particle ages
      const fade = 1 - (particle.life / particle.maxLife);
      
      // Parse color and create bubble appearance
      let r = 200, g = 220, b = 255;
      if (particle.color && particle.color.startsWith('#')) {
        const hex = particle.color.replace('#', '');
        r = parseInt(hex.substring(0, 2), 16);
        g = parseInt(hex.substring(2, 4), 16);
        b = parseInt(hex.substring(4, 6), 16);
        // Lighten the color for bubble effect
        r = Math.min(255, r + 50);
        g = Math.min(255, g + 50);
        b = Math.min(255, b + 50);
      }
      
      this.ctx.globalAlpha = fade * 0.4;
      this.ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${fade * 0.5})`;
      
      // Draw bubble
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, Math.max(0, particle.size), 0, Math.PI * 2);
      this.ctx.fill();
      
      // Add highlight for bubble effect
      this.ctx.fillStyle = `rgba(255, 255, 255, ${fade * 0.6})`;
      this.ctx.beginPath();
      this.ctx.arc(
        particle.x - particle.size * 0.3,
        particle.y - particle.size * 0.3,
        particle.size * 0.3,
        0,
        Math.PI * 2
      );
      this.ctx.fill();
      
      this.ctx.restore();
    });
  }

  private drawParallaxLayersWithFish(): void {
    if (!this.parallaxLayers.length) return;

    const time = this.frameTime * 0.001; // Use cached frame time

    // Draw layers from background (4) to foreground (0), interleaving fish at their current layer
    for (let depth = 4; depth >= 0; depth--) {
      const layer = this.parallaxLayers[depth];

      // Draw the parallax layer if it exists
      if (layer) {
        this.ctx.save();
        this.ctx.filter = `blur(${layer.blur}px) brightness(${layer.brightness})`;
        this.ctx.globalAlpha = 0.3 + (4 - depth) * 0.15;
        this.ctx.translate(layer.offset.x, layer.offset.y);
        
        layer.plants.forEach(plant => {
          this.ctx.save();
          this.ctx.translate(plant.x, plant.y);
          this.ctx.rotate(plant.rotation + Math.sin(time * 0.5 + plant.swayOffset) * 0.1);
          this.ctx.scale(layer.scale, layer.scale);
          
          const swayX = Math.sin(time * 0.8 + plant.naturalSway) * 2;
          const swayY = Math.cos(time * 0.6 + plant.naturalSway) * 1;
          this.ctx.translate(swayX, swayY);
          
          ParallaxGardenRenderer['drawPlant'](this.ctx, plant, time);
          
          this.ctx.restore();
        });
        
        this.ctx.restore();
      }

      // After drawing layer 3 or 4, check if any fish should be drawn at this depth
      if (depth === 3 || depth === 4) {
        this.ctx.globalAlpha = 1;
        this.ctx.filter = 'none';
        
        // Draw main koi if it's at this layer
        if (this.koi.fluidState) {
          const koiLayer = this.fishLayerState.get(this.koi.color)?.currentLayer || 3;
          if (koiLayer === depth) {
            this.drawFluidFish(this.koi.fluidState, 1.0);
          }
        }
        
        // Draw companion fish at this layer
        this.companionFish.forEach(companion => {
          if (companion.fluidState) {
            const companionLayer = this.fishLayerState.get(companion.color)?.currentLayer || 3;
            if (companionLayer === depth) {
              this.drawFluidFish(companion.fluidState, 0.9);
            }
          }
        });
      }
    }
  }

private drawFluidFish(fishState: FluidFishState, alpha: number = 1) {
  this.fluidFishEngine.renderFluidFish(this.ctx, fishState, alpha);
}


  private adjustColor(color: string, amount: number): string {
    const hex = color.replace('#', '');
    const num = parseInt(hex, 16);
    const r = Math.max(0, Math.min(255, ((num >> 16) & 0xFF) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0xFF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0xFF) + amount));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }

  private render() {
    // FIXED: Clear canvas completely to prevent ghosting
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Apply camera transformation to render everything in world coordinates
    this.ctx.save();
    this.ctx.translate(-this.camera.x, -this.camera.y);
    
    // Draw water background using extracted renderer
    WaterBackgroundRenderer.drawWaterBackground(
      this.ctx, this.worldWidth, this.worldHeight, this.canvas, 
      this.time, this.camera, this.currentPond, this
    );
    
    // Draw deep pond floor elements using extracted renderer
  //  this.ctx.globalAlpha = 0.2;
   // PondFloorRenderer.drawPondFloor(this.ctx, this.pondFloor, 0.8, 1.0);
    
  //  this.ctx.globalAlpha = 0.25;
   // PondFloorRenderer.drawPondFloor(this.ctx, this.pondFloor, 0.5, 0.8);
    
 //   this.ctx.globalAlpha = 0.3;
 //   PondFloorRenderer.drawPondFloor(this.ctx, this.pondFloor, 0.0, 0.5);
    
    // Draw background decorations
 //   this.ctx.globalAlpha = 0.8;
  //  this.drawDecorations('background');

    // Parallax garden removed for performance
    
    // Draw background fish UNDER lily pads
//  this.backgroundFish.forEach(fish => {
   //   if (fish.fluidState) {
   //     this.drawFluidFish(fish.fluidState, 0.6);
    //  }
  //  });  
//LilyPadRenderer.drawLilyPads(this.ctx, this.lilyPads, 1);
 //   this.ctx.globalAlpha = 0.35;
  //  PlantRenderer.drawPlants(this.ctx, this.plants);
    
  //  this.ctx.globalAlpha = 0.45;
  //  LilyPadRenderer.drawLilyPads(this.ctx, this.lilyPads, 3);
    
//    this.ctx.globalAlpha = 2;
//    this.drawLightRays();
    
//    this.ctx.globalAlpha = 0.7;
//    LilyPadRenderer.drawLilyPads(this.ctx, this.lilyPads, 2);


    
   //   this.ctx.globalAlpha = 1;
    // Draw companion fish UNDER lily pads
//    this.companionFish.forEach(companion => {
//      if (companion.fluidState) {
//        this.drawFluidFish(companion.fluidState, 0.9);
//      }
//    });

 //     this.ctx.globalAlpha = 1;
    // Draw main koi UNDER lily pads too
//    if (this.koi.fluidState) {
//      this.drawFluidFish(this.koi.fluidState, 1.0);
//    }
    
    // Draw ripples and zen pop effects
 //   this.drawRipples();
 //   this.drawZenPopEffects();
 
    // Render orbs using the extracted renderer
  //  OrbRenderer.drawOrbs(this.ctx, this.orbs);
   this.orbs.forEach(orb => {
  orb.pulse += 0.04; // Slower pulse
  orb.glow += 0.03;  // Gentle glow

  const pulseSize = orb.size + Math.sin(orb.pulse) * 1.5;
  const glowIntensity = 0.25 + Math.sin(orb.glow) * 0.15;

  // ✅ Combine main fish & companions
  const allFish = [this.koi, ...this.companionFish];
  const attractedFish = allFish.filter(fish => {
    const dx = fish.x - orb.x;
    const dy = fish.y - orb.y;
    return Math.sqrt(dx * dx + dy * dy) < 80;
  });

  if (attractedFish.length > 0) {
    this.ctx.save();
    this.ctx.translate(orb.x, orb.y);

    // 🌟 Outer glow
    const gradient = this.ctx.createRadialGradient(0, 0, pulseSize * 0.6, 0, 0, pulseSize + 20);
    gradient.addColorStop(0, `rgba(255,255,255,${0.15 * glowIntensity})`);
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    this.ctx.fillStyle = gradient;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, pulseSize + 20, 0, Math.PI * 2);
    this.ctx.fill();

    // 🎯 Main ring (animated gradient stroke)
    const ringGradient = this.ctx.createLinearGradient(-pulseSize, 0, pulseSize, 0);
    ringGradient.addColorStop(0, `rgba(173,216,230,${0.8 * glowIntensity})`); // lightblue
    ringGradient.addColorStop(0.5, `rgba(255,255,255,${glowIntensity})`); // white
    ringGradient.addColorStop(1, `rgba(173,216,230,${0.8 * glowIntensity})`);
    this.ctx.strokeStyle = ringGradient;
    this.ctx.lineWidth = 2.5;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, pulseSize + 15, 0, Math.PI * 2);
    this.ctx.stroke();

    // ✨ Optional sparkle dots around the ring
    for (let i = 0; i < 5; i++) {
      const angle = (performance.now() / 500 + i) * 0.8; // moving sparkles
      const sx = Math.cos(angle) * (pulseSize + 15);
      const sy = Math.sin(angle) * (pulseSize + 15);
      this.ctx.fillStyle = `rgba(255,255,255,${0.4 * glowIntensity})`;
      this.ctx.beginPath();
      this.ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }
});

    // Draw foreground decorations
//    this.ctx.globalAlpha = 0.4;
 //   this.drawDecorations('foreground');
  
    //waterdistortion
      this.ctx.globalAlpha = 1;
    this.drawWaterSpecs(0);
    
    // Draw bubble trails from fish
    this.drawTurbulenceParticles();

    // Draw parallax layers with fish spiraling between layers 3 and 4
    this.drawParallaxLayersWithFish();
  
    // Reset global alpha
    this.ctx.globalAlpha = 1;
    // Show fish personality status when relevant
    const personality = FISH_PERSONALITIES[this.koi.color as keyof typeof FISH_PERSONALITIES];
    if (this.fishState.isResting || this.fishState.isSpinning || this.fishState.isHesitating) {
      this.ctx.save();
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
      this.ctx.lineWidth = 1;
      this.ctx.font = '12px Arial';
      this.ctx.textAlign = 'center';
      
      let statusText = '';
      if (this.fishState.isResting) statusText = `💤 ${personality?.name} is resting`;
      else if (this.fishState.isSpinning) statusText = `🌀 ${personality?.name} is spinning!`;
      else if (this.fishState.isHesitating) statusText = `🤔 ${personality?.name} is hesitating`;
      
      this.ctx.strokeText(statusText, this.koi.x, this.koi.y - this.koi.size - 10);
      this.ctx.fillText(statusText, this.koi.x, this.koi.y - this.koi.size - 10);
      this.ctx.restore();
    }
    
    // Restore camera transformation
    this.ctx.restore();
  }

  private updateCamera(): void {
    // Smoothly follow the main koi
    const targetCameraX = this.koi.x - this.canvas.width / 2;
    const targetCameraY = this.koi.y - this.canvas.height / 2;
    
    // Constrain camera to world bounds
    const maxCameraX = this.worldWidth - this.canvas.width;
    const maxCameraY = this.worldHeight - this.canvas.height;
    
    const constrainedTargetX = Math.max(0, Math.min(maxCameraX, targetCameraX));
    const constrainedTargetY = Math.max(0, Math.min(maxCameraY, targetCameraY));
    
    // Smooth camera movement
    this.camera.x += (constrainedTargetX - this.camera.x) * this.camera.smoothing;
    this.camera.y += (constrainedTargetY - this.camera.y) * this.camera.smoothing;
  }

  private updateFluidFishStates(deltaTime: number = 16): void {
    const allFishStates: FluidFishState[] = [];
    
    // Collect all fluid states
    if (this.koi.fluidState) allFishStates.push(this.koi.fluidState);
    this.companionFish.forEach(c => { if (c.fluidState) allFishStates.push(c.fluidState); });
    this.backgroundFish.forEach(f => { if (f.fluidState) allFishStates.push(f.fluidState); });
    
    const bounds = { width: this.worldWidth, height: this.worldHeight, padding: -80 };
    
    // Update main koi fluid state
    if (this.koi.fluidState) {
      this.koi.fluidState._internalTarget = { x: this.koi.x, y: this.koi.y };
      this.fluidFishEngine.updateFishSpine(this.koi.fluidState, allFishStates, deltaTime, bounds);
      this.koi.fluidState.baseSize = this.koi.size;
      this.koi.fluidState.color = this.koi.color;
      
      // Update layer toggle state for spiraling effect
      this.updateFishLayerToggle(this.koi.color, this.koi.x);
      
      // Create bubble trail for main koi
      this.createBubbleTrail(this.koi.fluidState, 0);
    }

    // Update companion fish fluid states
    this.companionFish.forEach((companion, index) => {
      if (companion.fluidState) {
        companion.fluidState._internalTarget = { x: companion.x, y: companion.y };
        this.fluidFishEngine.updateFishSpine(companion.fluidState, allFishStates, deltaTime, bounds);
        companion.fluidState.baseSize = companion.size;
        companion.fluidState.color = companion.color;
        
        // Update layer toggle state for spiraling effect
        this.updateFishLayerToggle(companion.color, companion.x);
        
        // Create bubble trail for companion fish
        this.createBubbleTrail(companion.fluidState, index + 1);
      }
    });

    // Update background fish fluid states (no trails for background fish to save performance)
    this.backgroundFish.forEach(fish => {
      if (fish.fluidState) {
        fish.fluidState._internalTarget = { x: fish.x, y: fish.y };
        this.fluidFishEngine.updateFishSpine(fish.fluidState, allFishStates, deltaTime, bounds);
        fish.fluidState.baseSize = fish.size;
        fish.fluidState.color = fish.color;
      }
    });
  }

  private gameLoop = () => {
    if (!this.isRunning) return;

    // Calculate actual delta time for smooth animations
    const currentTime = performance.now();
    const deltaTime = this.lastFrameTime ? Math.min(currentTime - this.lastFrameTime, 32) : 16;
    this.lastFrameTime = currentTime;
    
    // Cache current time for this frame
    this.frameTime = currentTime;

    this.updateKoi();
    this.updateCompanionFish();
    this.updateBackgroundFish();
    this.updateOrbs();
    this.updateEnvironment();
    this.updateFluidFishStates(deltaTime);
    this.updateTurbulenceParticles();
    this.updateCamera();
    this.checkCollisions();
    this.render();

    this.animationId = requestAnimationFrame(this.gameLoop);
  };

  public updateGameState(newState: GameStateUpdate): void {
    // Check for companion fish changes using cached hash (avoid JSON.stringify every frame)
    const newCompanionFish = newState.companionFish || [];
    const newCompanionHash = newCompanionFish.join(',');
    const companionsChanged = this.lastCompanionFishHash !== newCompanionHash;
    const oldCompanionFish = this.gameState.companionFish || [];
    
    if (companionsChanged) {
      this.lastCompanionFishHash = newCompanionHash;
    }
    
    this.gameState = { ...this.gameState, ...newState };
    this.koi.speed = newState.koiSpeed;

    // Joystick input
    if (newState.joystick) {
      this.joystick = newState.joystick;
    }
    
    // Update pond if changed
    if (newState.currentPond && this.currentPond !== newState.currentPond) {
      this.currentPond = newState.currentPond;
    }
    
    // Spawn companion fish with animation when they change
    if (companionsChanged) {
      this.spawnCompanionFishWithAnimation(oldCompanionFish, newCompanionFish);
    }
    
    // Update decorations when activeDecorations change (use length check first as quick filter)
    const newDecorations = newState.activeDecorations;
    const oldDecorations = this.gameState.activeDecorations;
    if (newDecorations && (!oldDecorations || newDecorations.length !== oldDecorations.length || newDecorations.join(',') !== oldDecorations.join(','))) {
      this.updateActiveDecorations(newDecorations);
    }
    
    // Reset fish behavior when color changes (new personality) and apply fish-specific size
    if (this.koi.color !== newState.koiColor) {
      this.fishState = {
        fatigue: 0,
        maxFatigue: 100,
        isResting: false,
        restStartTime: 0,
        lastMoveTime: 0,
        rapidMovementCount: 0,
        circlingDetection: [],
        personalityMultiplier: 1,
        isSpinning: false,
        spinStartTime: 0,
        spinDuration: 800,
        isInvestigating: false,
        investigateTarget: { x: 0, y: 0 },
        investigateStartTime: 0,
        hesitationStartTime: 0,
        isHesitating: false,
        lastTargetChange: 0,
        owned: false,
        lastMovementTime: 0,
        movementSpeed: 0
      };
      
      // Initialize growth data for new fish and apply its size
      this.initializeFishGrowthData(newState.koiColor);
      this.koi.size = this.getCurrentFishSize();
    }
    this.koi.color = newState.koiColor;

    // Apply equipped pattern to main koi's fluid state
    if (newState.equippedPattern && this.koi.fluidState) {
      const patternMap: Record<string, 'none' | 'stripes' | 'spots' | 'gradient' | 'scales' | 'marble' | 'koi_classic' | 'sakura'> = {
        'pattern_none': 'none',
        'pattern_stripes': 'stripes',
        'pattern_spots': 'spots',
        'pattern_gradient': 'gradient',
        'pattern_scales': 'scales',
        'pattern_marble': 'marble',
        'pattern_koi_classic': 'koi_classic',
        'pattern_sakura': 'sakura'
      };
      this.koi.fluidState.patternType = patternMap[newState.equippedPattern] || 'none';
    }

    // Apply glow effect to main koi's fluid state
    if (this.koi.fluidState) {
      this.koi.fluidState.hasGlow = newState.isGlowActive ?? false;
    }

    // Store speedUpgradeTier in gameState for use in updateKoi
    if (newState.speedUpgradeTier !== undefined) {
      (this.gameState as any).speedUpgradeTier = newState.speedUpgradeTier;
    }
  }

  public start(): void {
    if (this.isRunning) {
      return;
    }
    
    this.isRunning = true;
    
    // Ensure canvas has proper dimensions
    if (this.canvas.width === 0 || this.canvas.height === 0) {
      this.canvas.width = this.canvas.parentElement?.clientWidth || 800;
      this.canvas.height = this.canvas.parentElement?.clientHeight || 600;
      this.initializeGame();
    }
    
    // Generate companion fish
    this.generateCompanionFish();

    // Initialize frame timer
    this.lastFrameTime = performance.now();
    
    this.gameLoop();
  }

  public stop(): void {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }

  public handleResize(): void {
    // Update decoration manager canvas size
    this.decorationManager.updateCanvasSize(this.canvas.width, this.canvas.height);
    
    // Adjust positions to stay within new canvas bounds
    this.koi.x = Math.min(this.koi.x, this.worldWidth - this.koi.size);
    this.koi.y = Math.min(this.koi.y, this.worldHeight - this.koi.size);
    this.koi.targetX = this.koi.x;
    this.koi.targetY = this.koi.y;
    
    // Update background fish positions
    this.backgroundFish.forEach(fish => {
      fish.x = Math.min(fish.x, this.worldWidth - fish.size);
      fish.y = Math.min(fish.y, this.worldHeight - fish.size);
      fish.targetX = Math.random() * this.worldWidth;
      fish.targetY = Math.random() * this.worldHeight;
    });
    
    // Update companion fish positions
    this.companionFish.forEach(companion => {
      companion.x = Math.min(companion.y, this.worldWidth - companion.size);
      companion.y = Math.min(companion.y, this.worldHeight - companion.size);
    });
    
    // Regenerate environment for new canvas size
    this.orbs = [];
    this.lilyPads = [];
    this.plants = [];
    this.lightRays = [];
    this.pondFloor = [];
    this.generateOrbs();
    this.generateLilyPads();
    this.generatePlants();
    this.generateLightRays();
    this.generatePondFloor();
  }

  public destroy(): void {
    this.stop();
    this.decorationManager.saveToStorage('zenKoiDecorationPlacements');
  }

  // Decoration management methods
  public addDecoration(decorationId: string): boolean {
    const placement = this.decorationManager.addDecoration(decorationId);
    if (placement) {
      this.decorationManager.saveToStorage('zenKoiDecorationPlacements');
      return true;
    }
    return false;
  }

  public removeDecoration(decorationId: string): boolean {
    const success = this.decorationManager.removeDecoration(decorationId);
    if (success) {
      this.decorationManager.saveToStorage('zenKoiDecorationPlacements');
    }
    return success;
  }

  public updateActiveDecorations(activeDecorationIds: string[]): void {
    // Clear existing decorations
    this.decorationManager.clear();
    
    // Add active decorations
    activeDecorationIds.forEach(id => {
      this.decorationManager.addDecoration(id);
    });
    
    this.decorationManager.saveToStorage('zenKoiDecorationPlacements');
  }

  private drawDecorations(layer: 'background' | 'foreground'): void {
    const decorations = this.decorationManager.getActiveDecorations();
    const time = Date.now();
    
    decorations
      .filter(decoration => decoration.layer === layer)
      .forEach(decoration => {
        DecorationRenderer.render({
          ctx: this.ctx,
          decoration,
          time,
          canvasWidth: this.canvas.width,
          canvasHeight: this.canvas.height
        });
      });
  }

  getCameraPosition() {
  return { x: this.camera.x, y: this.camera.y };
}
}
