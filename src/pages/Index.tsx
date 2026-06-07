import { InstallPrompt } from '../InstallPrompt';
import { useState, useEffect, useMemo } from 'react';
import GameCanvas from '../components/GameCanvas';
import GameMenu from '../components/GameMenu';
import GameOverModal from '../components/GameOverModal';
import AudioControls from '../components/AudioControls';
import GameOverlays from '../components/ui/GameOverlays';
import FloatingElements from '../components/ui/FloatingElements';
import { useGameStore } from '../store/gameStore';
import { useToast } from '@/hooks/use-toast';
import { soundService } from '../services/SoundService';
import { preloadAssets, PreloadProgress, PreloadedAssets } from '../engine/PreloadAssets';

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

  // Initialize game with preloading
  useEffect(() => {
    const initGame = async () => {
      console.log('Starting game initialization with asset preloading...');
      
      try {
        // Start asset preloading
        const assets = await preloadAssets((progress) => {
          setPreloadProgress(progress);
        });
        
        setPreloadedAssets(assets);
        console.log('Assets preloaded successfully:', assets);
        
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
        console.error('Failed to preload assets:', error);
        toast({
          title: "Loading Error",
          description: "Some assets failed to load, but the game will continue.",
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
            <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center">
              <div className="text-4xl">🐟</div>
            </div>
            <h1 className="text-4xl font-bold mb-2">Fish Zen Drift</h1>
            <p className="text-xl opacity-75">Loading peaceful waters...</p>
          </div>
          
          <div className="w-80 mx-auto">
            <div className="bg-white/20 rounded-full h-3 mb-4 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-cyan-400 to-blue-500 h-full transition-all duration-300"
                style={{ width: `${preloadProgress.percentage}%` }}
              />
            </div>
            
            <div className="text-sm">
              <div className="mb-2">
                {preloadProgress.percentage}% Complete ({preloadProgress.loaded}/{preloadProgress.total})
              </div>
              {preloadProgress.currentAsset && (
                <div className="opacity-75">Loading: {preloadProgress.currentAsset}</div>
              )}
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
          <GameMenu onStart={handleStartGame} />
          
          {/* Audio Controls - Top Right Corner */}
          <div className="fixed top-4 right-4 z-30 safe-area-top">
            <AudioControls />
          </div>
        </div>
      )}
      
      {(gameState === 'playing' || gameState === 'paused') && (
        <>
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

          <GameCanvas isPlaying={gameState === 'playing'} />
        </>
      )}

      {gameState === 'gameOver' && (
        <GameOverModal
          finalScore={score}
          finalLevel={level}
          onRestart={handleChangePond}
          onMainMenu={handleMainMenu}
        />
      )}

      <FloatingElements />

      <InstallPrompt />
    </div>
  );
};

export default Index;
