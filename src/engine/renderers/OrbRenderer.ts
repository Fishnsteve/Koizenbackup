
export interface Orb {
  x: number;
  y: number;
  size: number;
  baseHue: number;       // starting hue
  color: string;         // initial "hsl(H, S%, L%)"
  pulse: number;
  glow: number;
  shimmerOffset?: number; // unique phase offset
  velocityX?: number;
  velocityY?: number;
  driftX?: number;       // For organic movement
  driftY?: number;
}

export class OrbRenderer {
  static drawOrbs(ctx: CanvasRenderingContext2D, orbs: Orb[], time: number) {
    const t = Number(time) || 0;
    const seconds = t * 0.001;

    orbs.forEach((orb, i) => {
      // Natural organic pulse
      orb.pulse += 0.03;
      orb.glow += 0.025;

      // Add gentle drift (Zen feel)
      if (orb.driftX === undefined) orb.driftX = Math.random() * 100;
      if (orb.driftY === undefined) orb.driftY = Math.random() * 100;
      
      const floatX = Math.sin(seconds + orb.driftX) * 2;
      const floatY = Math.cos(seconds * 0.8 + orb.driftY) * 2;
      
      const drawX = orb.x + floatX;
      const drawY = orb.y + floatY;

      const pulseSize = orb.size + Math.sin(orb.pulse) * 1.5;
      const glowAlpha = 0.4 + Math.sin(orb.glow) * 0.2;

      // --- Safe shimmer hue calculation ---
      const shimmerSpeed = 0.0015;
      const shimmerAmount = 20;
      const phase = orb.shimmerOffset ?? (orb.shimmerOffset = Math.random() * 1000);
      const hueRaw = (Number(orb.baseHue) || 0) + Math.sin(t * shimmerSpeed + phase) * shimmerAmount;
      const hue = ((hueRaw % 360) + 360) % 360;

      // --- Saturation / Lightness ---
      const sat = 85; // Higher saturation for glow
      const light = 70;

      ctx.save();

      // 1. Large Ambient Halo (Very soft)
      const ambientGlow = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, pulseSize * 4);
      ambientGlow.addColorStop(0, `hsla(${hue}, ${sat}%, ${light}%, ${glowAlpha * 0.2})`);
      ambientGlow.addColorStop(1, `hsla(${hue}, ${sat}%, ${light}%, 0)`);
      ctx.fillStyle = ambientGlow;
      ctx.beginPath();
      ctx.arc(drawX, drawY, pulseSize * 4, 0, Math.PI * 2);
      ctx.fill();

      // 2. Inner Glow (Brighter)
      const innerGlow = ctx.createRadialGradient(drawX, drawY, pulseSize * 0.2, drawX, drawY, pulseSize * 1.5);
      innerGlow.addColorStop(0, `hsla(${hue}, ${sat}%, 90%, 0.8)`); // Core
      innerGlow.addColorStop(0.5, `hsla(${hue}, ${sat}%, ${light}%, 0.4)`);
      innerGlow.addColorStop(1, `hsla(${hue}, ${sat}%, ${light}%, 0)`);
      
      ctx.globalCompositeOperation = 'screen'; // Make it look like light
      ctx.fillStyle = innerGlow;
      ctx.beginPath();
      ctx.arc(drawX, drawY, pulseSize * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // 3. Core (Solid but small)
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = `hsla(${hue}, 100%, 95%, 0.9)`;
      ctx.shadowColor = `hsla(${hue}, 100%, 50%, 1)`;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(drawX, drawY, pulseSize * 0.4, 0, Math.PI * 2);
      ctx.fill();

      // 4. Tiny orbiting motes (Spirit feel)
      ctx.fillStyle = `hsla(${hue}, 100%, 90%, 0.6)`;
      for (let j = 0; j < 3; j++) {
          const orbitAngle = seconds * (2 + j) + j * 2;
          const orbitDist = pulseSize * 1.2;
          const mx = drawX + Math.cos(orbitAngle) * orbitDist;
          const my = drawY + Math.sin(orbitAngle) * orbitDist;
          
          ctx.beginPath();
          ctx.arc(mx, my, 1.5, 0, Math.PI * 2);
          ctx.fill();
      }

      ctx.restore();
    });
  }
}
