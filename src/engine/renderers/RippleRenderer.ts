import { perlin2D } from '../../utils/perlin';

export interface Ripple {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  growth: number;
}

export interface ZenPopEffect {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  growth: number;
  lifetime: number;
}

export class RippleRenderer {
  static drawRipples(ctx: CanvasRenderingContext2D, ripples: Ripple[]) {
    const time = performance.now() * 0.001;

    ripples.forEach((ripple, i) => {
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
      ctx.strokeStyle = `rgba(255, 255, 255, ${dynamicAlpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ripple.x + offsetX, ripple.y + offsetY, radiusWiggle, 0, Math.PI * 2);
      ctx.stroke();

      // Secondary ripple
      if (ripple.radius > 20) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${dynamicAlpha * 0.5})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(ripple.x + offsetX, ripple.y + offsetY, radiusWiggle + 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  static drawZenPopEffects(ctx: CanvasRenderingContext2D, zenPopEffects: ZenPopEffect[]) {
    zenPopEffects.forEach(effect => {
      // Outer glow
      ctx.save();
      ctx.globalAlpha = effect.alpha * 0.3;
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 25;
      ctx.shadowColor = '#87ceeb';
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, effect.radius, 0, Math.PI * 2);
      ctx.fill();
      
      // Inner sparkle
      ctx.globalAlpha = effect.alpha * 0.7;
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, effect.radius * 0.6, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });
  }
}