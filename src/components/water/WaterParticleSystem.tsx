import { useEffect, useRef, useState } from 'react';
import { perlin2D } from '../../utils/perlin';

interface Particle {
  x: number;
  y: number;
  z: number; // depth
  vx: number;
  vy: number;
  vz: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  type: 'bubble' | 'debris' | 'plankton' | 'sparkle';
  color: { r: number; g: number; b: number };
  rotation: number;
  rotationSpeed: number;
}

interface WaterParticleSystemProps {
  width: number;
  height: number;
  waterParams: {
    particleDensity: number;
    baseColor: { r: number; g: number; b: number };
    glowIntensity: number;
  };
  currentPond: string;
}

const WaterParticleSystem = ({ width, height, waterParams, currentPond }: WaterParticleSystemProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0 || height === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    let animationId: number;

    const initializeParticles = () => {
      particlesRef.current = [];
      const maxParticles = Math.floor(width * height * waterParams.particleDensity / 50000);
      
      for (let i = 0; i < maxParticles; i++) {
        particlesRef.current.push(createParticle());
      }
    };

    const createParticle = (): Particle => {
      const types: Particle['type'][] = ['bubble', 'debris', 'plankton', 'sparkle'];
      const type = types[Math.floor(Math.random() * types.length)];
      
      // Pond-specific particle characteristics
      let color = { ...waterParams.baseColor };
      let size = 1;
      let life = 1000;
      
      switch (currentPond) {
        case 'mystical':
          color = { r: 200, g: 150, b: 255 };
          if (type === 'sparkle') {
            color = { r: 255, g: 200, b: 255 };
            size = 2 + Math.random() * 3;
          }
          break;
        case 'sunset':
          color = { r: 255, g: 180, b: 100 };
          if (type === 'sparkle') {
            color = { r: 255, g: 220, b: 150 };
          }
          break;
        case 'emerald':
          color = { r: 100, g: 255, b: 150 };
          if (type === 'plankton') {
            color = { r: 150, g: 255, b: 180 };
            size = 1.5 + Math.random() * 2;
          }
          break;
        case 'crystal':
          color = { r: 150, g: 220, b: 255 };
          if (type === 'sparkle') {
            color = { r: 200, g: 240, b: 255 };
            size = 1 + Math.random() * 2;
          }
          break;
        default: // tranquil
          color = { r: 180, g: 220, b: 255 };
          break;
      }

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 100, // depth layer
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.3,
        vz: (Math.random() - 0.5) * 0.2,
        size: size || (0.5 + Math.random() * (type === 'bubble' ? 4 : 2)),
        alpha: 0.3 + Math.random() * 0.4,
        life: life,
        maxLife: life,
        type,
        color,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.02
      };
    };

    const updateParticles = (deltaTime: number) => {
      timeRef.current += deltaTime;
      
      particlesRef.current.forEach((particle, index) => {
        // Update position with water flow
        const flowX = perlin2D(particle.x * 0.01, timeRef.current * 0.001) * 0.3;
        const flowY = perlin2D(particle.y * 0.01, timeRef.current * 0.001 + 100) * 0.2;
        
        particle.x += particle.vx + flowX;
        particle.y += particle.vy + flowY;
        particle.z += particle.vz;
        
        // Update rotation
        particle.rotation += particle.rotationSpeed;
        
        // Bubble physics
        if (particle.type === 'bubble') {
          particle.vy -= 0.01; // Buoyancy
          particle.vx *= 0.99; // Drag
          particle.vy *= 0.99;
        }
        
        // Sparkle behavior
        if (particle.type === 'sparkle') {
          particle.alpha = (Math.sin(timeRef.current * 0.005 + index) * 0.5 + 0.5) * 0.8;
        }
        
        // Update life
        particle.life -= deltaTime;
        particle.alpha *= particle.life / particle.maxLife;
        
        // Boundary wrapping
        if (particle.x < -10) particle.x = width + 10;
        if (particle.x > width + 10) particle.x = -10;
        if (particle.y < -10) particle.y = height + 10;
        if (particle.y > height + 10) particle.y = -10;
        if (particle.z < 0) particle.z = 100;
        if (particle.z > 100) particle.z = 0;
        
        // Respawn dead particles
        if (particle.life <= 0) {
          particlesRef.current[index] = createParticle();
        }
      });
    };

    const renderParticles = (ctx: CanvasRenderingContext2D) => {
      // Sort particles by depth for proper layering
      const sortedParticles = [...particlesRef.current].sort((a, b) => b.z - a.z);
      
      sortedParticles.forEach(particle => {
        ctx.save();
        
        // Depth-based effects
        const depthScale = (particle.z / 100) * 0.5 + 0.5;
        const finalAlpha = particle.alpha * depthScale;
        const finalSize = particle.size * depthScale;
        
        ctx.globalAlpha = finalAlpha;
        ctx.translate(particle.x, particle.y);
        ctx.rotate(particle.rotation);
        
        switch (particle.type) {
          case 'bubble':
            renderBubble(ctx, particle, finalSize);
            break;
          case 'debris':
            renderDebris(ctx, particle, finalSize);
            break;
          case 'plankton':
            renderPlankton(ctx, particle, finalSize);
            break;
          case 'sparkle':
            renderSparkle(ctx, particle, finalSize);
            break;
        }
        
        ctx.restore();
      });
    };

    const renderBubble = (ctx: CanvasRenderingContext2D, particle: Particle, size: number) => {
      // Bubble with realistic refraction
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
      gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.3)');
      gradient.addColorStop(0.9, 'rgba(255, 255, 255, 0.6)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0.8)');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, size, 0, Math.PI * 2);
      ctx.fill();
      
      // Bubble highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.beginPath();
      ctx.arc(-size * 0.3, -size * 0.3, size * 0.3, 0, Math.PI * 2);
      ctx.fill();
    };

    const renderDebris = (ctx: CanvasRenderingContext2D, particle: Particle, size: number) => {
      const { r, g, b } = particle.color;
      ctx.fillStyle = `rgba(${r * 0.7}, ${g * 0.7}, ${b * 0.7}, 0.6)`;
      
      // Irregular debris shape
      ctx.beginPath();
      const points = 5;
      for (let i = 0; i < points; i++) {
        const angle = (i / points) * Math.PI * 2;
        const radius = size * (0.7 + Math.random() * 0.6);
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        
        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.closePath();
      ctx.fill();
    };

    const renderPlankton = (ctx: CanvasRenderingContext2D, particle: Particle, size: number) => {
      const { r, g, b } = particle.color;
      
      // Glowing organic shape
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
      gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.8)`);
      gradient.addColorStop(0.5, `rgba(${r}, ${g}, ${b}, 0.4)`);
      gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(0, 0, size, size * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Plankton core
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.9)`;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.3, 0, Math.PI * 2);
      ctx.fill();
    };

    const renderSparkle = (ctx: CanvasRenderingContext2D, particle: Particle, size: number) => {
      const { r, g, b } = particle.color;
      const glowSize = size * (1 + waterParams.glowIntensity);
      
      // Sparkle glow
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, glowSize);
      gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.9)`);
      gradient.addColorStop(0.3, `rgba(${r}, ${g}, ${b}, 0.6)`);
      gradient.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, 0.2)`);
      gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, glowSize, 0, Math.PI * 2);
      ctx.fill();
      
      // Sparkle rays
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.8)`;
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      
      const rayCount = 4;
      for (let i = 0; i < rayCount; i++) {
        const angle = (i / rayCount) * Math.PI * 2;
        const rayLength = size * 2;
        
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * rayLength, Math.sin(angle) * rayLength);
        ctx.stroke();
      }
    };

    const animate = () => {
      const now = Date.now();
      const deltaTime = 16; // ~60fps
      
      ctx.clearRect(0, 0, width, height);
      
      updateParticles(deltaTime);
      renderParticles(ctx);
      
      animationId = requestAnimationFrame(animate);
    };

    // Initialize particles based on pond type
    initializeParticles();
    
    // Initialize and start animation
    initializeParticles();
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
        zIndex: 26,
        mixBlendMode: 'screen',
        opacity: 0.7
      }}
    />
  );
};

export default WaterParticleSystem;