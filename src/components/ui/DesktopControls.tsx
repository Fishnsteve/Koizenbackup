import { memo } from 'react';
import AudioControls from '../AudioControls';
import PowerUps from '../PowerUps';
import { ZenCoin } from '../icons/ZenIcons';
interface DesktopControlsProps {
  currency: number;
  isUIVisible: boolean;
}
const DesktopControls = memo(({
  currency,
  isUIVisible
}: DesktopControlsProps) => {
  if (!isUIVisible) return null;
  return <div className="hidden md:block">
      {/* Enhanced Coin counter - top-left on desktop */}
       {/* Mobile Bottom Controls */}
      <div className="fixed bottom-4 left-4 right-4 z-40 safe-area-bottom">
        <div className="flex justify-between items-end">
          {/* Enhanced Coin counter */}
          <div className="backdrop-blur-md px-3 py-2 shadow-lg border border-white/40 pointer-events-auto ring-1 ring-blue-200/30 bg-transparent text-white rounded-full">
            <div className="flex items-center gap-2 text-sm">
              <ZenCoin size={16} />
              <span className="font-bold">{currency.toLocaleString()}</span>
            </div>
          </div>
          
          {/* Audio Controls with enhanced backdrop */}
          <div className="backdrop-blur-sm ring-1 ring-white/10 rounded-full bg-transparent">
            <AudioControls />
          </div>
        </div>
      </div>

      {/* PowerUps - Bottom right corner */}
      <div className="fixed bottom-20 right-4 z-40 pointer-events-auto">
        <PowerUps />
      </div>
    </div>;
});
DesktopControls.displayName = 'DesktopControls';
export default DesktopControls;
