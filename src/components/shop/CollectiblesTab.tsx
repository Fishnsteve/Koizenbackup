import { Button } from '@/components/ui/button';
import { ZenCoin } from '../icons/ZenIcons';
import { collectibles } from './data';
import { Check, Sparkles, Waves, Trees, Fish, Flower2, Mountain } from 'lucide-react';

interface CollectiblesTabProps {
  currency: number;
  ownedCollectibles: string[];
  isDecorationActive: (id: string) => boolean;
  onCollectiblePurchase: (collectibleId: string, price: number) => void;
  onToggleDecoration: (collectibleId: string) => void;
}

const categoryStyles: Record<string, { icon: React.ElementType; color: string }> = {
  orbs: { icon: Sparkles, color: 'text-amber-400' },
  surface: { icon: Flower2, color: 'text-green-400' },
  effects: { icon: Sparkles, color: 'text-cyan-400' },
  background: { icon: Mountain, color: 'text-indigo-400' },
  fish: { icon: Fish, color: 'text-orange-400' },
  water: { icon: Waves, color: 'text-blue-400' },
  plants: { icon: Trees, color: 'text-purple-400' },
};

const categories = [
  { id: 'orbs', label: 'Orbs' },
  { id: 'surface', label: 'Surface' },
  { id: 'effects', label: 'Effects' },
  { id: 'background', label: 'Scenery' },
  { id: 'fish', label: 'Friends' },
  { id: 'water', label: 'Water' },
  { id: 'plants', label: 'Garden' },
];

export const CollectiblesTab = ({
  currency,
  ownedCollectibles,
  isDecorationActive,
  onCollectiblePurchase,
  onToggleDecoration
}: CollectiblesTabProps) => {
  return (
    <div className="space-y-4">
      {categories.map(category => {
        const categoryItems = collectibles.filter(c => c.category === category.id);
        if (categoryItems.length === 0) return null;

        const style = categoryStyles[category.id] || categoryStyles.orbs;
        const CategoryIcon = style.icon;

        return (
          <div key={category.id} className="space-y-2">
            {/* Category header with hover effect */}
            <div className="group flex items-center gap-1.5 px-1 cursor-default">
              <CategoryIcon size={12} className={`${style.color} transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6`} />
              <span className="text-[11px] font-semibold text-white/70 uppercase tracking-wider transition-all duration-200 group-hover:text-white/90 group-hover:tracking-[0.15em]">
                {category.label}
              </span>
            </div>

            {/* Items with micro-interactions */}
            <div className="space-y-1.5">
              {categoryItems.map(collectible => {
                const Icon = collectible.icon;
                const isOwned = ownedCollectibles?.includes(collectible.id) || collectible.price === 0;
                const isActive = isDecorationActive(collectible.id);
                const canAfford = currency >= collectible.price;

                return (
                  <div
                    key={collectible.id}
                    className={`
                      group relative flex items-center gap-3 p-2.5 rounded-lg 
                      transition-all duration-200 ease-out cursor-pointer
                      hover:scale-[1.01] active:scale-[0.99]
                      ${isActive 
                        ? 'bg-emerald-500/15 ring-1 ring-emerald-400/30 shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20' 
                        : isOwned 
                          ? 'bg-white/5 hover:bg-white/8 hover:shadow-md' 
                          : 'bg-black/20 hover:bg-black/25 hover:shadow-md'}
                    `}
                  >
                    {/* Icon with bounce on hover */}
                    <div className={`
                      relative w-9 h-9 rounded-lg flex items-center justify-center shrink-0
                      transition-all duration-200 ease-out
                      group-hover:scale-110 group-hover:rotate-3
                      ${isActive ? 'bg-emerald-500/20 shadow-inner' : 'bg-white/10 group-hover:bg-white/15'}
                    `}>
                      <Icon size={18} className={`${collectible.color} transition-all duration-200 group-hover:scale-105 drop-shadow-sm`} />
                      {isActive && (
                        <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full flex items-center justify-center shadow-md animate-scale-in">
                          <Check size={8} className="text-white" />
                        </div>
                      )}
                    </div>

                    {/* Content with subtle text transitions */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-white truncate transition-colors duration-200 group-hover:text-white">
                        {collectible.name}
                      </h4>
                      <p className="text-[10px] text-white/40 truncate transition-colors duration-200 group-hover:text-white/50">
                        {collectible.description}
                      </p>
                    </div>

                    {/* Action buttons with hover effects */}
                    {!isOwned ? (
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          onCollectiblePurchase(collectible.id, collectible.price);
                        }}
                        disabled={!canAfford}
                        size="sm"
                        className={`
                          h-7 px-2.5 text-[10px] font-semibold shrink-0 
                          transition-all duration-200 ease-out
                          hover:scale-105 active:scale-95
                          ${canAfford 
                            ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-md hover:shadow-lg hover:shadow-amber-500/30' 
                            : 'bg-white/10 text-white/30'
                          }
                        `}
                      >
                        <ZenCoin size={10} className="mr-1 transition-transform duration-300 hover:rotate-12" />
                        {collectible.price}
                      </Button>
                    ) : (
                      <Button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleDecoration(collectible.id);
                        }}
                        size="sm"
                        className={`
                          h-7 w-14 text-[10px] font-semibold shrink-0 
                          transition-all duration-200 ease-out
                          hover:scale-105 active:scale-95
                          ${isActive
                            ? 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-md hover:shadow-lg hover:shadow-emerald-500/30'
                            : 'bg-white/10 hover:bg-white/15 text-white/60 hover:text-white/80'
                          }
                        `}
                      >
                        {isActive ? 'ON' : 'OFF'}
                      </Button>
                    )}
                    
                    {/* Hover shimmer effect */}
                    <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none translate-x-[-100%] group-hover:translate-x-[100%] group-hover:transition-transform group-hover:duration-700" />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
