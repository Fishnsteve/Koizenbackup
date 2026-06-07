import { memo } from 'react';
import AudioControls from '../AudioControls';
import PowerUps from '../PowerUps';
import { ZenCoin } from '../icons/ZenIcons';
import Joystick from './Joystick';
interface MobileControlsProps {
  currency: number;
  isUIVisible: boolean;
}
const MobileControls = memo(({
  currency,
  isUIVisible
}: MobileControlsProps) => {
  if (!isUIVisible) return null;
  return <>
      {/* Mobile Bottom Controls */}
      <div className="fixed bottom-4 left-4 right-4 z-40 safe-area-bottom md:hidden">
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

      {/* PowerUps - Bottom left, above volume */}
      <div className="fixed bottom-20 left-4 z-40 safe-area-bottom md:hidden pointer-events-auto">
        <PowerUps />
      </div>

      {/* Static Joystick - Bottom center 
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 safe-area-bottom md:hidden pointer-events-auto">  </div>*/}
    <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-40 safe-area-bottom md:hidden pointer-events-auto">  
    <Joystick />
    </div>
    </>;
});
MobileControls.displayName = 'MobileControls';
export default MobileControls;
