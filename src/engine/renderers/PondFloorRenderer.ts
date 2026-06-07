export interface PondFloorElement {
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
}

export class PondFloorRenderer {
  static drawPondFloor(ctx: CanvasRenderingContext2D, pondFloor: PondFloorElement[], minDepth: number, maxDepth: number) {
    const time = performance.now() * 0.001;
    
    pondFloor
      .filter(element => element.depth >= minDepth && element.depth < maxDepth)
      .forEach(element => {
        ctx.save();
        ctx.translate(element.x, element.y);
        ctx.rotate(element.rotation);
        ctx.globalAlpha = element.opacity;
        
        // Add subtle shimmer effect
        const shimmerIntensity = Math.sin(time * 2 + element.shimmer) * 0.1 + 0.9;
        ctx.globalAlpha *= shimmerIntensity;
        
        ctx.fillStyle = element.color;
        
        // Draw based on element type with organic shapes
        ctx.beginPath();
        
        switch (element.type) {
          case 'rock':
          case 'pebble':
            this.drawOrganicShape(ctx, element.organicShape, element.size);
            break;
          case 'sand_patch':
            this.drawSoftShape(ctx, element.organicShape, element.size);
            break;
          case 'moss':
            this.drawTexturedShape(ctx, element.organicShape, element.size, element.texture);
            break;
          case 'silt':
            this.drawCloudyShape(ctx, element.size, element.texture);
            break;
          case 'driftwood':
            this.drawElongatedShape(ctx, element.size, element.texture);
            break;
          case 'shell':
            this.drawShellShape(ctx, element.size, element.texture);
            break;
        }
        
        ctx.fill();
        
        // Add subtle depth shadow for deeper elements
        if (element.depth > 0.3) {
          ctx.globalAlpha = element.opacity * 0.3 * element.depth;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
          ctx.translate(1 + element.depth * 2, 1 + element.depth * 2);
          ctx.beginPath();
          
          switch (element.type) {
            case 'rock':
            case 'pebble':
              this.drawOrganicShape(ctx, element.organicShape, element.size);
              break;
            case 'sand_patch':
              this.drawSoftShape(ctx, element.organicShape, element.size);
              break;
            case 'moss':
              this.drawTexturedShape(ctx, element.organicShape, element.size, element.texture);
              break;
            case 'silt':
              this.drawCloudyShape(ctx, element.size, element.texture);
              break;
            case 'driftwood':
              this.drawElongatedShape(ctx, element.size, element.texture);
              break;
            case 'shell':
              this.drawShellShape(ctx, element.size, element.texture);
              break;
          }
          
          ctx.fill();
        }
        
        ctx.restore();
      });
  }

  private static drawOrganicShape(ctx: CanvasRenderingContext2D, points: Array<{x: number, y: number}>, size: number) {
    if (points.length === 0) return;
    ctx.moveTo(points[0].x * size, points[0].y * size);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i].x * size, points[i].y * size);
    }
    ctx.closePath();
  }

  private static drawSoftShape(ctx: CanvasRenderingContext2D, points: Array<{x: number, y: number}>, size: number) {
    if (points.length === 0) return;
    ctx.moveTo(points[0].x * size, points[0].y * size);
    
    for (let i = 1; i < points.length; i++) {
      const curr = points[i];
      const next = points[(i + 1) % points.length];
      const cpx = (curr.x + next.x) * 0.5 * size;
      const cpy = (curr.y + next.y) * 0.5 * size;
      ctx.quadraticCurveTo(curr.x * size, curr.y * size, cpx, cpy);
    }
    ctx.closePath();
  }

  private static drawTexturedShape(ctx: CanvasRenderingContext2D, points: Array<{x: number, y: number}>, size: number, texture: number) {
    if (points.length === 0) return;
    ctx.moveTo(points[0].x * size, points[0].y * size);
    
    for (let i = 1; i < points.length; i++) {
      const curr = points[i];
      const jitter = (Math.sin(texture * 10 + i) * 0.15);
      ctx.lineTo((curr.x + jitter) * size, (curr.y + jitter) * size);
    }
    ctx.closePath();
  }

  private static drawCloudyShape(ctx: CanvasRenderingContext2D, size: number, texture: number) {
    const numBlobs = 3 + Math.floor(texture * 3);
    
    for (let i = 0; i < numBlobs; i++) {
      const angle = (i / numBlobs) * Math.PI * 2;
      const radius = size * (0.4 + texture * 0.3);
      const x = Math.cos(angle) * radius * 0.6;
      const y = Math.sin(angle) * radius * 0.6;
      
      ctx.moveTo(x + radius * 0.2, y);
      ctx.arc(x, y, radius * 0.2, 0, Math.PI * 2);
    }
  }

  private static drawElongatedShape(ctx: CanvasRenderingContext2D, size: number, texture: number) {
    const length = size * 1.6;
    const width = size * 0.3;
    ctx.ellipse(0, 0, length, width, texture * 0.5, 0, Math.PI * 2);
  }

  private static drawShellShape(ctx: CanvasRenderingContext2D, size: number, texture: number) {
    if (texture > 0.5) {
      // Spiral shell
      for (let i = 0; i < Math.PI * 4; i += 0.3) {
        const radius = (i / (Math.PI * 4)) * size * 0.8;
        const x = Math.cos(i) * radius;
        const y = Math.sin(i) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    } else {
      // Clam shell
      ctx.ellipse(-size * 0.1, 0, size * 0.6, size * 0.4, -0.2, 0, Math.PI * 2);
      ctx.moveTo(size * 0.6, -size * 0.3);
      ctx.ellipse(size * 0.1, 0, size * 0.6, size * 0.4, 0.2, 0, Math.PI * 2);
    }
  }
}