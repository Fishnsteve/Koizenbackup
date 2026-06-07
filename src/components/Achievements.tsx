
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Star, Target, Zap, Crown, Medal } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

const Achievements = () => {
  const { achievements, score, level } = useGameStore();

  const achievementList = [
    {
      id: 'first_orb',
      name: 'First Taste',
      description: 'Collect your first orb',
      icon: Star,
      unlocked: achievements.includes('first_orb') || score > 0,
      color: 'text-yellow-500',
      rarity: 'common'
    },
    {
      id: 'score_100',
      name: 'Century Swimmer',
      description: 'Reach 100 points',
      icon: Target,
      unlocked: achievements.includes('score_100') || score >= 100,
      color: 'text-blue-500',
      rarity: 'common'
    },
    {
      id: 'score_500',
      name: 'Dedicated Drifter',
      description: 'Reach 500 points',
      icon: Medal,
      unlocked: achievements.includes('score_500') || score >= 500,
      color: 'text-purple-500',
      rarity: 'rare'
    },
    {
      id: 'level_5',
      name: 'Growing Strong',
      description: 'Reach level 5',
      icon: Zap,
      unlocked: achievements.includes('level_5') || level >= 5,
      color: 'text-green-500',
      rarity: 'rare'
    },
    {
      id: 'level_10',
      name: 'Master of Waters',
      description: 'Reach level 10',
      icon: Crown,
      unlocked: achievements.includes('level_10') || level >= 10,
      color: 'text-red-500',
      rarity: 'epic'
    },
    {
      id: 'zen_master',
      name: 'Zen Master',
      description: 'Play for 10 minutes straight',
      icon: Trophy,
      unlocked: achievements.includes('zen_master'),
      color: 'text-orange-500',
      rarity: 'legendary'
    }
  ];

  const unlockedCount = achievementList.filter(a => a.unlocked).length;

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
    <Dialog>
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm"
          className="bg-gradient-to-br from-orange-500 to-red-600 text-white border-none hover:from-orange-600 hover:to-red-700 shadow-md w-14 h-14 p-0 rounded-xl touch-manipulation active:scale-95 transition-all duration-200"
          title="Achievements"
        >
          <Trophy className="w-6 h-6" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-[90vw] w-full max-h-[90vh] overflow-hidden p-6">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent flex items-center gap-3">
            <Trophy className="w-6 h-6 text-orange-500" />
            Achievements
          </DialogTitle>
          <p className="text-base text-gray-600 bg-gray-50 rounded-xl px-4 py-2 border">
            {unlockedCount} of {achievementList.length} achievements earned
          </p>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[calc(90vh-10rem)] pb-2">
          <div className="grid grid-cols-2 gap-4">
            {achievementList.map((achievement) => {
              const Icon = achievement.icon;
              return (
                <Card 
                  key={achievement.id} 
                  className={`p-4 rounded-xl transition-all duration-200 ${
                    achievement.unlocked 
                      ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200 shadow-md' 
                      : 'bg-gray-50 opacity-60 shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                      achievement.unlocked 
                        ? 'bg-green-100 text-green-600' 
                        : 'bg-gray-200 text-gray-400'
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className={`font-bold text-base ${
                          achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                        }`}>
                          {achievement.name}
                        </h3>
                        <Badge className={`${getRarityColor(achievement.rarity)} text-xs flex-shrink-0 rounded-full`} variant="secondary">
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
                      <div className="text-green-500 flex-shrink-0">
                        <Trophy className="w-5 h-5" />
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default Achievements;
