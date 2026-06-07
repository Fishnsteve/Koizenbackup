
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Trophy, Target, Zap, Crown } from 'lucide-react';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const AchievementsModal = ({ isOpen, onClose }: AchievementsModalProps) => {
  const achievements = [
    {
      id: 'first_catch',
      name: 'First Catch',
      description: 'Collect your first orb',
      icon: Target,
      unlocked: true,
      rarity: 'common'
    },
    {
      id: 'level_master',
      name: 'Level Master',
      description: 'Reach Level 5',
      icon: Trophy,
      unlocked: true,
      rarity: 'rare'
    },
    {
      id: 'color_collector',
      name: 'Color Collector',
      description: 'Unlock 3 different koi colors',
      icon: Star,
      unlocked: false,
      rarity: 'epic'
    },
    {
      id: 'zen_master',
      name: 'Zen Master',
      description: 'Play for 10 minutes in zen mode',
      icon: Zap,
      unlocked: false,
      rarity: 'legendary'
    },
    {
      id: 'pond_explorer',
      name: 'Pond Explorer',
      description: 'Visit all pond environments',
      icon: Crown,
      unlocked: false,
      rarity: 'legendary'
    }
  ];

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'bg-gray-100 text-gray-700';
      case 'rare': return 'bg-blue-100 text-blue-700';
      case 'epic': return 'bg-purple-100 text-purple-700';
      case 'legendary': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-teal-600 bg-clip-text text-transparent flex items-center gap-2">
            <Star className="w-6 h-6 text-yellow-500" />
            Achievements
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pb-4">
          <div className="grid gap-3">
            {achievements.map((achievement) => {
              const Icon = achievement.icon;
              return (
                <Card 
                  key={achievement.id} 
                  className={`p-4 transition-all duration-200 ${
                    achievement.unlocked 
                      ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
                      : 'bg-gray-50 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      achievement.unlocked 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-gray-200 text-gray-400'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-semibold ${
                          achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                        }`}>
                          {achievement.name}
                        </h3>
                        <Badge className={getRarityColor(achievement.rarity)} variant="secondary">
                          {achievement.rarity}
                        </Badge>
                      </div>
                      <p className={`text-sm ${
                        achievement.unlocked ? 'text-gray-600' : 'text-gray-400'
                      }`}>
                        {achievement.description}
                      </p>
                    </div>

                    {achievement.unlocked && (
                      <div className="text-green-500">
                        <Trophy className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="text-center pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              {achievements.filter(a => a.unlocked).length} of {achievements.length} achievements unlocked
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AchievementsModal;
