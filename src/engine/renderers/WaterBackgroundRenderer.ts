import type { GameEngine } from "../GameEngine";
import { OrbRenderer } from './OrbRenderer';
import { perlin2D } from '../../utils/perlin';
import ParticleLayer from '../../components/game/ParticleLayer';


export class WaterBackgroundRenderer {
  private static parallaxImages: HTMLImageElement[] = Array.from({ length: 7 }, (_, i) => {
    const img = new Image();
    img.src = `/lovable-uploads/${i + 1}.png`;
    return img;
  });

  // Premium water effects state
  private static waterParams = {
    baseColor: { r: 135, g: 206, b: 235 },
    surfaceColor: { r: 200, g: 240, b: 255 },
    deepColor: { r: 70, g: 130, b: 180 },
    transparency: 0.85,
    refractiveIndex: 1.33,
    waveIntensity: 1.0,
    causticStrength: 0.8,
    particleDensity: 1.0,
    glowIntensity: 0.6
  };

  // Splash cursor fluid dynamics state
  private static lastMousePos = { x: 0, y: 0 };
  private static fluidParticles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    size: number;
  }> = [];

  private static lastTime = 0;
  private static noiseOffset = { x: 0, y: 0 };

  static drawWaterBackground(
    ctx: CanvasRenderingContext2D,
    worldWidth: number,
    worldHeight: number,
    canvas: HTMLCanvasElement,
    time: number,
    camera: { x: number; y: number },
    currentPond: string,
    game: GameEngine
  ) {
    // Update water parameters based on current pond
    this.updateWaterParams(currentPond);

    
    // Initialize splash cursor if not already done
  //  this.initSplashCursor();
    
    // Update time-based effects
    const currentTime = Date.now() * 0.001;
    this.noiseOffset.x += 0.006;
    this.noiseOffset.y += 0.004;
    const centerX = worldWidth / 2;
    const centerY = worldHeight / 2;

    // 🌈 1️⃣ Radial Gradient
    const colors = this.getPondGradient(currentPond);
    const gradient = ctx.createRadialGradient(
      centerX, centerY, 0,
      centerX, centerY, Math.max(worldWidth, worldHeight) / 1.4
    );
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(0.4, colors[1]);
    gradient.addColorStop(0.8, colors[2]);
    gradient.addColorStop(1, colors[3]);

    ctx.save();
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, worldWidth, worldHeight);
    ctx.restore();



    
    
 const koi = game.getKoi();
function isFishInsideTree(koi: {x:number, y:number}, tree: {x:number, y:number, width:number, height:number, curve:number}) {
  const dx = (koi.x - tree.x) / ((tree.width + tree.curve) / 2);
  const dy = (koi.y - tree.y) / (tree.height / 2);
  return (dx*dx + dy*dy) <= 1; // inside ellipse
}
    
let fishLayer = 3;
let insideTree = false;

    
    // 🌲 2️⃣ Parallax Forest Layers
    //     const parallaxSpeeds = [1.00, 0.6, 0.45, 0.35, 0.30, 0.27, 0.25]; // 7 = 
    //   const parallaxSpeeds = [0.04, 0.09, 0.15, 0.35, 0.6, 0.90, 1.3]; // 7 = farthest
          const parallaxSpeeds = [0.01, 0.02, 0.04, 0.08, 0.16, 0.32]; // 7 = farthest
    for (let i = 7; i >= 1; i--) {
      const img = WaterBackgroundRenderer.parallaxImages[i - 1];
      const speed = parallaxSpeeds[7 - i];
      const offsetX = -camera.x * speed;
      const offsetY = -camera.y * speed;

      
// Rough starting guess based on your PNG proportions
const treeHitboxes = [
  // Left tree trunk (bottom → top)
  { x: 500, y: 500, width: 120, height: 300, curve: 50 },
  { x: 480, y: 250, width: 160, height: 200, curve: 70 },

  // Right tree trunk (bottom → top)
  { x: 500, y: 1020, width: 160, height: 320, curve: 60 },
  { x: 550, y: 1300, width: 200, height: 220, curve: 80 },
];

function drawTreeHitboxes(ctx, hitboxes, offsetX, offsetY) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,0,0,0.6)';
  ctx.fillstyle='rgba(255,254,253.0.5)';
  ctx.lineWidth = 2;

  hitboxes.forEach(hb => {
    ctx.beginPath();
    ctx.ellipse(
      hb.x + offsetX,
      hb.y + offsetY,
      (hb.width + hb.curve) / 2,
      hb.height / 2,
      0, 0, Math.PI * 2
    );
    //ctx.stroke();
   // ctx.fill();
  });

  ctx.restore();
}
      ctx.save();
      ctx.globalAlpha = 1;
     const imgWidth = worldWidth * 1.4; //1.7 & 1.8 respectively
const imgHeight = worldHeight * 1.4;

// Draw the layer at least twice horizontally so it loops seamlessly
for (let t = -1; t <= 2; t++) {
  ctx.drawImage(img, offsetX -1000 + t * imgWidth, offsetY, imgWidth, imgHeight);
}


    //  ctx.drawImage(img, offsetX, offsetY, worldWidth*1.2, worldHeight*1.2);
      ctx.restore();

      // 🐟 Insert game objects on specific layers
//if (i === 3) {
  
 // game.renderLilyPads(2);
// const koi = game.getKoi();
//  if (koi?.fluidState) {
//    game.renderFluidFish(koi.fluidState, 1.0);
 // }
 // }
      if (i === 3) {
  drawTreeHitboxes(ctx, treeHitboxes, offsetX, offsetY);
}


      if (i === 3 || i === 4) {
        const koi = game.getKoi();
    // Check all tree hitboxes
    let currentlyInside = false;
    for (const tree of treeHitboxes) {
      if (isFishInsideTree(koi, tree)) {
        currentlyInside = true;
        break;
      }
    }

    // Toggle only when crossing edge
    if (currentlyInside && !insideTree) {
      fishLayer = 3; // go behind
    } else if (!currentlyInside && insideTree) {
      fishLayer = 3; // go front
    }

    insideTree = currentlyInside;
  }

  if (i === fishLayer) {
     const koi = game.getKoi();
  if (koi?.fluidState) {
    game.renderFluidFish(koi.fluidState, 1.0);
  }
  
  
    
  }


if (i === 4) {
 const gctx = game.getCtx();
  gctx.globalAlpha = 1;
// OrbRenderer.drawOrbs(gctx, game.getOrbs());
OrbRenderer.drawOrbs(gctx, game.getOrbs(), performance.now());
  game.renderRipples();
  
const companions = game.getCompanionFish();
  companions.forEach(f => {
    if (f.fluidState) game.renderFluidFish(f.fluidState, 0.9);
});

  // Render splash cursor fluid dynamics
 // this.updateSplashCursor(currentTime);
 // this.renderSplashCursor(ctx);
  
  // Enhanced ripples and surface tension effects
  this.renderEnhancedRipples(ctx, [], worldWidth, worldHeight, currentTime);
  this.renderSurfaceTension(ctx, worldWidth, worldHeight, currentTime);

  gctx.globalAlpha = 0.7;
  game.renderLilyPads(1);
}

if (i === 2) {
  // Layer 2: Surface water effects and caustics
  this.renderWaterSurface(ctx, worldWidth, worldHeight, currentTime);
  this.renderSurfaceCaustics(ctx, worldWidth, worldHeight, currentTime);
  
  const gctx = game.getCtx();
//  gctx.globalAlpha = 0.3;
//  game.renderLilyPads(0);
// ParticleLayer;
}

if (i === 7) {
  // Layer 7: Deepest water depth shader and background particles
  this.renderWaterDepthEffects(ctx, worldWidth, worldHeight, currentPond);
  this.renderBackgroundParticles(ctx, worldWidth, worldHeight, currentTime);
}

if (i === 6) {
  // Layer 6: Background fish and deep caustics
  const backgroundFish = game.getBackgroundFish();
  backgroundFish.forEach(f => {
    if (f.fluidState) game.renderFluidFish(f.fluidState, 0.6);
  });
  this.renderDeepCaustics(ctx, worldWidth, worldHeight, currentTime);
}

if (i === 5) {
  // Layer 5: Fluid dynamics and reflection layer
  this.renderFluidDynamics(ctx, worldWidth, worldHeight, currentTime);
  this.renderReflectionLayer(ctx, worldWidth, worldHeight, currentTime);
}

    }
  }

  // Premium water effects methods
  private static updateWaterParams(currentPond: string) {
    switch (currentPond) {
      case 'tranquil':
        this.waterParams = {
          baseColor: { r: 135, g: 206, b: 235 },
          surfaceColor: { r: 200, g: 240, b: 255 },
          deepColor: { r: 70, g: 130, b: 180 },
          transparency: 0.9,
          refractiveIndex: 1.33,
          waveIntensity: 0.7,
          causticStrength: 0.6,
          particleDensity: 0.8,
          glowIntensity: 0.4
        };
        break;
      case 'mystical':
        this.waterParams = {
          baseColor: { r: 153, g: 102, b: 204 },
          surfaceColor: { r: 230, g: 215, b: 255 },
          deepColor: { r: 75, g: 50, b: 130 },
          transparency: 0.8,
          refractiveIndex: 1.5,
          waveIntensity: 1.2,
          causticStrength: 1.0,
          particleDensity: 1.5,
          glowIntensity: 0.9
        };
        break;
      case 'sunset':
        this.waterParams = {
          baseColor: { r: 255, g: 165, b: 0 },
          surfaceColor: { r: 255, g: 228, b: 181 },
          deepColor: { r: 255, g: 99, b: 71 },
          transparency: 0.85,
          refractiveIndex: 1.35,
          waveIntensity: 1.0,
          causticStrength: 1.2,
          particleDensity: 1.2,
          glowIntensity: 0.8
        };
        break;
      case 'emerald':
        this.waterParams = {
          baseColor: { r: 16, g: 185, b: 129 },
          surfaceColor: { r: 110, g: 231, b: 183 },
          deepColor: { r: 6, g: 78, b: 59 },
          transparency: 0.88,
          refractiveIndex: 1.4,
          waveIntensity: 0.9,
          causticStrength: 0.9,
          particleDensity: 1.0,
          glowIntensity: 0.7
        };
        break;
      case 'crystal':
        this.waterParams = {
          baseColor: { r: 6, g: 182, b: 212 },
          surfaceColor: { r: 165, g: 243, b: 252 },
          deepColor: { r: 22, g: 78, b: 99 },
          transparency: 0.95,
          refractiveIndex: 1.31,
          waveIntensity: 0.8,
          causticStrength: 1.1,
          particleDensity: 0.9,
          glowIntensity: 0.6
        };
        break;
    }
  }

  private static renderWaterDepthEffects(ctx: CanvasRenderingContext2D, width: number, height: number, currentPond: string) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    
    // Create depth gradient based on pond type
    const gradient = ctx.createRadialGradient(
      width / 2, height / 2, 0,
      width / 2, height / 2, Math.max(width, height) / 2
    );
    
    const { deepColor, baseColor } = this.waterParams;
    gradient.addColorStop(0, `rgba(${deepColor.r}, ${deepColor.g}, ${deepColor.b}, 0.8)`);
    gradient.addColorStop(0.6, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.4)`);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  private static renderBackgroundParticles(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
    ctx.save();
    ctx.globalAlpha = 0.1;
    
    const particleCount = Math.floor(this.waterParams.particleDensity * 50);
    for (let i = 0; i < particleCount; i++) {
      const x = (i * 137.5) % width;
      const y = (i * 213.7) % height;
      const size = 1 + Math.sin(time + i) * 0.5;
      const alpha = 0.3 + Math.sin(time * 0.5 + i) * 0.2;
      
      ctx.globalAlpha = alpha * 0.4;
      ctx.fillStyle = `rgba(${this.waterParams.surfaceColor.r}, ${this.waterParams.surfaceColor.g}, ${this.waterParams.surfaceColor.b}, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.restore();
  }

  private static renderDeepCaustics(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
    ctx.save();
    ctx.globalAlpha = this.waterParams.causticStrength * 0.3;
    ctx.globalCompositeOperation = 'screen';
    
    // Create caustic patterns using Perlin noise
    const scale = 100;
    for (let x = 0; x < width; x += scale) {
      for (let y = 0; y < height; y += scale) {
        const noise1 = perlin2D(x * 0.01 + time, y * 0.01 + time) || 0;
        const noise2 = perlin2D(x * 0.02 - time, y * 0.02 - time) || 0;
        const intensity = (noise1 + noise2) * 0.5 + 0.5;
        
        if (intensity > 0.6) {
          const size = 20 + intensity * 30;
          const alpha = (intensity - 0.6) * 2;
          
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
          gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.6})`);
          gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
          
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    
    ctx.restore();
  }

  private static renderFluidDynamics(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'multiply';
    
    // Create flowing patterns
    const flowGradient = ctx.createLinearGradient(0, 0, width, height);
    const { baseColor, surfaceColor } = this.waterParams;
    
    flowGradient.addColorStop(0, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.3)`);
    flowGradient.addColorStop(0.5 + Math.sin(time) * 0.2, `rgba(${surfaceColor.r}, ${surfaceColor.g}, ${surfaceColor.b}, 0.6)`);
    flowGradient.addColorStop(1, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.3)`);
    
    ctx.fillStyle = flowGradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  private static renderReflectionLayer(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.globalCompositeOperation = 'overlay';
    
    // Create reflection shimmer
    for (let i = 0; i < 5; i++) {
      const x = (Math.sin(time + i) * 0.5 + 0.5) * width;
      const y = height * 0.3 + Math.sin(time * 0.5 + i) * 50;
      
      const gradient = ctx.createLinearGradient(x - 100, y - 20, x + 100, y + 20);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(x - 100, y - 20, 200, 40);
    }
    
    ctx.restore();
  }

  private static renderEnhancedRipples(ctx: CanvasRenderingContext2D, ripples: any[], width: number, height: number, time: number) {
    if (!ripples || ripples.length === 0) return;
    
    ctx.save();
    ctx.globalAlpha = 0.6;
    
    ripples.forEach((ripple, index) => {
      if (!isFinite(ripple.x) || !isFinite(ripple.y) || !isFinite(ripple.radius)) return;
      
      const age = time - (ripple.startTime / 1000);
      const frequency = 2 + index * 0.3;
      const waveHeight = 0.5;
      
      // Enhanced wave physics
      const primaryWave = Math.sin(age * frequency) * waveHeight;
      const secondaryWave = Math.sin(age * frequency * 1.5) * waveHeight * 0.3;
      const combinedWave = (primaryWave + secondaryWave) * ripple.alpha;
      
      // Add noise for realism
      const noiseX = perlin2D(ripple.x * 0.008 + time, ripple.y * 0.008 + time) || 0;
      const noiseY = perlin2D(ripple.x * 0.008 - time, ripple.y * 0.008 - time) || 0;
      
      const offsetX = noiseX * 3;
      const offsetY = noiseY * 3;
      const radiusVariation = ripple.radius + combinedWave * 5;
      
      if (!isFinite(radiusVariation)) return;
      
      // Render ripple with refraction effect
      const gradient = ctx.createRadialGradient(
        ripple.x + offsetX, ripple.y + offsetY, radiusVariation * 0.8,
        ripple.x + offsetX, ripple.y + offsetY, radiusVariation * 1.2
      );
      
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(0.3, `rgba(255, 255, 255, ${ripple.alpha * 0.6})`);
      gradient.addColorStop(0.7, `rgba(${this.waterParams.baseColor.r}, ${this.waterParams.baseColor.g}, ${this.waterParams.baseColor.b}, ${ripple.alpha * 0.4})`);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 3 + Math.abs(combinedWave);
      ctx.beginPath();
      ctx.arc(ripple.x + offsetX, ripple.y + offsetY, radiusVariation, 0, Math.PI * 2);
      ctx.stroke();
    });
    
    ctx.restore();
  }

  private static renderSurfaceTension(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    ctx.globalCompositeOperation = 'overlay';
    
    // Create surface tension effects
    const wavePattern = Math.sin(time * 0.5) * 0.5 + 0.5;
    
    for (let i = 0; i < 20; i++) {
      const x = (i * 137.5) % width;
      const y = height * 0.7 + Math.sin(time + i) * 30;
      
      const size = 15 + wavePattern * 10;
      const alpha = 0.3 + Math.sin(time * 2 + i) * 0.2;
      
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
      gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.restore();
  }

  private static renderWaterSurface(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
    ctx.save();
    ctx.globalAlpha = this.waterParams.transparency * 0.5;
    
    // Create surface waves
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    const { surfaceColor, baseColor } = this.waterParams;
    
    gradient.addColorStop(0, `rgba(${surfaceColor.r}, ${surfaceColor.g}, ${surfaceColor.b}, 0.8)`);
    gradient.addColorStop(0.3 + Math.sin(time) * 0.1, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.6)`);
    gradient.addColorStop(1, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.3)`);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  private static renderSurfaceCaustics(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
    ctx.save();
    ctx.globalAlpha = this.waterParams.causticStrength * 0.8;
    ctx.globalCompositeOperation = 'screen';
    
    // Create moving caustic patterns
    const scale = 60;
    for (let x = 0; x < width; x += scale) {
      for (let y = 0; y < height; y += scale) {
        const noise = perlin2D(x * 0.015 + time * 2, y * 0.015 + time * 2) || 0;
        const intensity = noise * 0.5 + 0.5;
        
        if (intensity > 0.7) {
          const size = 25 + intensity * 15;
          const alpha = (intensity - 0.7) * 3;
          
          const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
          gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
          gradient.addColorStop(0.5, `rgba(200, 240, 255, ${alpha * 0.6})`);
          gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
          
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
   //       ctx.fill();
        }
      }
    }
    
    ctx.restore();
  }

  // Splash Cursor Integration Methods
  // Splash cursor fluid dynamics state

  // ✅ Init splash input handlers (once)
  private static initSplashCursor() {
    if ((window as any).__splashHandlersAttached) return;
    (window as any).__splashHandlersAttached = true;

 //   this.setupSplashInputHandlers();
  }

  private static setupSplashInputHandlers() {
    const handleInput = (clientX: number, clientY: number) => {
      // Convert screen coordinates → canvas coords
      const canvas = document.querySelector('.game-canvas') as HTMLCanvasElement;
      if (!canvas) return;
      
      const rect = canvas.getBoundingClientRect();
      const canvasX = ((clientX - rect.left) / rect.width) * canvas.width;
      const canvasY = ((clientY - rect.top) / rect.height) * canvas.height;

      // ✅ Account for camera offset → world coordinates
      const gameEngine = (window as any).gameEngine;
      const camera = gameEngine?.getCameraPosition() ?? { x: 0, y: 0 };

      const worldX = canvasX + camera.x;
      const worldY = canvasY + camera.y;
      
    //  this.createSplash(worldX, worldY);
  //    this.lastMousePos = { x: worldX, y: worldY };
    };

    // Mouse events
    document.addEventListener('mousemove', (e) => handleInput(e.clientX, e.clientY));

    // Touch events
    document.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      if (touch) handleInput(touch.clientX, touch.clientY);
    });
  }

  public static createSplash(worldX: number, worldY: number) {
    const particleCount = 8;
    
    
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 * i) / particleCount;
      const speed = 2 + Math.random() * 4;
      
      this.fluidParticles.push({
        x: worldX,
        y: worldY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1.0,
        size: 3 + Math.random() * 8
      });
    }
    
    // Limit particle count for performance
    if (this.fluidParticles.length > 200) {
      this.fluidParticles = this.fluidParticles.slice(-200);
    }
  }

  private static getSplashColors(): string[] {
    const { baseColor, surfaceColor } = this.waterParams;
    return [
      `rgba(${surfaceColor.r}, ${surfaceColor.g}, ${surfaceColor.b}, 0.8)`,
      `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.6)`,
      `rgba(255, 255, 255, 0.4)`
    ];
  }

  public static updateSplashCursor(time: number) {
    // Update particles in world space
    this.fluidParticles = this.fluidParticles.filter(particle => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vx *= 0.98; // friction
      particle.vy *= 0.98;
      particle.life -= 0.02;
      particle.size *= 0.99;
      
      return particle.life > 0 && particle.size > 0.1;
    });
  }

  public static renderSplashCursor(ctx: CanvasRenderingContext2D) {
    if (this.fluidParticles.length === 0) return;
    // ✅ Get camera for viewport offset
    const gameEngine = (window as any).gameEngine;
    const camera = gameEngine?.getCameraPosition() ?? { x: 0, y: 0 };

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const colors = this.getSplashColors();
    
    this.fluidParticles.forEach((particle, index) => {
      const alpha = particle.life * 0.6;
      const colorIndex = index % colors.length;
      const color = colors[colorIndex].replace(/[\d.]+\)$/, `${alpha})`);
      // 👇 apply camera offset
      const drawX = particle.x - camera.x;
      const drawY = particle.y - camera.y;

      const gradient = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, particle.size);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(drawX, drawY, particle.size, 0, Math.PI * 2);
      ctx.fill();
      if (particle.life > 0.8) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(drawX, drawY, particle.size * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
    
    ctx.restore();
  }

  private static getPondGradient(currentPond: string): string[] {
    switch (currentPond) {
      case 'sunset':
        return ['#FF8C42', '#FF6B35', '#E55100', '#D84315'];
      case 'mystical':
        return ['#8B5CF6', '#7C3AED', '#6D28D9', '#5B21B6'];
      case 'emerald':
        return ['#10B981', '#059669', '#047857', '#065F46'];
      case 'crystal':
        return ['#06B6D4', '#0891B2', '#0E7490', '#155E75'];
      default:
        return ['#4A90E2', '#357ABD', '#2C5F8A', '#1E3A5F']; // tranquil
    }
  }
}
