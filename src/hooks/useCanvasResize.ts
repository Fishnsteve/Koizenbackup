
import { useEffect } from 'react';
import type { GameEngine } from '../engine/GameEngine';

interface UseCanvasResizeProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  gameEngineRef: React.RefObject<GameEngine | null>;
  performanceManagerRef?: React.RefObject<any>;
}

export const useCanvasResize = ({ canvasRef, gameEngineRef, performanceManagerRef }: UseCanvasResizeProps) => {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      // Performance manager handles canvas sizing for 4K optimization
      if (performanceManagerRef?.current) {
        performanceManagerRef.current.handleResize(canvas);
      } else {
        // Fallback for non-performance mode
        const container = canvas.parentElement;
        if (container) {
          canvas.width = container.clientWidth;
          canvas.height = container.clientHeight;
        }
      }
      
      console.log('Canvas resized with performance optimization:', canvas.width, 'x', canvas.height);
      if (gameEngineRef.current) {
        gameEngineRef.current.handleResize();
      }
    };

    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [canvasRef, gameEngineRef, performanceManagerRef]);
};
