import { useEffect, useRef } from 'react';
import { perlin2D } from '../../utils/perlin';

interface ReflectionLayerProps {
  width: number;
  height: number;
  waterParams: {
    transparency: number;
    refractiveIndex: number;
    surfaceColor: { r: number; g: number; b: number };
  };
  ripples: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
  }>;
}

const ReflectionLayer = ({ width, height, waterParams, ripples }: ReflectionLayerProps) => {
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

    const renderReflections = () => {
      const time = Date.now() * 0.001;
      
      // Update reflection movement
      noiseOffsetRef.current.x += 0.002;
      noiseOffsetRef.current.y += 0.001;

      ctx.clearRect(0, 0, width, height);

      // Render sky reflection
      renderSkyReflection(ctx, time);
      
      // Render surface reflections
      renderSurfaceReflections(ctx, time);
      
      // Render depth reflections
      renderDepthReflections(ctx, time);
    };

    const renderSkyReflection = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = waterParams.transparency * 0.6;

      // Create animated sky reflection
      const skyGradient = ctx.createLinearGradient(0, 0, 0, height);
      
      // Sky colors that change with time
      const skyR = 135 + Math.sin(time * 0.5) * 50;
      const skyG = 206 + Math.sin(time * 0.3) * 30;
      const skyB = 235 + Math.sin(time * 0.7) * 20;
      
      skyGradient.addColorStop(0, `rgba(${skyR}, ${skyG}, ${skyB}, 0.8)`);
      skyGradient.addColorStop(0.3, `rgba(${skyR * 0.9}, ${skyG * 0.9}, ${skyB * 0.9}, 0.6)`);
      skyGradient.addColorStop(0.7, `rgba(${skyR * 0.7}, ${skyG * 0.7}, ${skyB * 0.7}, 0.4)`);
      skyGradient.addColorStop(1, `rgba(${skyR * 0.5}, ${skyG * 0.5}, ${skyB * 0.5}, 0.2)`);
      
      ctx.fillStyle = skyGradient;
      ctx.fillRect(0, 0, width, height);

      // Add moving cloud reflections
      renderCloudReflections(ctx, time);

      ctx.restore();
    };

    const renderCloudReflections = (ctx: CanvasRenderingContext2D, time: number) => {
      const cloudCount = 5;
      
      for (let i = 0; i < cloudCount; i++) {
        const cloudPhase = time * 0.1 + (i / cloudCount) * Math.PI * 2;
        const cloudX = width * 0.2 + Math.cos(cloudPhase) * width * 0.6;
        const cloudY = height * 0.3 + Math.sin(cloudPhase * 0.7) * height * 0.4;
        
        // Use Perlin noise for realistic cloud shapes
        const noiseScale = 0.01;
        const cloudDistortion = perlin2D(
          cloudX * noiseScale + time * 0.1,
          cloudY * noiseScale + time * 0.1
        ) * 30;
        
        const cloudSize = 40 + cloudDistortion;
        
        const cloudGradient = ctx.createRadialGradient(
          cloudX, cloudY, 0,
          cloudX, cloudY, cloudSize
        );
        
        cloudGradient.addColorStop(0, 'rgba(255, 255, 255, 0.3)');
        cloudGradient.addColorStop(0.5, 'rgba(240, 248, 255, 0.2)');
        cloudGradient.addColorStop(1, 'rgba(220, 230, 245, 0)');
        
        ctx.fillStyle = cloudGradient;
        ctx.beginPath();
        ctx.arc(cloudX, cloudY, cloudSize, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderSurfaceReflections = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.4;

      // Create moving surface reflection patterns
      const reflectionCount = 8;
      
      for (let i = 0; i < reflectionCount; i++) {
        const phase = time * 0.8 + (i / reflectionCount) * Math.PI * 2;
        const reflectionX = width * 0.3 + Math.cos(phase) * width * 0.4;
        const reflectionY = height * 0.4 + Math.sin(phase * 0.6) * height * 0.3;
        
        // Perlin noise for natural reflection movement
        const noiseX = perlin2D(
          (reflectionX + noiseOffsetRef.current.x * 100) * 0.005,
          time * 0.3
        ) * 20;
        const noiseY = perlin2D(
          (reflectionY + noiseOffsetRef.current.y * 100) * 0.005,
          time * 0.3 + 100
        ) * 15;
        
        const finalX = reflectionX + noiseX;
        const finalY = reflectionY + noiseY;
        
        // Skip if outside bounds
        if (finalX < 0 || finalX > width || finalY < 0 || finalY > height) continue;
        
        const reflectionSize = 25 + Math.sin(time * 2 + i) * 10;
        
        const reflectionGradient = ctx.createRadialGradient(
          finalX, finalY, 0,
          finalX, finalY, reflectionSize
        );
        
        const { r, g, b } = waterParams.surfaceColor;
        reflectionGradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.6)`);
        reflectionGradient.addColorStop(0.4, `rgba(${r * 0.9}, ${g * 0.9}, ${b * 0.9}, 0.4)`);
        reflectionGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = reflectionGradient;
        ctx.beginPath();
        ctx.arc(finalX, finalY, reflectionSize, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const renderDepthReflections = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.3;

      // Create depth-based reflection distortions
      const imageData = ctx.createImageData(width, height);
      const data = imageData.data;

      for (let y = 0; y < height; y += 4) {
        for (let x = 0; x < width; x += 4) {
          // Calculate depth-based distortion
          const depthNoise = perlin2D(
            x * 0.008 + noiseOffsetRef.current.x,
            y * 0.008 + noiseOffsetRef.current.y
          );
          
          const depthValue = (depthNoise * 0.5 + 0.5) * waterParams.refractiveIndex;
          const reflectionStrength = Math.max(0, Math.min(1, depthValue));
          
          // Calculate reflection color based on depth
          const { r, g, b } = waterParams.surfaceColor;
          const reflectedR = r * reflectionStrength;
          const reflectedG = g * reflectionStrength;
          const reflectedB = b * reflectionStrength;
          const alpha = reflectionStrength * 60;
          
          const pixelIndex = (y * width + x) * 4;
          
          if (pixelIndex < data.length - 3) {
            data[pixelIndex] = reflectedR;
            data[pixelIndex + 1] = reflectedG;
            data[pixelIndex + 2] = reflectedB;
            data[pixelIndex + 3] = alpha;
            
            // Fill adjacent pixels for performance
            for (let dy = 0; dy < 4 && y + dy < height; dy++) {
              for (let dx = 0; dx < 4 && x + dx < width; dx++) {
                const adjacentIndex = ((y + dy) * width + (x + dx)) * 4;
                if (adjacentIndex < data.length - 3) {
                  data[adjacentIndex] = data[pixelIndex];
                  data[adjacentIndex + 1] = data[pixelIndex + 1];
                  data[adjacentIndex + 2] = data[pixelIndex + 2];
                  data[adjacentIndex + 3] = data[pixelIndex + 3];
                }
              }
            }
          }
        }
      }

      ctx.putImageData(imageData, 0, 0);

      // Add ripple-based reflection distortions
      ripples.forEach(ripple => {
        const { x, y, radius, alpha } = ripple;
        
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        
        const distortionGradient = ctx.createRadialGradient(
          x, y, 0,
          x, y, radius
        );
        
        distortionGradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.3})`);
        distortionGradient.addColorStop(0.5, `rgba(240, 250, 255, ${alpha * 0.2})`);
        distortionGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = distortionGradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      });

      ctx.restore();
    };

    const animate = () => {
      renderReflections();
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
        zIndex: 5,
        mixBlendMode: 'multiply',
        opacity: 0.6
      }}
    />
  );
};

export default ReflectionLayer;