import { useEffect, useRef } from 'react';
import { perlin2D } from '../../utils/perlin';

interface CausticsRendererProps {
  width: number;
  height: number;
  waterParams: {
    causticStrength: number;
    refractiveIndex: number;
    baseColor: { r: number; g: number; b: number };
  };
  ripples: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
  }>;
}

const CausticsRenderer = ({ width, height, waterParams, ripples }: CausticsRendererProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noiseOffsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0 || height === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    let animationId: number;

    const renderCaustics = () => {
      const time = Date.now() * 0.001;
      
      // Update caustic movement
      noiseOffsetRef.current.x += 0.004;
      noiseOffsetRef.current.y += 0.003;

      ctx.clearRect(0, 0, width, height);

      // Render moving caustic patterns
      renderMovingCaustics(ctx, time);
      
      // Render ripple-based caustics
      renderRippleCaustics(ctx, time);
      
      // Render volumetric light rays
      renderVolumetricLightRays(ctx, time);
    };

    const renderMovingCaustics = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = waterParams.causticStrength * 0.6;

      // Create network of caustic patterns
      const causticDensity = Math.floor(width * height / 8000); // Adaptive density
      
      for (let i = 0; i < causticDensity; i++) {
        // Use Perlin noise for natural caustic movement
        const noiseScale = 0.008;
        const baseX = (i % Math.sqrt(causticDensity)) / Math.sqrt(causticDensity) * width;
        const baseY = Math.floor(i / Math.sqrt(causticDensity)) / Math.sqrt(causticDensity) * height;
        
        const noiseX = perlin2D(
          (baseX + noiseOffsetRef.current.x * 100) * noiseScale,
          time * 0.5
        ) * 50;
        const noiseY = perlin2D(
          (baseY + noiseOffsetRef.current.y * 100) * noiseScale,
          time * 0.5 + 100
        ) * 50;
        
        const causticX = baseX + noiseX;
        const causticY = baseY + noiseY;
        
        // Skip if outside bounds
        if (causticX < 0 || causticX > width || causticY < 0 || causticY > height) continue;

        // Calculate caustic intensity based on water refraction
        const refractionFactor = Math.sin(time * 2 + i * 0.1) * 0.5 + 0.5;
        const causticIntensity = refractionFactor * waterParams.refractiveIndex;
        
        // Create caustic light pattern
        const causticSize = 8 + Math.sin(time * 3 + i * 0.5) * 6;
        
        // Main caustic light
        const mainGradient = ctx.createRadialGradient(
          causticX, causticY, 0,
          causticX, causticY, causticSize
        );
        
        mainGradient.addColorStop(0, `rgba(255, 255, 255, ${causticIntensity * 0.9})`);
        mainGradient.addColorStop(0.3, `rgba(255, 255, 200, ${causticIntensity * 0.6})`);
        mainGradient.addColorStop(0.7, `rgba(200, 230, 255, ${causticIntensity * 0.3})`);
        mainGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = mainGradient;
        ctx.beginPath();
        ctx.arc(causticX, causticY, causticSize, 0, Math.PI * 2);
        ctx.fill();

        // Add caustic branches/tendrils
        const branchCount = 4;
        for (let j = 0; j < branchCount; j++) {
          const branchAngle = (j / branchCount) * Math.PI * 2 + time + i;
          const branchLength = causticSize * (1.5 + Math.sin(time * 4 + j) * 0.5);
          
          const branchEndX = causticX + Math.cos(branchAngle) * branchLength;
          const branchEndY = causticY + Math.sin(branchAngle) * branchLength;
          
          // Skip if branch endpoint is outside bounds
          if (branchEndX < 0 || branchEndX > width || branchEndY < 0 || branchEndY > height) continue;
          
          const branchGradient = ctx.createLinearGradient(
            causticX, causticY,
            branchEndX, branchEndY
          );
          
          branchGradient.addColorStop(0, `rgba(255, 255, 255, ${causticIntensity * 0.4})`);
          branchGradient.addColorStop(0.7, `rgba(255, 255, 200, ${causticIntensity * 0.2})`);
          branchGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          
          ctx.strokeStyle = branchGradient;
          ctx.lineWidth = 2 + Math.sin(time * 2 + j) * 1;
          ctx.lineCap = 'round';
          
          ctx.beginPath();
          ctx.moveTo(causticX, causticY);
          ctx.lineTo(branchEndX, branchEndY);
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const renderRippleCaustics = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = waterParams.causticStrength * 0.4;

      ripples.forEach((ripple, index) => {
        const { x, y, radius, alpha } = ripple;
        
        // Create caustic patterns around ripples
        const causticRadius = radius * 1.5;
        const causticCount = Math.floor(radius / 20) + 3;
        
        for (let i = 0; i < causticCount; i++) {
          const angle = (i / causticCount) * Math.PI * 2 + time * 2;
          const distance = causticRadius * (0.7 + Math.sin(time * 3 + i) * 0.3);
          
          const causticX = x + Math.cos(angle) * distance;
          const causticY = y + Math.sin(angle) * distance;
          
          // Skip if outside bounds
          if (causticX < 0 || causticX > width || causticY < 0 || causticY > height) continue;
          
          const causticSize = 6 + Math.sin(time * 4 + i + index) * 4;
          const causticAlpha = alpha * (0.5 + Math.sin(time * 2 + i) * 0.3);
          
          const gradient = ctx.createRadialGradient(
            causticX, causticY, 0,
            causticX, causticY, causticSize
          );
          
          gradient.addColorStop(0, `rgba(255, 255, 255, ${causticAlpha})`);
          gradient.addColorStop(0.5, `rgba(220, 240, 255, ${causticAlpha * 0.6})`);
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(causticX, causticY, causticSize, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.restore();
    };

    const renderVolumetricLightRays = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = waterParams.causticStrength * 0.3;

      // Create volumetric light rays piercing through water
      const rayCount = 6;
      
      for (let i = 0; i < rayCount; i++) {
        const rayAngle = (i / rayCount) * Math.PI * 2 + time * 0.1;
        const rayStartX = width * 0.5 + Math.cos(rayAngle) * width * 0.6;
        const rayStartY = height * 0.1;
        const rayEndX = width * 0.5 + Math.cos(rayAngle + 0.3) * width * 0.4;
        const rayEndY = height * 0.9;
        
        // Create volumetric ray gradient
        const rayGradient = ctx.createLinearGradient(
          rayStartX, rayStartY,
          rayEndX, rayEndY
        );
        
        const rayIntensity = (Math.sin(time * 1.5 + i) * 0.5 + 0.5) * 0.4;
        
        rayGradient.addColorStop(0, `rgba(255, 255, 240, ${rayIntensity})`);
        rayGradient.addColorStop(0.3, `rgba(240, 250, 255, ${rayIntensity * 0.6})`);
        rayGradient.addColorStop(0.7, `rgba(200, 230, 255, ${rayIntensity * 0.3})`);
        rayGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        // Draw volumetric ray
        const rayWidth = 20 + Math.sin(time * 2 + i) * 10;
        
        ctx.save();
        ctx.translate(rayStartX, rayStartY);
        ctx.rotate(Math.atan2(rayEndY - rayStartY, rayEndX - rayStartX));
        
        const rayLength = Math.sqrt(
          (rayEndX - rayStartX) ** 2 + (rayEndY - rayStartY) ** 2
        );
        
        ctx.fillStyle = rayGradient;
        ctx.fillRect(-rayWidth / 2, 0, rayWidth, rayLength);
        
        // Add ray sparkles
        for (let j = 0; j < 5; j++) {
          const sparkleX = (j / 4) * rayLength + Math.sin(time * 5 + j + i) * 10;
          const sparkleY = Math.sin(time * 3 + j + i) * rayWidth * 0.3;
          const sparkleSize = 2 + Math.sin(time * 8 + j + i) * 1;
          
          ctx.fillStyle = `rgba(255, 255, 255, ${rayIntensity * 0.8})`;
          ctx.beginPath();
          ctx.arc(sparkleX, sparkleY, sparkleSize, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
      }

      ctx.restore();
    };

    const animate = () => {
      renderCaustics();
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [width, height, waterParams, ripples]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 15,
        mixBlendMode: 'screen',
        opacity: 0.8
      }}
    />
  );
};

export default CausticsRenderer;