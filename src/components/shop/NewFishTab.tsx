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
    <div className="relative z-10 px-2 sm:px-3 py-2 text-white flex flex-col gap-3 h-full overflow-hidden">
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

      {/* Fish Grid */}
      <div className="grid gap-2 sm:gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 overflow-hidden auto-rows-[minmax(0,_1fr)]">
        {koiColors.map(fishType => {
          const isOwned = isFishOwned(fishType.color);
          const isMain = isMainFishType(fishType.color);
          const companions = companionFish.filter(
            color => getFishTypeFromColor(color, koiColors) === fishType.color
          );

          return (
            <div
              key={fishType.color}
              className={`relative rounded-xl p-2 transition-all duration-300 flex flex-col bg-white/0 h-[180px] sm:h-[200px] overflow-hidden`}
              aria-label={`${fishType.name} - ${
                isOwned ? 'Owned' : `Price: ${fishType.price} Zen Coins`
              }`}
            >
              {/* Fish Info */}
              <div className="text-center mb-1">
                <h3 className="text-sm sm:text-base font-bold text-white/95 truncate">
                  {fishType.name}
                </h3>
                <p className="text-[10px] sm:text-xs text-white/60 leading-snug line-clamp-1">
                  {fishType.personality}
                </p>
              </div>

              {/* Sprite Container - tiny, borderless */}
              <div
                className={`relative h-16 sm:h-20 w-full mb-1 flex items-center justify-center rounded-md`} 
                onClick={() => isOwned && handleFishSpriteClick(fishType.color)}
                role={isOwned ? 'button' : undefined}
                tabIndex={isOwned ? 0 : undefined}
                aria-pressed={isMain}
              >
                <div className="scale-75 sm:scale-90">
                  <FishSprite
                    color={fishType.color}
                    size={36}
                    x={60}
                    y={40}
                    angle={Math.PI / 6}
                  />
                </div>

                {/* Main fish button */}
                {isOwned && !isMain && (
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      onSetMainFish(fishType.color);
                    }}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:scale-110 transition"
                    title={`Set ${fishType.name} as main fish`}
                    aria-label={`Set ${fishType.name} as main fish`}
                  >
                    <Crown size={12} className="text-yellow-300 drop-shadow" />
                  </button>
                )}

                {/* Main fish indicator */}
                {isMain && (
                  <div
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center shadow select-none"
                    aria-label="Currently selected main fish"
                    title="Currently selected main fish"
                  >
                    <Crown size={12} />
                  </div>
                )}
              </div>

              {/* Companions tiny avatars (fixed height area) */}
              {isOwned && (
                <div className="mb-1">
                  <div className="text-[10px] font-semibold text-white/60 mb-1 text-center truncate">
                    Companions ({companions.length})
                  </div>
                  <div className="flex flex-wrap gap-1 justify-center items-center h-[24px] overflow-hidden">
                    {companions.slice(0, 6).map((color, idx) => (
                      <button
                        key={`${color}-${idx}`}
                        onClick={() => onRemoveCompanion(color)}
                        title={`Remove ${getFishName(color)}`}
                        className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center hover:ring-1 hover:ring-red-500 hover:scale-110 transition duration-150"
                        aria-label={`Remove companion ${getFishName(color)}`}
                      >
                        <FishSprite
                          color={color}
                          size={18}
                          x={22}
                          y={22}
                          angle={Math.PI}
                        />
                      </button>
                    ))}
                    {companions.length > 6 && (
                      <span className="text-[10px] text-white/60 ml-1">+{companions.length - 6}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="mt-auto">
                {!isOwned ? (
                  <Button
                    onClick={() =>
                      onColorPurchase(fishType.color, fishType.price)
                    }
                    disabled={currency < fishType.price}
                    className="w-full h-7 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white font-bold rounded-md transition text-[11px]"
                  >
                    <ZenCoin size={12} />
                    <span className="ml-1 text-[11px]">
                      {fishType.price === 0
                        ? 'Free'
                        : fishType.price.toLocaleString()}
                    </span>
                  </Button>
                ) : companionFish.length < maxCompanionSlots ? (
                  <Button
                    onClick={() => onAddCompanion(fishType.color)}
                    variant="ghost"
                    className="w-full h-7 mt-1 text-blue-300 hover:text-blue-200 hover:bg-blue-600/10 font-medium rounded-md transition text-[11px]"
                  >
                    Add Companion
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
