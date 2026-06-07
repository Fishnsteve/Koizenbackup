import { InstallPrompt } from '../InstallPrompt';
import { useState, useEffect, useMemo, Suspense, lazy } from 'react';
// Lazy-load heavy components
const GameCanvas = lazy(() => import('../components/GameCanvas'));
const GameMenu = lazy(() => import('../components/GameMenu'));
const GameOverModal = lazy(() => import('../components/GameOverModal'));
const AudioControls = lazy(() => import('../components/AudioControls'));
const GameOverlays = lazy(() => import('../components/ui/GameOverlays'));
const FloatingElements = lazy(() => import('../components/ui/FloatingElements'));
import { useGameStore } from '../store/gameStore';
import { useToast } from '@/hooks/use-toast';
import { soundService } from '../services/SoundService';
import { preloadAssets, PreloadProgress, PreloadedAssets } from '../engine/PreloadAssets';
import { prewarmAll, ModuleProgress } from '../engine/prewarm';

const Index = () => {
  const { toast } = useToast();
  const [isUIVisible, setIsUIVisible] = useState(true);
  const [isPreloading, setIsPreloading] = useState(true);
  const [preloadProgress, setPreloadProgress] = useState<PreloadProgress>({
    loaded: 0,
    total: 0,
    percentage: 0,
    currentAsset: ''
  });
  const [moduleProgress, setModuleProgress] = useState<ModuleProgress>({
    loaded: 0,
    total: 0,
    percentage: 0,
    currentModule: ''
  });
  const [preloadedAssets, setPreloadedAssets] = useState<PreloadedAssets | null>(null);

  const {
    gameState,
    score,
    level,
    lives,
    currency,
    currentPond,
    companionFish,
    startGame,
    pauseGame,
    resumeGame,
    resetGame,
    loadHighScore,
    addCurrency
  } = useGameStore();

  const isPremium = true;

  // Combined progress for UI
  const combinedPercentage = useMemo(() => {
    const parts = [] as number[];
    if (preloadProgress.total > 0) parts.push(preloadProgress.percentage);
    if (moduleProgress.total > 0) parts.push(moduleProgress.percentage);
    if (parts.length === 0) return 0;
    return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length);
  }, [preloadProgress, moduleProgress]);

  const currentStepLabel = useMemo(() => {
    if (moduleProgress.loaded < moduleProgress.total) {
      return moduleProgress.currentModule ? `Optimizing engine: ${moduleProgress.currentModule}` : 'Optimizing engine modules...';
    }
    return preloadProgress.currentAsset ? `Loading asset: ${preloadProgress.currentAsset}` : 'Loading assets...';
  }, [moduleProgress, preloadProgress]);

  // Initialize game with preloading + module prewarm
  useEffect(() => {
    const initGame = async () => {
      console.log('Starting game initialization with asset preloading and module prewarm...');
      
      try {
        // Start both tasks concurrently
        const assetPromise = preloadAssets((progress) => setPreloadProgress(progress));
        const modulePromise = prewarmAll((progress) => setModuleProgress(progress));

        const [assets] = await Promise.all([assetPromise, modulePromise]);
        setPreloadedAssets(assets);
        console.log('Assets and modules prewarmed successfully');
        
        // Complete existing initialization
        await loadHighScore();
        if (currency === 0) {
          addCurrency(100);
        }
        
        // Initialize sound service
        const initializeSounds = () => {
          try {
            soundService.loadSettings();
            console.log('Sound service initialized');
          } catch (error) {
            console.log('Sound service initialization skipped:', error);
          }
        };
        
        initializeSounds();
        document.addEventListener('click', initializeSounds, { once: true });
        document.addEventListener('touchstart', initializeSounds, { once: true });
        
        // Mark preloading as complete
        setIsPreloading(false);
        console.log('Game initialization complete!');
        
      } catch (error) {
        console.error('Failed during pre-initialization:', error);
        toast({
          title: "Loading Error",
          description: "Some assets or modules failed to load, but the game will continue.",
          variant: "destructive",
        });
        setIsPreloading(false);
      }
    };
    
    initGame();
  }, [loadHighScore, currency, addCurrency, toast]);

  // Handle sound effects based on game state
  useEffect(() => {
    if (gameState === 'playing') {
      try {
        soundService.startAmbientSounds();
      } catch (error) {
        console.log('Ambient sounds not available:', error);
      }
    } else {
      try {
        soundService.stopAllSounds();
      } catch (error) {
        console.log('Sound cleanup skipped:', error);
      }
    }
    return () => {
      try {
        soundService.stopAllSounds();
      } catch (error) {
        console.log('Sound cleanup skipped:', error);
      }
    };
  }, [gameState]);

  // Memoized handlers to prevent unnecessary re-renders
  const handleStartGame = useMemo(() => () => {
    console.log('handleStartGame called - Current gameState:', gameState);
    try {
      startGame();
      soundService.playClickSound();
    } catch (error) {
      console.log('Game start error:', error);
      startGame();
    }
  }, [gameState, startGame]);

  const handlePauseGame = useMemo(() => () => {
    console.log('Pause/Resume game - current state:', gameState);
    try {
      soundService.playClickSound();
    } catch (error) {
      console.log('Sound effect skipped:', error);
    }
    if (gameState === 'paused') {
      resumeGame();
    } else if (gameState === 'playing') {
      pauseGame();
    }
  }, [gameState, pauseGame, resumeGame]);

  const handleChangePond = useMemo(() => () => {
    console.log('Starting new pond...');
    try {
      soundService.playClickSound();
    } catch (error) {
      console.log('Sound effect skipped:', error);
    }
  }, []);

  const handleMainMenu = useMemo(() => () => {
    console.log('Returning to main menu...');
    try {
      soundService.playClickSound();
    } catch (error) {
      console.log('Sound effect skipped:', error);
    }
    resetGame();
  }, [resetGame]);

  const handleToggleUI = useMemo(() => () => {
    const newVisibility = !isUIVisible;
    setIsUIVisible(newVisibility);
    console.log('UI visibility changed to:', newVisibility);
  }, [isUIVisible]);

  // Show loading screen during preload
  if (isPreloading) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-900 via-teal-800 to-green-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="mb-8">
            <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center animate-pulse">
              <div className="text-4xl">🐟</div>
            </div>
            <h1 className="text-4xl font-bold mb-2">Fish Zen Drift</h1>
            <p className="text-xl opacity-75">Preparing peaceful waters...</p>
          </div>
          
          <div className="w-80 mx-auto">
            <div className="bg-white/20 rounded-full h-3 mb-2 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full transition-all duration-300"
                style={{ width: `${combinedPercentage}%` }}
              />
            </div>
            <div className="text-xs opacity-80 mb-4">{combinedPercentage}% Complete</div>
            <div className="text-sm opacity-90">
              {currentStepLabel}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden">
      {gameState === 'menu' && (
        <div className="relative z-10 animate-fade-in h-full">
          <Suspense fallback={<div />}> 
            <GameMenu onStart={handleStartGame} />
          </Suspense>
          
          {/* Audio Controls - Top Right Corner */}
          <div className="fixed top-4 right-4 z-30 safe-area-top">
            <Suspense fallback={null}>
              <AudioControls />
            </Suspense>
          </div>
        </div>
      )}
      
      {(gameState === 'playing' || gameState === 'paused') && (
        <>
          <Suspense fallback={null}>
            <GameOverlays
              score={score}
              level={level}
              lives={lives}
              currency={currency}
              gameState={gameState}
              currentPond={currentPond}
              isUIVisible={isUIVisible}
              onPause={handlePauseGame}
              onChangePond={handleChangePond}
              onMainMenu={handleMainMenu}
              onToggleUI={handleToggleUI}
            />
          </Suspense>

          <Suspense fallback={<div className="absolute inset-0" />}> 
            <GameCanvas isPlaying={gameState === 'playing'} preloadedAssets={preloadedAssets} />
          </Suspense>
        </>
      )}

      {gameState === 'gameOver' && (
        <Suspense fallback={null}>
          <GameOverModal
            finalScore={score}
            finalLevel={level}
            onRestart={handleChangePond}
            onMainMenu={handleMainMenu}
          />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <FloatingElements />
      </Suspense>

      <InstallPrompt />
    </div>
  );
};

export default Index;
