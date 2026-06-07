
import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import GameLayers from './game/GameLayers';

interface GameCanvasProps {
  isPlaying: boolean;
  preloadedAssets?: any;
}

const GameCanvas = ({ isPlaying, preloadedAssets }: GameCanvasProps) => {
  const { currentPond } = useGameStore();
  const lilypadLayerRef = useRef(null);

  // Clear nibbles when pond changes - optimized to use preloaded data
  useEffect(() => {
    if (lilypadLayerRef.current) {
      lilypadLayerRef.current.clearNibbles();
    }
  }, [currentPond]);

  return (
    <div className="absolute inset-0 z-10">
      <GameLayers 
        isPlaying={isPlaying} 
        currentPond={currentPond} 
        preloadedAssets={preloadedAssets}
      />
    </div>
  );
};

export default GameCanvas;
