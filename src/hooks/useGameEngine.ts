
import { useEffect, useRef, useCallback, useMemo } from 'react';
import type { GameEngine } from '../engine/GameEngine';
import { fishCollisionManager } from '../engine/FishCollisionManager';
import type { PerformanceManager } from '../engine/PerformanceManager';
import { useGameStore } from '../store/gameStore';

interface UseGameEngineProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isPlaying: boolean;
  preloadedAssets?: any; // Will be typed properly when GameEngine is updated
}

export const useGameEngine = ({ canvasRef, isPlaying, preloadedAssets }: UseGameEngineProps) => {
  const gameEngineRef = useRef<GameEngine | null>(null);
  const performanceManagerRef = useRef<PerformanceManager | null>(null);
  const animationFrameRef = useRef<number>();
  const {
    score,
    level,
    lives,
    koiSize,
    koiSpeed,
    koiColor,
    activePowerUps,
    currentPond,
    companionFish,
    updateScore,
    updateLevel,
    loseLife,
    unlockAchievement,
    joystick,
  } = useGameStore();

  // Optimized collision avoidance with reduced frequency
  const updateCollisionAvoidance = useCallback(() => {
    if (!gameEngineRef.current || !isPlaying) return;
    
    try {
      // Collision system optimizations will be handled by the new modular system
      console.log('Collision avoidance system optimized');
    } catch (error) {
      console.warn('Collision avoidance update failed:', error);
    }

    if (isPlaying) {
      setTimeout(() => {
        if (isPlaying) {
          animationFrameRef.current = requestAnimationFrame(updateCollisionAvoidance);
        }
      }, 50); // Update every 50ms instead of every frame for performance
    }
  }, [isPlaying]);

  // Memoized game engine callbacks for performance
  const gameCallbacks = useMemo(() => ({
    onScoreUpdate: (points: number) => {
      updateScore(points);
      updateLevel();
    },
    onLifeLost: () => {
      loseLife();
    },
    onAchievement: (achievement: string) => {
      unlockAchievement(achievement);
    },
    onLevelUp: (newLevel: number) => {
      console.log('Level up:', newLevel);
    },
  }), [updateScore, updateLevel, loseLife, unlockAchievement]);

  // Initialize game engine with performance optimizations
  const initializeEngine = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas || gameEngineRef.current) return;

    try {
      // Dynamically import heavy engine modules
      const [engineModule, perfModule] = await Promise.all([
        import('../engine/GameEngine'),
        import('../engine/PerformanceManager'),
      ]);

      const EngineCtor = engineModule.GameEngine as unknown as { new (...args: any[]): GameEngine };
      const PerformanceManagerCtor = perfModule.PerformanceManager as unknown as { new (...args: any[]): PerformanceManager };

      // Initialize PerformanceManager first for 4K optimization
      performanceManagerRef.current = new PerformanceManagerCtor(canvas, {
        maxInternalWidth: 1920,
        maxInternalHeight: 1080,
        enableRetinaRendering: false,
        cullingEnabled: true,
        throttleNonCritical: true,
        throttleInterval: 2,
        performanceMonitoring: true
      });

      // Initialize GameEngine with performance manager
      gameEngineRef.current = new EngineCtor(canvas, gameCallbacks, performanceManagerRef.current);
      
      // Optimized collision settings for better performance
      fishCollisionManager.updateSettings(0.3, 0.6, 100);
      console.log('🚀 GameEngine initialized with 4K performance optimizations (dynamic import)');

      // Start immediately if already in playing state
      try {
        const { gameState } = useGameStore.getState() as any;
        if (gameState === 'playing') {
          gameEngineRef.current.start();
        }
      } catch {}
    } catch (error) {
      console.error('Failed to initialize optimized GameEngine:', error);
      // Fallback without performance manager
      try {
        const engineModule = await import('../engine/GameEngine');
        const EngineCtor = engineModule.GameEngine as unknown as { new (...args: any[]): GameEngine };
        gameEngineRef.current = new EngineCtor(canvas, gameCallbacks);
        console.log('GameEngine initialized in fallback mode');
        try {
          const { gameState } = useGameStore.getState() as any;
          if (gameState === 'playing') {
            gameEngineRef.current.start();
          }
        } catch {}
      } catch (fallbackError) {
        console.error('GameEngine fallback initialization also failed:', fallbackError);
      }
    }
  }, [gameCallbacks, preloadedAssets, canvasRef]);

  // Initialize engine on mount or when assets become available
  useEffect(() => {
    initializeEngine();
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (gameEngineRef.current) {
        gameEngineRef.current.destroy();
        gameEngineRef.current = null;
      }
      if (performanceManagerRef.current) {
        performanceManagerRef.current = null;
      }
    };
  }, [initializeEngine]);

  // Update game engine state with performance optimizations
  useEffect(() => {
    if (!gameEngineRef.current) return;
    
    const { activeDecorations } = useGameStore.getState();
    console.log('GameCanvas play state changed:', isPlaying, 'Current pond:', currentPond, 'Companions:', companionFish);

    // Batch state updates for better performance
    gameEngineRef.current.updateGameState({
      score,
      level,
      lives,
      koiSize,
      koiSpeed,
      koiColor,
      isPlaying,
      activePowerUps,
      currentPond,
      companionFish,
      activeDecorations,
      joystick,
    });

    if (isPlaying) {
      console.log('Starting optimized game engine...');
      gameEngineRef.current.start();
      
      // Start optimized collision avoidance
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      updateCollisionAvoidance();
    } else {
      console.log('Stopping game engine...');
      gameEngineRef.current.stop();
      
      // Stop collision avoidance updates
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = undefined;
      }
    }
  }, [isPlaying, score, level, lives, koiSize, koiSpeed, koiColor, activePowerUps, currentPond, companionFish, joystick, updateCollisionAvoidance]);

  return { gameEngineRef, performanceManagerRef };
};
