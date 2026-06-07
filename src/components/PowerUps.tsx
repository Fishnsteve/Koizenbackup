
import { Zap, Magnet, Shield } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { useToast } from '@/components/ui/use-toast';

const PowerUps = () => {
  const { toast } = useToast();
  const { powerUps, activePowerUps, usePowerUp } = useGameStore();

  const powerUpList = [
    {
      id: 'speedBoost' as keyof typeof powerUps,
      name: 'Speed',
      icon: Zap,
    },
    {
      id: 'magnetism' as keyof typeof powerUps,
      name: 'Magnet',
      icon: Magnet,
    },
    {
      id: 'shield' as keyof typeof powerUps,
      name: 'Shield',
      icon: Shield,
    }
  ];

  const handlePowerUpUse = (powerUpId: keyof typeof powerUps) => {
    if (powerUps[powerUpId] > 0) {
      usePowerUp(powerUpId);
      toast({
        title: "Power-Up Activated!",
        description: `${powerUpList.find(p => p.id === powerUpId)?.name} is now active for 30 seconds!`
      });
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {powerUpList.map((powerUp) => {
        const Icon = powerUp.icon;
        const owned = powerUps[powerUp.id];
        const isActive = activePowerUps[powerUp.id];
        
        if (owned === 0) return null;

        return (
          <button
            key={powerUp.id}
            onClick={() => handlePowerUpUse(powerUp.id)}
            disabled={isActive}
            className={`
              relative flex items-center justify-center w-10 h-10 rounded-lg border-2 transition-all duration-200
              ${isActive 
                ? 'bg-secondary/80 border-secondary text-secondary-foreground shadow-lg' 
                : 'bg-white/80 hover:bg-white/90 border-white/40 text-gray-700 hover:text-gray-900 shadow-md hover:shadow-lg backdrop-blur-sm'
              }
              ${isActive ? 'animate-pulse' : 'hover:scale-105'}
            `}
            title={`${powerUp.name} Power-Up (${owned} available)`}
          >
            <Icon size={16} />
            <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {owned}
            </span>
            {isActive && (
              <div className="absolute inset-0 rounded-lg bg-secondary/20 animate-ping" />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default PowerUps;
