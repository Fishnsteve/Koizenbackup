/**
 * Professional Physics Engine for Fluid Game Dynamics
 * Provides realistic physics simulation for fish movement, water effects, and interactions
 */

import { perlin2D } from '../utils/perlin';

export interface PhysicsBody {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  accelerationX: number;
  accelerationY: number;
  mass: number;
  drag: number;
  size: number;
}

export interface FluidForce {
  x: number;
  y: number;
  strength: number;
  radius: number;
  type: 'current' | 'vortex' | 'turbulence';
}

export class EnhancedPhysicsEngine {
  private static readonly WATER_DENSITY = 1.0;
  private static readonly VISCOSITY = 0.02;
  private static readonly BUOYANCY_FORCE = 0.1;
  private static readonly MAX_VELOCITY = 12;
  
  private fluidForces: FluidForce[] = [];
  private waterCurrents: Array<{
    x: number;
    y: number;
    directionX: number;
    directionY: number;
    strength: number;
    radius: number;
  }> = [];
  
  constructor(canvasWidth: number, canvasHeight: number) {
    this.generateWaterCurrents(canvasWidth, canvasHeight);
  }
  
  /**
   * Updates physics for a body with professional fluid dynamics
   */
  updateBody(body: PhysicsBody, targetX: number, targetY: number, deltaTime: number): void {
    // Calculate desired direction
    const dx = targetX - body.x;
    const dy = targetY - body.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance > 1) {
      // Normalize direction
      const directionX = dx / distance;
      const directionY = dy / distance;
      
      // Calculate thrust force (how fish propels itself)
      const thrustForce = this.calculateThrustForce(distance, body.mass);
      
      // Apply thrust
      body.accelerationX += directionX * thrustForce;
      body.accelerationY += directionY * thrustForce;
    }
    
    // Apply fluid dynamics
    this.applyFluidDynamics(body);
    
    // Apply water currents
    this.applyWaterCurrents(body);
    
    // Apply drag force (resistance through water)
    this.applyDragForce(body);
    
    // Apply buoyancy and other water effects
    this.applyWaterEffects(body);
    
    // Update velocity
    body.velocityX += body.accelerationX * deltaTime;
    body.velocityY += body.accelerationY * deltaTime;
    
    // Limit velocity for realistic movement
    this.limitVelocity(body);
    
    // Update position
    body.x += body.velocityX * deltaTime;
    body.y += body.velocityY * deltaTime;
    
    // Reset acceleration for next frame
    body.accelerationX = 0;
    body.accelerationY = 0;
  }
  
  /**
   * Creates realistic ripple physics with advanced wave propagation
   */
  createAdvancedRipple(x: number, y: number, intensity: number = 1): {
    x: number;
    y: number;
    radius: number;
    alpha: number;
    waveHeight: number;
    frequency: number;
    phase: number;
    startTime: number;
  } {
    return {
      x,
      y,
      radius: 0,
      alpha: intensity,
      waveHeight: intensity * 0.5,
      frequency: 2 + Math.random(),
      phase: Math.random() * Math.PI * 2,
      startTime: Date.now()
    };
  }
  
  /**
   * Updates ripple with realistic wave physics
   */
  updateRipple(ripple: any, deltaTime: number): boolean {
    const age = Date.now() - ripple.startTime;
    const maxAge = 3000; // 3 seconds
    
    if (age > maxAge) return false;
    
    // Wave propagation with decreasing amplitude
    ripple.radius += 60 * deltaTime; // Wave speed
    ripple.alpha = (1 - age / maxAge) * 0.8;
    
    // Realistic wave height calculation
    const normalizedAge = age / maxAge;
    ripple.waveHeight = Math.sin(normalizedAge * Math.PI) * 0.5;
    
    return true;
  }
  
  /**
   * Calculates thrust force based on distance and mass
   */
  private calculateThrustForce(distance: number, mass: number): number {
    // Sigmoid function for smooth acceleration curve
    const normalizedDistance = Math.min(distance / 100, 1);
    const sigmoid = 2 / (1 + Math.exp(-normalizedDistance * 6)) - 1;
    return sigmoid * 0.8 / mass;
  }
  
  /**
   * Applies realistic fluid dynamics including turbulence
   */
  private applyFluidDynamics(body: PhysicsBody): void {
    // Calculate Reynolds number for flow characteristics
    const velocity = Math.sqrt(body.velocityX * body.velocityX + body.velocityY * body.velocityY);
    const reynoldsNumber = (velocity * body.size * EnhancedPhysicsEngine.WATER_DENSITY) / EnhancedPhysicsEngine.VISCOSITY;
    
    // Add turbulence based on Reynolds number
    if (reynoldsNumber > 100) {
      const turbulenceStrength = Math.min((reynoldsNumber - 100) / 1000, 0.1);
      const time = Date.now() * 0.001;
      
      const turbulenceX = perlin2D(body.x * 0.01, time) * turbulenceStrength;
      const turbulenceY = perlin2D(body.y * 0.01, time + 100) * turbulenceStrength;
      
      body.accelerationX += turbulenceX;
      body.accelerationY += turbulenceY;
    }
    
    // Vorticity effects for rotating motion
    const vorticity = this.calculateVorticity(body.x, body.y);
    body.accelerationX += -vorticity * body.velocityY * 0.01;
    body.accelerationY += vorticity * body.velocityX * 0.01;
  }
  
  /**
   * Applies water current effects
   */
  private applyWaterCurrents(body: PhysicsBody): void {
    this.waterCurrents.forEach(current => {
      const dx = body.x - current.x;
      const dy = body.y - current.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      
      if (distance < current.radius) {
        const influence = 1 - (distance / current.radius);
        const force = current.strength * influence;
        
        body.accelerationX += current.directionX * force;
        body.accelerationY += current.directionY * force;
      }
    });
  }
  
  /**
   * Applies drag force for realistic water resistance
   */
  private applyDragForce(body: PhysicsBody): void {
    const velocity = Math.sqrt(body.velocityX * body.velocityX + body.velocityY * body.velocityY);
    
    if (velocity > 0) {
      // Quadratic drag for realistic fluid resistance
      const dragMagnitude = 0.5 * EnhancedPhysicsEngine.WATER_DENSITY * velocity * velocity * body.drag;
      const dragX = -(body.velocityX / velocity) * dragMagnitude;
      const dragY = -(body.velocityY / velocity) * dragMagnitude;
      
      body.accelerationX += dragX / body.mass;
      body.accelerationY += dragY / body.mass;
    }
  }
  
  /**
   * Applies buoyancy and other water-specific effects
   */
  private applyWaterEffects(body: PhysicsBody): void {
    // Buoyancy force (slight upward force)
    body.accelerationY -= EnhancedPhysicsEngine.BUOYANCY_FORCE / body.mass;
    
    // Water pressure effects (subtle compression at depth)
    const pressureEffect = body.y * 0.0001;
    body.accelerationY += pressureEffect;
    
    // Surface tension effects near boundaries
    // ... additional water effects can be added here
  }
  
  /**
   * Limits velocity to realistic maximum speeds
   */
  private limitVelocity(body: PhysicsBody): void {
    const velocity = Math.sqrt(body.velocityX * body.velocityX + body.velocityY * body.velocityY);
    
    if (velocity > EnhancedPhysicsEngine.MAX_VELOCITY) {
      const scale = EnhancedPhysicsEngine.MAX_VELOCITY / velocity;
      body.velocityX *= scale;
      body.velocityY *= scale;
    }
  }
  
  /**
   * Calculates vorticity at a given position for realistic fluid rotation
   */
  private calculateVorticity(x: number, y: number): number {
    const time = Date.now() * 0.0005;
    return perlin2D(x * 0.005 + time, y * 0.005 + time) * 2;
  }
  
  /**
   * Generates water currents for environmental effects
   */
  private generateWaterCurrents(width: number, height: number): void {
    const currentCount = 3 + Math.floor(Math.random() * 3);
    
    for (let i = 0; i < currentCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      this.waterCurrents.push({
        x: Math.random() * width,
        y: Math.random() * height,
        directionX: Math.cos(angle),
        directionY: Math.sin(angle),
        strength: 0.02 + Math.random() * 0.03,
        radius: 50 + Math.random() * 100
      });
    }
  }
  
  /**
   * Adds a temporary fluid force (for interactions, power-ups, etc.)
   */
  addFluidForce(force: FluidForce): void {
    this.fluidForces.push(force);
  }
  
  /**
   * Updates and cleans up fluid forces
   */
  updateFluidForces(): void {
    // Update force strengths and remove weak forces
    this.fluidForces = this.fluidForces.filter(force => {
      force.strength *= 0.95; // Decay over time
      return force.strength > 0.01;
    });
  }
  
  /**
   * Creates a physics body from game object
   */
  static createPhysicsBody(x: number, y: number, size: number, mass: number = 1): PhysicsBody {
    return {
      x,
      y,
      velocityX: 0,
      velocityY: 0,
      accelerationX: 0,
      accelerationY: 0,
      mass,
      drag: 0.02 + (size * 0.001), // Larger fish have more drag
      size
    };
  }
  
  /**
   * Calculates interaction forces between two bodies
   */
  static calculateInteractionForce(body1: PhysicsBody, body2: PhysicsBody, type: 'attraction' | 'repulsion' = 'attraction'): { x: number; y: number } {
    const dx = body2.x - body1.x;
    const dy = body2.y - body1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return { x: 0, y: 0 };
    
    const force = (body1.mass * body2.mass) / (distance * distance + 1);
    const direction = type === 'attraction' ? 1 : -1;
    
    return {
      x: (dx / distance) * force * direction * 0.01,
      y: (dy / distance) * force * direction * 0.01
    };
  }
}