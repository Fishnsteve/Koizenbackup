
import { useRef, useCallback } from 'react';
import { CollisionAvoidance, Fish } from '../engine/CollisionAvoidance';

export const useCollisionAvoidance = () => {
  const collisionSystemRef = useRef(new CollisionAvoidance());

  const updateFishPositions = useCallback((fishList: Fish[], deltaTime: number = 1) => {
    const collisionSystem = collisionSystemRef.current;
    const updatedFish: Fish[] = [];

    // Process each fish for collision avoidance
    for (let i = 0; i < fishList.length; i++) {
      const currentFish = fishList[i];
      
      // Get nearby fish for performance optimization
      const nearbyFish = collisionSystem.getNearbyFish(currentFish, fishList);
      
      // Calculate avoidance velocity
      const avoidanceVelocity = collisionSystem.applyAvoidance(currentFish, nearbyFish, deltaTime);
      
      // Create updated fish with new velocity and position
      const updatedFish_item: Fish = {
        ...currentFish,
        vx: avoidanceVelocity.vx,
        vy: avoidanceVelocity.vy,
        x: currentFish.x + avoidanceVelocity.vx * deltaTime,
        y: currentFish.y + avoidanceVelocity.vy * deltaTime
      };
      
      updatedFish.push(updatedFish_item);
    }

    return updatedFish;
  }, []);

  const updateAvoidanceSettings = useCallback((settings: {
    overlapThreshold?: number;
    avoidanceStrength?: number;
    maxDistance?: number;
  }) => {
    collisionSystemRef.current.updateSettings(
      settings.overlapThreshold,
      settings.avoidanceStrength,
      settings.maxDistance
    );
  }, []);

  const checkFishOverlap = useCallback((fish1: Fish, fish2: Fish): number => {
    return collisionSystemRef.current['calculateOverlap'](fish1, fish2);
  }, []);

  return {
    updateFishPositions,
    updateAvoidanceSettings,
    checkFishOverlap,
    collisionSystem: collisionSystemRef.current
  };
};
