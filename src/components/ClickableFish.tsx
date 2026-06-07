import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useGameStore } from '../store/gameStore';
import InfiniteMenu from './InfiniteMenu';
import { koiColors } from './shop/data';
import { getFishTypeFromColor } from './shop/utils';
const ClickableFish = ({
  children
}: {
  children: React.ReactNode;
}) => {
  const [open, setOpen] = useState(false);
  const [displayedFish, setDisplayedFish] = useState<Array<{
    color: string;
    originalColor?: string;
    name: string;
    personality: string;
  }>>([]);
  const {
    koiColor,
    companionFish,
    setKoiColor
  } = useGameStore();

  // Constants
  const DOME_ITEM_LIMIT = 30;

  // Get all fish currently in the pond (main + companions) with their actual colors
  const allPondFish = [koiColor, ...companionFish].filter(Boolean);

  // Get the correct fish name based on base type
  const getFishName = (color: string) => {
    const baseType = getFishTypeFromColor(color, koiColors);
    const baseFish = koiColors.find(koi => koi.color === baseType);
    return baseFish?.name || 'Unknown Fish';
  };

  // Generate enhanced fish data with actual unique colors from pond
  const generateEnhancedFishData = () => {
    const enhancedFish = allPondFish.map(fishColor => {
      const baseType = getFishTypeFromColor(fishColor, koiColors);
      const baseData = koiColors.find(koi => koi.color === baseType);
      return {
        color: fishColor,
        // Use the actual unique color from pond
        originalColor: fishColor,
        name: getFishName(fishColor),
        // Use the corrected name function
        personality: baseData?.personality || 'Mysterious'
      };
    });

    // If we have more fish than the dome limit, randomly select a subset
    if (enhancedFish.length > DOME_ITEM_LIMIT) {
      const shuffled = [...enhancedFish];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      return shuffled.slice(0, DOME_ITEM_LIMIT);
    }

    // Shuffle the array
    const shuffled = [...enhancedFish];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Reshuffle fish selection when dome opens
  useEffect(() => {
    if (open) {
      const newFishData = generateEnhancedFishData();
      setDisplayedFish(newFishData);
    }
  }, [open, allPondFish.length]);

  // Only show if user has more than one fish in pond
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
    description: fish.personality
  }));
  return <>
      <div onClick={() => setOpen(true)} className="cursor-pointer pointer-events-auto" style={{
      position: 'absolute',
      top: '40%',
      left: '45%',
      width: '10%',
      height: '20%',
      zIndex: 25
    }} title="Click main fish to change">
        {children}
      </div>
      
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-0 overflow-visible border-0 bg-transparent">
          <DialogHeader className="sr-only">
            <DialogTitle>Fish Selection</DialogTitle>
          </DialogHeader>
          
          <div style={{
          height: '600px',
          position: 'relative'
        }} className="bg-white-400/20 backdrop-blur-md rounded-full border border-white-400/30 shadow-md text-yellow-100 hover:brightness-125 transition duration-300 md:mx-[69px] md:my-[0px] md:px-[114px] py-200 my-[1px] mx-0 px-0">
            {/* Header that stays within canvas bounds */}
            <div className="dome-header">
              <div className="dome-header-content">
                <h3>Select Main Fish</h3>
                <p>Choose your primary companion</p>
              </div>
            </div>
            
            <InfiniteMenu items={menuItems} onItemSelect={index => {
            console.log('Fish selected in dome:', index, displayedFish[index]);
            const fish = displayedFish[index];
            if (fish) {
              // Use the actual unique color from the pond
              const colorToSet = fish.originalColor || fish.color;
              handleSetMainFish(colorToSet);
              setTimeout(() => setOpen(false), 100);
            }
          }} />
          </div>
        </DialogContent>
      </Dialog>
    </>;
};
export default ClickableFish;