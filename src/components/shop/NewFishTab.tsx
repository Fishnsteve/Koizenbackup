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
  const isMainFishType = (color: string) => getFishTypeFromColor(koiColor, koiColors) === getFishTypeFromColor(color, koiColors);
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
  return <div className="relative z-10 p-0 sm:p06 md:p-0 max-h-[75vh] overflow-y-auto text-white flex-col gap-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-5 sm:gap-2">
        <div className="flex items-center gap-3">
          <ZenCrown size={28} className="text-yellow-400 drop-shadow-lg" />
          <h2 className="sm:text-3xl font-extrabold tracking-wide text-white/90 select-none text-xl">
            Active Companions: {companionFish.length}/{maxCompanionSlots}
          </h2>
        </div>

        {companionFish.length > 0 && <Button onClick={onRemoveAllCompanions} variant="ghost" className="text-red-500 border border-red-500 hover:bg-red-600/20 shadow-md transition-all font-semibold flex items-center gap-2 rounded-full mx-[70px] py-0 px-[73px]">
            <Trash2 size={18} />
            <span className="text-base">Remove All</span>
          </Button>}
      </div>

      {/* Fish Grid */}
      <div className="px-0 grid grid-cols-1 sm:grid-cols-1 md:grid-cols-3 lg:grid-cols-6 xl:grid-cols-5 gap-1 md:gap-0 overflow-hidden">
        {koiColors.map(fishType => {
        const isOwned = isFishOwned(fishType.color);
        const isMain = isMainFishType(fishType.color);
        const companions = companionFish.filter(color => getFishTypeFromColor(color, koiColors) === fishType.color);
        return <div key={fishType.color} className={`relative rounded-3xl p-6 border-2 shadow-lg backdrop-blur-md transition-all duration-300
                ${isMain ? 'bg-blue-500/15 border-blue-400' : ''}
                ${!isMain && isOwned ? 'bg-emerald-400/15 border-emerald-400' : ''}
                ${!isOwned ? 'bg-white/10 border-white/20 hover:border-white/40 cursor-default' : 'cursor-pointer'}
              `} aria-label={`${fishType.name} - ${isOwned ? 'Owned' : `Price: ${fishType.price} Zen Coins`}`}>
              {/* Fish Info */}
              <div className="text-center mb-5">
                <h3 className="text-xl sm:text-2xl font-extrabold mb-1 bg-gradient-to-r from-blue-400 via-white to-blue-400 text-transparent bg-clip-text drop-shadow-md">
                  {fishType.name}
                </h3>
                <p className="text-sm sm:text-base text-white/70 italic">{fishType.personality}</p>
              </div>

              {/* Sprite Container */}
              <div className={`
                  relative h-32 rounded-xl border border-white/25 mb-5 flex items-center justify-center
                  transition-transform duration-300
                  ${isOwned ? 'hover:scale-[1.06] hover:border-white/50' : 'opacity-60'}
                  bg-gradient-to-br ${isOwned ? 'from-white/10 to-white/20' : 'from-black/20 to-black/30'}
                `} onClick={() => isOwned && handleFishSpriteClick(fishType.color)} role={isOwned ? 'button' : undefined} tabIndex={isOwned ? 0 : undefined} aria-pressed={isMain} aria-label={isOwned ? `Select ${fishType.name} as main or add companion` : `Purchase ${fishType.name} for ${fishType.price} Zen Coins`} onKeyDown={e => {
            if (e.key === 'Enter' && isOwned) {
              handleFishSpriteClick(fishType.color);
            }
          }}>
                <FishSprite color={fishType.color} size={64} x={150} y={70} angle={Math.PI / 6} />
                {isOwned && <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-transparent via-white/10 to-white/20 pointer-events-none" />}

                {/* Main fish button */}
                {isOwned && !isMain && <button onClick={e => {
              e.stopPropagation();
              onSetMainFish(fishType.color);
            }} className="absolute top-3 right-3 w-8 h-8 bg-white/30 backdrop-blur-sm border border-white/40 rounded-full flex items-center justify-center hover:scale-110 transition" title={`Set ${fishType.name} as main fish`} aria-label={`Set ${fishType.name} as main fish`} tabIndex={0}>
                    <Crown size={16} className="text-yellow-300 drop-shadow-md" />
                  </button>}

                {/* Main fish indicator */}
                {isMain && <div className="absolute top-3 right-3 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg select-none" aria-label="Currently selected main fish" title="Currently selected main fish">
                    <Crown size={16} />
                  </div>}
              </div>

              {/* Companions */}
              {isOwned && <div className="mb-6">
                  <div className="text-xs sm:text-sm text-white/60 mb-2 font-semibold">
                    Companions ({companions.length})
                  </div>
                  <div className="flex flex-wrap gap-3 justify-center min-h-[3.5rem] items-center">
                    {companions.length > 0 ? companions.map((color, idx) => <button key={`${color}-${idx}`} onClick={() => onRemoveCompanion(color)} title={`Remove ${getFishName(color)}`} className="w-14 h-14 rounded-2xl bg-white/15 border border-white/30 flex items-center justify-center hover:ring-2 hover:ring-red-500 hover:scale-110 transition duration-200 relative overflow-hidden group" aria-label={`Remove companion ${getFishName(color)}`} tabIndex={0}>
                          <FishSprite color={color} size={40} x={50} y={50} angle={Math.PI} />
                          <div className="absolute inset-0 bg-red-600/25 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl" />
                        </button>) : <span className="text-xs sm:text-sm text-white/40 italic select-none">No companions</span>}
                  </div>
                </div>}

              {/* Action buttons */}
              {!isOwned ? <Button onClick={() => onColorPurchase(fishType.color, fishType.price)} disabled={currency < fishType.price} className="w-full h-12 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-white font-extrabold rounded-2xl shadow-lg transition" aria-label={`Purchase ${fishType.name} for ${fishType.price} Zen Coins`}>
                  <ZenCoin size={20} />
                  <span className="ml-2 text-lg">{fishType.price === 0 ? 'Free' : fishType.price.toLocaleString()}</span>
                </Button> : companionFish.length < maxCompanionSlots ? <Button onClick={() => onAddCompanion(fishType.color)} variant="ghost" className="w-full mt-3 border border-blue-300 text-blue-400 hover:bg-blue-600/20 font-semibold transition" aria-label={`Add ${fishType.name} as companion`}>
                  Add Companion
                </Button> : null}
            </div>;
      })}
      </div>
    </div>;
};