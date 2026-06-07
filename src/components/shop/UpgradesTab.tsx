import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ZenCrown, ZenCoin } from '../icons/ZenIcons';
import { SparkleParticles } from '@/components/SparkleParticles'; // ✅ Reusable floating sparkle component

interface UpgradesTabProps {
  currency: number;
  companionFish: string[];
  maxCompanionSlots: number;
  getCompanionSlotPrice: () => number;
  onBuyCompanionSlot: () => void;
}
export const UpgradesTab = ({
  currency,
  companionFish,
  maxCompanionSlots,
  getCompanionSlotPrice,
  onBuyCompanionSlot
}: UpgradesTabProps) => {
  return <div className="relative p-0">
      {/* Floating sparkles behind */}
      <SparkleParticles className="absolute inset-0 z-0 opacity-20 pointer-events-none" />

      <div className="relative z-10 space-y-2 py-5 sm:p-0 overflow-visible">
        <Card className="p-0 rounded-3xl backdrop-blur-lg bg-white/0 border border-white/0 shadow-xl transition-all duration-300 hover:shadow-2xl max-w-full">
          <div className="flex-col overflow-visible py-0 items-center ">
            {/* Header */}
            <div className="flex-col items-center justify-between top-3">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br from-purple-100 to-blue-100 shadow-inner">
                  <ZenCrown size={24} className="text-purple-600" />
                </div>
                <div>
                  <h4 className="font-bold text-lg sm:text-xl text-white drop-shadow-sm">Companion Slots</h4>
                  <p className="text-sm text-white/80">Unlock more fish companions</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-purple-300">{maxCompanionSlots}/100</div>
                <div className="text-xs text-white/60">Slots unlocked</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="relative text-center py-0 bg-green-100/5 border border-green-300/30 top-0 shadow-emerald-500 max-w-60 py-2 px-9 items-center mx-[30px] justify-center rounded-full">
              <div className="flex justify-between text-white/60 font-medium px-2 bg-transparent max-w-72">
                <span>Progress</span>
                <span className="h-max overflow-hidden">{maxCompanionSlots}/100 slots</span>
              </div>
              <div className="grid grid-cols-12 gap-2 p-0 bg-black/10 border border-white/10 max-h-full w-72 overflow-visible scrollbar-hide rounded-3xl">
                {Array.from({
                length: 100
              }).map((_, i) => <div key={i} className={`w-4 h-3 rounded-sm ${i < maxCompanionSlots ? 'bg-gradient-to-r from-blue-400 to-blue-500 shadow' : 'bg-white/10 hover:bg-white/20'}`} title={i < maxCompanionSlots ? `Slot ${i + 1}: Unlocked` : `Slot ${i + 1}: Locked`} />)}
              </div>
            </div>

            {/* Purchase Section */}
            {maxCompanionSlots < 100 ? <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-0 border-t border-white/10">
                <div className="flex items-center gap-2 text-amber-400 font-semibold text-sm">
                  <ZenCoin size={16} className="text-amber-300" />
                  <span>{getCompanionSlotPrice()}</span>
                  <span className="text-white/70 font-normal">for next slot</span>
                </div>
                <Button onClick={onBuyCompanionSlot} disabled={currency < getCompanionSlotPrice()} className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold px-6 py-2 rounded-lg transition-all duration-200 hover:scale-105 shadow-md disabled:opacity-50 disabled:hover:scale-100">
                  Buy Slot
                </Button>
              </div> : <div className="relative text-center py-0 bg-green-100/5 border border-green-300/30 rounded-full top-0 shadow-emerald-500 max-w-60 py-2 px-9 items-center mx-[30px]">
                <p className="text-green-300 font-semibold py-[21px]">🎉 Maximum slots reached!</p>
                <p className="text-sm text-green-200">You can have up to 100 fish companions</p>
              </div>}
          </div>
        </Card>
      </div>
    </div>;
};