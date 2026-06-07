import { ZenCoin, ZenCollection } from '../icons/ZenIcons';
import { ZenZap, ZenMagnet, ZenShield, ZenFlower, ZenCastle, ZenStar } from '../icons/ZenPowerIcons';

export const koiColors = [
  { name: 'Classic Orange', color: '#ff6b35', price: 0, personality: 'Friendly and energetic' },
  { name: 'Royal Blue', color: '#4169e1', price: 100, personality: 'Calm and graceful' },
  { name: 'Emerald', color: '#50c878', price: 200, personality: 'Peaceful and slow' },
  { name: 'Mystical Silver', color: '#c0c0c0', price: 150, personality: 'Wise - +20% coins!' },
  { name: 'Purple Majesty', color: '#8a2be2', price: 300, personality: 'Playful and spirited' },
  { name: 'Sunset Pink', color: '#ff69b4', price: 350, personality: 'Shy - loves lilypads!' },
  { name: 'Golden', color: '#ffd700', price: 400, personality: 'Curious and active' },
];

export const powerUpItems = [
  {
    id: 'speedBoost' as const,
    name: 'Speed Boost',
    description: 'Double koi speed for 30s',
    price: 35,
    icon: ZenZap,
    color: 'text-yellow-500'
  },
  {
    id: 'magnetism' as const,
    name: 'Magnetism',
    description: 'Attract orbs from distance',
    price: 50,
    icon: ZenMagnet,
    color: 'text-blue-500'
  },
  {
    id: 'shield' as const,
    name: 'Shield',
    description: 'Protect against life loss',
    price: 65,
    icon: ZenShield,
    color: 'text-green-500'
  }
];

export const collectibles = [
  {
    id: 'lotus_flowers',
    name: 'Lotus Flowers',
    description: 'Beautiful floating pink flowers',
    price: 75,
    icon: ZenFlower,
    color: 'text-pink-500',
    category: 'floating'
  },
  {
    id: 'zen_statue',
    name: 'Zen Statue',
    description: 'Peaceful meditation statue',
    price: 100,
    icon: ZenCastle,
    color: 'text-gray-600',
    category: 'bottom'
  },
  {
    id: 'pond_castle',
    name: 'Miniature Castle',
    description: 'Decorative underwater castle',
    price: 175,
    icon: ZenCastle,
    color: 'text-purple-600',
    category: 'bottom'
  },
  {
    id: 'floating_lanterns',
    name: 'Floating Lanterns',
    description: 'Glowing paper lanterns that drift',
    price: 125,
    icon: ZenStar,
    color: 'text-yellow-500',
    category: 'floating'
  },
  {
    id: 'crystal_formations',
    name: 'Crystal Formations',
    description: 'Sparkling underwater crystals',
    price: 200,
    icon: ZenFlower,
    color: 'text-blue-400',
    category: 'bottom'
  },
  {
    id: 'bamboo_shoots',
    name: 'Bamboo Garden',
    description: 'Swaying bamboo underwater forest',
    price: 90,
    icon: ZenCollection,
    color: 'text-green-600',
    category: 'plants'
  },
  {
    id: 'golden_coins',
    name: 'Golden Coins',
    description: 'Scattered treasure coins on pond floor',
    price: 80,
    icon: ZenCoin,
    color: 'text-yellow-600',
    category: 'scattered'
  },
  {
    id: 'cherry_petals',
    name: 'Cherry Petals',
    description: 'Falling sakura petals effect',
    price: 110,
    icon: ZenFlower,
    color: 'text-pink-400',
    category: 'effects'
  }
];