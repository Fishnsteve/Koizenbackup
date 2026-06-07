import { ZenStar, ZenFlower } from '../icons/ZenPowerIcons';

export interface FishPattern {
  id: string;
  name: string;
  description: string;
  price: number;
  icon: typeof ZenStar | typeof ZenFlower;
  color: string;
  patternType: 'none' | 'stripes' | 'spots' | 'gradient' | 'scales' | 'marble' | 'koi_classic' | 'sakura';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export const fishPatterns: FishPattern[] = [
  {
    id: 'pattern_none',
    name: 'Classic Solid',
    description: 'The original solid color look',
    price: 0,
    icon: ZenFlower,
    color: 'text-gray-400',
    patternType: 'none',
    rarity: 'common'
  },
  {
    id: 'pattern_stripes',
    name: 'Tiger Stripes',
    description: 'Bold diagonal stripes across the body',
    price: 100,
    icon: ZenStar,
    color: 'text-orange-400',
    patternType: 'stripes',
    rarity: 'common'
  },
  {
    id: 'pattern_spots',
    name: 'Spotted Beauty',
    description: 'Elegant spots scattered across scales',
    price: 125,
    icon: ZenStar,
    color: 'text-amber-400',
    patternType: 'spots',
    rarity: 'common'
  },
  {
    id: 'pattern_gradient',
    name: 'Sunset Fade',
    description: 'Smooth gradient from head to tail',
    price: 175,
    icon: ZenStar,
    color: 'text-pink-400',
    patternType: 'gradient',
    rarity: 'rare'
  },
  {
    id: 'pattern_scales',
    name: 'Dragon Scales',
    description: 'Enhanced metallic scale pattern',
    price: 225,
    icon: ZenStar,
    color: 'text-emerald-400',
    patternType: 'scales',
    rarity: 'rare'
  },
  {
    id: 'pattern_marble',
    name: 'Marble Swirl',
    description: 'Flowing marble-like patterns',
    price: 350,
    icon: ZenFlower,
    color: 'text-blue-400',
    patternType: 'marble',
    rarity: 'epic'
  },
  {
    id: 'pattern_koi_classic',
    name: 'Kohaku Classic',
    description: 'Traditional koi red and white patches',
    price: 500,
    icon: ZenFlower,
    color: 'text-red-400',
    patternType: 'koi_classic',
    rarity: 'epic'
  },
  {
    id: 'pattern_sakura',
    name: 'Sakura Blossom',
    description: 'Delicate cherry blossom petals',
    price: 750,
    icon: ZenFlower,
    color: 'text-pink-300',
    patternType: 'sakura',
    rarity: 'legendary'
  }
];

// Glow upgrade (separate from patterns, can stack)
export const glowUpgrade = {
  id: 'glow_upgrade',
  name: 'Ethereal Glow',
  description: 'Mystical aura radiates from your koi',
  price: 400,
  rarity: 'epic' as const
};

export const getPatternById = (id: string): FishPattern | undefined => {
  return fishPatterns.find(p => p.id === id);
};

export const getRarityColor = (rarity: FishPattern['rarity']): string => {
  switch (rarity) {
    case 'common': return 'text-gray-400';
    case 'rare': return 'text-blue-400';
    case 'epic': return 'text-purple-400';
    case 'legendary': return 'text-yellow-400';
  }
};

export const getRarityBorder = (rarity: FishPattern['rarity']): string => {
  switch (rarity) {
    case 'common': return 'border-gray-500/30';
    case 'rare': return 'border-blue-500/40';
    case 'epic': return 'border-purple-500/50';
    case 'legendary': return 'border-yellow-500/60 shadow-[0_0_10px_rgba(234,179,8,0.3)]';
  }
};
