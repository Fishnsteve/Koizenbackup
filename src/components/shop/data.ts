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

// Pond visual components as purchasable decorations
export const collectibles = [
  // Orbs
  {
    id: 'orbs_basic',
    name: 'Basic Orbs',
    description: 'Floating orbs to collect for points',
    price: 0,
    icon: ZenStar,
    color: 'text-amber-400',
    category: 'orbs',
    defaultActive: true
  },
  {
    id: 'orbs_bonus',
    name: 'Bonus Orbs',
    description: '+50% more orbs spawn in the pond',
    price: 150,
    icon: ZenStar,
    color: 'text-yellow-500',
    category: 'orbs'
  },
  // Lily pads
  {
    id: 'lily_pads',
    name: 'Lily Pads',
    description: 'Floating lily pads on the water surface',
    price: 100,
    icon: ZenFlower,
    color: 'text-green-500',
    category: 'surface'
  },
  // Sparkles & Particles
  {
    id: 'sparkles',
    name: 'Sparkle Effects',
    description: 'Shimmering sparkle particles in the water',
    price: 75,
    icon: ZenStar,
    color: 'text-cyan-400',
    category: 'effects'
  },
  {
    id: 'particles',
    name: 'Water Particles',
    description: 'Ambient floating particles in the pond',
    price: 50,
    icon: ZenFlower,
    color: 'text-blue-300',
    category: 'effects'
  },
  // Background layers (1-7)
  {
    id: 'bg_layer_1',
    name: 'Sky Layer',
    description: 'Distant sky background (Layer 1)',
    price: 0,
    icon: ZenCastle,
    color: 'text-sky-400',
    category: 'background',
    defaultActive: true
  },
  {
    id: 'bg_layer_2',
    name: 'Far Mountains',
    description: 'Distant mountain silhouettes (Layer 2)',
    price: 80,
    icon: ZenCastle,
    color: 'text-indigo-400',
    category: 'background'
  },
  {
    id: 'bg_layer_3',
    name: 'Trees Layer',
    description: 'Background trees and foliage (Layer 3)',
    price: 120,
    icon: ZenCollection,
    color: 'text-green-600',
    category: 'background'
  },
  {
    id: 'bg_layer_4',
    name: 'Mid Foliage',
    description: 'Medium distance plants (Layer 4)',
    price: 100,
    icon: ZenCollection,
    color: 'text-emerald-500',
    category: 'background'
  },
  {
    id: 'bg_layer_5',
    name: 'Near Plants',
    description: 'Close-up plants and details (Layer 5)',
    price: 90,
    icon: ZenFlower,
    color: 'text-lime-500',
    category: 'background'
  },
  {
    id: 'bg_layer_6',
    name: 'Pond Edge',
    description: 'Pond edge decorations (Layer 6)',
    price: 110,
    icon: ZenFlower,
    color: 'text-teal-500',
    category: 'background'
  },
  {
    id: 'bg_layer_7',
    name: 'Foreground',
    description: 'Closest foreground elements (Layer 7)',
    price: 130,
    icon: ZenCastle,
    color: 'text-green-700',
    category: 'background'
  },
  // Background fish
  {
    id: 'bg_fish',
    name: 'Background Fish',
    description: 'Small fish swimming in the background',
    price: 200,
    icon: ZenCollection,
    color: 'text-orange-400',
    category: 'fish'
  },
  // Water effects
  {
    id: 'caustics',
    name: 'Water Caustics',
    description: 'Light refraction patterns on the water',
    price: 175,
    icon: ZenStar,
    color: 'text-cyan-300',
    category: 'water'
  },
  {
    id: 'ripples',
    name: 'Water Ripples',
    description: 'Dynamic ripple effects on water surface',
    price: 125,
    icon: ZenFlower,
    color: 'text-blue-400',
    category: 'water'
  },
  // Garden elements
  {
    id: 'glowing_plants',
    name: 'Glowing Plants',
    description: 'Bioluminescent underwater plants',
    price: 250,
    icon: ZenFlower,
    color: 'text-purple-400',
    category: 'plants'
  }
];

// Helper to get default active decorations for new players
export const getDefaultActiveDecorations = (): string[] => {
  return collectibles
    .filter(c => c.defaultActive)
    .map(c => c.id);
};

// Helper to get default owned decorations (free ones)
export const getDefaultOwnedDecorations = (): string[] => {
  return collectibles
    .filter(c => c.price === 0)
    .map(c => c.id);
};
