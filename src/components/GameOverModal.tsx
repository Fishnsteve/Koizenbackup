
import { Button } from '@/components/ui/button';
import { RotateCcw, Home, Trophy } from 'lucide-react';

interface GameOverModalProps {
  finalScore: number;
  finalLevel: number;
  onRestart: () => void;
  onMainMenu: () => void;
}

const GameOverModal = ({ finalScore, finalLevel, onRestart, onMainMenu }: GameOverModalProps) => {
  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 text-center shadow-2xl max-w-md w-full mx-4">
        <div className="mb-6">
          <Trophy className="w-16 h-16 mx-auto text-yellow-500 mb-4" />
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Journey Complete</h2>
          <p className="text-gray-600">Your koi has found peace...</p>
        </div>
        
        <div className="bg-gradient-to-r from-teal-50 to-blue-50 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600 text-base">Final Score:</span>
            <span className="text-2xl font-bold text-teal-600">{finalScore.toLocaleString()}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600 text-base">Level Reached:</span>
            <span className="text-xl font-semibold text-blue-600">{finalLevel}</span>
          </div>
        </div>

        <div className="flex flex-row gap-3">
          <Button 
            onClick={onRestart}
            className="flex-1 bg-teal-500 hover:bg-teal-600"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Play Again
          </Button>
          <Button 
            onClick={onMainMenu}
            variant="outline"
            className="flex-1"
          >
            <Home className="w-4 h-4 mr-2" />
            Main Menu
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GameOverModal;
