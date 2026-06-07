
import { Button } from '@/components/ui/button';
import { Play } from 'lucide-react';

interface PauseOverlayProps {
  onResume: () => void;
}

const PauseOverlay = ({ onResume }: PauseOverlayProps) => {
  return (
    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-30 flex items-center justify-center">
      <div className="bg-white rounded-2xl p-8 text-center shadow-2xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Game Paused</h2>
        <p className="text-gray-600 mb-6">Take a moment to breathe...</p>
        <Button onClick={onResume} className="bg-teal-500 hover:bg-teal-600">
          <Play className="w-4 h-4 mr-2" />
          Resume
        </Button>
      </div>
    </div>
  );
};

export default PauseOverlay;
