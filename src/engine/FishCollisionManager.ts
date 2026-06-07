import { Fish, collisionAvoidance } from './CollisionAvoidance';

export interface GameFish {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  id: string | number;
  type?: string;
  color?: string;
  size?: number;
  speed?: number;
}

export class FishCollisionManager {
  private lastUpdateTime: number = 0;
  private enabled: boolean = true;

  constructor() {
    // Initialize with balanced settings for good visual behavior
    collisionAvoidance.updateSettings(0.35, 0.8, 120);
  }

  /**
   * Convert game fish to collision system format
   */
  private convertToCollisionFish(gameFish: GameFish[]): Fish[] {
    return gameFish.map(fish => ({
      x: fish.x,
      y: fish.y,
      width: fish.width,
      height: fish.height,
      vx: fish.vx,
      vy: fish.vy,
      id: fish.id
    }));
  }

  /**
   * Update fish positions with collision avoidance
   */
  updateFishCollisions(gameFish: GameFish[], currentTime: number): GameFish[] {
    if (!this.enabled || gameFish.length < 2) {
      return gameFish;
    }

    // Calculate delta time for smooth movement
    const deltaTime = this.lastUpdateTime > 0 ? 
      Math.min((currentTime - this.lastUpdateTime) / 16.67, 2.0) : 1.0; // Cap at 2x normal speed
    
    this.lastUpdateTime = currentTime;

    // Convert to collision system format
    const collisionFish = this.convertToCollisionFish(gameFish);
    
    // Apply collision avoidance
    const updatedFish: GameFish[] = [];
    
    for (let i = 0; i < gameFish.length; i++) {
      const originalFish = gameFish[i];
      const nearbyFish = collisionAvoidance.getNearbyFish(collisionFish[i], collisionFish);
      
      if (nearbyFish.length > 0) {
        const avoidanceVelocity = collisionAvoidance.applyAvoidance(
          collisionFish[i], 
          nearbyFish, 
          deltaTime
        );
        
        // Blend avoidance with original movement, preserving fish's natural behavior
        const blendFactor = Math.min(0.6, avoidanceVelocity.vx * avoidanceVelocity.vx + avoidanceVelocity.vy * avoidanceVelocity.vy);
        
        updatedFish.push({
          ...originalFish,
          vx: originalFish.vx * (1 - blendFactor) + avoidanceVelocity.vx * blendFactor,
          vy: originalFish.vy * (1 - blendFactor) + avoidanceVelocity.vy * blendFactor
        });
      } else {
        // No nearby fish, keep original movement
        updatedFish.push(originalFish);
      }
    }

    return updatedFish;
  }

  /**
   * Enable or disable collision avoidance
   */
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  /**
   * Update collision avoidance settings
   */
  updateSettings(overlapThreshold?: number, avoidanceStrength?: number, maxDistance?: number) {
    collisionAvoidance.updateSettings(overlapThreshold, avoidanceStrength, maxDistance);
  }

  /**
   * Get current collision stats for debugging
   */
  getCollisionStats(gameFish: GameFish[]): {
    totalFish: number;
    fishWithNearby: number;
    averageNearbyCount: number;
  } {
    if (gameFish.length < 2) {
      return { totalFish: gameFish.length, fishWithNearby: 0, averageNearbyCount: 0 };
    }

    const collisionFish = this.convertToCollisionFish(gameFish);
    let fishWithNearby = 0;
    let totalNearbyCount = 0;

    for (const fish of collisionFish) {
      const nearby = collisionAvoidance.getNearbyFish(fish, collisionFish);
      if (nearby.length > 0) {
        fishWithNearby++;
        totalNearbyCount += nearby.length;
      }
    }

    return {
      totalFish: gameFish.length,
      fishWithNearby,
      averageNearbyCount: fishWithNearby > 0 ? totalNearbyCount / fishWithNearby : 0
    };
  }
}

export const fishCollisionManager = new FishCollisionManager();
