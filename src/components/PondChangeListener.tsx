// src/components/PondChangeListener.tsx
import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { soundService } from '../services/SoundService';

const PondChangeListener = () => {
  const currentPond = useGameStore(state => state.currentPond);

  useEffect(() => {
    console.log('Pond changed to:', currentPond);

    // Example side effect: play a sound on pond change
    try {
      soundService.playPondChangeSound?.();
    } catch (error) {
      console.warn('Pond change sound failed:', error);
    }

    // You can add more pond-change side effects here

  }, [currentPond]);

  return null; // no UI rendered
};

export default PondChangeListener;
