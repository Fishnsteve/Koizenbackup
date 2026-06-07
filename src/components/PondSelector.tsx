import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Lock, Check, X, Waves, Sparkles, TreeDeciduous, Droplets, Sun } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { useToast } from '@/components/ui/use-toast';

interface PondSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPond: (pondId: string) => void;
  currentPond?: string;
}

const PondSelector = ({
  isOpen,
  onClose,
  onSelectPond,
  currentPond = 'tranquil'
}: PondSelectorProps) => {
  const { level, setCurrentPond, isPondUnlocked } = useGameStore();
  const { toast } = useToast();
  const [expandedPond, setExpandedPond] = useState<string | null>(null);

  // Reset expanded state when dialog opens
  useEffect(() => {
    if (isOpen) {
      setExpandedPond(null);
    }
  }, [isOpen]);

  const ponds = [
    {
      id: 'tranquil',
      name: 'Tranquil Waters',
      description: 'Peaceful blue waters with gentle currents',
      unlocked: true,
      backgroundImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
      gradientFallback: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #1a4a6e 100%)',
      icon: Waves,
      accentColor: 'hsl(200, 70%, 50%)',
      requiredLevel: 0
    },
    {
      id: 'sunset',
      name: 'Sunset Pond',
      description: 'Golden waters kissed by the evening sun',
      unlocked: true,
      backgroundImage: 'https://images.unsplash.com/photo-1507400492013-162706c8c05e?w=800&q=80',
      gradientFallback: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 50%, #dc2626 100%)',
      icon: Sun,
      accentColor: 'hsl(30, 90%, 55%)',
      requiredLevel: 0
    },
    {
      id: 'mystical',
      name: 'Mystical Depths',
      description: 'Deep purple waters with ancient secrets',
      unlocked: isPondUnlocked('mystical'),
      backgroundImage: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=800&q=80',
      gradientFallback: 'linear-gradient(135deg, #4c1d95 0%, #6d28d9 50%, #7c3aed 100%)',
      icon: Sparkles,
      accentColor: 'hsl(270, 70%, 55%)',
      requiredLevel: 5,
      requirement: 'Reach Level 5'
    },
    {
      id: 'emerald',
      name: 'Emerald Garden',
      description: 'Lush green waters surrounded by lily pads',
      unlocked: isPondUnlocked('emerald'),
      backgroundImage: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80',
      gradientFallback: 'linear-gradient(135deg, #065f46 0%, #059669 50%, #10b981 100%)',
      icon: TreeDeciduous,
      accentColor: 'hsl(160, 70%, 40%)',
      requiredLevel: 8,
      requirement: 'Reach Level 8'
    },
    {
      id: 'crystal',
      name: 'Crystal Springs',
      description: 'Pure crystal clear mountain waters',
      unlocked: isPondUnlocked('crystal'),
      backgroundImage: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&q=80',
      gradientFallback: 'linear-gradient(135deg, #0e7490 0%, #06b6d4 50%, #22d3ee 100%)',
      icon: Droplets,
      accentColor: 'hsl(185, 80%, 50%)',
      requiredLevel: 12,
      requirement: 'Reach Level 12'
    }
  ];

  const handleCardTap = (pondId: string, isLocked: boolean) => {
    if (isLocked) {
      const pond = ponds.find(p => p.id === pondId);
      toast({
        title: "Locked",
        description: `${pond?.requirement} to unlock`,
        variant: "destructive",
        duration: 1500,
        className: "max-w-[200px] text-sm"
      });
      return;
    }

    // If this card is already expanded, select it
    if (expandedPond === pondId) {
      const pond = ponds.find(p => p.id === pondId);
      if (!pond) return;

      setCurrentPond(pondId);
      onSelectPond(pondId);
      
      setTimeout(() => {
        onClose();
        toast({
          title: pond.name,
          description: pond.description,
          duration: 1500,
          className: "text-white text-xl sm:text-2xl font-semibold text-center"
        });
      }, 300);
    } else {
      // First tap - just expand
      setExpandedPond(pondId);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="!p-0 w-[95vw] max-w-4xl h-[85vh] max-h-[600px] overflow-hidden border-0 rounded-3xl bg-transparent shadow-none [&>button]:hidden">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 z-50 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-black/70 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="absolute top-3 left-4 z-50">
          <h2 className="text-lg font-bold text-white drop-shadow-lg flex items-center gap-2">
            <Waves className="w-5 h-5 text-blue-400" />
            Choose Your Pond
          </h2>
          <p className="text-xs text-white/70 mt-1 drop-shadow">
            {ponds.filter(p => p.unlocked).length}/{ponds.length} unlocked • Tap to preview, tap again to select
          </p>
        </div>

        {/* Expanding Cards Container - Vertical on mobile, Horizontal on desktop */}
        <div className="absolute inset-0 flex items-center justify-center p-4 pt-16 pb-4">
          <div className="flex flex-col sm:flex-row items-stretch h-full w-full max-w-3xl gap-2 overflow-hidden">
            {ponds.map((pond) => {
              const isExpanded = expandedPond === pond.id;
              const isCurrent = currentPond === pond.id;
              const IconComponent = pond.icon;

              return (
                <div
                  key={pond.id}
                  onClick={() => handleCardTap(pond.id, !pond.unlocked)}
                  className={`
                    relative overflow-hidden cursor-pointer transition-all duration-500 ease-[cubic-bezier(0.05,0.61,0.41,0.95)]
                    rounded-2xl sm:rounded-3xl shadow-xl
                    ${isExpanded 
                      ? 'flex-[8] sm:flex-[10]' 
                      : 'flex-1'
                    }
                    ${!pond.unlocked ? 'cursor-not-allowed' : ''}
                  `}
                  style={{
                    minHeight: isExpanded ? '120px' : '50px',
                    minWidth: isExpanded ? undefined : undefined,
                  }}
                >
                  {/* Background Image */}
                  <div 
                    className={`
                      absolute inset-0 bg-cover bg-center transition-all duration-500
                      ${isExpanded ? 'bg-[length:auto_100%] sm:bg-[length:auto_100%]' : 'bg-[length:auto_200%] sm:bg-[length:auto_120%]'}
                    `}
                    style={{
                      backgroundImage: `url(${pond.backgroundImage})`,
                      filter: !pond.unlocked ? 'grayscale(80%) brightness(0.4)' : 'none',
                    }}
                  />

                  {/* Gradient Overlay Fallback */}
                  <div 
                    className="absolute inset-0 opacity-30"
                    style={{ background: pond.gradientFallback }}
                  />

                  {/* Shadow overlay at bottom */}
                  <div 
                    className={`
                      absolute left-0 right-0 bottom-0 transition-all duration-500
                      ${isExpanded 
                        ? 'h-24 sm:h-32 shadow-[inset_0_-100px_80px_-60px_rgba(0,0,0,0.8)]' 
                        : 'h-16 shadow-[inset_0_-40px_40px_-20px_rgba(0,0,0,0.6)]'
                      }
                    `}
                  />

                  {/* Lock overlay */}
                  {!pond.unlocked && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="text-center flex flex-row sm:flex-col items-center gap-2">
                        <Lock className="w-6 h-6 sm:w-8 sm:h-8 text-white/60" />
                        {isExpanded && (
                          <p className="text-white/60 text-xs px-4">
                            {pond.requirement}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Current indicator */}
                  {isCurrent && pond.unlocked && (
                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-green-500 flex items-center justify-center shadow-lg">
                      <Check className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
                    </div>
                  )}

                  {/* Tap hint when expanded */}
                  {isExpanded && pond.unlocked && (
                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 py-1 rounded-full bg-white/20 backdrop-blur-sm">
                      <span className="text-[10px] sm:text-xs text-white font-medium">Tap to select</span>
                    </div>
                  )}

                  {/* Label */}
                  <div 
                    className={`
                      absolute flex items-center gap-2 sm:gap-3 transition-all duration-500 ease-[cubic-bezier(0.05,0.61,0.41,0.95)]
                      ${isExpanded ? 'bottom-3 left-3 sm:bottom-5 sm:left-5' : 'bottom-2 left-2 sm:bottom-3 sm:left-3'}
                    `}
                  >
                    {/* Icon circle */}
                    <div 
                      className={`
                        flex items-center justify-center rounded-full bg-white shadow-lg transition-all duration-300
                        ${isExpanded ? 'w-9 h-9 sm:w-10 sm:h-10' : 'w-7 h-7 sm:w-8 sm:h-8'}
                      `}
                      style={{ color: pond.accentColor }}
                    >
                      <IconComponent className={`${isExpanded ? 'w-4 h-4 sm:w-5 sm:h-5' : 'w-3 h-3 sm:w-4 sm:h-4'}`} />
                    </div>

                    {/* Text info */}
                    <div 
                      className={`
                        flex flex-col justify-center text-white whitespace-nowrap overflow-hidden
                        transition-all duration-500 ease-[cubic-bezier(0.05,0.61,0.41,0.95)]
                      `}
                    >
                      <div 
                        className={`
                          font-bold text-sm sm:text-base transition-all duration-500 delay-75 drop-shadow-lg
                          ${isExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-5 hidden sm:block'}
                        `}
                      >
                        {pond.name}
                      </div>
                      <div 
                        className={`
                          text-xs sm:text-sm text-white/80 transition-all duration-500 delay-100 drop-shadow
                          ${isExpanded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-5 hidden'}
                        `}
                      >
                        {pond.description}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PondSelector;
