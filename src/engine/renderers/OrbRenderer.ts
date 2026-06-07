export interface Orb {
  x: number;
  y: number;
  size: number;
  baseHue: number;       // starting hue
  color: string;         // initial "hsl(H, S%, L%)"
  pulse: number;
  glow: number;
  shimmerOffset?: number; // unique phase offset
}

export class OrbRenderer {
  static drawOrbs(ctx: CanvasRenderingContext2D, orbs: Orb[], time: number) {
    const t = Number(time) || 0;

    orbs.forEach(orb => {
      orb.pulse += 0.03;
      orb.glow += 0.025;

      const pulseSize = orb.size + Math.sin(orb.pulse) * 1.2;
      const glowAlpha = 0.25 + Math.sin(orb.glow) * 0.15;

      // --- Safe shimmer hue calculation ---
      const shimmerSpeed = 0.0015;
      const shimmerAmount = 15;
      const phase = orb.shimmerOffset ?? (orb.shimmerOffset = Math.random() * 1000);
      const hueRaw = (Number(orb.baseHue) || 0) + Math.sin(t * shimmerSpeed + phase) * shimmerAmount;
      const hue = ((hueRaw % 360) + 360) % 360; // ensures 0-360 range

      // --- Saturation / Lightness fallback ---
      const hslMatch = orb.color.match(/hsl\(\s*[\d.]+,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/);
      const sat = hslMatch ? parseFloat(hslMatch[1]) : 70;
      const light = hslMatch ? parseFloat(hslMatch[2]) : 60;

      ctx.save();

      // -------- Outer Glow --------
      const outerGlow = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, pulseSize * 2.5);
      outerGlow.addColorStop(0, `hsla(${hue}, ${sat}%, ${light}%, ${glowAlpha * 0.8})`);
      outerGlow.addColorStop(1, `hsla(${hue}, ${sat}%, ${light}%, 0)`);
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, pulseSize * 2.5, 0, Math.PI * 2);
      ctx.fill();

      // -------- Main Body Gradient --------
      const bodyGrad = ctx.createRadialGradient(
        orb.x - pulseSize * 0.2,
        orb.y - pulseSize * 0.2,
        pulseSize * 0.1,
        orb.x,
        orb.y,
        pulseSize
      );
      bodyGrad.addColorStop(0, `hsla(${hue}, ${sat}%, ${Math.min(light + 15, 100)}%, 1)`);
      bodyGrad.addColorStop(1, `hsla(${hue}, ${sat}%, ${Math.max(light - 10, 0)}%, 1)`);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, pulseSize, 0, Math.PI * 2);
      ctx.fill();

      // -------- Soft Highlight --------
      ctx.globalAlpha = 0.6;
      ctx.fillStyle = `hsla(${hue}, 100%, 95%, 0.9)`;
      ctx.beginPath();
      ctx.arc(orb.x - pulseSize * 0.3, orb.y - pulseSize * 0.3, pulseSize * 0.25, 0, Math.PI * 2);
      ctx.fill();

      // -------- Inner Glow --------
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = `hsla(${hue}, 100%, 100%, 0.5)`;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, pulseSize * 0.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }
}
