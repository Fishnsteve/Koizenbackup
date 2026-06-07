import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ZenCoin } from '../icons/ZenIcons';
import { collectibles } from './data';
interface CollectiblesTabProps {
  currency: number;
  ownedCollectibles: string[];
  isDecorationActive: (id: string) => boolean;
  onCollectiblePurchase: (collectibleId: string, price: number) => void;
  onToggleDecoration: (collectibleId: string) => void;
}
export const CollectiblesTab = ({
  currency,
  ownedCollectibles,
  isDecorationActive,
  onCollectiblePurchase,
  onToggleDecoration
}: CollectiblesTabProps) => {
  return <div className="space-y-4">
      <div className="grid grid-cols-3 sm:grid-cols-3 xl:grid-cols-8 gap-0 py-10 px-0">
        {collectibles.map(collectible => {
        const Icon = collectible.icon;
        const isOwned = ownedCollectibles?.includes(collectible.id) || false;
        const isActive = isDecorationActive(collectible.id);
        return <TooltipProvider key={collectible.id}>
              <Card className={`
                  relative p-4 rounded-2xl backdrop-blur-md border transition-all duration-300
                  ${isActive ? 'bg-blue-300/10 border-blue-300 ring-2 ring-blue-400 shadow-blue-500/30 shadow-lg' : isOwned ? 'bg-green-300/10 border-green-200 ring-2 ring-green-300 shadow-green-500/20 shadow-md' : 'bg-white/10 border-white/10 hover:shadow-xl'}
                `}>
                <div className="space-y-4 text-center">
                  <div className={`
                      w-14 h-14 mx-auto rounded-xl flex items-center justify-center shadow-inner
                      ${isActive ? 'bg-gradient-to-br from-blue-100/50 to-blue-300/30' : isOwned ? 'bg-gradient-to-br from-green-100/40 to-green-300/30' : 'bg-gradient-to-br from-slate-100/20 to-slate-200/10'}
                    `}>
                    <Icon size={26} className={`${collectible.color} drop-shadow`} />
                  </div>

                  <div className="space-y-1 px-1">
                    <h4 className="text-sm font-semibold text-white drop-shadow">{collectible.name}</h4>
                    <p className="text-xs text-white/70 leading-tight line-clamp-3">{collectible.description}</p>

                    <div className="flex items-center justify-center gap-1 text-amber-300 font-bold text-sm bg-amber-400/10 border border-amber-300/20 rounded-lg px-2 py-1 backdrop-blur-sm shadow-sm">
                      <ZenCoin size={14} />
                      <span>{collectible.price}</span>
                    </div>

                    <div>
                      {!isOwned ? <Button size="sm" onClick={() => onCollectiblePurchase(collectible.id, collectible.price)} disabled={currency < collectible.price} className="w-full h-9 rounded-lg text-sm font-bold bg-gradient-to-r from-teal-500 to-blue-500 hover:from-blue-600 hover:to-teal-600 text-white shadow transition-all duration-200 hover:scale-105 active:scale-95">
                          Buy
                        </Button> : <Button size="sm" onClick={() => onToggleDecoration(collectible.id)} variant={isActive ? "default" : "outline"} className={`w-full h-9 rounded-lg font-bold text-sm transition-all duration-200 hover:scale-105 ${isActive ? 'bg-blue-600 text-white hover:bg-blue-700 shadow' : 'border-white/30 text-white hover:bg-white/10'}`}>
                          {isActive ? 'Active' : 'Enable'}
                        </Button>}
                    </div>
                  </div>
                </div>
              </Card>
            </TooltipProvider>;
      })}
      </div>
    </div>;
};