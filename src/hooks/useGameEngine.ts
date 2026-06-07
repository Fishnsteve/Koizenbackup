
import { useEffect, useRef, useCallback, useMemo } from 'react';
import { GameEngine } from '../engine/GameEngine';
import { fishCollisionManager } from '../engine/FishCollisionManager';
import { PerformanceManager } from '../engine/PerformanceManager';
import { useGameStore } from '../store/gameStore';

interface UseGameEngineProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  isPlaying: boolean;
  preloadedAssets?: any; // Will be typed properly when GameEngine is updated
}

export const useGameEngine = ({ canvasRef, isPlaying, preloadedAssets }: UseGameEngineProps) => {
  const gameEngineRef = useRef<GameEngine | null>(null);
  const performanceManagerRef = useRef<PerformanceManager | null>(null);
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
    equippedPattern,
    speedUpgradeTier,
    isGlowActive,
  } = useGameStore();

  // Collision avoidance is now handled directly by GameEngine's fish behavior system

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
      // Level up logic
    },
  }), [updateScore, updateLevel, loseLife, unlockAchievement]);

  // Initialize game engine with performance optimizations
  const initializeEngine = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || gameEngineRef.current) return;

    try {
      // Initialize PerformanceManager first for 4K optimization
      performanceManagerRef.current = new PerformanceManager(canvas, {
        maxInternalWidth: 1920,
        maxInternalHeight: 1080,
        enableRetinaRendering: false,
        cullingEnabled: true,
        throttleNonCritical: true,
        throttleInterval: 2,
        performanceMonitoring: true
      });

      // Initialize GameEngine with performance manager
      gameEngineRef.current = new GameEngine(canvas, gameCallbacks, performanceManagerRef.current);
      
      // Optimized collision settings for better performance
      fishCollisionManager.updateSettings(0.3, 0.6, 100);
    } catch (error) {
      console.error('Failed to initialize optimized GameEngine:', error);
      // Fallback without performance manager
      try {
        gameEngineRef.current = new GameEngine(canvas, gameCallbacks);
      } catch (fallbackError) {
        console.error('GameEngine fallback initialization also failed:', fallbackError);
      }
    }
  }, [gameCallbacks, preloadedAssets]);

  // Initialize engine on mount or when assets become available
  useEffect(() => {
    initializeEngine();
    return () => {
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
      equippedPattern,
      speedUpgradeTier,
      isGlowActive,
    });

    if (isPlaying) {
      gameEngineRef.current.start();
    } else {
      gameEngineRef.current.stop();
    }
  }, [isPlaying, score, level, lives, koiSize, koiSpeed, koiColor, activePowerUps, currentPond, companionFish, joystick, equippedPattern, speedUpgradeTier, isGlowActive]);

  return { gameEngineRef, performanceManagerRef };
};
