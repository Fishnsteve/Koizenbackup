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
        <Button variant="outline" size="sm" title="Shop" className="pointer-events-auto bg-amber-400/10 text-black hover:bg-white/20 backdrop-blur-xl w-12 h-12 p-0 rounded-full border border-white/10 shadow-md transition-all duration-150">
          <ZenShop size={16} />
        </Button>
      </DialogTrigger>

      <DialogContent style={{
      background: 'linear-gradient(to bottom right, rgba(10,10,10,0.35), rgba(0,0,0,0.65))',
      border: '0px solid transparent'
    }} className="flex flex-col p-2 sm:p-3 rounded-3xl w-[92vw] max-w-[1080px] h-[80vh] sm:h-[78vh] overflow-hidden">
        <DialogHeader className="relative z-10 flex flex-row items-center justify-between text-white py-1">
          <DialogTitle className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2 select-none text-slate-50">
            <ZenShop size={28} />
            Zen Shop
          </DialogTitle>
          <div className="flex items-center gap-2 text-white text-base sm:text-lg font-semibold select-none">
            <ZenCoin size={18} />
            <span>{currency.toLocaleString()}</span>
          </div>
        </DialogHeader>

        <div className="relative z-10 flex-1 flex flex-col overflow-hidden p-0">
          <Tabs defaultValue="fish" className="flex flex-col h-full">
            <TabsList className="grid grid-cols-4 gap-1 sm:gap-2 rounded-full bg-white/0 backdrop-blur-md shadow-none border-0 justify-center py-0">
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
            }].map(({ value, icon: Icon, label }) => (
                <TabsTrigger key={value} value={value} className="flex mx-0 px-2 py-1 font-semibold items-center justify-center gap-2 transition duration-200 select-none rounded-full text-[11px] sm:text-xs text-zinc-200 bg-white/10 hover:bg-white/20 border-0">
                  <Icon size={16} />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="flex-1 flex overflow-hidden rounded-3xl bg-white/0 py-1">
              <TabsContent value="fish" className="h-full w-full overflow-hidden">
                <NewFishTab currency={currency} koiColor={koiColor} companionFish={companionFish} maxCompanionSlots={maxCompanionSlots} ownedFish={ownedFish} isFishOwned={isFishOwned} onColorPurchase={handleColorPurchase} onSetMainFish={handleSetMainFish} onAddCompanion={handleAddCompanion} onRemoveCompanion={handleRemoveCompanion} onRemoveAllCompanions={handleRemoveAllCompanions} />
              </TabsContent>

              <TabsContent value="powerups" className="h-full w-full overflow-hidden">
                <PowerUpsTab currency={currency} powerUps={powerUps} onPowerUpPurchase={handlePowerUpPurchase} />
              </TabsContent>

              <TabsContent value="collectibles" className="h-full w-full overflow-hidden">
                <CollectiblesTab currency={currency} ownedCollectibles={ownedCollectibles} isDecorationActive={isDecorationActive} onCollectiblePurchase={handleCollectiblePurchase} onToggleDecoration={toggleDecoration} />
              </TabsContent>

              <TabsContent value="upgrades" className="h-full w-full p-0 overflow-hidden">
                <UpgradesTab currency={currency} companionFish={companionFish} maxCompanionSlots={maxCompanionSlots} getCompanionSlotPrice={getCompanionSlotPrice} onBuyCompanionSlot={handleBuyCompanionSlot} />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>;
};
export default Shop;
