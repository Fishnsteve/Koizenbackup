import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ZenCrown, ZenCoin } from "../icons/ZenIcons";
import { SparkleParticles } from "@/components/SparkleParticles";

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
  onBuyCompanionSlot,
}: UpgradesTabProps) => {
  return (
    <div className="relative w-full flex justify-center px-2 sm:px-4 overflow-y-auto max-h-[70vh]">
      {/* Subtle animated sparkles */}
      <SparkleParticles className="absolute inset-0 z-0 opacity-20 pointer-events-none" />

      <Card className="relative z-10 w-full max-w-2xl rounded-2xl backdrop-blur-xl bg-white/5 border border-white/10 shadow-xl hover:shadow-2xl transition-all duration-300 p-3 sm:p-6 space-y-4">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center bg-gradient-to-br from-purple-200/30 to-blue-200/30 shadow-inner">
              <ZenCrown size={28} className="text-purple-500 drop-shadow" />
            </div>
            <div>
              <h4 className="font-bold text-xl text-white drop-shadow-sm">
                Companion Slots
              </h4>
              <p className="text-sm text-white/70">
                Unlock more fish companions
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-purple-300 tracking-wide">
              {maxCompanionSlots}/100
            </div>
            <div className="text-xs text-white/60">Slots unlocked</div>
          </div>
        </div>

        {/* Progress Grid */}
        <div className="w-full rounded-2xl bg-black/20 border border-white/10 p-4">
          <div className="flex justify-between text-xs text-white/60 mb-2 px-1">
            <span>Progress</span>
            <span>
              {maxCompanionSlots}/100 slots
            </span>
          </div>
          <div className="grid grid-cols-10 gap-1.5">
            {Array.from({ length: 100 }).map((_, i) => (
              <div
                key={i}
                className={`h-3 rounded-sm transition-colors duration-300 ${
                  i < maxCompanionSlots
                    ? "bg-gradient-to-r from-blue-400 to-blue-500 shadow-sm"
                    : "bg-white/10 hover:bg-white/20"
                }`}
                title={
                  i < maxCompanionSlots
                    ? `Slot ${i + 1}: Unlocked`
                    : `Slot ${i + 1}: Locked`
                }
              />
            ))}
          </div>
        </div>

        {/* Purchase / Max Section - Mobile optimized */}
        {maxCompanionSlots < 100 ? (
          <div className="flex flex-col gap-3 border-t border-white/10 pt-3">
            <div className="flex items-center justify-center gap-2 text-amber-400 font-semibold text-sm">
              <ZenCoin size={16} className="text-amber-300" />
              <span>{getCompanionSlotPrice()}</span>
              <span className="text-white/70 font-normal">
                for next slot
              </span>
            </div>
            <Button
              onClick={onBuyCompanionSlot}
              disabled={currency < getCompanionSlotPrice()}
              className="w-full rounded-lg bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-bold py-2 px-4 transition-all duration-200 hover:scale-105 shadow-lg disabled:opacity-50 disabled:hover:scale-100 text-sm"
            >
              Buy Companion Slot
            </Button>
          </div>
        ) : (
          <div className="text-center rounded-2xl bg-green-900/20 border border-green-500/30 p-6">
            <p className="text-green-300 font-semibold text-lg mb-1">
              🎉 Maximum slots reached!
            </p>
            <p className="text-sm text-green-200">
              You can have up to 100 fish companions
            </p>
          </div>
        )}
      </Card>
    </div>
  );
};
