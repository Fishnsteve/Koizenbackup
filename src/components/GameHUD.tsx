'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import GooeyMenu from './GooeyMenu';
import { EyeOff } from 'lucide-react';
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
  if (!isUIVisible && onToggleUI) {
    return (
      <div className="fixed top-4 right-4 z-50 safe-area-top">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={onToggleUI} 
          title="Exit Zen Mode" 
          className="backdrop-blur-md border border-white/20 text-white w-12 h-12 p-0 rounded-full shadow-lg transition-all duration-150 bg-transparent"
        >
          <EyeOff className="w-5 h-5" />
        </Button>
      </div>
    );
  }
  {/**/}
  return (
    <GooeyMenu 
      onChangePond={onChangePond}
      onMainMenu={onMainMenu}
      onToggleUI={onToggleUI}
      currentPond={currentPond}
    />
  ); 
};
export default GameHUD;
