import { useEffect, useRef, useState } from 'react';
import { perlin2D } from '../../utils/perlin';

interface PremiumFluidDynamicsProps {
  width: number;
  height: number;
  currentPond: string;
  gameState: {
    koiPosition: { x: number; y: number };
    companionFish: Array<{ x: number; y: number; velocity: { x: number; y: number } }>;
  };
}

interface FluidParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  pressure: number;
  density: number;
  temperature: number;
  age: number;
  type: 'water' | 'current' | 'thermal';
}

const PremiumFluidDynamics = ({ width, height, currentPond, gameState }: PremiumFluidDynamicsProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fluidParticlesRef = useRef<FluidParticle[]>([]);
  const [fluidQuality, setFluidQuality] = useState<'high' | 'ultra'>('high');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0 || height === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    let animationId: number;

    const initializeFluidParticles = () => {
      const particleCount = fluidQuality === 'ultra' ? 1000 : 600;
      fluidParticlesRef.current = [];

      for (let i = 0; i < particleCount; i++) {
        fluidParticlesRef.current.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          pressure: 1.0,
          density: 1.0 + Math.random() * 0.1,
          temperature: 20 + Math.random() * 5,
          age: 0,
          type: Math.random() < 0.7 ? 'water' : Math.random() < 0.5 ? 'current' : 'thermal'
        });
      }
    };

    const renderFluidDynamics = () => {
      const time = Date.now() * 0.001;
      
      ctx.clearRect(0, 0, width, height);

      // Update fluid physics
      updateFluidPhysics(time);
      
      // Render different fluid effects based on pond
      renderPondSpecificFluid(ctx, time);
      
      // Render fish wake effects
      renderFishWakes(ctx, time);
      
      // Render thermal currents
      renderThermalCurrents(ctx, time);
      
      // Render pressure waves
      renderPressureWaves(ctx, time);
    };
    // Initialize fluid simulation
    initializeFluidParticles();

    const updateFluidPhysics = (time: number) => {
      const particles = fluidParticlesRef.current;
      const dt = 0.016; // 60 FPS
      
      particles.forEach((particle, i) => {
        // Age the particle
        particle.age += dt;
        
        // Apply Navier-Stokes equations (simplified)
        applyViscosity(particle, particles, i);
        applyPressureForces(particle, particles, i);
        applyExternalForces(particle, time);
        
        // Update position
        particle.x += particle.vx * dt * 60;
        particle.y += particle.vy * dt * 60;
        
        // Boundary conditions with realistic reflection
        handleBoundaryConditions(particle);
        
        // Apply fish influence
        applyFishInfluence(particle);
      });
    };

    const applyViscosity = (particle: FluidParticle, allParticles: FluidParticle[], index: number) => {
      const viscosity = 0.05;
      const influenceRadius = 30;
      
      let avgVx = 0, avgVy = 0, neighborCount = 0;
      
      allParticles.forEach((other, otherIndex) => {
        if (otherIndex === index) return;
        
        const dx = other.x - particle.x;
        const dy = other.y - particle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < influenceRadius && distance > 0) {
          const influence = 1 - (distance / influenceRadius);
          avgVx += other.vx * influence;
          avgVy += other.vy * influence;
          neighborCount += influence;
        }
      });
      
      if (neighborCount > 0) {
        avgVx /= neighborCount;
        avgVy /= neighborCount;
        
        particle.vx += (avgVx - particle.vx) * viscosity;
        particle.vy += (avgVy - particle.vy) * viscosity;
      }
    };

    const applyPressureForces = (particle: FluidParticle, allParticles: FluidParticle[], index: number) => {
      const pressureStrength = 0.02;
      const influenceRadius = 25;
      
      let forceX = 0, forceY = 0;
      
      allParticles.forEach((other, otherIndex) => {
        if (otherIndex === index) return;
        
        const dx = particle.x - other.x;
        const dy = particle.y - other.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < influenceRadius && distance > 0.1) {
          const pressureDiff = particle.pressure - other.pressure;
          const force = pressureDiff * pressureStrength / (distance * distance);
          
          forceX += (dx / distance) * force;
          forceY += (dy / distance) * force;
        }
      });
      
      particle.vx += forceX;
      particle.vy += forceY;
    };

    const applyExternalForces = (particle: FluidParticle, time: number) => {
      // Gravity effect (subtle for water)
      particle.vy += 0.01;
      
      // Thermal convection
      if (particle.type === 'thermal') {
        const thermalForce = (particle.temperature - 22) * 0.001;
        particle.vy -= thermalForce;
      }
      
      // Current patterns using Perlin noise
      const noiseScale = 0.005;
      const currentX = perlin2D(particle.x * noiseScale, time * 0.3) * 0.02;
      const currentY = perlin2D(particle.y * noiseScale + 100, time * 0.3) * 0.02;
      
      particle.vx += currentX;
      particle.vy += currentY;
    };

    const handleBoundaryConditions = (particle: FluidParticle) => {
      const damping = 0.8;
      
      if (particle.x < 0) {
        particle.x = 0;
        particle.vx = Math.abs(particle.vx) * damping;
      } else if (particle.x > width) {
        particle.x = width;
        particle.vx = -Math.abs(particle.vx) * damping;
      }
      
      if (particle.y < 0) {
        particle.y = 0;
        particle.vy = Math.abs(particle.vy) * damping;
      } else if (particle.y > height) {
        particle.y = height;
        particle.vy = -Math.abs(particle.vy) * damping;
      }
    };

    const applyFishInfluence = (particle: FluidParticle) => {
      const fishInfluenceRadius = 50;
      const fishForceStrength = 0.1;
      
      // Main koi influence
      const koiDx = particle.x - gameState.koiPosition.x;
      const koiDy = particle.y - gameState.koiPosition.y;
      const koiDistance = Math.sqrt(koiDx * koiDx + koiDy * koiDy);
      
      if (koiDistance < fishInfluenceRadius && koiDistance > 0) {
        const influence = 1 - (koiDistance / fishInfluenceRadius);
        const force = fishForceStrength * influence;
        
        // Create wake behind fish
        particle.vx += (koiDx / koiDistance) * force;
        particle.vy += (koiDy / koiDistance) * force;
        
        // Increase pressure near fish
        particle.pressure += influence * 0.1;
      }
      
      // Companion fish influence
      gameState.companionFish.forEach(fish => {
        const fishDx = particle.x - fish.x;
        const fishDy = particle.y - fish.y;
        const fishDistance = Math.sqrt(fishDx * fishDx + fishDy * fishDy);
        
        if (fishDistance < fishInfluenceRadius * 0.7 && fishDistance > 0) {
          const influence = 1 - (fishDistance / (fishInfluenceRadius * 0.7));
          const force = fishForceStrength * 0.6 * influence;
          
          particle.vx += (fishDx / fishDistance) * force;
          particle.vy += (fishDy / fishDistance) * force;
        }
      });
    };

    const renderPondSpecificFluid = (ctx: CanvasRenderingContext2D, time: number) => {
      const particles = fluidParticlesRef.current;
      
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      
      // Different rendering based on pond
      switch (currentPond) {
        case 'mystical':
          renderMysticalFluid(ctx, particles, time);
          break;
        case 'emerald':
          renderEmeraldFluid(ctx, particles, time);
          break;
        case 'crystal':
          renderCrystalFluid(ctx, particles, time);
          break;
        case 'sunset':
          renderSunsetFluid(ctx, particles, time);
          break;
        default:
          renderTranquilFluid(ctx, particles, time);
      }
      
      ctx.restore();
    };

    const renderMysticalFluid = (ctx: CanvasRenderingContext2D, particles: FluidParticle[], time: number) => {
      ctx.globalAlpha = 0.4;
      
      particles.forEach(particle => {
        if (particle.type === 'thermal') {
          const size = 2 + Math.sin(time * 2 + particle.age) * 0.5;
          const alpha = 0.6 * (1 - particle.age * 0.1);
          
          ctx.fillStyle = `rgba(153, 102, 204, ${alpha})`;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
          ctx.fill();
          
          // Add mystical glow
          ctx.shadowBlur = 10;
          ctx.shadowColor = '#9966cc';
        }
      });
    };

    const renderEmeraldFluid = (ctx: CanvasRenderingContext2D, particles: FluidParticle[], time: number) => {
      ctx.globalAlpha = 0.3;
      
      particles.forEach(particle => {
        const velocity = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
        const size = 1 + velocity * 2;
        const alpha = Math.min(0.8, velocity * 2);
        
        ctx.fillStyle = `rgba(16, 185, 129, ${alpha})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const renderCrystalFluid = (ctx: CanvasRenderingContext2D, particles: FluidParticle[], time: number) => {
      ctx.globalAlpha = 0.5;
      
      particles.forEach(particle => {
        if (particle.pressure > 1.05) {
          const size = 1.5 + (particle.pressure - 1) * 10;
          const alpha = Math.min(0.9, (particle.pressure - 1) * 5);
          
          ctx.fillStyle = `rgba(6, 182, 212, ${alpha})`;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
          ctx.fill();
          
          // Crystal-like sparkles
          if (Math.random() < 0.1) {
            ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.8})`;
            ctx.fillRect(particle.x - 1, particle.y - 1, 2, 2);
          }
        }
      });
    };

    const renderSunsetFluid = (ctx: CanvasRenderingContext2D, particles: FluidParticle[], time: number) => {
      ctx.globalAlpha = 0.4;
      
      particles.forEach(particle => {
        if (particle.temperature > 22) {
          const size = 1 + (particle.temperature - 22) * 0.5;
          const heatRatio = (particle.temperature - 22) / 5;
          const alpha = Math.min(0.7, heatRatio);
          
          const r = Math.floor(255 * (0.8 + heatRatio * 0.2));
          const g = Math.floor(165 * (0.8 + heatRatio * 0.2));
          const b = Math.floor(0 * (0.8 + heatRatio * 0.2));
          
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };

    const renderTranquilFluid = (ctx: CanvasRenderingContext2D, particles: FluidParticle[], time: number) => {
      ctx.globalAlpha = 0.2;
      
      particles.forEach(particle => {
        if (particle.type === 'current') {
          const velocity = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
          const size = 1 + velocity;
          const alpha = Math.min(0.6, velocity * 3);
          
          ctx.fillStyle = `rgba(135, 206, 235, ${alpha})`;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };

    const renderFishWakes = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'overlay';
      ctx.globalAlpha = 0.3;
      
      // Main koi wake
      renderWakeTrail(ctx, gameState.koiPosition, { x: 0, y: 0 }, 3, time);
      
      // Companion fish wakes
      gameState.companionFish.forEach(fish => {
        renderWakeTrail(ctx, fish, fish.velocity, 1.5, time);
      });
      
      ctx.restore();
    };

    const renderWakeTrail = (ctx: CanvasRenderingContext2D, position: { x: number; y: number }, velocity: { x: number; y: number }, intensity: number, time: number) => {
      const wakeLength = 40 * intensity;
      const wakeWidth = 8 * intensity;
      
      // Calculate wake direction (opposite to movement)
      const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
      const wakeX = speed > 0 ? -velocity.x / speed : 0;
      const wakeY = speed > 0 ? -velocity.y / speed : 0;
      
      // Create gradient wake trail
      for (let i = 0; i < 10; i++) {
        const progress = i / 10;
        const wakePointX = position.x + wakeX * wakeLength * progress;
        const wakePointY = position.y + wakeY * wakeLength * progress;
        
        const wakeSize = wakeWidth * (1 - progress) * (0.5 + Math.sin(time * 3 + i) * 0.3);
        const alpha = (1 - progress) * 0.4;
        
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.beginPath();
        ctx.ellipse(wakePointX, wakePointY, wakeSize * 0.5, wakeSize, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderThermalCurrents = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'color-dodge';
      ctx.globalAlpha = 0.15;
      
      // Create thermal current patterns
      const thermalSources = [
        { x: width * 0.2, y: height * 0.8, intensity: 1.0 },
        { x: width * 0.8, y: height * 0.3, intensity: 0.7 },
        { x: width * 0.5, y: height * 0.9, intensity: 0.9 }
      ];
      
      thermalSources.forEach((source, index) => {
        for (let i = 0; i < 20; i++) {
          const angle = (i / 20) * Math.PI * 2 + time * 0.5;
          const radius = 30 + Math.sin(time * 2 + index + i) * 20;
          const x = source.x + Math.cos(angle) * radius;
          const y = source.y + Math.sin(angle) * radius * 0.3 - (time * 20) % 100;
          
          if (y > 0 && y < height) {
            const size = 2 + Math.sin(time * 3 + i) * 1;
            const alpha = source.intensity * 0.3 * (1 - (Math.abs(y - source.y) / 100));
            
            ctx.fillStyle = `rgba(100, 200, 255, ${alpha})`;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      });
      
      ctx.restore();
    };

    const renderPressureWaves = (ctx: CanvasRenderingContext2D, time: number) => {
      ctx.save();
      ctx.globalCompositeOperation = 'soft-light';
      ctx.globalAlpha = 0.2;
      
      // Create pressure wave visualization
      const waveCount = 5;
      for (let i = 0; i < waveCount; i++) {
        const wavePhase = (time * 0.5 + i * Math.PI * 0.4) % (Math.PI * 2);
        const waveHeight = Math.sin(wavePhase) * 20;
        
        ctx.strokeStyle = `rgba(255, 255, 255, ${Math.abs(Math.sin(wavePhase)) * 0.5})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        for (let x = 0; x <= width; x += 10) {
          const y = height * 0.5 + waveHeight * Math.sin((x / width) * Math.PI * 2 + wavePhase);
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        
        ctx.stroke();
      }
      
      ctx.restore();
    };

    const animate = () => {
      renderFluidDynamics();
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [width, height, currentPond, gameState, fluidQuality]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 8,
        mixBlendMode: 'overlay',
        opacity: 0.7
      }}
    />
  );
};

export default PremiumFluidDynamics;