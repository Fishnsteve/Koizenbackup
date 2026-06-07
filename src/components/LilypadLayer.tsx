'use client';

import { useEffect, useRef, useImperativeHandle, forwardRef, useMemo, useCallback } from 'react';

interface LilypadLayerProps {
  camera: { x: number; y: number };

  currentPond: string;
}

export interface LilypadLayerRef {
  addNibble: (x: number, y: number, radius: number) => void;
  clearNibbles: () => void;
  getLilypadCanvas: () => HTMLCanvasElement | null;
}

interface LilyPad {
  x: number;
  y: number;
  size: number;
  rotation: number;
  shape: 'round' | 'leaf' | 'heart' | 'ellipse';
  sway: number;
  lastInteraction: number;
  layer: number;
}

const LilypadLayer = forwardRef<LilypadLayerRef, LilypadLayerProps>(
  ({ currentPond, camera }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const lilyPadsRef = useRef<LilyPad[]>([]);
    const nibblesRef = useRef<Array<{ x: number; y: number; radius: number; timestamp: number }>>([]);
    const animationIdRef = useRef<number>();

    useImperativeHandle(ref, () => ({
      addNibble: (x: number, y: number, radius: number) => {
        nibblesRef.current.push({ x, y, radius, timestamp: Date.now() });
      },
      clearNibbles: () => {
        nibblesRef.current = [];
      },
      getLilypadCanvas: () => canvasRef.current,
    }));

    // Memoize pond colors to prevent recalculation on every render
    const pondColors = useMemo(() => {
      switch (currentPond) {
        case 'sunset':
          return {
            base: '#b59336',
            baseInteracted: '#5A8C3E',
            border: '#2f4c1d',
            triangle: '#344824'
          };
        case 'mystical':
          return {
            base: '#2E4A7C',
            baseInteracted: '#3E5A8C',
            border: '#1d2f4c',
            triangle: '#243448'
          };
          case 'emerald':
          return {
            base: '#1f7357',
            baseInteracted: '#36b58b',
            border: '#1d2f4c',
            triangle: '#0d4a36'
          };
        case 'crystal':
            return {
            base: '#65abcf', 
            baseInteracted: '#dbf5ff',
            border: '#ffffff',
            triangle: '#b2ebd8'
          };
        case 'tranquil':
        default:
          return {
            base: '#31571d',
            baseInteracted: '#4A7C2E',
            border: '#1f3c0d',
            triangle: '#244014'
          };
      }
    }, [currentPond]);

    // Memoized draw function for better performance
    const drawLilyPads = useCallback((ctx: CanvasRenderingContext2D, layer: number) => {
      lilyPadsRef.current
        .filter(pad => pad.layer === layer)
        .forEach(pad => {
          ctx.save();
          ctx.translate(pad.x, pad.y);
          ctx.rotate(pad.rotation + Math.sin(pad.sway) * 0.03);

          const currentTime = Date.now();
          const timeSinceInteraction = currentTime - pad.lastInteraction;
          const interactionFade = Math.max(0, 5 - (timeSinceInteraction / 1000));

          // Draw pad base shape
          ctx.save();
          ctx.fillStyle = timeSinceInteraction < 500 ? pondColors.baseInteracted : pondColors.base;
          ctx.shadowBlur = interactionFade * 2;
          ctx.shadowColor = 'rgba(0,0,0,0.4)';
          ctx.beginPath();

          switch (pad.shape) {
            case 'round':
              ctx.arc(0, 0, pad.size, -Math.PI * 0.1, Math.PI * 2,false);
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
              ctx.ellipse(0, 0, pad.size, pad.size * 0.8, 0, -Math.PI * 0.1, Math.PI * 2,false);
          }

          ctx.fill();
          
          // Add border
          ctx.strokeStyle = pondColors.border;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.restore();

          ctx.shadowBlur = 0;
          ctx.shadowColor = pondColors.baseInteracted;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';

          //highlight
          ctx.beginPath();
          switch (pad.shape) {
            case 'round':
              ctx.arc(-pad.size * 0.3, -pad.size * 0.1, pad.size * 0.6, -Math.PI * 0.1, Math.PI * 2,false);
              break;
            case 'leaf':
              ctx.moveTo(pad.size*0.1, -pad.size * 0.8);
              ctx.quadraticCurveTo(pad.size * 0.5, -pad.size * 0.2, pad.size * 0.4, pad.size * 0.25);
              ctx.quadraticCurveTo(0, pad.size * 0.5, -pad.size * 0.4, pad.size * 0.25);
              ctx.quadraticCurveTo(-pad.size * 0.5, -pad.size * 0.2, 0, -pad.size * 0.8);
              break;
            case 'heart': {
              const innerSize = pad.size * 0.8 * 0.7;
              ctx.moveTo(0, innerSize * 0.6);
              ctx.bezierCurveTo(-innerSize * 0.8, -innerSize * 0.3, -innerSize * 0.8, -innerSize * 0.8, 0, -innerSize * 0.2);
              ctx.bezierCurveTo(innerSize * 0.8, -innerSize * 0.8, innerSize * 0.8, -innerSize * 0.3, 0, innerSize * 0.5);
              break;
            }
            default:
              ctx.ellipse(-pad.size * 0.4, -pad.size * 0.1, pad.size * 0.6, pad.size * 0.5, 0, -Math.PI * 0.1, Math.PI * 2,false);
          }
          ctx.fill();
          
          // Triangle notch
          ctx.fillStyle = pondColors.triangle;
          ctx.beginPath();
          ctx.moveTo(pad.size * 0.8, 0);
          ctx.lineTo(0, 0);
          ctx.quadraticCurveTo(pad.size * 0.6, pad.size * 0.3, pad.size * 0.8, 0);
          ctx.fill();
          
          ctx.save();

          ctx.beginPath();
          switch (pad.shape) {
            case 'round':
              ctx.arc(0, 0, pad.size, 0, Math.PI * 2);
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

          const nibbleWiggle = Math.sin(currentTime / 300 + pad.x) * 3;
          const notchRadius = pad.size * 0.3;
          const notchX = pad.size * 0.5 + nibbleWiggle;
          const notchY = pad.size * 0.4;

          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.ellipse(notchX, notchY, notchRadius*0.9 , notchRadius * 0.7,0, 0, Math.PI * 2);
          ctx.fill();

           ctx.beginPath();
          ctx.moveTo(-pad.size * 0.8, pad.size);
          ctx.lineTo(-pad.size * 0.3, -pad.size * 0.1);
          ctx.lineTo(-pad.size * 0.8, pad.size*1.3);
           ctx.fill();

          ctx.beginPath();
          ctx.ellipse(-notchX, -notchY*1.6, notchRadius*0.3 , notchRadius * 0.5,0, 0, Math.PI * 2);
          ctx.fill();

          
          ctx.beginPath();
          ctx.ellipse(notchX*0.45, notchY*0.5, notchRadius*0.3 , notchRadius * 0.5,0, 0, Math.PI * 2);
          ctx.fill();

           ctx.beginPath();
          ctx.ellipse(notchX*1.2, notchY*1.3, notchRadius*0.3 , notchRadius * 0.5,0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = pondColors.border;
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';

         

          ctx.restore();
          ctx.restore();
        });
    }, [pondColors]);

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

      // Generate lilypads based on pond
      const generateLilypads = () => {
        lilyPadsRef.current = [];
        const lilypadCount = currentPond === 'mystical' ? 8 : 6;
        const shapes: ('round' | 'leaf' | 'heart' | 'ellipse')[] = ['round', 'leaf', 'heart', 'ellipse'];
        
        for (let i = 0; i < lilypadCount; i++) {
          lilyPadsRef.current.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: 40 + Math.random() * 27,
            rotation: Math.random() * Math.PI * 2,
            shape: shapes[Math.floor(Math.random() * shapes.length)],
            sway: Math.random() * Math.PI * 2,
            lastInteraction: Date.now() - 1000,
            layer: 0,
          });
        }
      };

      const renderLilypads = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
const parallaxFactor = 0.6;
ctx.translate(-camera.x * parallaxFactor, -camera.y * parallaxFactor);
        // Draw lilypads
      //  drawLilyPads(ctx, 0);


        
        // Apply nibble effects using destination-out
        nibblesRef.current.forEach(nibble => {
          const age = Date.now() - nibble.timestamp;
          const maxAge = 10000; // 10 seconds
          
          if (age < maxAge) {
            ctx.save();
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(nibble.x, nibble.y, nibble.radius, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        });

ctx.restore(); // Undo camera offset


        
        // Remove old nibbles
        const now = Date.now();
        nibblesRef.current = nibblesRef.current.filter(nibble => now - nibble.timestamp < 10000);
      };

      generateLilypads();
      
      const animate = () => {
        // Update sway animation with throttling
        lilyPadsRef.current.forEach(pad => {
          pad.sway += 0.01;
        });
        
        renderLilypads();
        animationIdRef.current = requestAnimationFrame(animate);
      };
      
      animationIdRef.current = requestAnimationFrame(animate);

      // Handle resize
      const handleResize = () => {
        const container = canvas.parentElement;
        if (container) {
          canvas.width = container.clientWidth;
          canvas.height = container.clientHeight;
          generateLilypads();
        }
      };

      window.addEventListener('resize', handleResize);

      return () => {
        if (animationIdRef.current) {
          cancelAnimationFrame(animationIdRef.current);
        }
        window.removeEventListener('resize', handleResize);
      };
    }, [currentPond, drawLilyPads]);

    return (
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ zIndex: 30 }}
      />
    );
  }
);

LilypadLayer.displayName = 'LilypadLayer';

export default LilypadLayer;
