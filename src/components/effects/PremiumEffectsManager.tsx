import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import EnhancedRippleRenderer from '../water/EnhancedRippleRenderer';
import PremiumFluidDynamics from '../water/PremiumFluidDynamics';

interface PremiumEffectsManagerProps {
  width: number;
  height: number;
  gameEngine: any; // GameEngine reference
}

interface VisualEffect {
  id: string;
  type: 'particle_burst' | 'energy_wave' | 'zen_aura' | 'fish_trail' | 'orb_collection';
  x: number;
  y: number;
  intensity: number;
  duration: number;
  startTime: number;
  color?: string;
  size?: number;
}

const PremiumEffectsManager = ({ width, height, gameEngine }: PremiumEffectsManagerProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [effects, setEffects] = useState<VisualEffect[]>([]);
  const [ripples, setRipples] = useState<Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
    startTime: number;
    waveHeight?: number;
    frequency?: number;
    phase?: number;
  }>>([]);
  
  const { currentPond, score, level, activePowerUps, companionFish } = useGameStore();

  // Enhanced effect creation system
  const createEffect = (type: VisualEffect['type'], x: number, y: number, options: Partial<VisualEffect> = {}) => {
    const newEffect: VisualEffect = {
      id: `${type}_${Date.now()}_${Math.random()}`,
      type,
      x,
      y,
      intensity: options.intensity || 1.0,
      duration: options.duration || 2000,
      startTime: Date.now(),
      color: options.color || '#ffffff',
      size: options.size || 20,
      ...options
    };

    setEffects(prev => [...prev, newEffect]);

    // Auto-remove effect after duration
    setTimeout(() => {
      setEffects(prev => prev.filter(effect => effect.id !== newEffect.id));
    }, newEffect.duration);

    return newEffect;
  };

  // Enhanced ripple creation
  const createEnhancedRipple = (x: number, y: number, intensity: number = 1.0) => {
    const newRipple = {
      x,
      y,
      radius: 0,
      alpha: intensity,
      startTime: Date.now(),
      waveHeight: intensity * (0.3 + Math.random() * 0.4),
      frequency: 2 + Math.random() * 2,
      phase: Math.random() * Math.PI * 2
    };

    setRipples(prev => [...prev, newRipple]);

    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.startTime !== newRipple.startTime));
    }, 3000);
  };

  // Listen for game events
  useEffect(() => {
    const handleGameEvents = () => {
      // Score effects
      if (score > 0 && score % 100 === 0) {
        createEffect('energy_wave', width / 2, height / 2, {
          intensity: 1.5,
          duration: 3000,
          color: '#ffd700'
        });
      }

      // Level up effects
      if (level > 1) {
        createEffect('zen_aura', width / 2, height / 2, {
          intensity: 2.0,
          duration: 4000,
          color: '#ff6b35'
        });
      }

      // Power-up effects
      Object.entries(activePowerUps).forEach(([powerUp, isActive]) => {
        if (isActive) {
          createEffect('particle_burst', Math.random() * width, Math.random() * height, {
            intensity: 1.2,
            duration: 1000,
            color: powerUp === 'shield' ? '#4169e1' : powerUp === 'speedBoost' ? '#ff6b35' : '#ffd700'
          });
        }
      });
    };

    handleGameEvents();
  }, [score, level, activePowerUps, width, height]);

  // Listen for custom game events
  useEffect(() => {
    const handleOrbCollection = (event: CustomEvent) => {
      const { x, y, value } = event.detail;
      
      // Create collection effect
      createEffect('orb_collection', x, y, {
        intensity: Math.min(2.0, value / 10),
        duration: 1500,
        color: value > 20 ? '#ffd700' : '#87ceeb'
      });

      // Create enhanced ripple
      createEnhancedRipple(x, y, Math.min(1.5, value / 15));
    };

    const handleFishMovement = (event: CustomEvent) => {
      const { x, y, velocity } = event.detail;
      const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
      
      if (speed > 5) {
        createEffect('fish_trail', x, y, {
          intensity: Math.min(1.0, speed / 10),
          duration: 800,
          size: Math.min(15, speed * 2)
        });
      }
    };

    const handleRippleCreation = (event: CustomEvent) => {
      const { x, y, intensity } = event.detail;
      createEnhancedRipple(x, y, intensity || 1.0);
    };

    window.addEventListener('orb-collected', handleOrbCollection as EventListener);
    window.addEventListener('fish-movement', handleFishMovement as EventListener);
    window.addEventListener('game-ripple', handleRippleCreation as EventListener);

    return () => {
      window.removeEventListener('orb-collected', handleOrbCollection as EventListener);
      window.removeEventListener('fish-movement', handleFishMovement as EventListener);
      window.removeEventListener('game-ripple', handleRippleCreation as EventListener);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || width === 0 || height === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;

    let animationId: number;

    const renderPremiumEffects = () => {
      const time = Date.now() * 0.001;
      
      ctx.clearRect(0, 0, width, height);

      // Render all active effects
      effects.forEach(effect => {
        const age = Date.now() - effect.startTime;
        const progress = Math.min(age / effect.duration, 1);
        
        renderEffect(ctx, effect, progress, time);
      });
    };

    const renderEffect = (ctx: CanvasRenderingContext2D, effect: VisualEffect, progress: number, time: number) => {
      ctx.save();
      
      const alpha = effect.intensity * (1 - progress);
      
      switch (effect.type) {
        case 'particle_burst':
          renderParticleBurst(ctx, effect, progress, alpha, time);
          break;
        case 'energy_wave':
          renderEnergyWave(ctx, effect, progress, alpha, time);
          break;
        case 'zen_aura':
          renderZenAura(ctx, effect, progress, alpha, time);
          break;
        case 'fish_trail':
          renderFishTrail(ctx, effect, progress, alpha, time);
          break;
        case 'orb_collection':
          renderOrbCollection(ctx, effect, progress, alpha, time);
          break;
      }
      
      ctx.restore();
    };

    const renderParticleBurst = (ctx: CanvasRenderingContext2D, effect: VisualEffect, progress: number, alpha: number, time: number) => {
      const particleCount = 20;
      const burstRadius = progress * 100;
      
      ctx.globalAlpha = alpha * 0.8;
      ctx.globalCompositeOperation = 'screen';
      
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2;
        const distance = burstRadius * (0.5 + Math.random() * 0.5);
        const x = effect.x + Math.cos(angle) * distance;
        const y = effect.y + Math.sin(angle) * distance;
        
        const size = (effect.size || 20) * (1 - progress) * (0.5 + Math.sin(time * 5 + i) * 0.3);
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
        gradient.addColorStop(0, effect.color || '#ffffff');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderEnergyWave = (ctx: CanvasRenderingContext2D, effect: VisualEffect, progress: number, alpha: number, time: number) => {
      const waveRadius = progress * 300;
      const waveThickness = 8 * (1 - progress);
      
      ctx.globalAlpha = alpha * 0.6;
      ctx.globalCompositeOperation = 'screen';
      
      // Outer wave
      ctx.strokeStyle = effect.color || '#ffd700';
      ctx.lineWidth = waveThickness;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, waveRadius, 0, Math.PI * 2);
      ctx.stroke();
      
      // Inner wave
      if (waveRadius > 50) {
        ctx.globalAlpha = alpha * 0.4;
        ctx.lineWidth = waveThickness * 0.5;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, waveRadius * 0.7, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // Central glow
      const glowSize = 30 * (1 - progress);
      if (glowSize > 0) {
        ctx.globalAlpha = alpha;
        const gradient = ctx.createRadialGradient(effect.x, effect.y, 0, effect.x, effect.y, glowSize);
        gradient.addColorStop(0, effect.color || '#ffd700');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, glowSize, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderZenAura = (ctx: CanvasRenderingContext2D, effect: VisualEffect, progress: number, alpha: number, time: number) => {
      const auraSize = 100 + progress * 200;
      const pulseIntensity = Math.sin(time * 3) * 0.3 + 0.7;
      
      ctx.globalAlpha = alpha * 0.3 * pulseIntensity;
      ctx.globalCompositeOperation = 'soft-light';
      
      // Create multiple layered auras
      for (let i = 0; i < 3; i++) {
        const layerSize = auraSize * (1 - i * 0.2);
        const layerAlpha = alpha * (0.5 - i * 0.1);
        
        ctx.globalAlpha = layerAlpha;
        
        const gradient = ctx.createRadialGradient(
          effect.x, effect.y, 0,
          effect.x, effect.y, layerSize
        );
        
        gradient.addColorStop(0, effect.color || '#ff6b35');
        gradient.addColorStop(0.3, 'rgba(255, 107, 53, 0.6)');
        gradient.addColorStop(0.7, 'rgba(255, 215, 0, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, layerSize, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderFishTrail = (ctx: CanvasRenderingContext2D, effect: VisualEffect, progress: number, alpha: number, time: number) => {
      const trailLength = (effect.size || 20) * 3;
      const trailWidth = (effect.size || 20) * 0.5;
      
      ctx.globalAlpha = alpha * 0.5;
      ctx.globalCompositeOperation = 'lighten';
      
      // Create flowing trail effect
      for (let i = 0; i < 10; i++) {
        const segmentProgress = (i / 10) + progress * 2;
        const segmentAlpha = alpha * (1 - i / 10) * (1 - progress);
        
        if (segmentAlpha <= 0) continue;
        
        const x = effect.x - (Math.sin(time * 2 + i) * 5);
        const y = effect.y - (i * trailLength / 10);
        const size = trailWidth * (1 - i / 10) * (1 - progress);
        
        ctx.globalAlpha = segmentAlpha;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, size);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
        gradient.addColorStop(0.5, 'rgba(135, 206, 235, 0.8)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const renderOrbCollection = (ctx: CanvasRenderingContext2D, effect: VisualEffect, progress: number, alpha: number, time: number) => {
      const sparkleCount = 12;
      const expansionRadius = progress * 80;
      
      ctx.globalAlpha = alpha * 0.9;
      ctx.globalCompositeOperation = 'screen';
      
      // Central bright flash
      if (progress < 0.3) {
        const flashSize = 20 * (1 - progress / 0.3);
        const gradient = ctx.createRadialGradient(effect.x, effect.y, 0, effect.x, effect.y, flashSize);
        gradient.addColorStop(0, '#ffffff');
        gradient.addColorStop(0.5, effect.color || '#87ceeb');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, flashSize, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Expanding sparkles
      for (let i = 0; i < sparkleCount; i++) {
        const angle = (i / sparkleCount) * Math.PI * 2 + time * 2;
        const distance = expansionRadius * (0.7 + Math.sin(time * 4 + i) * 0.3);
        const x = effect.x + Math.cos(angle) * distance;
        const y = effect.y + Math.sin(angle) * distance;
        
        const sparkleSize = 3 * (1 - progress) * (0.8 + Math.sin(time * 6 + i) * 0.2);
        
        if (sparkleSize > 0) {
          ctx.fillStyle = effect.color || '#ffd700';
          ctx.shadowBlur = 8;
          ctx.shadowColor = effect.color || '#ffd700';
          
          // Star shape
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(time + i);
          
          ctx.beginPath();
          for (let j = 0; j < 4; j++) {
            const starAngle = (j / 4) * Math.PI * 2;
            const starX = Math.cos(starAngle) * sparkleSize;
            const starY = Math.sin(starAngle) * sparkleSize;
            
            if (j === 0) ctx.moveTo(starX, starY);
            else ctx.lineTo(starX, starY);
          }
          ctx.closePath();
          ctx.fill();
          
          ctx.restore();
          
          ctx.shadowBlur = 0;
        }
      }
    };

    const animate = () => {
      renderPremiumEffects();
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [width, height, effects]);

  // Get game state for fluid dynamics
  const gameState = {
    koiPosition: gameEngine?.getKoiPosition?.() || { x: width / 2, y: height / 2 },
    companionFish: gameEngine?.getCompanionFish?.() || []
  };

  const waterParams = {
    refractiveIndex: 1.33,
    waveIntensity: 1.0,
    baseColor: { r: 135, g: 206, b: 235 }
  };

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">
      {/* Enhanced ripple system */}
      <EnhancedRippleRenderer
        width={width}
        height={height}
        ripples={ripples}
        waterParams={waterParams}
      />
      
      {/* Premium fluid dynamics */}
      <PremiumFluidDynamics
        width={width}
        height={height}
        currentPond={currentPond}
        gameState={gameState}
      />
      
      {/* Premium effects canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{
          zIndex: 25,
          mixBlendMode: 'screen',
          opacity: 0.9
        }}
      />
    </div>
  );
};

export default PremiumEffectsManager;