import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Waves, Lock, Check } from 'lucide-react';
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
  const {
    level,
    setCurrentPond,
    isPondUnlocked
  } = useGameStore();
  const {
    toast
  } = useToast();
  const ponds = [{
    id: 'tranquil',
    name: 'Tranquil Waters',
    description: 'Peaceful blue waters with gentle currents',
    unlocked: true,
    preview: 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)',
    requiredLevel: 0
  }, {
    id: 'sunset',
    name: 'Sunset Pond',
    description: 'Golden waters kissed by the evening sun',
    unlocked: true,
    preview: 'linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)',
    requiredLevel: 0
  }, {
    id: 'mystical',
    name: 'Mystical Depths',
    description: 'Deep purple waters with ancient secrets',
    unlocked: isPondUnlocked('mystical'),
    preview: 'linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)',
    requiredLevel: 5,
    requirement: 'Reach Level 5'
  }, {
    id: 'emerald',
    name: 'Emerald Garden',
    description: 'Lush green waters surrounded by lily pads',
    unlocked: isPondUnlocked('emerald'),
    preview: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    requiredLevel: 8,
    requirement: 'Reach Level 8'
  }, {
    id: 'crystal',
    name: 'Crystal Springs',
    description: 'Pure crystal clear mountain waters',
    unlocked: isPondUnlocked('crystal'),
    preview: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
    requiredLevel: 12,
    requirement: 'Reach Level 12'
  }];
  const handleSelectPond = (pondId: string) => {
    const pond = ponds.find(p => p.id === pondId);
    if (!pond) return;
    if (!pond.unlocked) {
      toast({
        title: "Locked",
        description: `${pond.requirement} to unlock`,
        variant: "destructive",
        duration: 1500,
        className: "max-w-[200px] text-sm"
      });
      return;
    }

    // Update the pond in the store
    setCurrentPond(pondId);
    onSelectPond(pondId);
    onClose();
    toast({
      title: `${pond.name}`,
      description: pond.description,
      duration: 1500,
      className: "text-white text-xl sm:text-2xl font-semibold text-center"
    });
  };
  return <Dialog open={isOpen} onOpenChange={onClose}>
  <DialogContent className="!p-0 max-w-2xl w-[92vw] max-h-[85vh] overflow-hidden border border-white/30 rounded-3xl backdrop-blur-2xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] animate-slide-in transition-all duration-300 bg-transparent">
    <div className="relative z-10 p-6 sm:p-8 overflow-y-auto max-h-[85vh] text-white">
      {/* Header */}
      <DialogHeader className="mb-4">
        <DialogTitle className="text-xl font-bold bg-gradient-to-r from-blue-500 to-teal-400 bg-clip-text text-transparent flex items-center gap-2">
          <Waves className="w-5 h-5 text-blue-400" />
          Choose Your Pond
        </DialogTitle>
      </DialogHeader>

      {/* Pond List */}
      <div className="space-y-4 pb-6">
        <div className="grid gap-4">
          {ponds.map(pond => <Card key={pond.id} className={`p-3 cursor-pointer transition-all duration-200 rounded-xl ${pond.unlocked ? 'hover:shadow-lg border-2 border-white/20 bg-white/5 hover:bg-white/10' : 'opacity-60 cursor-not-allowed border border-white/10'} ${currentPond === pond.id ? 'ring-2 ring-blue-300' : 'hover:ring hover:ring-blue-200/30'}`} onClick={() => handleSelectPond(pond.id)}>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg shadow-inner flex items-center justify-center relative overflow-hidden" style={{
                  background: pond.preview
                }}>
                  {currentPond === pond.id && pond.unlocked && <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                      <Check className="w-5 h-5 text-white" />
                    </div>}
                  {!pond.unlocked && <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Lock className="w-4 h-4 text-white" />
                    </div>}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-sm text-white">{pond.name}</h3>
                    {currentPond === pond.id && pond.unlocked && <Badge className="bg-blue-400/20 text-blue-100 text-xs">Active</Badge>}
                    {!pond.unlocked && <Badge variant="secondary" className="bg-gray-700/40 text-gray-300 text-xs">
                        Level {pond.requiredLevel}
                      </Badge>}
                  </div>
                  <p className="text-xs text-gray-300 mb-1">{pond.description}</p>
                  {pond.requirement && !pond.unlocked && <p className="text-xs text-orange-400 font-medium">{pond.requirement}</p>}
                </div>

                {pond.unlocked && currentPond !== pond.id && <Button size="sm" className="touch-manipulation active:scale-95 transition-transform text-xs h-7 px-3 bg-blue-500/60 hover:bg-blue-600/70 text-white">
                    Select
                  </Button>}
              </div>
            </Card>)}
        </div>

        {/* Footer */}
        <div className="text-center pt-4 border-t border-white/20">
          <p className="text-xs text-white/70">
            {ponds.filter(p => p.unlocked).length} of {ponds.length} ponds unlocked
          </p>
          <p className="text-xs text-white/40 mt-1">Current Level: {level}</p>
        </div>
      </div>
    </div>

    {/* Sparkle Effects */}
    <div className="absolute inset-0 pointer-events-none z-0">
      <div className="animate-ping absolute w-20 h-20 rounded-full bg-white/20 top-6 left-6" />
      <div className="animate-ping absolute w-16 h-16 rounded-full bg-blue-300/10 bottom-8 right-8" />
    </div>
  </DialogContent>
  </Dialog>;
};
export default PondSelector;