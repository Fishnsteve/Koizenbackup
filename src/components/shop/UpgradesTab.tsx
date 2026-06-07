import { Button } from '@/components/ui/button';
import { ZenCoin, ZenCrown } from '../icons/ZenIcons';
import { ZenZap } from '../icons/ZenPowerIcons';
import { getNextSpeedUpgrade } from './speedUpgrades';

interface UpgradesTabProps {
  currency: number;
  companionFish: string[];
  maxCompanionSlots: number;
  currentSpeedTier: number;
  getCompanionSlotPrice: () => number;
  onBuyCompanionSlot: () => void;
  onBuySpeedUpgrade: (tier: number, price: number) => void;
}

export const UpgradesTab = ({
  currency,
  companionFish,
  maxCompanionSlots,
  currentSpeedTier,
  getCompanionSlotPrice,
  onBuyCompanionSlot,
  onBuySpeedUpgrade
}: UpgradesTabProps) => {
  const slotPrice = getCompanionSlotPrice();
  const canAffordSlot = currency >= slotPrice;
  const maxedSlots = maxCompanionSlots >= 100;

  const nextSpeedUpgrade = getNextSpeedUpgrade(currentSpeedTier);
  const currentMultiplier = [1.0, 1.1, 1.25, 1.5, 1.75, 2.0][currentSpeedTier] || 1.0;
  const canAffordSpeed = nextSpeedUpgrade ? currency >= nextSpeedUpgrade.price : false;
  const maxedSpeed = currentSpeedTier >= 5;

  return (
    <div className="space-y-3">
      {/* Speed Upgrade with hover effects */}
      <div className="group p-3 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/5 border border-cyan-500/20 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-cyan-500/10 hover:border-cyan-400/40 cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-cyan-500/20 flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-cyan-500/30">
            <ZenZap size={22} className="text-cyan-400 transition-all duration-200 group-hover:scale-105" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white transition-colors duration-200 group-hover:text-cyan-100">Speed</span>
              <span className="text-xs font-bold text-cyan-400 transition-all duration-200 group-hover:scale-105 group-hover:text-cyan-300">+{Math.round((currentMultiplier - 1) * 100)}%</span>
            </div>
            
            {/* Animated progress bar */}
            <div className="mt-1.5 flex gap-1">
              {[1, 2, 3, 4, 5].map((tier) => (
                <div
                  key={tier}
                  className={`
                    flex-1 h-1.5 rounded-full transition-all duration-300 
                    ${tier <= currentSpeedTier 
                      ? 'bg-cyan-400 shadow-sm shadow-cyan-400/50' 
                      : tier === currentSpeedTier + 1 
                        ? 'bg-cyan-400/30 group-hover:bg-cyan-400/50 group-hover:animate-pulse' 
                        : 'bg-white/10 group-hover:bg-white/15'
                    }
                  `}
                  style={{ 
                    transitionDelay: `${tier * 50}ms`,
                    transform: tier <= currentSpeedTier ? 'scaleY(1.1)' : 'scaleY(1)'
                  }}
                />
              ))}
            </div>
            
            <p className="mt-1 text-[10px] text-white/40 transition-colors duration-200 group-hover:text-white/50">
              {maxedSpeed ? 'Max speed reached!' : nextSpeedUpgrade?.description}
            </p>
          </div>

          {maxedSpeed ? (
            <span className="text-[10px] font-bold text-amber-400 px-2 py-1 bg-amber-500/10 rounded-full shrink-0 animate-pulse">MAX</span>
          ) : nextSpeedUpgrade ? (
            <Button
              size="sm"
              disabled={!canAffordSpeed}
              onClick={() => onBuySpeedUpgrade(nextSpeedUpgrade.tier, nextSpeedUpgrade.price)}
              className={`
                h-8 px-3 text-xs font-semibold shrink-0 
                transition-all duration-200 ease-out
                hover:scale-105 active:scale-95
                ${canAffordSpeed 
                  ? 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-md hover:shadow-lg hover:shadow-cyan-500/40' 
                  : 'bg-white/10 text-white/30'
                }
              `}
            >
              <ZenCoin size={11} className="mr-1 transition-transform duration-300 group-hover:rotate-12" />
              {nextSpeedUpgrade.price}
            </Button>
          ) : null}
        </div>
      </div>

      {/* Companion Slots with hover effects */}
      <div className="group p-3 rounded-xl bg-gradient-to-r from-purple-500/10 to-pink-500/5 border border-purple-500/20 transition-all duration-300 hover:scale-[1.01] hover:shadow-lg hover:shadow-purple-500/10 hover:border-purple-400/40 cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-purple-500/20 flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-purple-500/30">
            <ZenCrown size={22} className="text-purple-400 transition-all duration-200 group-hover:scale-105" />
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white transition-colors duration-200 group-hover:text-purple-100">Companions</span>
              <span className="text-xs font-bold text-purple-400 transition-all duration-200 group-hover:scale-105 group-hover:text-purple-300">{companionFish.length}/{maxCompanionSlots}</span>
            </div>
            
            {/* Animated progress bar */}
            <div className="mt-1.5 h-1.5 bg-black/30 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-pink-400 transition-all duration-500 ease-out shadow-sm shadow-purple-400/50"
                style={{ 
                  width: `${Math.min((maxCompanionSlots / 100) * 100, 100)}%`,
                }}
              />
            </div>
            
            <p className="mt-1 text-[10px] text-white/40 transition-colors duration-200 group-hover:text-white/50">
              {maxedSlots ? 'Max slots unlocked!' : 'Add more fish to your pond'}
            </p>
          </div>

          {maxedSlots ? (
            <span className="text-[10px] font-bold text-amber-400 px-2 py-1 bg-amber-500/10 rounded-full shrink-0 animate-pulse">MAX</span>
          ) : (
            <Button
              size="sm"
              disabled={!canAffordSlot}
              onClick={onBuyCompanionSlot}
              className={`
                h-8 px-3 text-xs font-semibold shrink-0 
                transition-all duration-200 ease-out
                hover:scale-105 active:scale-95
                ${canAffordSlot 
                  ? 'bg-purple-500 hover:bg-purple-400 text-white shadow-md hover:shadow-lg hover:shadow-purple-500/40' 
                  : 'bg-white/10 text-white/30'
                }
              `}
            >
              <ZenCoin size={11} className="mr-1 transition-transform duration-300 group-hover:rotate-12" />
              {slotPrice}
            </Button>
          )}
        </div>
      </div>

      <p className="text-[10px] text-white/30 text-center px-2 transition-colors duration-200 hover:text-white/40">
        Speed affects all fish. Slots let you add more companions.
      </p>
    </div>
  );
};
