import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ZenCoin } from '../icons/ZenIcons';
import { powerUpItems } from './data';
interface PowerUpsTabProps {
  currency: number;
  powerUps: Record<string, number>;
  onPowerUpPurchase: (powerUpId: string, price: number) => void;
}
export const PowerUpsTab = ({
  currency,
  powerUps,
  onPowerUpPurchase
}: PowerUpsTabProps) => {
  return <div className="space-y-4">
      <div className="grid grid-cols-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 py-[25px]">
        {powerUpItems.map(powerUp => {
        const Icon = powerUp.icon;
        const owned = powerUps[powerUp.id] || 0;
        return <Card key={powerUp.id} className="relative overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 shadow-xl hover:shadow-2xl transition-all duration-300 p-4 group py-[19px] rounded-3xl">
              {/* Glow border on hover */}
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              <div className="flex items-center justify-between gap-4">
                {/* Icon + Info */}
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-slate-50/30 to-slate-100/20 flex items-center justify-center shadow-inner border border-white/20">
                    <Icon size={28} className={`${powerUp.color} drop-shadow`} />
                  </div>

                  <div className="flex flex-col gap-1">
                    <h4 className="text-base font-semibold text-white drop-shadow-sm">{powerUp.name}</h4>

                    <div className="flex items-center gap-2 bg-white/10 px-3 py-1 rounded-lg backdrop-blur-sm shadow-sm border border-white/10">
                      <ZenCoin size={14} className="text-amber-400" />
                      <span className="text-sm font-bold text-amber-300">{powerUp.price}</span>
                    </div>

                    {owned > 0 && <Badge variant="secondary" className="text-xs px-2 py-1 rounded-md bg-white/20 text-white backdrop-blur-md">
                        ×{owned}
                      </Badge>}
                  </div>
                </div>

                {/* Purchase button */}
                <Button size="sm" disabled={currency < powerUp.price} onClick={() => onPowerUpPurchase(powerUp.id, powerUp.price)} className="h-10 px-5 rounded-lg font-bold text-white bg-gradient-to-r from-teal-500 to-blue-500 hover:from-blue-600 hover:to-teal-600 transition-all duration-200 shadow hover:shadow-lg active:scale-95">
                  Buy
                </Button>
              </div>
            </Card>;
      })}
      </div>
    </div>;
};