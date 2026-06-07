'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useGameStore } from '../store/gameStore';
import { ZenShop, ZenCoin, ZenCollection, ZenCrown } from './icons/ZenIcons';
import { ZenZap, ZenFlower } from './icons/ZenPowerIcons';
import { NewFishTab } from './shop/NewFishTab';
import { PowerUpsTab } from './shop/PowerUpsTab';
import { CollectiblesTab } from './shop/CollectiblesTab';
import { UpgradesTab } from './shop/UpgradesTab';
import { generateUniqueCompanionColor } from './shop/utils';
const Shop = () => {
  const {
    currency,
    koiColor,
    powerUps,
    companionFish,
    maxCompanionSlots,
    ownedCollectibles,
    activeDecorations,
    ownedFish,
    addCurrency,
    setKoiColor,
    buyPowerUp,
    purchaseFish,
    isFishOwned,
    buyCollectible,
    buyCompanionSlot,
    getCompanionCount,
    addCompanionOfType,
    removeCompanionOfType,
    toggleDecoration,
    isDecorationActive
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
  const handlePowerUpPurchase = (powerUpId: keyof typeof powerUps, price: number) => {
    if (currency >= price) {
      buyPowerUp(powerUpId);
      addCurrency(-price);
    }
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
  return <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" title="Shop" className="pointer-events-auto bg-amber-400/10 text-white hover:bg-white/20 backdrop-blur-xl w-12 h-12 p-0 rounded-full border border-white/10 shadow-md transition-all duration-150">
          <ZenShop size={16} />
        </Button>
      </DialogTrigger>

      <DialogContent style={{
      background: 'linear-gradient(to bottom right, rgba(255,255,255,0.05), rgba(0,0,0,0.4))',
      border: '1px solid rgba(255,255,255,0.08)'
    }} className="flex flex-col p-0">
        <DialogHeader className="relative z-10 flex flex-col items-center sm:items-start text-white py-2 top-2">
          <DialogTitle className="text-3xl sm:text-4xl font-extrabold flex items-center gap-3 select-none font-bold text-slate-50">
            <ZenShop size={32} />
            Zen Shop
          </DialogTitle>
          <div className="mt-4 flex items-center gap-3 text-white text-lg sm:text-xl font-semibold select-none top-2">
            <ZenCoin size={22} />
            <span>{currency.toLocaleString()}</span>
          </div>
        </DialogHeader>

        <div className="relative z-10 flex-1 flex flex-col overflow-hidden p-0">
          <Tabs defaultValue="fish" className="flex flex-col">
            <TabsList className="grid grid-cols-4 gap-2 overflow-visible rounded-full bg-white/0 backdrop-blur-md shadow-inner border border-white/0  justify-center py-0">
              {[{
              value: 'fish',
              icon: ZenCollection,
              label: 'Fish'
            }, {
              value: 'powerups',
              icon: ZenZap,
              label: 'Power'
            }, {
              value: 'collectibles',
              icon: ZenFlower,
              label: 'Items'
            }, {
              value: 'upgrades',
              icon: ZenCrown,
              label: 'Slots'
            }].map(({
              value,
              icon: Icon,
              label
            }) => <TabsTrigger key={value} value={value} className="flex group relative mx-0 px-0 top-0 py-0 font-semibold flex items-center justify-center gap-3 transition duration-200 select-none text-justify rounded-full shadow-white-500 text-xs text-zinc-200 bg-white/10">
                  <Icon size={18} />
                  {label}
                  <div className="absolute inset-0 z-[-1] group-hover:animate-pulse-glow group-hover:shadow-[0_0_24px_3px_rgba(255,255,255,10.25)] transition rounded-full" />
                </TabsTrigger>)}
            </TabsList>

            <div className="flex overflow-visible rounded-3xl bg-white/0 py-0 top-5">
              <TabsContent value="fish" className="h-full w-full">
                <NewFishTab currency={currency} koiColor={koiColor} companionFish={companionFish} maxCompanionSlots={maxCompanionSlots} ownedFish={ownedFish} isFishOwned={isFishOwned} onColorPurchase={handleColorPurchase} onSetMainFish={handleSetMainFish} onAddCompanion={handleAddCompanion} onRemoveCompanion={handleRemoveCompanion} onRemoveAllCompanions={handleRemoveAllCompanions} />
              </TabsContent>

              <TabsContent value="powerups" className="h-full w-full">
                <PowerUpsTab currency={currency} powerUps={powerUps} onPowerUpPurchase={handlePowerUpPurchase} />
              </TabsContent>

              <TabsContent value="collectibles" className="h-full w-full">
                <CollectiblesTab currency={currency} ownedCollectibles={ownedCollectibles} isDecorationActive={isDecorationActive} onCollectiblePurchase={handleCollectiblePurchase} onToggleDecoration={toggleDecoration} />
              </TabsContent>

              <TabsContent value="upgrades" className="h-full w-full p-0">
                <UpgradesTab currency={currency} companionFish={companionFish} maxCompanionSlots={maxCompanionSlots} getCompanionSlotPrice={getCompanionSlotPrice} onBuyCompanionSlot={handleBuyCompanionSlot} />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>;
};
export default Shop;