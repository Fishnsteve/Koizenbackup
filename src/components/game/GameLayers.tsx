import { useRef, useEffect, useState, memo, useMemo, useCallback } from 'react';
import WaterBackground from '../WaterBackground';
import ParticleLayer from './ParticleLayer';
import ClickableFish from '../ClickableFish';
// LilypadLayer removed - lilypads now handled by GameEngine with camera system
import LilypadLayer, { LilypadLayerRef } from '../LilypadLayer';
import WaterDistortion from '../WaterDistortion';
import { useGameEngine } from '../../hooks/useGameEngine';
import { useCanvasResize } from '../../hooks/useCanvasResize';
import { fishCollisionManager } from '../../engine/FishCollisionManager';
import PondBackground from '../PondBackground';
import PerformanceDebugOverlay from '../PerformanceDebugOverlay';
// SplashCursor now integrated into WaterBackgroundRenderer


interface GameLayersProps {
  isPlaying: boolean;
  currentPond: string;
  preloadedAssets?: any;
}

const GameLayers = memo(({
  isPlaying,
  currentPond,
  preloadedAssets
}: GameLayersProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // LilypadLayer ref removed - lilypads now handled by GameEngine
  const lilypadLayerRef = useRef<LilypadLayerRef>(null);
  // LilypadLayer ref removed - lilypads now handled by GameE
  const [ripples, setRipples] = useState<Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
    startTime: number;
  }>>([]);
  const [showPerformanceOverlay, setShowPerformanceOverlay] = useState(false);
  const { gameEngineRef, performanceManagerRef } = useGameEngine({
    canvasRef,
    isPlaying,
    preloadedAssets
  });
  useCanvasResize({
    canvasRef,
    gameEngineRef,
    performanceManagerRef
  });
  useEffect(() => {
    fishCollisionManager.setEnabled(isPlaying);
  }, [isPlaying]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, [currentPond]);
  // Optimized ripple handler with useCallback
  const handleRipple = useCallback((event: CustomEvent) => {
    const { x, y } = event.detail;
    const newRipple = {
      x,
      y,
      radius: 0,
      alpha: 1,
      startTime: Date.now()
    };
    setRipples(prev => [...prev, newRipple]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.startTime !== newRipple.startTime));
    }, 2000);
  }, []);

  useEffect(() => {
    window.addEventListener('game-ripple', handleRipple as EventListener);
    return () => window.removeEventListener('game-ripple', handleRipple as EventListener);
  }, [handleRipple]);
  // Optimized ripple animation with useMemo
  const updateRipples = useCallback(() => {
    const now = Date.now();
    setRipples(prev => prev.map(ripple => {
      const elapsed = now - ripple.startTime;
      const progress = Math.min(elapsed / 2000, 1);
      return {
        ...ripple,
        radius: progress * 500,
        alpha: 1 - progress
      };
    }).filter(ripple => ripple.alpha > 0.01));
  }, []);

  useEffect(() => {
    if (ripples.length === 0) return;
    const interval = setInterval(updateRipples, 16);
    return () => clearInterval(interval);
  }, [ripples.length, updateRipples]);
  return <div className="fixed inset-0 w-full h-full overflow-hidden" style={{
    borderRadius: 0,
    backgroundColor: 'black',
    zIndex: 25
  }}>
      {/* 🎨 SVG Filters - Disabled for performance on 4K displays */}
 {/* 🎨 SVG Turbulence Filters */}
      <svg style={{
      display: 'none'
    }}>
        {/* 🌊 Main distortion (medium subtle) for game canvas 
        <filter id="turbulence-main" x="-10%" y="-10%" width="110%" height="110%">
          <feTurbulence type="turbulence" baseFrequency="0.2 0.4" numOctaves="4" seed="3" result="turb" />
          <feDisplacementMap in="SourceGraphic" in2="turb" scale="20" />
          <animate xlinkHref="#turbulence-main feTurbulence" attributeName="seed" from="1" to="10" dur"infinite" repeatCount="indefinite" />
        </filter>*/}
        {/* V2 Turbulence */}
        <filter id="turbulence-main" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence 
    type="turbulence" 
    baseFrequency="0.03 0.09" 
    numOctaves="3" 
    seed="2" 
    result="turb"
  />
  <feDisplacementMap in="SourceGraphic" in2="turb" scale="3" />
  <animate 
    attributeName="baseFrequency" 
    values="0.03 0.05; 0.031 0.051; 0.03 0.05" 
    dur="8s" 
    repeatCount="indefinite"
    xlinkHref="#turbulence-main feTurbulence"
  />
</filter>

        

        {/* 🫧 ParticleLayer distortion (very subtle) */}
        <filter id="turbulence-particle" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency="0.003 0.005" numOctaves="1" seed="5" result="turb" />
          <feDisplacementMap in="SourceGraphic" in2="turb" scale="4" />
          <animate xlinkHref="#turbulence-particle feTurbulence" attributeName="seed" from="3" to="12" dur="20s" repeatCount="indefinite" />
        </filter>

        {/* 🌿 LilypadLayer distortion (ultra subtle) */}
        <filter id="turbulence-lilypad" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="turbulence" baseFrequency="0.002 0.004" numOctaves="1" seed="7" result="turb" />
          <feDisplacementMap in="SourceGraphic" in2="turb" scale="2" />
          <animate xlinkHref="#turbulence-lilypad feTurbulence" attributeName="seed" from="5" to="20" dur="25s" repeatCount="indefinite" />
        </filter>
      </svg>
      {/* 🌌 Background now handled by GameEngine with camera system */}

     {/* 🌌 Layered Backgrounds */}
<PondBackground currentPond={currentPond} />

{/* 🫧 Particle layer between PNG 4 and 3 */}
<ParticleLayer
  currentPond={currentPond}
  layer="background"
  camera={gameEngineRef.current?.getCameraPosition() ?? { x: 0, y: 0 }}
  parallaxSpeed={0.35} // Match the parallax speed for PNG layer 4
/>

{/* SplashCursor now integrated into WaterBackgroundRenderer for world coordinates */}
    
{/* 🐟 Main game canvas */}
<canvas
  ref={canvasRef}
  style={{
    touchAction: 'none',
    filter: 'url(#turbulence-main)',
    borderRadius: 0
  }}
  className="absolute inset-0 w-full h-full z-15 game-canvas bg-transparent"
/>

  {/*  */}
    
      {/* 🎣 Clickable overlay */}
      <ClickableFish>
        <div className="absolute inset-0 pointer-events-none z-20" title="Click your main fish to change fish" style={{
        borderRadius: 0
      }} />
      </ClickableFish>

      {/* ✨ Foreground particles - optimized 
      <ParticleLayer currentPond={currentPond} layer="foreground" />*/}

      {/* 🌿 Lilypads - filters disabled for performance
      <div style={{ zIndex: 28 }}>
        <LilypadLayer
          ref={lilypadLayerRef}
          currentPond={currentPond}
          camera={gameEngineRef.current?.getCameraPosition() ?? { x: 0, y: 0 }}
        />
      </div> */}
    
      {/* 🌊 Ripple distortion PERLIN
       <WaterDistortion ripples={ripples} />*/}


      {/* 📊 Performance Debug Overlay 
      <PerformanceDebugOverlay
        performanceManager={performanceManagerRef.current}
        visible={showPerformanceOverlay}
        onToggle={() => setShowPerformanceOverlay(!showPerformanceOverlay)}
      />*/}
    </div>;
});

GameLayers.displayName = 'GameLayers';

export default GameLayers;
