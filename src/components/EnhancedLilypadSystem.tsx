import { useEffect, useRef, useImperativeHandle, forwardRef, useMemo, useCallback } from 'react';
import { perlin2D } from '../utils/perlin';

interface EnhancedLilypadSystemProps {
  currentPond: string;
}

export interface EnhancedLilypadRef {
  addNibble: (x: number, y: number, radius: number) => void;
  clearNibbles: () => void;
  getLilypadCanvas: () => HTMLCanvasElement | null;
  createRippleInteraction: (x: number, y: number, intensity: number) => void;
}

interface EnhancedLilyPad {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  rotation: number;
  shape: 'round' | 'leaf' | 'heart' | 'star' | 'lily';
  sway: number;
  lastInteraction: number;
  layer: number;
  
  // Enhanced properties
  health: number;
  age: number;
  transparency: number;
  rippleEffect: number;
  
  // Procedural features
  holes: Array<{ x: number; y: number; size: number; type: 'nibble' | 'natural' | 'decay' }>;
  veins: Array<{ startX: number; startY: number; endX: number; endY: number; thickness: number }>;
  waterDroplets: Array<{ x: number; y: number; size: number; shimmer: number }>;
  
  // Natural animation
  naturalSway: number;
  naturalSwaySpeed: number;
  breathingPhase: number;
  surfaceRipples: number;
}

const EnhancedLilypadSystem = forwardRef<EnhancedLilypadRef, EnhancedLilypadSystemProps>(
  ({ currentPond }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const lilyPadsRef = useRef<EnhancedLilyPad[]>([]);
    const nibblesRef = useRef<Array<{ x: number; y: number; radius: number; timestamp: number }>>([]);
    const animationIdRef = useRef<number>();

    useImperativeHandle(ref, () => ({
      addNibble: (x: number, y: number, radius: number) => {
        nibblesRef.current.push({ x, y, radius, timestamp: Date.now() });
        
        // Add nibble holes to nearby lily pads
        lilyPadsRef.current.forEach(pad => {
          const distance = Math.sqrt((pad.x - x) ** 2 + (pad.y - y) ** 2);
          if (distance < pad.size + radius) {
            const localX = (x - pad.x) / pad.size;
            const localY = (y - pad.y) / pad.size;
            
            if (localX ** 2 + localY ** 2 <= 1) { // Inside lily pad
              pad.holes.push({
                x: localX,
                y: localY,
                size: (radius / pad.size) * 0.8,
                type: 'nibble'
              });
              pad.health = Math.max(0, pad.health - 0.1);
              pad.lastInteraction = Date.now();
            }
          }
        });
      },
      clearNibbles: () => {
        nibblesRef.current = [];
        lilyPadsRef.current.forEach(pad => {
          pad.holes = pad.holes.filter(hole => hole.type !== 'nibble');
          pad.health = Math.min(1, pad.health + 0.2);
        });
      },
      getLilypadCanvas: () => canvasRef.current,
      createRippleInteraction: (x: number, y: number, intensity: number) => {
        lilyPadsRef.current.forEach(pad => {
          const distance = Math.sqrt((pad.x - x) ** 2 + (pad.y - y) ** 2);
          if (distance < 150) {
            pad.rippleEffect = Math.max(pad.rippleEffect, intensity * (1 - distance / 150));
            pad.surfaceRipples = Date.now();
          }
        });
      }
    }));

    // Memoize pond colors with enhanced palettes
    const pondColors = useMemo(() => {
      switch (currentPond) {
        case 'sunset':
          return {
            base: '#b59336',
            baseInteracted: '#d4af4a',
            border: '#8b6914',
            triangle: '#a67c1a',
            vein: '#9e7e2a',
            highlight: '#f4d03f'
          };
        case 'mystical':
          return {
            base: '#2E4A7C',
            baseInteracted: '#4f6fa8',
            border: '#1a2e4c',
            triangle: '#243448',
            vein: '#3d5a8c',
            highlight: '#85a3d1'
          };
        case 'emerald':
          return {
            base: '#1f7357',
            baseInteracted: '#36b58b',
            border: '#0f3d2b',
            triangle: '#0d4a36',
            vein: '#2a9d7a',
            highlight: '#5fd4ae'
          };
        case 'crystal':
          return {
            base: '#65abcf',
            baseInteracted: '#8cc8e8',
            border: '#4a8db8',
            triangle: '#b2ebd8',
            vein: '#7eb8d3',
            highlight: '#dbf5ff'
          };
        case 'tranquil':
        default:
          return {
            base: '#31571d',
            baseInteracted: '#4A7C2E',
            border: '#1f3c0d',
            triangle: '#244014',
            vein: '#3e6b24',
            highlight: '#7fb359'
          };
      }
    }, [currentPond]);

    // Enhanced lily pad drawing with intricate details
    const drawEnhancedLilyPad = useCallback((ctx: CanvasRenderingContext2D, pad: EnhancedLilyPad) => {
      ctx.save();
      ctx.translate(pad.x, pad.y);
      
      // Natural breathing animation
      const breathingScale = 1 + Math.sin(pad.breathingPhase) * 0.02;
      ctx.scale(breathingScale, breathingScale);
      
      // Natural sway
      const swayAngle = Math.sin(pad.naturalSway) * 0.03;
      ctx.rotate(pad.rotation + swayAngle);

      // Ripple effect from interactions
      if (pad.rippleEffect > 0.01) {
        const rippleScale = 1 + pad.rippleEffect * 0.1;
        ctx.scale(rippleScale, rippleScale);
        pad.rippleEffect *= 0.95; // Decay
      }

      const currentTime = Date.now();
      const timeSinceInteraction = currentTime - pad.lastInteraction;
      const interactionGlow = Math.max(0, 1 - (timeSinceInteraction / 2000)) * pad.health;

      // Draw lily pad shadow with depth
      ctx.save();
      ctx.translate(3, 3);
      ctx.fillStyle = `rgba(0, 0, 0, ${0.3 * pad.transparency})`;
      drawLilyPadShape(ctx, pad, pondColors.base);
      ctx.restore();

      // Main lily pad body with health-based color
      const healthColor = interpolateColor(pondColors.base, '#8B4513', 1 - pad.health);
      const currentColor = interactionGlow > 0.1 ? pondColors.baseInteracted : healthColor;
      
      ctx.fillStyle = currentColor;
      ctx.shadowBlur = interactionGlow * 8;
      ctx.shadowColor = pondColors.highlight;
      
      drawLilyPadShape(ctx, pad, currentColor);

      // Draw intricate vein system
      drawVeinSystem(ctx, pad, pondColors);

      // Draw natural holes and decay
      drawNaturalFeatures(ctx, pad, pondColors);

      // Draw procedural surface water effects
      drawWaterEffects(ctx, pad, currentTime);

      // Draw border with age effects
      ctx.strokeStyle = pad.age > 0.8 ? pondColors.border : interpolateColor(pondColors.border, '#654321', pad.age);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    }, [pondColors]);

    // Enhanced lily pad shape drawing
    const drawLilyPadShape = (ctx: CanvasRenderingContext2D, pad: EnhancedLilyPad, color: string) => {
      ctx.beginPath();
      
      switch (pad.shape) {
        case 'round':
          ctx.arc(0, 0, pad.size, 0, Math.PI * 2);
          break;
          
        case 'leaf':
          // Enhanced leaf shape with natural curves
          ctx.moveTo(0, -pad.size);
          ctx.quadraticCurveTo(pad.size * 0.8, -pad.size * 0.4, pad.size * 0.7, pad.size * 0.3);
          ctx.quadraticCurveTo(pad.size * 0.2, pad.size * 0.9, 0, pad.size * 0.8);
          ctx.quadraticCurveTo(-pad.size * 0.2, pad.size * 0.9, -pad.size * 0.7, pad.size * 0.3);
          ctx.quadraticCurveTo(-pad.size * 0.8, -pad.size * 0.4, 0, -pad.size);
          break;
          
        case 'heart':
          // More realistic heart shape
          const size = pad.size * 0.8;
          ctx.moveTo(0, size * 0.5);
          ctx.bezierCurveTo(-size * 0.8, -size * 0.2, -size * 0.8, -size * 0.9, 0, -size * 0.3);
          ctx.bezierCurveTo(size * 0.8, -size * 0.9, size * 0.8, -size * 0.2, 0, size * 0.5);
          break;
          
        case 'star':
          // Five-pointed star lily pad
          for (let i = 0; i < 10; i++) {
            const angle = (i * Math.PI) / 5;
            const radius = i % 2 === 0 ? pad.size : pad.size * 0.5;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          break;
          
        case 'lily':
          // Classic lily pad with notch
          ctx.arc(0, 0, pad.size, 0, Math.PI * 1.8);
          ctx.lineTo(pad.size * 0.8, 0);
          ctx.quadraticCurveTo(0, 0, pad.size * 0.9, -pad.size * 0.1);
          break;
          
        default:
          ctx.ellipse(0, 0, pad.size, pad.size * 0.85, 0, 0, Math.PI * 2);
      }
      
      ctx.fill();
    };

    // Draw intricate vein system
    const drawVeinSystem = (ctx: CanvasRenderingContext2D, pad: EnhancedLilyPad, colors: any) => {
      ctx.strokeStyle = colors.vein;
      ctx.globalAlpha = 0.6 * pad.transparency;
      
      pad.veins.forEach(vein => {
        ctx.lineWidth = vein.thickness * pad.health;
        ctx.beginPath();
        ctx.moveTo(vein.startX * pad.size, vein.startY * pad.size);
        
        // Add subtle curve to veins
        const midX = (vein.startX + vein.endX) * pad.size * 0.5;
        const midY = (vein.startY + vein.endY) * pad.size * 0.5;
        const curveOffset = perlin2D(midX * 0.1, midY * 0.1) * 5;
        
        ctx.quadraticCurveTo(midX + curveOffset, midY + curveOffset, vein.endX * pad.size, vein.endY * pad.size);
        ctx.stroke();
      });
      
      ctx.globalAlpha = 1;
    };

    // Draw natural features like holes and decay
    const drawNaturalFeatures = (ctx: CanvasRenderingContext2D, pad: EnhancedLilyPad, colors: any) => {
      ctx.globalCompositeOperation = 'destination-out';
      
      pad.holes.forEach(hole => {
        const holeSize = hole.size * pad.size;
        ctx.beginPath();
        
        if (hole.type === 'decay') {
          // Irregular decay holes
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const radiusVariation = 0.7 + Math.random() * 0.6;
            const x = hole.x * pad.size + Math.cos(angle) * holeSize * radiusVariation;
            const y = hole.y * pad.size + Math.sin(angle) * holeSize * radiusVariation;
            
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
        } else {
          // Regular holes
          ctx.arc(hole.x * pad.size, hole.y * pad.size, holeSize, 0, Math.PI * 2);
        }
        
        ctx.fill();
      });
      
      ctx.globalCompositeOperation = 'source-over';
    };

    // Draw water effects on lily pad surface
    const drawWaterEffects = (ctx: CanvasRenderingContext2D, pad: EnhancedLilyPad, currentTime: number) => {
      // Water droplets
      pad.waterDroplets.forEach(droplet => {
        const shimmer = Math.sin(currentTime * 0.01 + droplet.shimmer) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${shimmer * 0.8 * pad.transparency})`;
        ctx.beginPath();
        ctx.arc(droplet.x * pad.size, droplet.y * pad.size, droplet.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Droplet highlight
        ctx.fillStyle = `rgba(255, 255, 255, ${shimmer * 0.4})`;
        ctx.beginPath();
        ctx.arc(
          droplet.x * pad.size - droplet.size * 0.3, 
          droplet.y * pad.size - droplet.size * 0.3, 
          droplet.size * 0.3, 
          0, 
          Math.PI * 2
        );
        ctx.fill();
      });

      // Surface ripples from recent interactions
      if (currentTime - pad.surfaceRipples < 2000) {
        const rippleAge = (currentTime - pad.surfaceRipples) / 2000;
        const rippleAlpha = (1 - rippleAge) * 0.3;
        
        ctx.strokeStyle = `rgba(255, 255, 255, ${rippleAlpha * pad.transparency})`;
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 3; i++) {
          const rippleRadius = pad.size * (0.3 + rippleAge * 0.7 + i * 0.2);
          ctx.beginPath();
          ctx.arc(0, 0, rippleRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    };

    // Generate enhanced lily pads
    const generateEnhancedLilyPads = useCallback((canvas: HTMLCanvasElement) => {
      lilyPadsRef.current = [];
      const lilypadCount = currentPond === 'mystical' ? 18 : 15; // Increased for open world
      const shapes: ('round' | 'leaf' | 'heart' | 'star' | 'lily')[] = ['round', 'leaf', 'heart', 'star', 'lily'];
      
      for (let i = 0; i < lilypadCount; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = 35 + Math.random() * 40;
        
        // Generate vein system
        const veins = [];
        const veinCount = 5 + Math.floor(Math.random() * 8);
        for (let v = 0; v < veinCount; v++) {
          const angle = (v / veinCount) * Math.PI * 2;
          const length = 0.3 + Math.random() * 0.6;
          veins.push({
            startX: 0,
            startY: 0,
            endX: Math.cos(angle) * length,
            endY: Math.sin(angle) * length,
            thickness: 0.5 + Math.random() * 1.5
          });
        }
        
        // Generate natural holes
        const holes = [];
        const naturalHoleCount = Math.floor(Math.random() * 3);
        for (let h = 0; h < naturalHoleCount; h++) {
          holes.push({
            x: (Math.random() - 0.5) * 1.4,
            y: (Math.random() - 0.5) * 1.4,
            size: 0.05 + Math.random() * 0.15,
            type: Math.random() > 0.7 ? 'decay' : 'natural' as 'decay' | 'natural'
          });
        }
        
        // Generate water droplets
        const waterDroplets = [];
        const dropletCount = Math.floor(Math.random() * 4);
        for (let d = 0; d < dropletCount; d++) {
          waterDroplets.push({
            x: (Math.random() - 0.5) * 1.2,
            y: (Math.random() - 0.5) * 1.2,
            size: 1 + Math.random() * 3,
            shimmer: Math.random() * Math.PI * 2
          });
        }
        
        lilyPadsRef.current.push({
          x,
          y,
          baseX: x,
          baseY: y,
          size,
          rotation: Math.random() * Math.PI * 2,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          sway: Math.random() * Math.PI * 2,
          lastInteraction: Date.now() - 1000,
          layer: Math.floor(Math.random() * 3),
          
          // Enhanced properties
          health: 0.8 + Math.random() * 0.2,
          age: Math.random() * 0.8,
          transparency: 0.9 + Math.random() * 0.1,
          rippleEffect: 0,
          
          // Procedural features
          holes,
          veins,
          waterDroplets,
          
          // Natural animation
          naturalSway: Math.random() * Math.PI * 2,
          naturalSwaySpeed: 0.005 + Math.random() * 0.01,
          breathingPhase: Math.random() * Math.PI * 2,
          surfaceRipples: 0
        });
      }
    }, [currentPond]);

    // Color interpolation utility
    const interpolateColor = (color1: string, color2: string, factor: number): string => {
      const hex1 = color1.replace('#', '');
      const hex2 = color2.replace('#', '');
      
      const r1 = parseInt(hex1.substr(0, 2), 16);
      const g1 = parseInt(hex1.substr(2, 2), 16);
      const b1 = parseInt(hex1.substr(4, 2), 16);
      
      const r2 = parseInt(hex2.substr(0, 2), 16);
      const g2 = parseInt(hex2.substr(2, 2), 16);
      const b2 = parseInt(hex2.substr(4, 2), 16);
      
      const r = Math.round(r1 + (r2 - r1) * factor);
      const g = Math.round(g1 + (g2 - g1) * factor);
      const b = Math.round(b1 + (b2 - b1) * factor);
      
      return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
    };

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }

      generateEnhancedLilyPads(canvas);
      
      const animate = () => {
        const currentTime = Date.now();
        
        // Update lily pad animations
        lilyPadsRef.current.forEach(pad => {
          pad.naturalSway += pad.naturalSwaySpeed;
          pad.breathingPhase += 0.008;
          
          // Age the lily pad slowly
          pad.age += 0.0001;
          if (pad.age > 1) pad.age = 1;
          
          // Slowly regenerate health
          if (pad.health < 1) {
            pad.health = Math.min(1, pad.health + 0.0001);
          }
        });
        
        // Render
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw lily pads by layer
        for (let layer = 0; layer < 3; layer++) {
          lilyPadsRef.current
            .filter(pad => pad.layer === layer)
            .forEach(pad => drawEnhancedLilyPad(ctx, pad));
        }
        
        animationIdRef.current = requestAnimationFrame(animate);
      };
      
      animationIdRef.current = requestAnimationFrame(animate);

      // Handle resize
      const handleResize = () => {
        const container = canvas.parentElement;
        if (container) {
          canvas.width = container.clientWidth;
          canvas.height = container.clientHeight;
          generateEnhancedLilyPads(canvas);
        }
      };

      window.addEventListener('resize', handleResize);

      return () => {
        if (animationIdRef.current) {
          cancelAnimationFrame(animationIdRef.current);
        }
        window.removeEventListener('resize', handleResize);
      };
    }, [currentPond, generateEnhancedLilyPads, drawEnhancedLilyPad]);

    return (
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 30 }}
      />
    );
  }
);

EnhancedLilypadSystem.displayName = 'EnhancedLilypadSystem';

export default EnhancedLilypadSystem;