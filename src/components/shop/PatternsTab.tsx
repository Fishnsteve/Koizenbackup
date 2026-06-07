import { Button } from '@/components/ui/button';
import { ZenCoin } from '../icons/ZenIcons';
import { fishPatterns, getRarityColor, glowUpgrade } from './fishPatterns';
import { Sparkles, Power, Check } from 'lucide-react';

interface PatternsTabProps {
  currency: number;
  ownedPatterns: string[];
  equippedPattern: string;
  koiColor: string;
  hasGlowUpgrade: boolean;
  isGlowActive: boolean;
  onBuyPattern: (patternId: string, price: number) => void;
  onEquipPattern: (patternId: string) => void;
  onBuyGlow: (price: number) => void;
  onToggleGlow: () => void;
}

export const PatternsTab = ({
  currency,
  ownedPatterns,
  equippedPattern,
  hasGlowUpgrade,
  isGlowActive,
  onBuyPattern,
  onEquipPattern,
  onBuyGlow,
  onToggleGlow
}: PatternsTabProps) => {
  return (
    <div className="space-y-3">
      {/* Glow Upgrade - Compact with hover effects */}
      <div className={`
        group flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 cursor-pointer
        hover:scale-[1.01] hover:shadow-lg
        ${hasGlowUpgrade && isGlowActive 
          ? 'bg-gradient-to-r from-cyan-500/15 to-purple-500/15 border-cyan-500/30 hover:border-cyan-400/50 hover:shadow-cyan-500/20' 
          : hasGlowUpgrade 
            ? 'bg-white/5 border-white/10 hover:bg-white/8 hover:border-white/20' 
            : 'bg-black/20 border-white/5 hover:bg-black/30 hover:border-white/10'
        }
      `}>
        <div className={`
          w-10 h-10 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300
          group-hover:scale-110 group-hover:rotate-3
          ${hasGlowUpgrade && isGlowActive 
            ? 'bg-gradient-to-br from-cyan-400 to-purple-500 shadow-lg shadow-cyan-500/30' 
            : 'bg-white/10 group-hover:bg-white/15'
          }
        `}>
          <Sparkles size={18} className={`text-white transition-transform duration-300 ${hasGlowUpgrade && isGlowActive ? 'animate-pulse' : 'group-hover:scale-110'}`} />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-semibold text-white">{glowUpgrade.name}</span>
            <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${getRarityColor(glowUpgrade.rarity)} bg-purple-500/20 transition-transform duration-200 group-hover:scale-105`}>
              {glowUpgrade.rarity}
            </span>
          </div>
          <p className="text-[11px] text-white/50 truncate">{glowUpgrade.description}</p>
        </div>

        {hasGlowUpgrade ? (
          <Button
            size="sm"
            onClick={onToggleGlow}
            className={`h-8 px-3 text-xs font-semibold transition-all duration-200 hover:scale-105 active:scale-95 ${isGlowActive 
              ? 'bg-cyan-500 hover:bg-cyan-400 text-black shadow-md shadow-cyan-500/30' 
              : 'bg-white/10 hover:bg-white/15 text-white/70'
            }`}
          >
            <Power size={12} className={`mr-1 transition-transform duration-200 ${isGlowActive ? 'rotate-0' : 'rotate-180'}`} />
            {isGlowActive ? 'ON' : 'OFF'}
          </Button>
        ) : (
          <Button
            size="sm"
            disabled={currency < glowUpgrade.price}
            onClick={() => onBuyGlow(glowUpgrade.price)}
            className={`h-8 px-3 text-xs font-semibold transition-all duration-200 hover:scale-105 active:scale-95 ${currency >= glowUpgrade.price 
              ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white hover:shadow-lg hover:shadow-purple-500/30' 
              : 'bg-white/10 text-white/30'
            }`}
          >
            <ZenCoin size={11} className="mr-1" />
            {glowUpgrade.price}
          </Button>
        )}
      </div>

      {/* Pattern Grid - Compact 3 columns with micro-interactions */}
      <div className="grid grid-cols-3 gap-2">
        {fishPatterns.map((pattern) => {
          const Icon = pattern.icon;
          const isOwned = ownedPatterns.includes(pattern.id);
          const isEquipped = equippedPattern === pattern.id;
          const canAfford = currency >= pattern.price;

          return (
            <button
              key={pattern.id}
              onClick={() => {
                if (isEquipped) return;
                if (isOwned) onEquipPattern(pattern.id);
                else if (canAfford) onBuyPattern(pattern.id, pattern.price);
              }}
              disabled={!isOwned && !canAfford}
              className={`
                group relative p-2.5 rounded-xl flex flex-col items-center gap-1.5 
                transition-all duration-200 ease-out
                hover:scale-[1.03] active:scale-[0.98]
                ${isEquipped 
                  ? 'bg-purple-500/20 ring-1 ring-purple-400/50 shadow-md shadow-purple-500/20' 
                  : isOwned 
                    ? 'bg-white/5 hover:bg-white/10 hover:shadow-md' 
                    : canAfford 
                      ? 'bg-black/20 hover:bg-black/30 hover:shadow-md hover:shadow-amber-500/10' 
                      : 'bg-black/10 opacity-50 cursor-not-allowed'
                }
              `}
            >
              {/* Equipped badge with bounce animation */}
              {isEquipped && (
                <div className="absolute top-1 right-1 w-4 h-4 bg-purple-500 rounded-full flex items-center justify-center animate-scale-in shadow-md">
                  <Check size={10} className="text-white" />
                </div>
              )}
              
              {/* Icon container with hover effects */}
              <div className={`
                w-8 h-8 rounded-lg flex items-center justify-center 
                transition-all duration-200 ease-out
                group-hover:scale-110 group-hover:rotate-2
                ${isEquipped ? 'bg-purple-500/30' : 'bg-white/10 group-hover:bg-white/15'}
              `}>
                <Icon size={16} className={`${pattern.color} transition-transform duration-200 group-hover:scale-105`} />
              </div>
              
              <span className="text-[10px] font-medium text-white text-center leading-tight truncate w-full transition-colors duration-200 group-hover:text-white">
                {pattern.name}
              </span>
              
              {!isOwned && (
                <div className="flex items-center gap-0.5 text-[9px] text-amber-400 transition-all duration-200 group-hover:scale-105 group-hover:text-amber-300">
                  <ZenCoin size={9} className="transition-transform duration-300 group-hover:rotate-12" />
                  {pattern.price}
                </div>
              )}
              
              <span className={`text-[8px] uppercase font-medium transition-all duration-200 group-hover:tracking-wider ${getRarityColor(pattern.rarity)}`}>
                {pattern.rarity}
              </span>
              
              {/* Hover glow effect */}
              <div className={`
                absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 pointer-events-none
                ${isOwned ? 'group-hover:opacity-100 bg-gradient-to-t from-purple-500/10 to-transparent' : 'group-hover:opacity-100 bg-gradient-to-t from-amber-500/10 to-transparent'}
              `} />
            </button>
          );
        })}
      </div>
    </div>
  );
};
