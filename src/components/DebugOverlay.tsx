
import { useEffect, useState } from 'react';

interface DebugStats {
  fps: number;
  activeEntities: number;
  memoryUsage: number;
  timePerTick: number;
  drawCalls: number;
}

interface DebugOverlayProps {
  visible: boolean;
  onToggle: () => void;
}

const DebugOverlay = ({ visible, onToggle }: DebugOverlayProps) => {
  const [stats, setStats] = useState<DebugStats>({
    fps: 0,
    activeEntities: 0,
    memoryUsage: 0,
    timePerTick: 0,
    drawCalls: 0
  });

  useEffect(() => {
    if (!visible) return;

    let frameCount = 0;
    let lastTime = performance.now();
    let lastFrameTime = performance.now();

    const updateStats = () => {
      const currentTime = performance.now();
      frameCount++;

      // Calculate FPS every second
      if (currentTime - lastTime >= 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));
        
        // Get memory usage if available
        const memoryUsage = (performance as any).memory ? 
          Math.round((performance as any).memory.usedJSHeapSize / 1024 / 1024) : 0;

        setStats(prevStats => ({
          ...prevStats,
          fps,
          memoryUsage,
          timePerTick: currentTime - lastFrameTime
        }));

        frameCount = 0;
        lastTime = currentTime;
      }

      lastFrameTime = currentTime;
      
      if (visible) {
        requestAnimationFrame(updateStats);
      }
    };

    requestAnimationFrame(updateStats);
  }, [visible]);

  if (!visible) {
    return (
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 bg-black/50 text-white px-3 py-1 rounded text-sm font-mono"
      >
        DEBUG
      </button>
    );
  }

  return (
    <>
      <button
        onClick={onToggle}
        className="fixed top-4 left-4 z-50 bg-red-500/80 text-white px-3 py-1 rounded text-sm font-mono"
      >
        HIDE DEBUG
      </button>
      
      <div className="fixed top-16 left-4 z-50 bg-black/80 text-green-400 p-4 rounded font-mono text-sm min-w-48">
        <h3 className="text-white mb-2 font-bold">Performance Monitor</h3>
        
        <div className="space-y-1">
          <div className="flex justify-between">
            <span>FPS:</span>
            <span className={stats.fps < 30 ? 'text-red-400' : stats.fps < 50 ? 'text-yellow-400' : 'text-green-400'}>
              {stats.fps}
            </span>
          </div>
          
          <div className="flex justify-between">
            <span>Entities:</span>
            <span>{stats.activeEntities}</span>
          </div>
          
          <div className="flex justify-between">
            <span>Memory:</span>
            <span className={stats.memoryUsage > 100 ? 'text-red-400' : 'text-green-400'}>
              {stats.memoryUsage}MB
            </span>
          </div>
          
          <div className="flex justify-between">
            <span>Frame Time:</span>
            <span className={stats.timePerTick > 16.67 ? 'text-red-400' : 'text-green-400'}>
              {stats.timePerTick.toFixed(1)}ms
            </span>
          </div>
          
          <div className="flex justify-between">
            <span>Draw Calls:</span>
            <span className={stats.drawCalls > 100 ? 'text-yellow-400' : 'text-green-400'}>
              {stats.drawCalls}
            </span>
          </div>
        </div>
        
        <div className="mt-3 pt-2 border-t border-gray-600">
          <div className="text-xs text-gray-400">
            Press 'D' to toggle this overlay
          </div>
        </div>
      </div>
    </>
  );
};

export default DebugOverlay;
