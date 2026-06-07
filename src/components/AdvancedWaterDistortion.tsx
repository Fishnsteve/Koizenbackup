import { useEffect, useRef } from 'react';
import { perlin2D } from '../utils/perlin';

interface AdvancedWaterDistortionProps {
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
}

/**
 * Advanced Water Distortion System with Perlin Noise
 * Creates realistic water refraction effects using noise-based distortion
 */
const AdvancedWaterDistortion = ({ ripples }: AdvancedWaterDistortionProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const noiseOffsetRef = useRef({ x: 0, y: 0 });
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const container = canvas.parentElement;
    if (container) {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    }

    let animationId: number;

    const renderAdvancedDistortion = () => {
      const time = Date.now() * 0.001;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update noise offset for flowing water effect
      noiseOffsetRef.current.x += 0.002;
      noiseOffsetRef.current.y += 0.001;

      // Create base water distortion using Perlin noise
      renderPerlinWaterBase(ctx, time);

      // Render individual ripples with advanced physics
      ripples.forEach(ripple => renderAdvancedRipple(ctx, ripple, time));

      // Apply caustic light patterns
      renderCausticPatterns(ctx, time);
    };

    const renderPerlinWaterBase = (ctx: CanvasRenderingContext2D, time: number) => {
      const imageData = ctx.createImageData(canvas.width, canvas.height);
      const data = imageData.data;

      // Create subtle water movement using Perlin noise
      for (let y = 0; y < canvas.height; y += 2) {
        for (let x = 0; x < canvas.width; x += 2) {
          const noiseScale = 0.005;
          const noiseValue = perlin2D(
            (x + noiseOffsetRef.current.x * 100) * noiseScale,
            (y + noiseOffsetRef.current.y * 100) * noiseScale
          );
          
          // Convert noise to water distortion
          const distortion = noiseValue * 0.1;
          const alpha = Math.abs(distortion) * 20;
          
          const pixelIndex = (y * canvas.width + x) * 4;
          
          // Subtle blue-white water color
          data[pixelIndex] = 200 + distortion * 55;     // Red
          data[pixelIndex + 1] = 230 + distortion * 25; // Green  
          data[pixelIndex + 2] = 255;                   // Blue
          data[pixelIndex + 3] = alpha;                 // Alpha
          
          // Fill adjacent pixels for performance
          if (x + 1 < canvas.width) {
            const nextPixelIndex = (y * canvas.width + (x + 1)) * 4;
            data[nextPixelIndex] = data[pixelIndex];
            data[nextPixelIndex + 1] = data[pixelIndex + 1];
            data[nextPixelIndex + 2] = data[pixelIndex + 2];
            data[nextPixelIndex + 3] = data[pixelIndex + 3];
          }
        }
      }
      
      ctx.putImageData(imageData, 0, 0);
    };

    const renderAdvancedRipple = (
      ctx: CanvasRenderingContext2D, 
      ripple: any, 
      time: number
    ) => {
      const age = time - (ripple.startTime * 0.001);
      const { x, y, radius, alpha, waveHeight, frequency, phase } = ripple;

      // Create multiple wave rings for realistic ripple
      const ringCount = 3;
      
      for (let ring = 0; ring < ringCount; ring++) {
        const ringRadius = radius - (ring * 15);
        if (ringRadius <= 0) continue;
        
        const ringAlpha = alpha * (1 - ring * 0.3);
        
        // Main ripple with Perlin noise distortion
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, ringRadius);
        
        // Add noise-based color variation
        const noiseR = perlin2D(x * 0.01 + time, y * 0.01) * 20;
        const noiseG = perlin2D(x * 0.01 + time + 100, y * 0.01 + 100) * 15;
        const noiseB = perlin2D(x * 0.01 + time + 200, y * 0.01 + 200) * 10;
        
        gradient.addColorStop(0, `rgba(${255 + noiseR}, ${255 + noiseG}, ${255 + noiseB}, ${ringAlpha * 0.6})`);
        gradient.addColorStop(0.3, `rgba(${200 + noiseR}, ${240 + noiseG}, ${255 + noiseB}, ${ringAlpha * 0.4})`);
        gradient.addColorStop(0.7, `rgba(${150 + noiseR}, ${200 + noiseG}, ${255 + noiseB}, ${ringAlpha * 0.2})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        
        // Draw distorted ripple circle
        ctx.beginPath();
        const segments = 32;
        for (let i = 0; i <= segments; i++) {
          const angle = (i / segments) * Math.PI * 2;
          
          // Add Perlin noise distortion to ripple edge
          const noiseDistortion = perlin2D(
            Math.cos(angle) * 0.1 + time * 0.5,
            Math.sin(angle) * 0.1 + time * 0.5
          ) * 8;
          
          const distortedRadius = ringRadius + noiseDistortion;
          const px = x + Math.cos(angle) * distortedRadius;
          const py = y + Math.sin(angle) * distortedRadius;
          
          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.closePath();
        ctx.fill();
        
        // Add wave height displacement effect
        if (waveHeight > 0.1) {
          ctx.globalCompositeOperation = 'multiply';
          
          const waveGradient = ctx.createRadialGradient(
            x, y, ringRadius * 0.8,
            x, y, ringRadius
          );
          
          const waveIntensity = Math.sin(time * frequency + phase + ring) * waveHeight;
          const waveAlpha = Math.abs(waveIntensity) * ringAlpha;
          
          waveGradient.addColorStop(0, `rgba(100, 150, 200, ${waveAlpha * 0.3})`);
          waveGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          
          ctx.fillStyle = waveGradient;
          ctx.fill();
        }
        
        ctx.restore();
      }
      
      // Add refraction effect
      renderRefractionEffect(ctx, ripple, time);
    };

    const renderRefractionEffect = (
      ctx: CanvasRenderingContext2D, 
      ripple: any, 
      time: number
    ) => {
      const { x, y, radius, alpha } = ripple;
      
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      
      // Create displacement map for refraction
      const refractionRadius = radius * 1.2;
      const segments = 24;
      
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        
        // Perlin noise for realistic water refraction
        const refractionNoise = perlin2D(
          (x + Math.cos(angle) * 50) * 0.02 + time * 0.3,
          (y + Math.sin(angle) * 50) * 0.02 + time * 0.3
        );
        
        const refractionOffset = refractionNoise * 15;
        const px = x + Math.cos(angle) * (refractionRadius + refractionOffset);
        const py = y + Math.sin(angle) * (refractionRadius + refractionOffset);
        
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      
      const refractionGradient = ctx.createRadialGradient(
        x, y, 0,
        x, y, refractionRadius
      );
      
      refractionGradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.1})`);
      refractionGradient.addColorStop(0.5, `rgba(200, 230, 255, ${alpha * 0.15})`);
      refractionGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      
      ctx.fillStyle = refractionGradient;
      ctx.fill();
      
      ctx.restore();
    };

    const renderCausticPatterns = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.3;
      
      // Create moving caustic light patterns
      const causticCount = 12;
      
      for (let i = 0; i < causticCount; i++) {
        const causticPhase = (time * 0.5) + (i * Math.PI * 2 / causticCount);
        const causticX = (canvas.width * 0.2) + Math.sin(causticPhase) * (canvas.width * 0.3);
        const causticY = (canvas.height * 0.3) + Math.cos(causticPhase * 0.7) * (canvas.height * 0.4);
        
        // Perlin noise for caustic shape distortion
        const noiseScale = 0.05;
        const noiseIntensity = perlin2D(causticX * noiseScale + time, causticY * noiseScale + time) * 20;
        
        const causticSize = 20 + Math.abs(noiseIntensity);
        
        const causticGradient = ctx.createRadialGradient(
          causticX, causticY, 0,
          causticX, causticY, causticSize
        );
        
        causticGradient.addColorStop(0, `rgba(255, 255, 255, 0.8)`);
        causticGradient.addColorStop(0.3, `rgba(200, 240, 255, 0.4)`);
        causticGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = causticGradient;
        ctx.beginPath();
        ctx.arc(causticX, causticY, causticSize, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.restore();
    };

    const animate = () => {
      renderAdvancedDistortion();
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [ripples]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 35,
        mixBlendMode: 'multiply',
        filter: 'blur(0.5px)',
        opacity: 0.7
      }}
    />
  );
};

export default AdvancedWaterDistortion;