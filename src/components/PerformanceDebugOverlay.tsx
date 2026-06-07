import React, { useState, useEffect } from 'react';
import { PerformanceManager, PerformanceStats } from '../engine/PerformanceManager';
interface PerformanceDebugOverlayProps {
  performanceManager: PerformanceManager | null;
  visible: boolean;
  onToggle: () => void;
}
const PerformanceDebugOverlay: React.FC<PerformanceDebugOverlayProps> = ({
  performanceManager,
  visible,
  onToggle
}) => {
  const [stats, setStats] = useState<PerformanceStats | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  useEffect(() => {
    if (!performanceManager || !visible) return;
    const updateStats = () => {
      setStats(performanceManager.getStats());
    };
    updateStats();
    const interval = setInterval(updateStats, 100); // Update 10 times per second

    return () => clearInterval(interval);
  }, [performanceManager, visible]);
  if (!visible || !stats) {
    return <button onClick={onToggle} style={{
      backdropFilter: 'none'
    }} // Remove expensive backdrop filter
    className="fixed top-4 right-20 z-50 bg-black/0 text-white px-3 py-2 text-sm font-mono rounded-full">
        📊 Performance
      </button>;
  }
  const getPerformanceColor = (value: number, thresholds: {
    good: number;
    warning: number;
  }) => {
    if (value >= thresholds.good) return 'text-green-400';
    if (value >= thresholds.warning) return 'text-yellow-400';
    return 'text-red-400';
  };
  const getFpsColor = (fps: number) => getPerformanceColor(fps, {
    good: 55,
    warning: 30
  });
  const getFrameTimeColor = (frameTime: number) => {
    if (frameTime <= 16.7) return 'text-green-400'; // 60fps
    if (frameTime <= 33.3) return 'text-yellow-400'; // 30fps
    return 'text-red-400';
  };
  return <div className="fixed top-4 right-12 z-50 backdrop-blur-sm text-white p-4 text-sm font-mono max-w-xs bg-black/10 rounded-3xl">
      <div className="flex items-center justify-between mb-2">
        <span className="text-blue-400 font-bold">🎮 Performance Monitor</span>
        <div className="flex gap-1">
          <button onClick={() => setIsExpanded(!isExpanded)} className="text-gray-400 hover:text-white px-1">
            {isExpanded ? '−' : '+'}
          </button>
          <button onClick={onToggle} className="text-gray-400 hover:text-white px-1">
            ×
          </button>
        </div>
      </div>

      {/* Core Performance Metrics */}
      <div className="space-y-1">
        <div className="flex justify-between">
          <span>FPS:</span>
          <span className={getFpsColor(stats.fps)}>{stats.fps}</span>
        </div>
        <div className="flex justify-between">
          <span>Frame Time:</span>
          <span className={getFrameTimeColor(stats.frameTime)}>
            {stats.frameTime.toFixed(1)}ms
          </span>
        </div>
        <div className="flex justify-between">
          <span>Draw Calls:</span>
          <span className={stats.drawCalls > 1000 ? 'text-red-400' : 'text-green-400'}>
            {stats.drawCalls}
          </span>
        </div>
      </div>

      {/* Resolution Information */}
      <div className="mt-3 pt-2 border-t border-gray-600">
        <div className="text-blue-300 font-semibold mb-1">Resolution Scaling</div>
        <div className="text-xs space-y-1">
          <div>Display: {stats.displayResolution}</div>
          <div>Internal: {stats.internalResolution}</div>
          <div>Scale: {stats.renderScale.toFixed(2)}x</div>
        </div>
      </div>

      {/* Expanded View */}
      {isExpanded && <>
          {/* Entity Management */}
          <div className="mt-3 pt-2 border-t border-gray-600">
            <div className="text-green-300 font-semibold mb-1">Entity Management</div>
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span>Active:</span>
                <span className="text-green-400">{stats.activeEntities}</span>
              </div>
              <div className="flex justify-between">
                <span>Culled:</span>
                <span className="text-yellow-400">{stats.culledEntities}</span>
              </div>
              <div className="flex justify-between">
                <span>Total:</span>
                <span>{stats.activeEntities + stats.culledEntities}</span>
              </div>
            </div>
          </div>

          {/* Memory Usage */}
          {stats.memoryUsage > 0 && <div className="mt-3 pt-2 border-t border-gray-600">
              <div className="text-purple-300 font-semibold mb-1">Memory</div>
              <div className="text-xs">
                <div className="flex justify-between">
                  <span>JS Heap:</span>
                  <span className={stats.memoryUsage > 100 ? 'text-red-400' : 'text-green-400'}>
                    {stats.memoryUsage}MB
                  </span>
                </div>
              </div>
            </div>}

          {/* Performance Tips */}
          <div className="mt-3 pt-2 border-t border-gray-600">
            <div className="text-orange-300 font-semibold mb-1">Tips</div>
            <div className="text-xs text-gray-300 space-y-1">
              {stats.fps < 30 && <div>• Consider lowering visual effects</div>}
              {stats.drawCalls > 1000 && <div>• High draw calls detected</div>}
              {stats.frameTime > 33 && <div>• Frame time too high</div>}
              {stats.memoryUsage > 150 && <div>• High memory usage</div>}
              {stats.renderScale < 0.7 && <div>• Heavily downscaled for performance</div>}
            </div>
          </div>
        </>}

      {/* Quick Actions */}
      <div className="mt-3 pt-2 border-t border-gray-600">
        <div className="flex gap-2 text-xs">
          <button onClick={() => performanceManager?.reset()} className="bg-blue-600 hover:bg-blue-700 px-2 py-1 rounded">
            Reset
          </button>
          <button onClick={() => {
          const config = performanceManager?.getConfig();
          if (config) {
            performanceManager?.updateConfig({
              cullingEnabled: !config.cullingEnabled
            });
          }
        }} className="bg-purple-600 hover:bg-purple-700 px-2 py-1 rounded">
            Toggle Culling
          </button>
        </div>
      </div>
    </div>;
};
export default PerformanceDebugOverlay;