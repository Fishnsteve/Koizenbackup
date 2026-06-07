import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ZenCollection } from './icons/ZenIcons';
import { useGameStore } from '../store/gameStore';
import InfiniteMenu from './InfiniteMenu';
const FishManagement = () => {
  const [open, setOpen] = useState(false);
  const {
    ownedFish,
    koiColor,
    companionFish,
    companionFishCounts,
    maxCompanionSlots,
    addCompanionOfType,
    removeCompanionOfType,
    setKoiColor,
    getCompanionCount
  } = useGameStore();
  const koiColors = [{
    name: 'Classic Orange',
    color: '#ff6b35',
    personality: 'Friendly and energetic'
  }, {
    name: 'Royal Blue',
    color: '#4169e1',
    personality: 'Calm and graceful'
  }, {
    name: 'Golden',
    color: '#ffd700',
    personality: 'Curious and active'
  }, {
    name: 'Emerald',
    color: '#50c878',
    personality: 'Peaceful and slow'
  }, {
    name: 'Purple Majesty',
    color: '#8a2be2',
    personality: 'Playful and spirited'
  }, {
    name: 'Sunset Pink',
    color: '#ff69b4',
    personality: 'Shy - loves lilypads!'
  }, {
    name: 'Mystical Silver',
    color: '#c0c0c0',
    personality: 'Wise - +20% coins!'
  }];
  const ownedKoiData = koiColors.filter(koi => ownedFish.includes(koi.color));
  if (ownedKoiData.length <= 1) {
    return null;
  }
  const handleSetMainFish = (fishColor: string) => {
    const previousMainColor = koiColor;
    if (previousMainColor !== fishColor) {
      setKoiColor(fishColor);
      if (companionFish.includes(fishColor)) {
        removeCompanionOfType(fishColor);
      }
      if (!companionFish.includes(previousMainColor) && companionFish.length < maxCompanionSlots) {
        addCompanionOfType(previousMainColor);
      }
    }
  };
  const menuItems = ownedKoiData.map((koi, index) => ({
    image: `data:image/svg+xml,${encodeURIComponent(`
      <svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="60" cy="40" rx="28" ry="17" fill="${koi.color}" />
        <ellipse cx="25" cy="40" rx="15" ry="12" fill="${koi.color}" />
        <circle cx="75" cy="37" r="4" fill="#000" />
        <circle cx="76" cy="36" r="1.5" fill="#fff" />
      </svg>
    `)}`,
    link: `#${index}`,
    title: koi.name,
    description: koi.personality
  }));
  return <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="bg-muted/80 text-muted-foreground border-muted hover:bg-muted hover:text-foreground shadow-sm w-6 h-6 p-0 rounded-md touch-manipulation active:scale-95 transition-all duration-200" title="Fish Collection">
          <ZenCollection size={12} />
        </Button>
      </DialogTrigger>
      <DialogContent data-dialog-content className="max-w-[95vw] w-full max-h-[95vh] overflow-hidden p-0 rounded-full bg-transparent mx-0 my-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Fish Collection</DialogTitle>
        </DialogHeader>
        <div style={{
        height: '600px',
        position: 'relative'
      }} className="rounded-full bg-transparent mx-[21px] my-[26px]">
          <InfiniteMenu items={menuItems} onItemSelect={index => {
          const koi = ownedKoiData[index];
          if (koi) {
            handleSetMainFish(koi.color);
            setOpen(false);
          }
        }} />
        </div>
      </DialogContent>
    </Dialog>;
};
export default FishManagement;