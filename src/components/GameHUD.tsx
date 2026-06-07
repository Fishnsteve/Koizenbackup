'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import PondSelector from './PondSelector';
import Shop from './Shop';
import ZenCapture from './ZenCapture';
import GameSettings from './GameSettings';
import { useGameStore } from '../store/gameStore';
import { ZenHome, ZenWaves, ZenEyeOff } from './icons/ZenIcons';
import { EyeOff, Camera, Settings } from 'lucide-react';
interface GameHUDProps {
  score: number;
  level: number;
  lives: number;
  onPause: () => void;
  onChangePond: () => void;
  onMainMenu: () => void;
  isPaused: boolean;
  isUIVisible?: boolean;
  onToggleUI?: () => void;
  currentPond?: string;
}
const GameHUD = ({
  score,
  level,
  lives,
  onChangePond,
  onMainMenu,
  isUIVisible = true,
  onToggleUI,
  currentPond = 'tranquil'
}: GameHUDProps) => {
  const [showPondSelector, setShowPondSelector] = useState(false);
  const [showZenCapture, setShowZenCapture] = useState(false);
  const {
    currency
  } = useGameStore();
  if (!isUIVisible && onToggleUI) {
    return <div className="fixed top-4 right-4 z-50 safe-area-top">
        <Button variant="ghost" size="icon" onClick={onToggleUI} title="Exit Zen Mode" className="backdrop-blur-md border border-white/20 text-white w-12 h-12 p-0 rounded-full shadow-lg transition-all duration-150 bg-transparent">
          <EyeOff className="w-5 h-5" />
        </Button>
      </div>;
  }
  const handleChangePond = () => {
    setShowPondSelector(true);
  };
  const handleSelectPond = (pondId: string) => {
    onChangePond();
  };
  return <>
      {/* HUD Buttons */}
      <div className="fixed top-4 right-4 z-40 flex flex-col gap-3 items-end pointer-events-none safe-area-top">
        {/* Settings Button */}
        <div className="pointer-events-auto">
          <GameSettings />
        </div>
        
        <Button variant="ghost" size="icon" onClick={handleChangePond} className="pointer-events-auto bg-white/10 text-white hover:bg-white/20 backdrop-blur-xl w-12 h-12 p-0 rounded-full border border-white/10 shadow-md transition-all duration-150" title="Choose Pond">
          <ZenWaves size={18} />
        </Button>

        <div className="pointer-events-auto">
          <Shop />
        </div>

        <Button variant="ghost" size="icon" onClick={() => setShowZenCapture(true)} className="pointer-events-auto bg-white/10 text-white hover:bg-white/20 backdrop-blur-xl w-12 h-12 p-0 rounded-full border border-white/10 shadow-md transition-all duration-150" title="Capture Zen">
          <Camera size={18} />
        </Button>

        <Button variant="ghost" size="icon" onClick={onMainMenu} className="pointer-events-auto bg-white/10 text-white hover:bg-white/20 backdrop-blur-xl w-12 h-12 p-0 rounded-full border border-white/10 shadow-md transition-all duration-150" title="Home">
          <ZenHome size={18} />
        </Button>

        {onToggleUI && <Button variant="ghost" size="icon" onClick={onToggleUI} className="pointer-events-auto bg-white/10 text-white hover:bg-white/20 backdrop-blur-xl w-12 h-12 p-0 rounded-full border border-white/10 shadow-md transition-all duration-150" title="Toggle UI">
            <ZenEyeOff size={18} />
          </Button>}
      </div>

      {/* Pond Selector Modal */}
      <PondSelector isOpen={showPondSelector} onClose={() => setShowPondSelector(false)} onSelectPond={handleSelectPond} currentPond={currentPond} />

      {/* Zen Capture Modal */}
      <ZenCapture isOpen={showZenCapture} onClose={() => setShowZenCapture(false)} />
    </>;
};
export default GameHUD;