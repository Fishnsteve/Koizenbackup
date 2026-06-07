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
      const intensity = effect.intensity || 1;
      const baseColor = effect.color || '#87ceeb';
      
      // Parse color for HSL manipulation
      const isGold = baseColor.includes('ffd700') || baseColor.includes('gold');
      const hue = isGold ? 45 : 195; // Gold or cyan
      
      ctx.save();
      
      // === Phase 1: Soft absorption bloom (0-40% of animation) ===
      if (progress < 0.4) {
        const bloomProgress = progress / 0.4;
        const bloomSize = 60 * intensity * (1 - bloomProgress * 0.3);
        const bloomAlpha = alpha * (1 - bloomProgress) * 0.6;
        
        // Outer soft glow
        const outerGlow = ctx.createRadialGradient(
          effect.x, effect.y, 0,
          effect.x, effect.y, bloomSize
        );
        outerGlow.addColorStop(0, `hsla(${hue}, 80%, 85%, ${bloomAlpha})`);
        outerGlow.addColorStop(0.3, `hsla(${hue}, 70%, 70%, ${bloomAlpha * 0.6})`);
        outerGlow.addColorStop(0.7, `hsla(${hue}, 60%, 60%, ${bloomAlpha * 0.2})`);
        outerGlow.addColorStop(1, `hsla(${hue}, 50%, 50%, 0)`);
        
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, bloomSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Core bright flash
        const coreSize = 15 * intensity * (1 - bloomProgress);
        const coreGlow = ctx.createRadialGradient(
          effect.x, effect.y, 0,
          effect.x, effect.y, coreSize
        );
        coreGlow.addColorStop(0, `hsla(${hue}, 40%, 98%, ${bloomAlpha * 1.2})`);
        coreGlow.addColorStop(0.5, `hsla(${hue}, 70%, 80%, ${bloomAlpha * 0.8})`);
        coreGlow.addColorStop(1, `hsla(${hue}, 80%, 60%, 0)`);
        
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, coreSize, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // === Phase 2: Rising energy wisps (entire duration) ===
      const wispCount = Math.floor(8 * intensity);
      ctx.globalCompositeOperation = 'screen';
      
      for (let i = 0; i < wispCount; i++) {
        const wispPhase = (i / wispCount) * Math.PI * 2;
        const wispProgress = Math.min(1, progress * 1.3 + (i * 0.05));
        
        if (wispProgress > 0 && wispProgress < 1) {
          // Spiral upward path
          const spiralAngle = wispPhase + progress * 4;
          const spiralRadius = 20 + progress * 40 * (1 + Math.sin(wispPhase) * 0.3);
          const riseAmount = progress * 80 * (0.8 + (i % 3) * 0.2);
          
          const wispX = effect.x + Math.cos(spiralAngle) * spiralRadius * (1 - progress * 0.5);
          const wispY = effect.y - riseAmount + Math.sin(spiralAngle) * spiralRadius * 0.3;
          
          const wispAlpha = alpha * (1 - wispProgress) * 0.8;
          const wispSize = (4 + i % 3) * intensity * (1 - wispProgress * 0.7);
          
          // Wisp glow
          const wispGradient = ctx.createRadialGradient(
            wispX, wispY, 0,
            wispX, wispY, wispSize * 3
          );
          wispGradient.addColorStop(0, `hsla(${hue + i * 5}, 80%, 90%, ${wispAlpha})`);
          wispGradient.addColorStop(0.4, `hsla(${hue + i * 3}, 70%, 70%, ${wispAlpha * 0.5})`);
          wispGradient.addColorStop(1, `hsla(${hue}, 60%, 50%, 0)`);
          
          ctx.fillStyle = wispGradient;
          ctx.beginPath();
          ctx.arc(wispX, wispY, wispSize * 3, 0, Math.PI * 2);
          ctx.fill();
          
          // Wisp core
          ctx.fillStyle = `hsla(${hue}, 50%, 95%, ${wispAlpha * 1.2})`;
          ctx.beginPath();
          ctx.arc(wispX, wispY, wispSize * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      // === Phase 3: Floating sparkle motes (delayed start) ===
      if (progress > 0.15) {
        const moteProgress = (progress - 0.15) / 0.85;
        const moteCount = Math.floor(16 * intensity);
        
        for (let i = 0; i < moteCount; i++) {
          const motePhase = (i / moteCount) * Math.PI * 2 + i * 0.7;
          const moteDelay = (i % 4) * 0.1;
          const adjustedProgress = Math.max(0, Math.min(1, (moteProgress - moteDelay) / (1 - moteDelay)));
          
          if (adjustedProgress > 0 && adjustedProgress < 1) {
            // Organic floating path with slight randomness
            const floatAngle = motePhase + time * (1.5 + (i % 3) * 0.5);
            const floatRadius = (30 + i * 4) * adjustedProgress;
            const verticalDrift = -adjustedProgress * 50 * (1 + Math.sin(motePhase) * 0.4);
            
            const moteX = effect.x + Math.cos(floatAngle) * floatRadius + Math.sin(time * 3 + i) * 5;
            const moteY = effect.y + verticalDrift + Math.sin(floatAngle * 0.7) * 15;
            
            const moteAlpha = alpha * (1 - adjustedProgress) * (0.6 + Math.sin(time * 8 + i) * 0.3);
            const moteSize = (1.5 + (i % 3) * 0.5) * intensity * (1 - adjustedProgress * 0.5);
            
            // Soft mote glow
            ctx.shadowBlur = 6;
            ctx.shadowColor = `hsla(${hue + 20}, 80%, 70%, ${moteAlpha})`;
            ctx.fillStyle = `hsla(${hue + 10}, 70%, 92%, ${moteAlpha})`;
            
            ctx.beginPath();
            ctx.arc(moteX, moteY, moteSize, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.shadowBlur = 0;
          }
        }
      }
      
      // === Phase 4: Gentle ring expansion (mid animation) ===
      if (progress > 0.1 && progress < 0.7) {
        const ringProgress = (progress - 0.1) / 0.6;
        const ringRadius = 25 + ringProgress * 55 * intensity;
        const ringAlpha = alpha * (1 - ringProgress) * 0.25;
        const ringWidth = 2 * (1 - ringProgress * 0.5);
        
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = `hsla(${hue}, 60%, 80%, ${ringAlpha})`;
        ctx.lineWidth = ringWidth;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Second softer ring
        if (progress > 0.2) {
          const ring2Progress = (progress - 0.2) / 0.5;
          const ring2Radius = 15 + ring2Progress * 70 * intensity;
          const ring2Alpha = alpha * (1 - ring2Progress) * 0.15;
          
          ctx.strokeStyle = `hsla(${hue + 30}, 50%, 85%, ${ring2Alpha})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, ring2Radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      
      ctx.restore();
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