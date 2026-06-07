import { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useGameStore } from '../store/gameStore';
import InfiniteMenu from './InfiniteMenu';
import { koiColors } from './shop/data';
import { getFishTypeFromColor } from './shop/utils';

const ClickableFish = ({ children }: { children: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
  const [displayedFish, setDisplayedFish] = useState<
    Array<{ color: string; originalColor?: string; name: string; personality: string }>
  >([]);
  const { koiColor, companionFish, setKoiColor } = useGameStore();
  const triggerRef = useRef<HTMLDivElement>(null);

  const DOME_ITEM_LIMIT = 30;
  const allPondFish = [koiColor, ...companionFish].filter(Boolean);

  const getFishName = (color: string) => {
    const baseType = getFishTypeFromColor(color, koiColors);
    const baseFish = koiColors.find(koi => koi.color === baseType);
    return baseFish?.name || 'Unknown Fish';
  };

  const generateEnhancedFishData = () => {
    const enhancedFish = allPondFish.map(fishColor => {
      const baseType = getFishTypeFromColor(fishColor, koiColors);
      const baseData = koiColors.find(koi => koi.color === baseType);
      return {
        color: fishColor,
        originalColor: fishColor,
        name: getFishName(fishColor),
        personality: baseData?.personality || 'Mysterious',
      };
    });

    // Limit + shuffle
    const shuffled = [...enhancedFish];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, DOME_ITEM_LIMIT);
  };

  useEffect(() => {
    if (open) {
      const newFishData = generateEnhancedFishData();
      setDisplayedFish(newFishData);
    }
  }, [open, allPondFish.length]);

  if (allPondFish.length <= 1) {
    return <>{children}</>;
  }

  const handleSetMainFish = (fishColor: string) => {
    setKoiColor(fishColor);
  };

  const menuItems = displayedFish.map((fish, index) => ({
    image: `data:image/svg+xml,${encodeURIComponent(`
      <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="60" cy="40" rx="28" ry="17" fill="${fish.color}" />
        <ellipse cx="25" cy="40" rx="15" ry="12" fill="${fish.color}" />
        <circle cx="75" cy="37" r="4" fill="#000" />
        <circle cx="76" cy="36" r="1.5" fill="#fff" />
      </svg>
    `)}`,
    link: `#${index}`,
    title: fish.name,
    description: fish.personality,
  }));

  return (
    <>
      {/* Clickable hitbox only around the main fish  <div
        ref={triggerRef}
        onClick={() => setOpen(true)}
        className="absolute z-30 cursor-pointer"
        style={{ pointerEvents: 'auto' }}
        title="Click main fish to change"
      >*/}
     
              <div onClick={() => setOpen(true)} className="cursor-pointer pointer-events-auto" style={{
      position: 'absolute',
      top: '50%',
      left: '50%',
      width: '10%',
      height: '20%',
      zIndex: 25
    }} title="Click main fish to change">

        <div className="p-2 sm:p-3 rounded-full bg-transparent hover:bg-black/10 transition">
          {children}
        </div>
      </div>

      {/* Infinite Dome Dialog 
<Dialog open={open} onOpenChange={setOpen}>
  <DialogContent
    className="
      p-0 border-0 shadow-none bg-transparent 
      flex items-center justify-center
    "
  >*/}<Dialog open={open} onOpenChange={setOpen}>
  {/* Overlay outside dome — transparent but clickable
  <div
    className="fixed inset-0 z-40"
    onClick={() => setOpen(false)}
    style={{ background: "transparent" }}
  /> */}

  <DialogContent
    className="
      relative inset-200 z-50 overflow-visible top-50
       items-center justify-center
      p-0 border-0 shadow-none bg-transparent
      data-[state=open]:animate-none data-[state=closed]:animate-none
    "
  >
    <DialogHeader className="sr-only">
      <DialogTitle>Fish Selection</DialogTitle>
    </DialogHeader>

    {/* Dome itself */}
    <div
      className="
        relative mx-auto w-[90vw] max-w-3xl aspect-square
        rounded-full border border-white/30
        bg-white/10 backdrop-blur-2xl
        shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3)]
        items-center justify-center  {/*flex flex-col*/}
        p-10 sm:p-8
      "
    >
      <InfiniteMenu
        items={menuItems}
        onItemSelect={(index) => {
          const fish = displayedFish[index];
          if (fish) {
            const colorToSet = fish.originalColor || fish.color;
            handleSetMainFish(colorToSet);
            setTimeout(() => setOpen(false), 100);
          }
        }}
      />
    </div>
  </DialogContent>
</Dialog>

    </>
  );
};

export default ClickableFish;
