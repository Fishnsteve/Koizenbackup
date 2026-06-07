
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';
import AchievementsModal from './AchievementsModal';

const AchievementsButton = () => {
  const [showAchievements, setShowAchievements] = useState(false);

  return (
    <>
      <Button
        onClick={() => setShowAchievements(true)}
        variant="outline"
        size="sm"
        className="bg-gradient-to-r from-blue-500 to-teal-500 text-white border-none hover:from-blue-600 hover:to-teal-600 w-12 h-12 p-0 backdrop-blur-md shadow-lg touch-manipulation active:scale-95 transition-transform"
        title="Achievements"
      >
        <Star className="w-5 h-5" />
      </Button>

      <AchievementsModal 
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
      />
    </>
  );
};

export default AchievementsButton;
