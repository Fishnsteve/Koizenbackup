
import { useEffect, useRef } from 'react';
import PenroseTiles from './PenroseTiles';

interface PondBackgroundProps {
  currentPond: string;
}

const PondBackground = ({ currentPond }: PondBackgroundProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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

    // Render water background based on pond type
    const renderPondBackground = () => {
      // Always clear the canvas first to prevent ghosting
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Create gradient based on pond type
      const gradient = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 0,
        canvas.width / 2, canvas.height / 2, Math.max(canvas.width, canvas.height) / 2
      );

      switch (currentPond) {
        case 'tranquil':
          gradient.addColorStop(0, '#b8e6e6');
          gradient.addColorStop(0.5, '#87ceeb');
          gradient.addColorStop(1, '#4682b4');
          break;
        case 'mystical':
          gradient.addColorStop(0, '#e6d7ff');
          gradient.addColorStop(0.5, '#d1a3ff');
          gradient.addColorStop(1, '#9966cc');
          break;
        case 'sunset':
          gradient.addColorStop(0, '#ffe4b5');
          gradient.addColorStop(0.5, '#ffa500');
          gradient.addColorStop(1, '#ff6347');
          break;
         case 'emerald':
          gradient.addColorStop(0, '#10B981');
          gradient.addColorStop(0.4, '#059669');
          gradient.addColorStop(0.7, '#047857');
          gradient.addColorStop(1, '#064E3B');
          break;
        case 'crystal':
          gradient.addColorStop(0, '#87CEEB');
          gradient.addColorStop(0.3, '#06B6D4');
          gradient.addColorStop(0.6, '#0891B2');
          gradient.addColorStop(1, '#164E63');
          break;
        default:
          gradient.addColorStop(0, '#b8e6e6');
          gradient.addColorStop(0.5, '#87ceeb');
          gradient.addColorStop(1, '#4682b4');
      }

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add enhanced water ripple effect with distortion
      const time = Date.now() * 0.001;
      ctx.globalAlpha = 0.15;
      
      for (let i = 0; i < 5; i++) {
        const x = (Math.sin(time * 0.5 + i) * 0.5 + 0.5) * canvas.width;
        const y = (Math.cos(time * 0.7 + i) * 0.5 + 0.5) * canvas.height;
        const radius = 30 + Math.sin(time + i) * 15;
        
        // Create ripple with distortion effect
        const rippleGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        rippleGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        rippleGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
        rippleGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        ctx.fillStyle = rippleGradient;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
    //    ctx.fill();

        // Add secondary ripple for distortion effect
        ctx.globalAlpha = 0.08;
        const outerRipple = ctx.createRadialGradient(x, y, radius * 0.8, x, y, radius * 1.5);
        outerRipple.addColorStop(0, 'rgba(135, 206, 235, 0.4)');
        outerRipple.addColorStop(1, 'rgba(135, 206, 235, 0)');
        
        ctx.fillStyle = outerRipple;
        ctx.beginPath();
        ctx.arc(x, y, radius * 1.5, 0, Math.PI * 2);
    //    ctx.fill();
        
        ctx.globalAlpha = 0.15;
      }
      ctx.globalAlpha = 1;
    };

    renderPondBackground();

    // Animate water effect
    const animateWater = () => {
      renderPondBackground();
      requestAnimationFrame(animateWater);
    };
    
    const animationId = requestAnimationFrame(animateWater);

    // Handle resize
    const handleResize = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [currentPond]);


  return (
     <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full water-background"
      style={{ zIndex: 1 }}
    />
  );
};

export default PondBackground;
