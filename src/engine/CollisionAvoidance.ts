
export interface Fish {
  x: number;
  y: number;
  width: number;
  height: number;
  vx?: number;
  vy?: number;
  id?: string | number;
}

export interface CollisionForce {
  x: number;
  y: number;
  strength: number;
}

export class CollisionAvoidance {
  private overlapThreshold: number = 0.35; // 35% overlap threshold
  private avoidanceStrength: number = 0.8;
  private maxAvoidanceDistance: number = 120;

  /**
   * Calculate overlap percentage between two rectangular fish
   */
  private calculateOverlap(fish1: Fish, fish2: Fish): number {
    const left = Math.max(fish1.x, fish2.x);
    const right = Math.min(fish1.x + fish1.width, fish2.x + fish2.width);
    const top = Math.max(fish1.y, fish2.y);
    const bottom = Math.min(fish1.y + fish1.height, fish2.y + fish2.height);

    if (left >= right || top >= bottom) {
      return 0; // No overlap
    }

    const overlapArea = (right - left) * (bottom - top);
    const fish1Area = fish1.width * fish1.height;
    const fish2Area = fish2.width * fish2.height;
    const minArea = Math.min(fish1Area, fish2Area);

    return overlapArea / minArea;
  }

  /**
   * Calculate distance between two fish centers
   */
  private getDistance(fish1: Fish, fish2: Fish): number {
    const dx = (fish1.x + fish1.width / 2) - (fish2.x + fish2.width / 2);
    const dy = (fish1.y + fish1.height / 2) - (fish2.y + fish2.height / 2);
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Calculate avoidance force for a fish based on nearby fish
   */
  calculateAvoidanceForce(currentFish: Fish, nearbyFish: Fish[]): CollisionForce {
    let totalForceX = 0;
    let totalForceY = 0;
    let forceCount = 0;

    for (const otherFish of nearbyFish) {
      if (otherFish.id === currentFish.id) continue;

      const distance = this.getDistance(currentFish, otherFish);
      
      // Only consider fish within avoidance distance
      if (distance > this.maxAvoidanceDistance) continue;

      const overlap = this.calculateOverlap(currentFish, otherFish);
      
      // Apply avoidance if overlap exceeds threshold
      if (overlap > this.overlapThreshold) {
        const currentCenterX = currentFish.x + currentFish.width / 2;
        const currentCenterY = currentFish.y + currentFish.height / 2;
        const otherCenterX = otherFish.x + otherFish.width / 2;
        const otherCenterY = otherFish.y + otherFish.height / 2;

        // Calculate direction to move away from other fish
        const dx = currentCenterX - otherCenterX;
        const dy = currentCenterY - otherCenterY;
        
        // Normalize direction
        const length = Math.sqrt(dx * dx + dy * dy);
        if (length > 0) {
          const normalizedDx = dx / length;
          const normalizedDy = dy / length;
          
          // Force strength based on overlap intensity and distance
          const overlapIntensity = Math.min(overlap / this.overlapThreshold, 2.0);
          const distanceFactor = Math.max(0, 1 - (distance / this.maxAvoidanceDistance));
          const forceStrength = this.avoidanceStrength * overlapIntensity * distanceFactor;
          
          totalForceX += normalizedDx * forceStrength;
          totalForceY += normalizedDy * forceStrength;
          forceCount++;
        }
      }
    }

    // Average the forces if multiple fish are affecting this one
    if (forceCount > 0) {
      totalForceX /= forceCount;
      totalForceY /= forceCount;
    }

    return {
      x: totalForceX,
      y: totalForceY,
      strength: Math.sqrt(totalForceX * totalForceX + totalForceY * totalForceY)
    };
  }

  /**
   * Apply collision avoidance to fish movement
   */
  applyAvoidance(currentFish: Fish, nearbyFish: Fish[], deltaTime: number = 1): { vx: number; vy: number } {
    const avoidanceForce = this.calculateAvoidanceForce(currentFish, nearbyFish);
    
    // Get current velocity or default to 0
    const currentVx = currentFish.vx || 0;
    const currentVy = currentFish.vy || 0;
    
    // Apply avoidance force to velocity
    const dampening = 0.95; // Slight dampening to prevent jittery movement
    const newVx = (currentVx + avoidanceForce.x * deltaTime) * dampening;
    const newVy = (currentVy + avoidanceForce.y * deltaTime) * dampening;
    
    // Limit maximum velocity to prevent fish from moving too fast
    const maxVelocity = 3.0;
    const velocityMagnitude = Math.sqrt(newVx * newVx + newVy * newVy);
    
    if (velocityMagnitude > maxVelocity) {
      const scale = maxVelocity / velocityMagnitude;
      return {
        vx: newVx * scale,
        vy: newVy * scale
      };
    }
    
    return { vx: newVx, vy: newVy };
  }

  /**
   * Get fish within avoidance range for performance optimization
   */
  getNearbyFish(currentFish: Fish, allFish: Fish[]): Fish[] {
    return allFish.filter(fish => {
      if (fish.id === currentFish.id) return false;
      const distance = this.getDistance(currentFish, fish);
      return distance <= this.maxAvoidanceDistance * 1.2; // Slightly larger range for early detection
    });
  }

  /**
   * Update avoidance settings
   */
  updateSettings(overlapThreshold?: number, avoidanceStrength?: number, maxDistance?: number) {
    if (overlapThreshold !== undefined) {
      this.overlapThreshold = Math.max(0.1, Math.min(1.0, overlapThreshold));
    }
    if (avoidanceStrength !== undefined) {
      this.avoidanceStrength = Math.max(0.1, Math.min(3.0, avoidanceStrength));
    }
    if (maxDistance !== undefined) {
      this.maxAvoidanceDistance = Math.max(50, Math.min(300, maxDistance));
    }
  }
}

export const collisionAvoidance = new CollisionAvoidance();
