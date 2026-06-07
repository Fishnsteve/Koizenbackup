export interface ParallaxLayer {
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
}

export class ParallaxGardenRenderer {
  static drawParallaxGarden(ctx: CanvasRenderingContext2D, parallaxLayers: ParallaxLayer[]) {
    if (!parallaxLayers.length) return; 

    // Draw layers from background to foreground (depth 4 to 0)
    for (let depth = 4; depth >= 0; depth--) {
      const layer = parallaxLayers[depth];
      if (!layer) continue; 

      const time = performance.now() * 0.001;
      
      ctx.save();
      
      // Apply depth effects
      ctx.filter = `blur(${layer.blur}px) brightness(${layer.brightness})`;
      ctx.globalAlpha = 0.3 + (4 - depth) * 0.15; // Closer layers are more opaque
      
      // Apply parallax offset
      ctx.translate(layer.offset.x, layer.offset.y);
      
      // Draw plants in this layer
      layer.plants.forEach(plant => {
        ctx.save();
        ctx.translate(plant.x, plant.y);
        ctx.rotate(plant.rotation + Math.sin(time * 0.5 + plant.swayOffset) * 0.1);
        ctx.scale(layer.scale, layer.scale);
        
        // Animate natural sway
        const swayX = Math.sin(time * 0.8 + plant.naturalSway) * 2;
        const swayY = Math.cos(time * 0.6 + plant.naturalSway) * 1;
        ctx.translate(swayX, swayY);
        
        this.drawPlant(ctx, plant, time);
        
        ctx.restore();
      });
      
      ctx.restore();
    }
  }

  private static drawPlant(ctx: CanvasRenderingContext2D, plant: any, time: number) {
    const size = plant.size;
    
    switch (plant.type) {
      case 'flower':
        this.drawFlower(ctx, plant, size, time);
        break;
      case 'grass':
        this.drawGrass(ctx, plant, size, time);
        break;
      case 'leaf':
        this.drawLeaf(ctx, plant, size, time);
        break;
      case 'long-grass':
        this.drawLongGrass(ctx, plant, size, time);
        break;
    }
  }

  private static drawFlower(ctx: CanvasRenderingContext2D, plant: any, size: number, time: number) {
    const bloomProgress = Math.min(1, Math.max(0, (time - plant.bloomDelay) / 2));
    const bloomSize = size * bloomProgress;
    
    if (bloomProgress > 0) {
      // Flower center
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(0, 0, bloomSize * 0.2, 0, Math.PI * 2);
      ctx.fill();
      
      // Petals
      ctx.fillStyle = plant.color;
      const petalCount = plant.variant === 1 ? 5 : plant.variant === 2 ? 6 : 8;
      
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2;
        const petalX = Math.cos(angle) * bloomSize * 0.6;
        const petalY = Math.sin(angle) * bloomSize * 0.6;
        
        ctx.save();
        ctx.translate(petalX, petalY);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, bloomSize * 0.3, bloomSize * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      
      // Glow effect
      if (plant.glowIntensity > 0) {
        ctx.save();
        ctx.globalAlpha = plant.glowIntensity * bloomProgress;
        ctx.shadowBlur = 10;
        ctx.shadowColor = plant.color;
        ctx.fillStyle = plant.color;
        ctx.beginPath();
        ctx.arc(0, 0, bloomSize * 0.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    
    // Stem
    ctx.strokeStyle = '#2D5016';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, size * 1.5);
    ctx.stroke();
  }

  private static drawGrass(ctx: CanvasRenderingContext2D, plant: any, size: number, time: number) {
    ctx.strokeStyle = plant.color;
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    
    const bladeCount = 3 + plant.variant;
    for (let i = 0; i < bladeCount; i++) {
      const angle = (i / bladeCount - 0.5) * 0.3;
      const height = size * (0.8 + Math.random() * 0.4);
      const sway = Math.sin(time * 2 + plant.swayOffset + i) * 0.1;
      
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(
        Math.sin(angle) * height * 0.3 + sway * height,
        -height * 0.5,
        Math.sin(angle) * height * 0.6 + sway * height,
        -height
      );
      ctx.stroke();
    }
  }

  private static drawLeaf(ctx: CanvasRenderingContext2D, plant: any, size: number, time: number) {
    ctx.fillStyle = plant.color;
    ctx.beginPath();
    
    const leafSway = Math.sin(time + plant.swayOffset) * 0.1;
    const leafSize = size * (1 + leafSway * 0.2);
    
    // Leaf shape
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-leafSize * 0.5, -leafSize * 0.3, 0, -leafSize);
    ctx.quadraticCurveTo(leafSize * 0.5, -leafSize * 0.3, 0, 0);
    ctx.fill();
    
    // Leaf vein
    ctx.strokeStyle = '#1A3309';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -leafSize * 0.8);
    ctx.stroke();
  }

  private static drawLongGrass(ctx: CanvasRenderingContext2D, plant: any, size: number, time: number) {
    ctx.strokeStyle = plant.color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    
    const segments = 4;
    const segmentHeight = size / segments;
    
    ctx.beginPath();
    ctx.moveTo(0, 0);
    
    for (let i = 1; i <= segments; i++) {
      const segmentSway = Math.sin(time * 1.5 + plant.swayOffset + i * 0.5) * (i * 2);
      const y = -i * segmentHeight;
      ctx.lineTo(segmentSway, y);
    }
    
    ctx.stroke();
    
    // Seed head
    if (plant.variant === 3) {
      const headY = -size;
      const headSway = Math.sin(time * 1.5 + plant.swayOffset + segments * 0.5) * (segments * 2);
      
      ctx.fillStyle = '#8B4513';
      ctx.beginPath();
      ctx.ellipse(headSway, headY, 3, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}