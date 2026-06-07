
export interface PreloadProgress {
  loaded: number;
  total: number;
  percentage: number;
  currentAsset: string;
}

export interface PreloadedAssets {
  images: Map<string, HTMLImageElement>;
  audio: Map<string, AudioBuffer | HTMLAudioElement>;
  fishStates: any[];
  terrainData: any;
  parallaxLayers: any[];
}

export class AssetPreloader {
  private assets: PreloadedAssets = {
    images: new Map(),
    audio: new Map(),
    fishStates: [],
    terrainData: null,
    parallaxLayers: []
  };

  private progress: PreloadProgress = {
    loaded: 0,
    total: 0,
    percentage: 0,
    currentAsset: ''
  };

  private onProgressCallback?: (progress: PreloadProgress) => void;

  setProgressCallback(callback: (progress: PreloadProgress) => void) {
    this.onProgressCallback = callback;
  }

  private updateProgress(currentAsset: string) {
    this.progress.loaded++;
    this.progress.currentAsset = currentAsset;
    this.progress.percentage = Math.round((this.progress.loaded / this.progress.total) * 100);
    
    console.log(`Preloading: ${currentAsset} (${this.progress.loaded}/${this.progress.total})`);
    
    if (this.onProgressCallback) {
      this.onProgressCallback({ ...this.progress });
    }
  }

  private async preloadImage(src: string, key: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.assets.images.set(key, img);
        this.updateProgress(key);
        resolve(img);
      };
      img.onerror = () => {
        console.warn(`Failed to load image: ${src}`);
        this.updateProgress(key);
        reject(new Error(`Failed to load ${src}`));
      };
      img.src = src;
    });
  }

  private async preloadAudio(src: string, key: string): Promise<void> {
    try {
      // For Web Audio API compatibility
      if (window.AudioContext || (window as any).webkitAudioContext) {
        const response = await fetch(src);
        const arrayBuffer = await response.arrayBuffer();
        
        // We'll store the raw buffer for now, actual AudioContext decoding happens in AudioManager
        this.assets.audio.set(key, arrayBuffer as any);
      } else {
        // Fallback to HTML5 Audio
        const audio = new Audio(src);
        await new Promise((resolve, reject) => {
          audio.addEventListener('canplaythrough', resolve);
          audio.addEventListener('error', reject);
          audio.load();
        });
        this.assets.audio.set(key, audio);
      }
      
      this.updateProgress(key);
    } catch (error) {
      console.warn(`Failed to load audio: ${src}`, error);
      this.updateProgress(key);
    }
  }

  private generateFishStates() {
    console.log('Generating fish states...');
    
    // Pre-generate common fish states to avoid runtime allocation
    const fishColors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#6c5ce7', '#a0d911'];
    const fishSizes = [15, 20, 25, 30, 35];
    
    for (const color of fishColors) {
      for (const size of fishSizes) {
        // Pre-warm fish state objects
        this.assets.fishStates.push({
          color,
          size,
          speed: 0.5 + Math.random() * 2,
          bendiness: 0.7 + Math.random() * 0.4,
          finColor: this.adjustColor(color, 60),
          scaleColor: this.adjustColor(color, 50),
          // Pre-calculate spine segments for performance
          spineLength: Math.floor(size / 2) + 10
        });
      }
    }
    
    this.updateProgress('fish-states');
  }

  private generateTerrainData() {
    console.log('Pre-generating terrain data...');
    
    // Pre-generate terrain patterns for different pond types
    this.assets.terrainData = {
      tranquil: this.generateTerrainPattern('tranquil'),
      sunset: this.generateTerrainPattern('sunset'),
      mystical: this.generateTerrainPattern('mystical'),
      emerald: this.generateTerrainPattern('emerald'),
      crystal: this.generateTerrainPattern('crystal')
    };
    
    this.updateProgress('terrain-data');
  }

  private generateTerrainPattern(pondType: string) {
    // Generate static terrain data that can be reused
    const pattern = {
      rocks: [],
      plants: [],
      floor: {
        gradient: this.getPondGradient(pondType),
        texture: this.generateFloorTexture(pondType)
      }
    };

    // Generate rock positions
    for (let i = 0; i < 20; i++) {
      pattern.rocks.push({
        x: Math.random() * 800,
        y: Math.random() * 600,
        size: 10 + Math.random() * 30,
        type: Math.floor(Math.random() * 3)
      });
    }

    // Generate plant positions
    for (let i = 0; i < 15; i++) {
      pattern.plants.push({
        x: Math.random() * 800,
        y: Math.random() * 600,
        height: 20 + Math.random() * 40,
        sway: Math.random() * Math.PI * 2
      });
    }

    return pattern;
  }

  private generateParallaxLayers() {
    console.log('Pre-generating parallax layers...');
    
    // Pre-calculate parallax layer data
    this.assets.parallaxLayers = [
      {
        name: 'background-mountains',
        speed: 0.1,
        elements: this.generateMountainElements()
      },
      {
        name: 'midground-trees',
        speed: 0.3,
        elements: this.generateTreeElements()
      },
      {
        name: 'foreground-reeds',
        speed: 0.8,
        elements: this.generateReedElements()
      }
    ];
    
    this.updateProgress('parallax-layers');
  }

  private generateMountainElements() {
    const mountains = [];
    for (let i = 0; i < 8; i++) {
      mountains.push({
        x: i * 150,
        height: 100 + Math.random() * 150,
        width: 80 + Math.random() * 100,
        color: `hsl(${220 + Math.random() * 40}, 30%, ${20 + Math.random() * 20}%)`
      });
    }
    return mountains;
  }

  private generateTreeElements() {
    const trees = [];
    for (let i = 0; i < 12; i++) {
      trees.push({
        x: i * 100,
        height: 60 + Math.random() * 80,
        trunkWidth: 8 + Math.random() * 6,
        canopyRadius: 25 + Math.random() * 20
      });
    }
    return trees;
  }

  private generateReedElements() {
    const reeds = [];
    for (let i = 0; i < 25; i++) {
      reeds.push({
        x: i * 40,
        height: 30 + Math.random() * 50,
        thickness: 2 + Math.random() * 3,
        swayPhase: Math.random() * Math.PI * 2
      });
    }
    return reeds;
  }

  private getPondGradient(pondType: string): string[] {
    const gradients = {
      tranquil: ['#2c5f41', '#1a3b28'],
      sunset: ['#d4834a', '#8b4513'],
      mystical: ['#2E4A7C', '#1a2e4c'],
      emerald: ['#1f7357', '#0f3d2b'],
      crystal: ['#65abcf', '#4a8db8']
    };
    return gradients[pondType] || gradients.tranquil;
  }

  private generateFloorTexture(pondType: string) {
    // Pre-generate texture patterns that can be cached
    return {
      pattern: 'noise',
      scale: 0.02,
      intensity: 0.3,
      pondType
    };
  }

  private adjustColor(color: string, adjustment: number): string {
    // Simple color adjustment utility
    const hex = color.replace('#', '');
    let r = parseInt(hex.substr(0, 2), 16);
    let g = parseInt(hex.substr(2, 2), 16);
    let b = parseInt(hex.substr(4, 2), 16);

    r = Math.max(0, Math.min(255, r + adjustment));
    g = Math.max(0, Math.min(255, g + adjustment));
    b = Math.max(0, Math.min(255, b + adjustment));

    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }

  async preloadAll(): Promise<PreloadedAssets> {
    console.log('Starting asset preloading...');
    
    // Calculate total items to preload
    const imageAssets = [
      // Add actual image paths here when available
      // { src: '/images/fish-sprite.png', key: 'fish-sprite' },
      // { src: '/images/lily-pad.png', key: 'lily-pad' },
    ];

    const audioAssets = [
      // Add actual audio paths here when available
      // { src: '/audio/ambient-water.mp3', key: 'ambient-water' },
      // { src: '/audio/bubble.mp3', key: 'bubble' },
    ];

    this.progress.total = imageAssets.length + audioAssets.length + 4; // +4 for generated data
    this.progress.loaded = 0;

    const promises: Promise<any>[] = [];

    // Preload images
    for (const asset of imageAssets) {
      promises.push(this.preloadImage(asset.src, asset.key));
    }

    // Preload audio
    for (const asset of audioAssets) {
      promises.push(this.preloadAudio(asset.src, asset.key));
    }

    // Generate synthetic data
    promises.push(Promise.resolve().then(() => this.generateFishStates()));
    promises.push(Promise.resolve().then(() => this.generateTerrainData()));
    promises.push(Promise.resolve().then(() => this.generateParallaxLayers()));

    // Wait for all assets with error handling
    await Promise.allSettled(promises);

    console.log('Asset preloading complete!');
    return this.assets;
  }

  getAssets(): PreloadedAssets {
    return this.assets;
  }

  getProgress(): PreloadProgress {
    return { ...this.progress };
  }
}

// Main preload function for easy integration
export async function preloadAssets(
  onProgress?: (progress: PreloadProgress) => void
): Promise<PreloadedAssets> {
  const preloader = new AssetPreloader();
  
  if (onProgress) {
    preloader.setProgressCallback(onProgress);
  }

  return await preloader.preloadAll();
}
