import { useEffect, useRef } from 'react';
import { perlin2D } from '../../utils/perlin';

interface WaterSurfaceLayerProps {
  width: number;
  height: number;
  waterParams: {
    baseColor: { r: number; g: number; b: number };
    surfaceColor: { r: number; g: number; b: number };
    transparency: number;
    refractiveIndex: number;
    waveIntensity: number;
  };
  ripples: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
    waveHeight: number;
    frequency: number;
    phase: number;
    startTime: number;
  }>;
  currentPond: string;
}

const WaterSurfaceLayer = ({ width, height, waterParams, ripples, currentPond }: WaterSurfaceLayerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noiseOffsetRef = useRef({ x: 0, y: 0, time: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0 || height === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    let animationId: number;

    const renderWaterSurface = () => {
      const now = Date.now();
      const time = now * 0.001;
      
      // Update noise for flowing water movement
      noiseOffsetRef.current.x += 0.003;
      noiseOffsetRef.current.y += 0.002;
      noiseOffsetRef.current.time += 0.01;

      ctx.clearRect(0, 0, width, height);

      // Create base water surface with advanced noise patterns
      renderBaseWaterSurface(ctx, time);
      
      // Add realistic wave interference patterns
      renderWaveInterference(ctx, time);
      
      // Render individual ripples with physics
      ripples.forEach(ripple => renderPhysicsRipple(ctx, ripple, time));
      
      // Add surface tension effects
      renderSurfaceTension(ctx, time);
      
      // Add water surface highlights and reflections
      renderSurfaceHighlights(ctx, time);
    };

    const renderBaseWaterSurface = (ctx: CanvasRenderingContext2D, time: number) => {
      // Create multiple layers of water movement using different noise scales
      const noiseScale1 = 0.005;
      const noiseScale2 = 0.008;
      const noiseScale3 = 0.012;

      // Use ImageData for pixel-level control
      const imageData = ctx.createImageData(width, height);
      const data = imageData.data;

      for (let y = 0; y < height; y += 2) {
        for (let x = 0; x < width; x += 2) {
          // Multi-octave noise for realistic water surface
          const noise1 = perlin2D(
            (x + noiseOffsetRef.current.x * 50) * noiseScale1,
            (y + noiseOffsetRef.current.y * 50) * noiseScale1
          );
          const noise2 = perlin2D(
            (x + noiseOffsetRef.current.x * 80) * noiseScale2,
            (y + noiseOffsetRef.current.y * 80) * noiseScale2
          ) * 0.5;
          const noise3 = perlin2D(
            (x + noiseOffsetRef.current.x * 120) * noiseScale3,
            (y + noiseOffsetRef.current.y * 120) * noiseScale3
          ) * 0.25;

          const combinedNoise = (noise1 + noise2 + noise3) * waterParams.waveIntensity;
          
          // Calculate surface height for lighting
          const surfaceHeight = combinedNoise * 0.3;
          const lightAngle = Math.atan2(surfaceHeight, 1);
          const lightIntensity = Math.max(0, Math.cos(lightAngle)) * 0.8 + 0.2;

          // Base water color with surface variation
          const baseR = waterParams.surfaceColor.r;
          const baseG = waterParams.surfaceColor.g;
          const baseB = waterParams.surfaceColor.b;

          // Apply lighting and surface effects
          const finalR = Math.min(255, baseR * lightIntensity + combinedNoise * 30);
          const finalG = Math.min(255, baseG * lightIntensity + combinedNoise * 20);
          const finalB = Math.min(255, baseB * lightIntensity + combinedNoise * 15);
          
          const alpha = (Math.abs(combinedNoise) * 60 + 30) * waterParams.transparency;

          const pixelIndex = (y * width + x) * 4;
          
          data[pixelIndex] = finalR;
          data[pixelIndex + 1] = finalG;
          data[pixelIndex + 2] = finalB;
          data[pixelIndex + 3] = Math.min(255, alpha);

          // Fill adjacent pixels for performance
          if (x + 1 < width) {
            const nextIndex = (y * width + (x + 1)) * 4;
            data[nextIndex] = data[pixelIndex];
            data[nextIndex + 1] = data[pixelIndex + 1];
            data[nextIndex + 2] = data[pixelIndex + 2];
            data[nextIndex + 3] = data[pixelIndex + 3];
          }
          if (y + 1 < height) {
            const belowIndex = ((y + 1) * width + x) * 4;
            if (belowIndex < data.length - 3) {
              data[belowIndex] = data[pixelIndex];
              data[belowIndex + 1] = data[pixelIndex + 1];
              data[belowIndex + 2] = data[pixelIndex + 2];
              data[belowIndex + 3] = data[pixelIndex + 3];
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);
    };

    const renderWaveInterference = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.3;

      // Create wave interference patterns
      const waveCount = 4;
      for (let i = 0; i < waveCount; i++) {
        const waveAngle = (i / waveCount) * Math.PI * 2;
        const waveSpeed = 0.5 + i * 0.2;
        
        // Create traveling wave
        for (let j = 0; j < width; j += 8) {
          const wavePhase = time * waveSpeed + j * 0.02;
          const waveHeight = Math.sin(wavePhase) * 20 * waterParams.waveIntensity;
          
          const waveY = height * 0.5 + Math.sin(waveAngle) * height * 0.3 + waveHeight;
          const waveX = j;
          
          const gradient = ctx.createRadialGradient(
            waveX, waveY, 0,
            waveX, waveY, 40
          );
          
          gradient.addColorStop(0, `rgba(${waterParams.surfaceColor.r}, ${waterParams.surfaceColor.g}, ${waterParams.surfaceColor.b}, 0.4)`);
          gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
          
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(waveX, waveY, 40, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const renderPhysicsRipple = (
      ctx: CanvasRenderingContext2D,
      ripple: any,
      time: number
    ) => {
      const age = time - (ripple.startTime * 0.001);
      const { x, y, radius, alpha, waveHeight, frequency, phase } = ripple;

      ctx.save();
      
      // Create multiple ripple rings with physics
      const ringCount = 5;
      for (let ring = 0; ring < ringCount; ring++) {
        const ringDelay = ring * 0.1;
        const ringAge = Math.max(0, age - ringDelay);
        const ringRadius = radius + ringAge * 30;
        const ringAlpha = alpha * Math.exp(-ringAge * 0.5) * (1 - ring * 0.15);
        
        if (ringAlpha < 0.01) continue;

        // Wave equation for realistic ripple physics
        const waveAmplitude = waveHeight * Math.exp(-ringAge * 0.3);
        const waveValue = Math.sin(time * frequency + phase + ring * Math.PI / 4) * waveAmplitude;
        
        // Create gradient with wave modulation
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, ringRadius);
        
        const intensity = Math.abs(waveValue) * ringAlpha;
        gradient.addColorStop(0, `rgba(255, 255, 255, ${intensity * 0.8})`);
        gradient.addColorStop(0.3, `rgba(${waterParams.surfaceColor.r}, ${waterParams.surfaceColor.g}, ${waterParams.surfaceColor.b}, ${intensity * 0.6})`);
        gradient.addColorStop(0.7, `rgba(${waterParams.baseColor.r}, ${waterParams.baseColor.g}, ${waterParams.baseColor.b}, ${intensity * 0.3})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        
        // Draw ripple with slight distortion
        ctx.beginPath();
        const segments = 24;
        for (let i = 0; i <= segments; i++) {
          const angle = (i / segments) * Math.PI * 2;
          const distortion = perlin2D(
            Math.cos(angle) * 0.1 + time * 0.3,
            Math.sin(angle) * 0.1 + time * 0.3
          ) * 5;
          
          const px = x + Math.cos(angle) * (ringRadius + distortion);
          const py = y + Math.sin(angle) * (ringRadius + distortion);
          
          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    };

    const renderSurfaceTension = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.2;

      // Add surface tension highlights
      const tensionPoints = 8;
      for (let i = 0; i < tensionPoints; i++) {
        const angle = (i / tensionPoints) * Math.PI * 2;
        const centerX = width * 0.5 + Math.cos(angle + time * 0.5) * width * 0.3;
        const centerY = height * 0.5 + Math.sin(angle + time * 0.5) * height * 0.3;
        
        const gradient = ctx.createRadialGradient(
          centerX, centerY, 0,
          centerX, centerY, 30
        );
        
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const renderSurfaceHighlights = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.4;

      // Create surface reflection highlights
      const highlightCount = 12;
      for (let i = 0; i < highlightCount; i++) {
        const phase = time * 0.8 + (i / highlightCount) * Math.PI * 2;
        const highlightX = width * 0.3 + Math.cos(phase) * width * 0.4;
        const highlightY = height * 0.3 + Math.sin(phase * 0.7) * height * 0.4;
        
        const size = 15 + Math.sin(time * 2 + i) * 8;
        
        const gradient = ctx.createRadialGradient(
          highlightX, highlightY, 0,
          highlightX, highlightY, size
        );
        
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.5)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(highlightX, highlightY, size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const animate = () => {
      renderWaterSurface();
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [width, height, waterParams, ripples, currentPond]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 25,
        mixBlendMode: 'multiply',
        filter: 'blur(0.3px)',
        opacity: 0.9
      }}
    />
  );
};

export default WaterSurfaceLayer;