import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Play, Settings, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import Particles from '../components/Particles';
interface GameMenuProps {
  onStart: () => void;
}
const GameMenu = ({
  onStart
}: GameMenuProps) => {
  const [showInfo, setShowInfo] = useState(false);
  const infoCardRef = useRef<HTMLDivElement | null>(null);
  const modalOverlayRef = useRef<HTMLDivElement | null>(null);
  const handleStartGame = () => {
    onStart();
  };
  const {
    gameState,
    currentPond
  } = useGameStore();
  const getPondParticleSettings = (pondType: string) => {
    const isMobile = window.innerWidth < 768;
    const baseSettings = {
      particleCount: 1000,
      particleSpread: 10,
      speed: 0.1,
      alphaParticles: true,
      particleBaseSize: isMobile ? 100 : 120,
      sizeRandomness: 0.8,
      cameraDistance: 25,
      disableRotation: false,
      moveParticlesOnHover: true,
      particleHoverFactor: isMobile ? 0 : 3.5
    };
    return {
      ...baseSettings,
      particleColors: ['#000000'],
      speed: 0.3
    };
  };
  const particleSettings = getPondParticleSettings(currentPond || 'tranquil');

  // Scroll lock when modal open
  useEffect(() => {
    if (showInfo) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }, [showInfo]);

  // Close modal on background click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (infoCardRef.current && modalOverlayRef.current && !infoCardRef.current.contains(event.target as Node)) {
        setShowInfo(false);
      }
    };
    if (showInfo) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showInfo]);
  return <div className="relative min-h-screen flex items-start justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-cover bg-center" style={{
      backgroundImage: 'url(/lovable-uploads/cb7554ac-95fd-4779-aebc-4d5209ec18a4.png)',
      filter: 'brightness(0.85) contrast(1.1)'
    }} />

      {/* Particles 
      <div className="absolute inset-0 z-[15] pointer-events-none">
        <Particles {...particleSettings} particleCount={gameState === 'menu' ? window.innerWidth < 400 ? 800 : 1200 : particleSettings.particleCount} className={`transition-opacity duration-1000 ${gameState === 'menu' ? 'opacity-50' : 'opacity-90'}`} />
      </div> */}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30" />

      {/* Content */}
      <div className="relative z-20 w-full max-w-lg px-6 pt-[68vh] pb-12">
        <div className="flex flex-col items-center space-y-4 sm:space-y-6">
          <Button onClick={handleStartGame} className="w-52 sm:w-60 text-sm sm:text-lg bg-gradient-to-r from-teal-500/70 to-blue-500/80 hover:from-teal-600/60 hover:to-blue-600/70 text-white font-semibold shadow-2xl transform hover:scale-105 active:scale-95 transition-all duration-200 border border-white/20 rounded-full py-3">
            <Play className="w-5 h-5 mr-2" />
            Start Your Journey
          </Button>

          <Button variant="outline" onClick={() => setShowInfo(true)} className="w-44 sm:w-52 text-sm sm:text-base bg-white/10 backdrop-blur-md hover:bg-white/20 shadow-2xl border-white/30 text-white border-2 rounded-full py-2">
            <Settings className="w-4 h-4 mr-2" />
            How to Play
          </Button>
        </div>

        <p className="text-white/70 text-sm mt-10 text-center drop-shadow">
          Find peace in the gentle currents
        </p>
      </div>

      {/* Modal */}
      {showInfo && <div ref={modalOverlayRef} className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md transition-opacity duration-300 animate-fade-in">
          <Card ref={infoCardRef} className="relative w-[90vw] max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 bg-cyan-950/40 backdrop-blur-xl shadow-xl border border-white/30 rounded-3xl text-white animate-slide-up">
            {/* Close button */}
            <button onClick={() => setShowInfo(false)} className="absolute top-4 right-4 text-white bg-white/10 hover:bg-white/20 rounded-full p-2 backdrop-blur-sm transition duration-200" aria-label="Close">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-2xl font-bold text-center mb-4">How to Play</h3>

            <div className="flex flex-col lg:flex-row gap-6 items-center justify-center">
              {/* Demo pond */}
              <div className="relative w-64 h-28 bg-gradient-to-r from-blue-400/30 to-teal-400/30 shadow-xl rounded-full backdrop-blur-sm border border-white/30 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-blue-500/20 to-transparent" />
                <div className="absolute top-1/2 left-1/3 transform -translate-y-1/2">
                  <div className="w-10 h-5 bg-gradient-to-r from-orange-400 to-red-400 rounded-full animate-pulse shadow-lg" />
                  <div className="w-6 h-2 bg-gradient-to-r from-orange-300 to-red-300 rounded-full ml-1 mt-1 animate-pulse delay-100" />
                </div>
                <div className="absolute inset-0">
                  {[...Array(6)].map((_, i) => <div key={i} className="absolute w-2 h-2 bg-yellow-300/60 rounded-full animate-float" style={{
                left: `${20 + i * 12}%`,
                top: `${30 + i % 2 * 30}%`,
                animationDelay: `${i * 0.5}s`
              }} />)}
                </div>
              </div>

              {/* Instructions */}
              <div className="space-y-3 text-sm sm:text-base leading-relaxed text-center lg:text-left text-white">
                <p>🐟 <strong>Guide your koi:</strong> Drag or swipe to move your fish gracefully through the pond.</p>
                <p>✨ <strong>Collect orbs:</strong> Gather glowing energy to help your koi grow and evolve.</p>
                <p>🌸 <strong>Explore:</strong> Discover peaceful interactions with plants and pond life.</p>
                <p>🧘 <strong>Relax:</strong> No timers, no pressure — just zen-like tranquility.</p>
                <p>🏠 <strong>Shop:</strong> Use coins to unlock new koi colors with unique personalities.</p>
                <p>🎣 <strong>Fish Personalities:</strong> Each koi has its own behavior — some playful, others calm.</p>
              </div>
            </div>
          </Card>
        </div>}
    </div>;
};
export default GameMenu;
