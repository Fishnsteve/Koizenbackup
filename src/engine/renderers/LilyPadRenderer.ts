export interface LilyPad {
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
  layer: number;
}

export class LilyPadRenderer {
  static drawLilyPads(ctx: CanvasRenderingContext2D, lilyPads: LilyPad[], layer: number) {
    lilyPads
      .filter(pad => pad.layer === layer)
      .forEach(pad => {
        ctx.save();
        ctx.translate(pad.x, pad.y);
        ctx.rotate(pad.rotation);

        // 🌿 Draw pad base shape
        ctx.save();

        const currentTime = Date.now();
        const timeSinceInteraction = currentTime - pad.lastInteraction;
        const interactionFade = Math.max(0, 5 - (timeSinceInteraction / 1000));

        const isFresh = timeSinceInteraction < 500;

        // Color fades from vibrant to earthy
        ctx.fillStyle = isFresh ? '#4A7C2E' : '#31571d';

        // 🌿 Realistic shadow
        ctx.shadowOffsetX = 4;
        ctx.shadowOffsetY = 6;
        ctx.shadowBlur = 600 + interactionFade * 4;
        ctx.shadowColor = `rgba(0, 0, 0, ${(0.2 + interactionFade * 0.1).toFixed(2)})`;

        const rippleDuration = 1000;
        const rippleProgress = Math.max(0, (Date.now() - pad.lastInteraction) / rippleDuration);

        if (rippleProgress < 1) {
          const rippleAlpha = 0.25 * (1 - rippleProgress); // fades out
          const rippleRadius = pad.size * (1 + rippleProgress * 1.5); // expands gently

          ctx.beginPath();

          switch (pad.shape) {
            case 'round':
              ctx.arc(0, 0, rippleRadius * 0.7, 0, Math.PI * 2);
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
            ctx.lineTo(0, 0);
            break;
          case 'leaf':
            ctx.moveTo(0, -pad.size);
            ctx.quadraticCurveTo(pad.size * 0.8, -pad.size * 0.3, pad.size * 0.6, pad.size * 0.4);
            ctx.quadraticCurveTo(0, pad.size * 0.8, -pad.size * 0.6, pad.size * 0.4);
            ctx.quadraticCurveTo(-pad.size * 0.8, -pad.size * 0.3, -pad.size * 0.15, -pad.size * 0.9);
            ctx.lineTo(0, 0);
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
            ctx.moveTo(0, 0);
            ctx.ellipse(0, 0, pad.size, pad.size * 0.8, 0, Math.PI * 0.2, Math.PI * 2);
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
          
        // triangle notch
        ctx.fillStyle = '#244014';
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
        ctx.arc(-notchX * 0.33, notchX * 0.39, notchRadius * 0.08, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.globalAlpha = 0.4;
        ctx.arc(-notchX * 0.35, notchX * 0.35, notchRadius * 0.06, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(-notchX * 0.36, notchX * 0.35, notchRadius * 0.04, 0, Math.PI * 2);
        ctx.fill();

        // MINI CIRCLE 2
        ctx.beginPath();
        ctx.globalAlpha = 0.3;
        ctx.arc(-notchX * 0.75, 0, notchRadius * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.globalAlpha = 0.6;
        ctx.arc(-notchX * 0.75, 0, notchRadius * 0.10, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.globalAlpha = 0.8;
        ctx.arc(-notchX * 0.75, 0, notchRadius * 0.08, 0, Math.PI * 2);
        ctx.fill();

        // triangle notch clip
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pad.size * 0.8, 0);
        ctx.lineTo(0, 0);
        ctx.quadraticCurveTo(pad.size * 0.6, pad.size * 0.3, pad.size * 0.8, 0);
        ctx.clip();
          
        // MINI CIRCLE 3
        ctx.beginPath();
        ctx.globalAlpha = 0.3;
        ctx.arc(notchX * 0.75, notchY, notchRadius * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.globalAlpha = 0.3;
        ctx.arc(notchX * 0.75, 0, notchRadius * 0.10, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.globalAlpha = 0.3;
        ctx.arc(notchX * 0.75, notchX, notchRadius * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore(); // restore triangle notch clip
          
        // ZUMBO CIRCLE
        ctx.beginPath();
        ctx.globalAlpha = 0.4;
        ctx.arc(-notchX, notchX, notchRadius * 0.8, 0, Math.PI * 2);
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
}