import { useEffect, useRef } from 'react';
import { perlin2D } from '../../utils/perlin';

interface WaterDepthShaderProps {
  width: number;
  height: number;
  waterParams: {
    baseColor: { r: number; g: number; b: number };
    deepColor: { r: number; g: number; b: number };
    transparency: number;
  };
  currentPond: string;
}

const WaterDepthShader = ({ width, height, waterParams, currentPond }: WaterDepthShaderProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const depthMapRef = useRef<Float32Array | null>(null);
  const noiseOffsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0 || height === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    let animationId: number;

    const generateDepthMap = () => {
      const size = width * height;
      depthMapRef.current = new Float32Array(size);
      
      // Generate realistic pond depth using multiple noise octaves
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const centerX = width / 2;
          const centerY = height / 2;
          
          // Distance from center for natural pond shape
          const distanceFromCenter = Math.sqrt(
            ((x - centerX) / width) ** 2 + ((y - centerY) / height) ** 2
          );
          
          // Base depth profile (deeper in center, shallower at edges)
          const baseDepth = Math.max(0, 1 - distanceFromCenter * 1.5);
          
          // Add noise for irregular bottom
          const noiseScale1 = 0.01;
          const noiseScale2 = 0.02;
          const noiseScale3 = 0.04;
          
          const noise1 = perlin2D(x * noiseScale1, y * noiseScale1) * 0.6;
          const noise2 = perlin2D(x * noiseScale2, y * noiseScale2) * 0.3;
          const noise3 = perlin2D(x * noiseScale3, y * noiseScale3) * 0.1;
          
          const noiseDepth = (noise1 + noise2 + noise3) * 0.4;
          
          // Combine base depth with noise
          let finalDepth = Math.max(0, baseDepth + noiseDepth);
          
          // Pond-specific depth modifications
          switch (currentPond) {
            case 'mystical':
              // Deeper, more mysterious
              finalDepth = Math.pow(finalDepth, 0.7) * 1.2;
              break;
            case 'crystal':
              // Clearer, more visible bottom
              finalDepth = finalDepth * 0.8;
              break;
            case 'emerald':
              // Natural, varied depth
              finalDepth = finalDepth * 1.1;
              break;
            case 'sunset':
              // Warm, shallow pond
              finalDepth = finalDepth * 0.9;
              break;
            default: // tranquil
              // Moderate depth
              break;
          }
          
          depthMapRef.current![y * width + x] = finalDepth;
        }
      }
    };

    const renderDepthShader = () => {
      const time = Date.now() * 0.001;
      
      // Update depth animation
      noiseOffsetRef.current.x += 0.001;
      noiseOffsetRef.current.y += 0.0008;

      ctx.clearRect(0, 0, width, height);

      // Render depth-based coloring
      renderDepthColoring(ctx, time);
      
      // Add depth shadows and highlights
      renderDepthShadows(ctx, time);
      
      // Add underwater vegetation/sediment
      renderUnderwaterDetails(ctx, time);
    };

    const renderDepthColoring = (ctx: CanvasRenderingContext2D, time: number) => {
      if (!depthMapRef.current) return;

      const imageData = ctx.createImageData(width, height);
      const data = imageData.data;

      for (let y = 0; y < height; y += 2) {
        for (let x = 0; x < width; x += 2) {
          const depthIndex = y * width + x;
          const depth = depthMapRef.current[depthIndex];
          
          // Animated depth variation
          const depthAnimation = Math.sin(time * 0.5 + x * 0.01 + y * 0.01) * 0.1;
          const animatedDepth = Math.max(0, depth + depthAnimation);
          
          // Color interpolation based on depth
          const { r: baseR, g: baseG, b: baseB } = waterParams.baseColor;
          const { r: deepR, g: deepG, b: deepB } = waterParams.deepColor;
          
          const depthFactor = Math.min(1, animatedDepth);
          const invDepthFactor = 1 - depthFactor;
          
          const finalR = baseR * invDepthFactor + deepR * depthFactor;
          const finalG = baseG * invDepthFactor + deepG * depthFactor;
          const finalB = baseB * invDepthFactor + deepB * depthFactor;
          
          // Depth-based transparency
          const alpha = (0.3 + depthFactor * 0.7) * waterParams.transparency * 255;
          
          const pixelIndex = (y * width + x) * 4;
          
          data[pixelIndex] = finalR;
          data[pixelIndex + 1] = finalG;
          data[pixelIndex + 2] = finalB;
          data[pixelIndex + 3] = alpha;
          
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

    const renderDepthShadows = (ctx: CanvasRenderingContext2D, time: number) => {
      if (!depthMapRef.current) return;

      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.globalAlpha = 0.4;

      // Create depth-based shadows
      for (let y = 1; y < height - 1; y += 3) {
        for (let x = 1; x < width - 1; x += 3) {
          const currentDepth = depthMapRef.current[y * width + x];
          const rightDepth = depthMapRef.current[y * width + (x + 1)];
          const belowDepth = depthMapRef.current[(y + 1) * width + x];
          
          // Calculate depth gradients for lighting
          const depthGradientX = rightDepth - currentDepth;
          const depthGradientY = belowDepth - currentDepth;
          const gradientMagnitude = Math.sqrt(depthGradientX ** 2 + depthGradientY ** 2);
          
          if (gradientMagnitude > 0.1) {
            // Shadow intensity based on depth change
            const shadowIntensity = Math.min(0.6, gradientMagnitude * 2);
            
            const shadowGradient = ctx.createRadialGradient(
              x, y, 0,
              x, y, 15
            );
            
            shadowGradient.addColorStop(0, `rgba(0, 0, 0, ${shadowIntensity})`);
            shadowGradient.addColorStop(0.5, `rgba(0, 0, 0, ${shadowIntensity * 0.5})`);
            shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.fillStyle = shadowGradient;
            ctx.beginPath();
            ctx.arc(x, y, 15, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.restore();
    };

    const renderUnderwaterDetails = (ctx: CanvasRenderingContext2D, time: number) => {
      if (!depthMapRef.current) return;

      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.3;

      // Add underwater vegetation/sediment patterns
      const detailCount = Math.floor(width * height / 10000);
      
      for (let i = 0; i < detailCount; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const depthIndex = Math.floor(y) * width + Math.floor(x);
        
        if (depthIndex >= 0 && depthIndex < depthMapRef.current.length) {
          const depth = depthMapRef.current[depthIndex];
          
          // Only add details in deeper areas
          if (depth > 0.3) {
            const detailType = Math.random();
            
            if (detailType < 0.3) {
              // Sediment
              renderSediment(ctx, x, y, depth, time);
            } else if (detailType < 0.7) {
              // Vegetation
              renderVegetation(ctx, x, y, depth, time);
            } else {
              // Rocks/debris
              renderRocks(ctx, x, y, depth, time);
            }
          }
        }
      }

      ctx.restore();
    };

    const renderSediment = (ctx: CanvasRenderingContext2D, x: number, y: number, depth: number, time: number) => {
      const size = depth * 8 + 2;
      const movement = Math.sin(time * 0.5 + x * 0.01) * 2;
      
      const gradient = ctx.createRadialGradient(
        x + movement, y, 0,
        x + movement, y, size
      );
      
      gradient.addColorStop(0, `rgba(139, 69, 19, ${depth * 0.4})`);
      gradient.addColorStop(0.5, `rgba(160, 82, 45, ${depth * 0.3})`);
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x + movement, y, size, 0, Math.PI * 2);
      ctx.fill();
    };

    const renderVegetation = (ctx: CanvasRenderingContext2D, x: number, y: number, depth: number, time: number) => {
      const sway = Math.sin(time * 2 + x * 0.05) * depth * 3;
      const height = depth * 15 + 5;
      
      ctx.strokeStyle = `rgba(34, 139, 34, ${depth * 0.6})`;
      ctx.lineWidth = 1 + depth;
      ctx.lineCap = 'round';
      
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + sway, y - height * 0.5, x + sway * 0.5, y - height);
      ctx.stroke();
    };

    const renderRocks = (ctx: CanvasRenderingContext2D, x: number, y: number, depth: number, time: number) => {
      const size = depth * 6 + 1;
      
      ctx.fillStyle = `rgba(105, 105, 105, ${depth * 0.5})`;
      
      ctx.beginPath();
      const sides = 5 + Math.floor(Math.random() * 3);
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2;
        const radius = size * (0.8 + Math.random() * 0.4);
        const px = x + Math.cos(angle) * radius;
        const py = y + Math.sin(angle) * radius;
        
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();
      ctx.fill();
    };

    // Initialize depth map
    generateDepthMap();

    const animate = () => {
      renderDepthShader();
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [width, height, waterParams, currentPond]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 30,
        mixBlendMode: 'multiply'
      }}
    />
  );
};

export default WaterDepthShader;
