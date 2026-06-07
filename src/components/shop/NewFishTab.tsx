import { Button } from '@/components/ui/button';
import FishSprite from '../FishSprite';
import { ZenCrown, ZenCoin } from '../icons/ZenIcons';
import { Crown, Trash2 } from 'lucide-react';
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
  ownedFish,
  isFishOwned,
  onColorPurchase,
  onSetMainFish,
  onAddCompanion,
  onRemoveCompanion,
  onRemoveAllCompanions
}: NewFishTabProps) => {
  const isMainFishType = (color: string) =>
    getFishTypeFromColor(koiColor, koiColors) ===
    getFishTypeFromColor(color, koiColors);

  const getFishName = (color: string) => {
    const baseType = getFishTypeFromColor(color, koiColors);
    const baseFish = koiColors.find(koi => koi.color === baseType);
    return baseFish?.name || 'Unknown Fish';
  };

  const handleFishSpriteClick = (baseColor: string) => {
    if (!isFishOwned(baseColor)) return;
    if (!koiColor) {
      onSetMainFish(baseColor);
    } else if (companionFish.length < maxCompanionSlots) {
      onAddCompanion(baseColor);
    }
  };

  return (
    <div className="relative z-10 px-2 sm:px-3 py-2 text-white flex flex-col gap-2 h-full overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ZenCrown size={22} className="text-yellow-400 drop-shadow" />
          <h2 className="text-base sm:text-lg font-extrabold tracking-wide text-white/90 select-none">
            Companions: {companionFish.length}/{maxCompanionSlots}
          </h2>
        </div>

        {companionFish.length > 0 && (
          <Button
            onClick={onRemoveAllCompanions}
            variant="ghost"
            className="text-red-400 hover:text-red-300 hover:bg-red-600/10 font-semibold flex items-center gap-1 rounded-full px-3 py-1 h-8"
          >
            <Trash2 size={14} />
            <span className="text-xs">Remove All</span>
          </Button>
        )}
      </div>

      {/* Fish Grid - Compact for all 7 fish categories */}
      <div className="grid gap-1 sm:gap-1.5 grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-7 overflow-y-auto max-h-[60vh] pr-1">
        {koiColors.map(fishType => {
          const isOwned = isFishOwned(fishType.color);
          const isMain = isMainFishType(fishType.color);
          const companions = companionFish.filter(
            color => getFishTypeFromColor(color, koiColors) === fishType.color
          );

          return (
            <div
              key={fishType.color}
              className={`relative rounded-lg p-1 sm:p-1.5 transition-all duration-300 flex flex-col bg-white/5 hover:bg-white/10`}
              aria-label={`${fishType.name} - ${
                isOwned ? 'Owned' : `Price: ${fishType.price} Zen Coins`
              }`}
            >
              {/* Fish Info - More compact */}
              <div className="text-center mb-1">
                <h3 className="text-[10px] sm:text-xs font-bold mb-0 text-white/95 truncate">
                  {fishType.name}
                </h3>
                {/* Companion count indicator */}
                {isOwned && (
                  <div className="text-[8px] text-blue-300 font-medium">
                    {companions.length} companion{companions.length !== 1 ? 's' : ''}
                  </div>
                )}
              </div>

              {/* Sprite Container - very compact */}
              <div
                className={`relative h-8 sm:h-10 w-full mb-1 flex items-center justify-center rounded-md`} 
                onClick={() => isOwned && handleFishSpriteClick(fishType.color)}
                role={isOwned ? 'button' : undefined}
                tabIndex={isOwned ? 0 : undefined}
                aria-pressed={isMain}
              >
                <div className="scale-50 sm:scale-60">
                  <FishSprite
                    color={fishType.color}
                    size={24}
                    x={40}
                    y={24}
                    angle={Math.PI / 6}
                  />
                </div>

                {/* Main fish button - smaller */}
                {isOwned && !isMain && (
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onSetMainFish(fishType.color);
                    }}
                    className="absolute top-0.5 right-0.5 w-4 h-4 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:scale-110 transition"
                    title={`Set ${fishType.name} as main fish`}
                    aria-label={`Set ${fishType.name} as main fish`}
                  >
                    <Crown size={8} className="text-yellow-300 drop-shadow" />
                  </button>
                )}

                {/* Main fish indicator - smaller */}
                {isMain && (
                  <div
                    className="absolute top-0.5 right-0.5 w-4 h-4 bg-blue-600 text-white rounded-full flex items-center justify-center shadow select-none"
                    aria-label="Currently selected main fish"
                    title="Currently selected main fish"
                  >
                    <Crown size={8} />
                  </div>
                )}
              </div>

              {/* Simplified companions section */}
              {isOwned && companions.length > 0 && (
                <div className="mb-1">
                  <div className="flex flex-wrap gap-0.5 justify-center items-center">
                    {companions.slice(0, 2).map((color, idx) => (
                      <button
                        key={`${color}-${idx}`}
                        onClick={() => onRemoveCompanion(color)}
                        title={`Remove companion`}
                        className="w-3 h-3 rounded bg-red-500/20 hover:bg-red-500/40 transition text-[8px] text-red-300"
                        aria-label={`Remove companion`}
                      >
                        ×
                      </button>
                    ))}
                    {companions.length > 2 && (
                      <span className="text-[8px] text-white/60">+{companions.length - 2}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Action buttons - More compact */}
              <div className="h-6 flex items-center">
                {!isOwned ? (
                  <Button
                    onClick={() =>
                      onColorPurchase(fishType.color, fishType.price)
                    }
                    disabled={currency < fishType.price}
                    className="w-full h-5 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white font-bold rounded transition text-[8px] px-1"
                  >
                    <ZenCoin size={8} />
                    <span className="ml-0.5 text-[8px]">
                      {fishType.price === 0
                        ? 'Free'
                        : fishType.price.toLocaleString()}
                    </span>
                  </Button>
                ) : companionFish.length < maxCompanionSlots ? (
                  <Button
                    onClick={() => onAddCompanion(fishType.color)}
                    variant="ghost"
                    className="w-full h-5 text-blue-300 hover:text-blue-200 hover:bg-blue-600/10 font-medium rounded transition text-[8px] px-1"
                  >
                    + Companion
                  </Button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
