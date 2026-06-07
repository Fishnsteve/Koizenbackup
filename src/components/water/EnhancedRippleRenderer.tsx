import { useEffect, useRef, useState } from 'react';
import { perlin2D } from '../../utils/perlin';

interface EnhancedRippleRendererProps {
  width: number;
  height: number;
  ripples: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
    startTime: number;
    waveHeight?: number;
    frequency?: number;
    phase?: number;
  }>;
  waterParams: {
    refractiveIndex: number;
    waveIntensity: number;
    baseColor: { r: number; g: number; b: number };
  };
}

const EnhancedRippleRenderer = ({ width, height, ripples, waterParams }: EnhancedRippleRendererProps) => {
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

    const renderEnhancedRipples = () => {
      const time = Date.now() * 0.001;
      
      // Update noise for fluid movement
      noiseOffsetRef.current.x += 0.006;
      noiseOffsetRef.current.y += 0.004;

      ctx.clearRect(0, 0, width, height);

      // Render wave interference patterns
      renderWaveInterference(ctx, time);
      
      // Render individual enhanced ripples
      renderIndividualRipples(ctx, time);
      
      // Render surface tension effects
      renderSurfaceTension(ctx, time);
    };

    const renderWaveInterference = (ctx: CanvasRenderingContext2D, time: number) => {
      if (ripples.length < 2) return;

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.3;

      // Create interference patterns between multiple ripples
      for (let i = 0; i < ripples.length; i++) {
        for (let j = i + 1; j < ripples.length; j++) {
          const ripple1 = ripples[i];
          const ripple2 = ripples[j];
          
          const dx = ripple2.x - ripple1.x;
          const dy = ripple2.y - ripple1.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 200 && distance > 0) {
            // Calculate interference point
            const midX = (ripple1.x + ripple2.x) / 2;
            const midY = (ripple1.y + ripple2.y) / 2;
            
            // Create constructive interference effect
            const interferenceRadius = 20 + Math.sin(time * 3) * 10;
            const interferenceAlpha = (ripple1.alpha + ripple2.alpha) * 0.3;
            
            const gradient = ctx.createRadialGradient(
              midX, midY, 0,
              midX, midY, interferenceRadius
            );
            
            gradient.addColorStop(0, `rgba(255, 255, 255, ${interferenceAlpha})`);
            gradient.addColorStop(0.5, `rgba(200, 240, 255, ${interferenceAlpha * 0.6})`);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(midX, midY, interferenceRadius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.restore();
    };

    const renderIndividualRipples = (ctx: CanvasRenderingContext2D, time: number) => {
      ripples.forEach((ripple, index) => {
        if (!isFinite(ripple.x) || !isFinite(ripple.y) || !isFinite(ripple.radius)) return;

        const age = time - (ripple.startTime / 1000);
        const frequency = ripple.frequency || (2 + index * 0.3);
        const waveHeight = ripple.waveHeight || 0.5;
        
        // Enhanced wave physics with multiple harmonics
        const primaryWave = Math.sin(age * frequency + ripple.phase || 0) * waveHeight;
        const secondaryWave = Math.sin(age * frequency * 1.5 + (ripple.phase || 0) * 0.7) * waveHeight * 0.3;
        const tertiaryWave = Math.sin(age * frequency * 2.2 + (ripple.phase || 0) * 0.4) * waveHeight * 0.1;
        
        const combinedWave = (primaryWave + secondaryWave + tertiaryWave) * ripple.alpha;
        
        // Add Perlin noise for realistic water disturbance
        const noiseX = perlin2D(ripple.x * 0.008 + time, ripple.y * 0.008 + time) || 0;
        const noiseY = perlin2D(ripple.x * 0.008 - time, ripple.y * 0.008 - time) || 0;
        
        const offsetX = noiseX * 3;
        const offsetY = noiseY * 3;
        const radiusVariation = ripple.radius + combinedWave * 5;

        if (!isFinite(radiusVariation)) return;

        // Primary ripple ring with refraction simulation
        ctx.save();
        ctx.globalAlpha = ripple.alpha * 0.8;
        
        // Create gradient that simulates water refraction
        const refractionGradient = ctx.createRadialGradient(
          ripple.x + offsetX, ripple.y + offsetY, radiusVariation * 0.8,
          ripple.x + offsetX, ripple.y + offsetY, radiusVariation * 1.2
        );
        
        const baseColorAlpha = ripple.alpha * 0.6;
        refractionGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        refractionGradient.addColorStop(0.3, `rgba(255, 255, 255, ${baseColorAlpha})`);
        refractionGradient.addColorStop(0.7, `rgba(${waterParams.baseColor.r}, ${waterParams.baseColor.g}, ${waterParams.baseColor.b}, ${baseColorAlpha * 0.6})`);
        refractionGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.strokeStyle = refractionGradient;
        ctx.lineWidth = 3 + combinedWave;
        ctx.beginPath();
        ctx.arc(ripple.x + offsetX, ripple.y + offsetY, radiusVariation, 0, Math.PI * 2);
        ctx.stroke();

        // Secondary ripple with different properties
        if (ripple.radius > 30) {
          ctx.globalAlpha = ripple.alpha * 0.4;
          ctx.strokeStyle = `rgba(255, 255, 255, ${ripple.alpha * 0.3})`;
          ctx.lineWidth = 1 + Math.abs(combinedWave * 0.5);
          ctx.beginPath();
          ctx.arc(ripple.x + offsetX * 0.7, ripple.y + offsetY * 0.7, radiusVariation + 15, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();
      });
    };

    const renderSurfaceTension = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.2;

      // Create surface tension effects with flowing patterns
      const flowPattern = Math.sin(time * 0.5) * 0.5 + 0.5;
      
      for (let i = 0; i < ripples.length; i++) {
        const ripple = ripples[i];
        
        // Create flowing tendrils around each ripple
        const tendrilCount = 6;
        for (let t = 0; t < tendrilCount; t++) {
          const angle = (t / tendrilCount) * Math.PI * 2 + time * 0.3;
          const tendrilLength = ripple.radius * (0.8 + flowPattern * 0.4);
          
          const startX = ripple.x + Math.cos(angle) * ripple.radius * 0.7;
          const startY = ripple.y + Math.sin(angle) * ripple.radius * 0.7;
          const endX = ripple.x + Math.cos(angle) * tendrilLength;
          const endY = ripple.y + Math.sin(angle) * tendrilLength;
          
          const tendrilGradient = ctx.createLinearGradient(startX, startY, endX, endY);
          tendrilGradient.addColorStop(0, `rgba(255, 255, 255, ${ripple.alpha * 0.4})`);
          tendrilGradient.addColorStop(0.7, `rgba(200, 240, 255, ${ripple.alpha * 0.2})`);
          tendrilGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          
          ctx.strokeStyle = tendrilGradient;
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          
          // Create curved tendril using quadratic curve
          const controlX = startX + (endX - startX) * 0.5 + Math.sin(time * 2 + t) * 10;
          const controlY = startY + (endY - startY) * 0.5 + Math.cos(time * 2 + t) * 10;
          
          ctx.quadraticCurveTo(controlX, controlY, endX, endY);
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const animate = () => {
      renderEnhancedRipples();
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [width, height, ripples, waterParams]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 30,
        mixBlendMode: 'screen',
        opacity: 0.9
      }}
    />
  );
};

export default EnhancedRippleRenderer;
