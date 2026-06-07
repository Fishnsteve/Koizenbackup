
import { useEffect, useRef } from 'react';

interface PenroseTilesProps {
  isActive?: boolean;
  opacity?: number;
}

class PenroseLSystem {
  steps = 0;
  axiom = "[X]++[X]++[X]++[X]++[X]";
  ruleW = "YF++ZF----XF[-YF----WF]++";
  ruleX = "+YF--ZF[---WF--XF]+";
  ruleY = "-WF++XF[+++YF++ZF]-";
  ruleZ = "--YF++++WF[+ZF++++XF]--XF";
  startLength = 460.0;
  theta = (Math.PI * 2) / 10.0; // 36 degrees
  production = "";
  drawLength = 0;
  generations = 0;
  repeats = 1;

  constructor() {
    this.reset();
  }

  simulate(gen: number) {
    while (this.getAge() < gen) {
      this.iterate();
    }
  }

  reset() {
    this.production = this.axiom;
    this.drawLength = this.startLength;
    this.generations = 0;
  }

  getAge() {
    return this.generations;
  }

  iterate() {
    let newProduction = "";

    for (let i = 0; i < this.production.length; ++i) {
      let step = this.production.charAt(i);
      if (step === 'W') {
        newProduction = newProduction + this.ruleW;
      } else if (step === 'X') {
        newProduction = newProduction + this.ruleX;
      } else if (step === 'Y') {
        newProduction = newProduction + this.ruleY;
      } else if (step === 'Z') {
        newProduction = newProduction + this.ruleZ;
      } else {
        if (step !== 'F') {
          newProduction = newProduction + step;
        }
      }
    }

    this.drawLength = this.drawLength * 0.5;
    this.generations++;
    this.production = newProduction;
  }

  render(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();
    ctx.translate(width / 2, height / 2);

    this.steps += 20;
    if (this.steps > this.production.length) {
      this.steps = this.production.length;
    }

    for (let i = 0; i < this.steps; ++i) {
      let step = this.production.charAt(i);

      if (step === 'F') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 0.5;
        for (let j = 0; j < this.repeats; j++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, -this.drawLength);
          ctx.stroke();
          ctx.translate(0, -this.drawLength);
        }
        this.repeats = 1;
      } else if (step === '+') {
        ctx.rotate(this.theta);
      } else if (step === '-') {
        ctx.rotate(-this.theta);
      } else if (step === '[') {
        ctx.save();
      } else if (step === ']') {
        ctx.restore();
      }
    }
    
    ctx.restore();
  }
}

const PenroseTiles = ({ isActive = false, opacity = 0.3 }: PenroseTilesProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const penroseSystemRef = useRef<PenroseLSystem | null>(null);

  useEffect(() => {
    if (!isActive) return;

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

    // Initialize Penrose system
    if (!penroseSystemRef.current) {
      penroseSystemRef.current = new PenroseLSystem();
      penroseSystemRef.current.simulate(4); // Generate 4 iterations
    }

    const animate = () => {
      if (!isActive) return;
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = opacity;
      
      if (penroseSystemRef.current) {
        penroseSystemRef.current.render(ctx, canvas.width, canvas.height);
      }
      
      requestAnimationFrame(animate);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [isActive, opacity]);

  if (!isActive) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ 
        zIndex: 29,
        mixBlendMode: 'lighten'
      }}
    />
  );
};

export default PenroseTiles;
