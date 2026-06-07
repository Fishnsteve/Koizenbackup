import { useState } from 'react';
import { Button } from '@/components/ui/button';
import FishSprite from '../FishSprite';
import { ZenCrown, ZenCoin } from '../icons/ZenIcons';
import { Crown, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { koiColors } from './data';
import { getFishTypeFromColor } from './utils';

interface NewFishTabProps {
  currency: number;
  koiColor: string;
  companionFish: string[];
  maxCompanionSlots: number;
  ownedFish: string[];
  isFishOwned: (color: string) => boolean;
  onColorPurchase: (color: string, price: number) => void;
  onSetMainFish: (color: string) => void;
  onAddCompanion: (color: string) => void;
  onRemoveCompanion: (color: string) => void;
  onRemoveAllCompanions: () => void;
}

export const NewFishTab = ({
  currency,
  koiColor,
  companionFish,
  maxCompanionSlots,
  isFishOwned,
  onColorPurchase,
  onSetMainFish,
  onAddCompanion,
  onRemoveCompanion,
  onRemoveAllCompanions
}: NewFishTabProps) => {
  const [index, setIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [direction, setDirection] = useState<'left' | 'right'>('right');
  
  const currentFish = koiColors[index];
  const isMain = getFishTypeFromColor(koiColor, koiColors) === currentFish.color;
  const isOwned = isFishOwned(currentFish.color);
  const companions = companionFish.filter(color => getFishTypeFromColor(color, koiColors) === currentFish.color);
  
  const handlePrev = () => {
    if (isAnimating) return;
    setDirection('left');
    setIsAnimating(true);
    setTimeout(() => {
      setIndex(i => (i - 1 + koiColors.length) % koiColors.length);
      setIsAnimating(false);
    }, 150);
  };
  
  const handleNext = () => {
    if (isAnimating) return;
    setDirection('right');
    setIsAnimating(true);
    setTimeout(() => {
      setIndex(i => (i + 1) % koiColors.length);
      setIsAnimating(false);
    }, 150);
  };

  return (
    <div className="relative flex flex-col h-full text-white">
      {/* Header with hover effects */}
      <div className="flex items-center justify-between w-full px-2 py-2">
        <div className="group flex items-center gap-2 cursor-default">
          <ZenCrown size={20} className="text-yellow-400 drop-shadow transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6" />
          <h2 className="text-sm font-bold text-white/90 transition-colors duration-200 group-hover:text-white">
            {companionFish.length}/{maxCompanionSlots} Companions
          </h2>
        </div>
        {companionFish.length > 0 && (
          <Button 
            onClick={onRemoveAllCompanions} 
            variant="ghost" 
            className="text-red-400 hover:bg-red-600/20 hover:text-red-300 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <Trash2 size={12} className="transition-transform duration-200 hover:rotate-12" />
            Clear
          </Button>
        )}
      </div>

      {/* Carousel with animations */}
      <div className="flex items-center justify-center relative flex-1 min-h-0">
        {/* Prev button */}
        <button 
          onClick={handlePrev} 
          className="absolute left-0 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all duration-200 hover:scale-110 active:scale-95 hover:shadow-lg z-10"
        >
          <ChevronLeft size={18} className="transition-transform duration-200 hover:-translate-x-0.5" />
        </button>

        {/* Current Fish Display with slide animation */}
        <div 
          className={`
            flex flex-col items-center gap-2 w-full 
            transition-all duration-150 ease-out
            ${isAnimating 
              ? direction === 'right' 
                ? 'opacity-0 translate-x-4' 
                : 'opacity-0 -translate-x-4'
              : 'opacity-100 translate-x-0'
            }
          `}
        >
          {/* Sprite with hover effects */}
          <div 
            onClick={() => isOwned && onAddCompanion(currentFish.color)} 
            className={`
              group relative flex items-center justify-center w-28 h-28 sm:w-36 sm:h-36 rounded-full 
              transition-all duration-300 ease-out
              ${!isOwned 
                ? 'opacity-40 grayscale' 
                : 'cursor-pointer hover:scale-110 hover:shadow-xl hover:shadow-white/10'
              }
            `}
          >
            {/* Glow effect on hover for owned fish */}
            {isOwned && (
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            )}
            
            <FishSprite color={currentFish.color} size={50} x={80} y={80} angle={Math.PI / 6} />

            {/* Main badge with pulse */}
            {isMain && (
              <div className="absolute top-1 right-1 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center shadow-md animate-pulse">
                <Crown size={12} className="text-white" />
              </div>
            )}
            
            {/* Set main button with hover */}
            {isOwned && !isMain && (
              <button 
                onClick={e => {
                  e.stopPropagation();
                  onSetMainFish(currentFish.color);
                }} 
                className="absolute top-1 right-1 w-6 h-6 bg-white/30 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-125 hover:bg-yellow-400/50 hover:shadow-lg"
              >
                <Crown size={12} className="text-yellow-300 transition-transform duration-200 hover:rotate-12" />
              </button>
            )}
            
            {/* Click hint for owned */}
            {isOwned && (
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[9px] text-white/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                Click to add
              </div>
            )}
          </div>

          {/* Info with subtle animations */}
          <div className="text-center transition-all duration-200">
            <h3 className="text-base font-bold transition-transform duration-200 hover:scale-105">{currentFish.name}</h3>
            <p className="text-xs text-white/50 italic">{currentFish.personality}</p>
          </div>

          {/* Companions as bubble row with hover effects */}
          {isOwned && (
            <div className="flex gap-1.5 overflow-x-auto px-2 py-1 w-full justify-center scrollbar-none">
              {companions.length > 0 ? companions.map((color, idx) => (
                <button 
                  key={`${color}-${idx}`} 
                  onClick={() => onRemoveCompanion(color)} 
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-all duration-200 hover:scale-110 hover:ring-2 hover:ring-red-400 hover:bg-red-500/20 relative overflow-hidden group"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <FishSprite color={color} size={20} x={30} y={30} angle={Math.PI} />
                  <div className="absolute inset-0 bg-red-600/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <span className="text-[8px] text-white font-bold">✕</span>
                  </div>
                </button>
              )) : (
                <span className="text-[10px] text-white/40 italic animate-pulse">Tap fish to add as companion</span>
              )}
            </div>
          )}

          {/* Action Button with enhanced effects */}
          {!isOwned && (
            <Button 
              onClick={() => onColorPurchase(currentFish.color, currentFish.price)} 
              disabled={currency < currentFish.price} 
              className={`
                mt-1 w-32 h-9 rounded-full text-sm font-semibold
                transition-all duration-200 ease-out
                hover:scale-105 active:scale-95
                ${currency >= currentFish.price 
                  ? 'bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-300 hover:to-orange-300 text-white shadow-lg hover:shadow-xl hover:shadow-amber-500/30' 
                  : 'bg-white/10 text-white/40'
                }
              `}
            >
              <ZenCoin size={14} className="transition-transform duration-300 group-hover:rotate-12" />
              <span className="ml-1">
                {currentFish.price === 0 ? 'Free' : currentFish.price.toLocaleString()}
              </span>
            </Button>
          )}
        </div>

        {/* Next button */}
        <button 
          onClick={handleNext} 
          className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all duration-200 hover:scale-110 active:scale-95 hover:shadow-lg z-10"
        >
          <ChevronRight size={18} className="transition-transform duration-200 hover:translate-x-0.5" />
        </button>
      </div>
      
      {/* Pagination dots */}
      <div className="flex justify-center gap-1 py-2">
        {koiColors.map((_, i) => (
          <button
            key={i}
            onClick={() => {
              setDirection(i > index ? 'right' : 'left');
              setIsAnimating(true);
              setTimeout(() => {
                setIndex(i);
                setIsAnimating(false);
              }, 150);
            }}
            className={`
              w-1.5 h-1.5 rounded-full transition-all duration-200
              ${i === index 
                ? 'bg-white w-4' 
                : 'bg-white/30 hover:bg-white/50 hover:scale-125'
              }
            `}
          />
        ))}
      </div>
    </div>
  );
};
