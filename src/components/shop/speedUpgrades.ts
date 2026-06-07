import { ZenZap } from '../icons/ZenPowerIcons';

export interface SpeedUpgrade {
  id: string;
  name: string;
  description: string;
  price: number;
  speedMultiplier: number;
  icon: typeof ZenZap;
  color: string;
  tier: number;
}

export const speedUpgrades: SpeedUpgrade[] = [
  {
    id: 'speed_1',
    name: 'Swift Fins',
    description: '+10% base swimming speed',
    price: 75,
    speedMultiplier: 1.1,
    icon: ZenZap,
    color: 'text-cyan-400',
    tier: 1
  },
  {
    id: 'speed_2',
    name: 'Agile Swimmer',
    description: '+25% base swimming speed',
    price: 150,
    speedMultiplier: 1.25,
    icon: ZenZap,
    color: 'text-blue-400',
    tier: 2
  },
  {
    id: 'speed_3',
    name: 'Current Rider',
    description: '+50% base swimming speed',
    price: 300,
    speedMultiplier: 1.5,
    icon: ZenZap,
    color: 'text-indigo-400',
    tier: 3
  },
  {
    id: 'speed_4',
    name: 'Stream Master',
    description: '+75% base swimming speed',
    price: 500,
    speedMultiplier: 1.75,
    icon: ZenZap,
    color: 'text-purple-400',
    tier: 4
  },
  {
    id: 'speed_5',
    name: 'Lightning Koi',
    description: '+100% base swimming speed',
    price: 800,
    speedMultiplier: 2.0,
    icon: ZenZap,
    color: 'text-yellow-400',
    tier: 5
  }
];

export const getSpeedMultiplierForTier = (tier: number): number => {
  const upgrade = speedUpgrades.find(u => u.tier === tier);
  return upgrade?.speedMultiplier ?? 1.0;
};

export const getNextSpeedUpgrade = (currentTier: number): SpeedUpgrade | null => {
  return speedUpgrades.find(u => u.tier === currentTier + 1) ?? null;
};

export const getSpeedUpgradeByTier = (tier: number): SpeedUpgrade | null => {
  return speedUpgrades.find(u => u.tier === tier) ?? null;
};
