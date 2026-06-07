'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useGameStore } from '../store/gameStore';
import { ZenShop, ZenCoin, ZenCollection, ZenCrown } from './icons/ZenIcons';
import { ZenFlower } from './icons/ZenPowerIcons';
import { NewFishTab } from './shop/NewFishTab';
import { CollectiblesTab } from './shop/CollectiblesTab';
import { UpgradesTab } from './shop/UpgradesTab';
import { PatternsTab } from './shop/PatternsTab';
import { generateUniqueCompanionColor } from './shop/utils';

const Shop = () => {
  const {
    currency,
    koiColor,
    companionFish,
    maxCompanionSlots,
    ownedCollectibles,
    ownedFish,
    speedUpgradeTier,
    ownedPatterns,
    equippedPattern,
    hasGlowUpgrade,
    isGlowActive,
    addCurrency,
    setKoiColor,
    purchaseFish,
    isFishOwned,
    buyCollectible,
    buyCompanionSlot,
    getCompanionCount,
    addCompanionOfType,
    removeCompanionOfType,
    toggleDecoration,
    isDecorationActive,
    buySpeedUpgrade,
    buyPattern,
    equipPattern,
    buyGlowUpgrade,
    toggleGlow
  } = useGameStore();
  const handleRemoveAllCompanions = () => {
    companionFish.forEach(color => removeCompanionOfType(color));
  };
  const handleColorPurchase = (color: string, price: number) => {
    if (currency >= price) {
      purchaseFish(color);
      addCurrency(-price);
    }
  };
  const handleSetMainFish = (color: string) => {
    setKoiColor(color);
  };
  const handleAddCompanion = (color: string) => {
    if (companionFish.includes(color)) {
      removeCompanionOfType(color);
    } else if (companionFish.length < maxCompanionSlots) {
      const uniqueColor = generateUniqueCompanionColor(color, [koiColor, ...companionFish]);
      addCompanionOfType(uniqueColor);
    }
  };
  const handleRemoveCompanion = (color: string) => {
    removeCompanionOfType(color);
  };
  const handleCollectiblePurchase = (collectibleId: string, price: number) => {
    if (currency >= price) {
      buyCollectible(collectibleId);
      addCurrency(-price);
    }
  };
  const handleBuyCompanionSlot = () => {
    const slotPrice = getCompanionSlotPrice();
    if (currency >= slotPrice) {
      buyCompanionSlot();
      addCurrency(-slotPrice);
    }
  };
  const getCompanionSlotPrice = () => {
    const tier = Math.floor(maxCompanionSlots / 10);
    return 100 + tier * 50;
  };
  const handleBuySpeedUpgrade = (tier: number, price: number) => {
    if (currency >= price) {
      buySpeedUpgrade(tier);
      addCurrency(-price);
    }
  };
  const handleBuyPattern = (patternId: string, price: number) => {
    if (currency >= price) {
      buyPattern(patternId);
      addCurrency(-price);
    }
  };
  const handleBuyGlow = (price: number) => {
    if (currency >= price) {
      buyGlowUpgrade();
      addCurrency(-price);
    }
  };
  return <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" title="Shop" className="pointer-events-auto bg-amber-400/10 text-white hover:bg-white/20 backdrop-blur-xl w-12 h-12 p-0 rounded-full border border-white/10 shadow-md transition-all duration-150">
          <ZenShop size={16} />
        </Button>
      </DialogTrigger>

      <DialogContent 
        style={{
          background: 'linear-gradient(135deg, rgba(15,15,20,0.97), rgba(8,8,12,0.99))',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)'
        }} 
        className="flex flex-col w-[92vw] max-w-[380px] max-h-[75vh] overflow-hidden p-0 bg-transparent border-0 rounded-2xl"
      >
        {/* Compact Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500/20 to-orange-500/10 flex items-center justify-center">
              <ZenShop size={16} className="text-amber-400" />
            </div>
            <span className="text-base font-semibold text-white">Shop</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20">
            <ZenCoin size={14} className="text-amber-400" />
            <span className="text-sm font-bold text-amber-300">{currency.toLocaleString()}</span>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="fish" className="flex flex-col flex-1 min-h-0">
          <TabsList className="flex gap-0.5 px-2 py-1.5 bg-black/20 border-b border-white/5">
            {[
              { value: 'fish', icon: ZenCollection, label: 'Fish' },
              { value: 'patterns', icon: ZenFlower, label: 'Patterns' },
              { value: 'collectibles', icon: ZenFlower, label: 'Decor' },
              { value: 'upgrades', icon: ZenCrown, label: 'Upgrades' }
            ].map(({ value, icon: Icon, label }) => (
              <TabsTrigger 
                key={value} 
                value={value} 
                className="flex-1 flex items-center justify-center gap-1 text-[11px] font-medium py-1.5 rounded-md text-white/50 transition-all data-[state=active]:text-white data-[state=active]:bg-white/10"
              >
                <Icon size={12} />
                {label}
              </TabsTrigger>
            ))}
          </TabsList>

          <div className="flex-1 overflow-y-auto px-3 py-3 scrollbar-thin scrollbar-thumb-white/10">
            <TabsContent value="fish" className="mt-0 focus-visible:outline-none">
              <NewFishTab currency={currency} koiColor={koiColor} companionFish={companionFish} maxCompanionSlots={maxCompanionSlots} ownedFish={ownedFish} isFishOwned={isFishOwned} onColorPurchase={handleColorPurchase} onSetMainFish={handleSetMainFish} onAddCompanion={handleAddCompanion} onRemoveCompanion={handleRemoveCompanion} onRemoveAllCompanions={handleRemoveAllCompanions} />
            </TabsContent>

            <TabsContent value="patterns" className="mt-0 focus-visible:outline-none">
              <PatternsTab 
                currency={currency} 
                ownedPatterns={ownedPatterns} 
                equippedPattern={equippedPattern}
                koiColor={koiColor}
                hasGlowUpgrade={hasGlowUpgrade}
                isGlowActive={isGlowActive}
                onBuyPattern={handleBuyPattern}
                onEquipPattern={equipPattern}
                onBuyGlow={handleBuyGlow}
                onToggleGlow={toggleGlow}
              />
            </TabsContent>

            <TabsContent value="collectibles" className="mt-0 focus-visible:outline-none">
              <CollectiblesTab currency={currency} ownedCollectibles={ownedCollectibles} isDecorationActive={isDecorationActive} onCollectiblePurchase={handleCollectiblePurchase} onToggleDecoration={toggleDecoration} />
            </TabsContent>

            <TabsContent value="upgrades" className="mt-0 focus-visible:outline-none">
              <UpgradesTab 
                currency={currency} 
                companionFish={companionFish} 
                maxCompanionSlots={maxCompanionSlots} 
                currentSpeedTier={speedUpgradeTier}
                getCompanionSlotPrice={getCompanionSlotPrice} 
                onBuyCompanionSlot={handleBuyCompanionSlot}
                onBuySpeedUpgrade={handleBuySpeedUpgrade}
              />
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>;
};
export default Shop;
