
import { memo } from 'react';
import GameHUD from '../GameHUD';
import PauseOverlay from '../PauseOverlay';
import MobileControls from './MobileControls';
import DesktopControls from './DesktopControls';

interface GameOverlaysProps {
  score: number;
  level: number;
  lives: number;
  currency: number;
  gameState: string;
  currentPond: string;
  isUIVisible: boolean;
  onPause: () => void;
  onChangePond: () => void;
  onMainMenu: () => void;
  onToggleUI: () => void;
}

const GameOverlays = memo(({
  score,
  level,
  lives,
  currency,
  gameState,
  currentPond,
  isUIVisible,
  onPause,
  onChangePond,
  onMainMenu,
  onToggleUI,
}: GameOverlaysProps) => {
  return (
    <>
      <GameHUD
        score={score}
        level={level}
        lives={lives}
        onPause={onPause}
        onChangePond={onChangePond}
        onMainMenu={onMainMenu}
        isPaused={gameState === 'paused'}
        isUIVisible={isUIVisible}
        onToggleUI={onToggleUI}
        currentPond={currentPond}
      />

      <MobileControls currency={currency} isUIVisible={isUIVisible} />
      <DesktopControls currency={currency} isUIVisible={isUIVisible} />

      {gameState === 'paused' && <PauseOverlay onResume={onPause} />}
    </>
  );
});

GameOverlays.displayName = 'GameOverlays';

export default GameOverlays;
