/**
 * PerformanceManager - Comprehensive optimization system for 4K/Ultra-HD displays
 * Implements resolution scaling, culling, throttling, and performance monitoring
 */

export interface PerformanceConfig {
  maxInternalWidth: number;
  maxInternalHeight: number;
  enableRetinaRendering: boolean;
  cullingEnabled: boolean;
  throttleNonCritical: boolean;
  throttleInterval: number; // frames to skip for non-critical updates
  performanceMonitoring: boolean;
}

export interface PerformanceStats {
  fps: number;
  frameTime: number;
  drawCalls: number;
  activeEntities: number;
  culledEntities: number;
  memoryUsage: number;
  renderScale: number;
  internalResolution: string;
  displayResolution: string;
}

export interface CullableEntity {
  x: number;
  y: number;
  size?: number;
  radius?: number;
}

export class PerformanceManager {
  private config: PerformanceConfig;
  private stats: PerformanceStats;
  private frameCount = 0;
  private lastFrameTime = 0;
  private fpsUpdateTime = 0;
  private renderScale = 1;
  private cullingBounds = { 
    left: 0, 
    right: 0, 
    top: 0, 
    bottom: 0,
    margin: 100 // Extra margin for smooth culling
  };
  private throttleCounter = 0;
  private drawCallCounter = 0;

  constructor(canvas: HTMLCanvasElement, config?: Partial<PerformanceConfig>) {
    this.config = {
      maxInternalWidth: 1920,
      maxInternalHeight: 1080,
      enableRetinaRendering: false,
      cullingEnabled: true,
      throttleNonCritical: true,
      throttleInterval: 2, // Skip 2 frames for non-critical updates
      performanceMonitoring: true,
      ...config
    };

    this.stats = {
      fps: 0,
      frameTime: 0,
      drawCalls: 0,
      activeEntities: 0,
      culledEntities: 0,
      memoryUsage: 0,
      renderScale: 1,
      internalResolution: '',
      displayResolution: '',
    };

    this.initializeCanvas(canvas);
  }

  /**
   * Initialize canvas with optimized scaling for 4K displays
   */
  private initializeCanvas(canvas: HTMLCanvasElement): void {
    const container = canvas.parentElement;
    if (!container) return;

    // Get actual display size
    const displayWidth = container.clientWidth;
    const displayHeight = container.clientHeight;
    
    // Calculate optimal internal resolution
    const { internalWidth, internalHeight, scale } = this.calculateOptimalResolution(
      displayWidth, 
      displayHeight
    );

    // Set internal canvas size (what we render to)
    canvas.width = internalWidth;
    canvas.height = internalHeight;

    // Set CSS size (what displays to user) - this handles the scaling
    canvas.style.width = `${displayWidth}px`;
    canvas.style.height = `${displayHeight}px`;
    
    // Disable retina rendering for better performance
    if (!this.config.enableRetinaRendering) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Reset transform to prevent double scaling
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      }
    }

    this.renderScale = scale;
    this.updateCullingBounds(internalWidth, internalHeight);
    this.updateStats(displayWidth, displayHeight, internalWidth, internalHeight);

    console.log(`🎮 Performance Manager: Rendering at ${internalWidth}x${internalHeight}, scaling to ${displayWidth}x${displayHeight} (${scale.toFixed(2)}x)`);
  }

  /**
   * Calculate optimal internal resolution based on display size
   */
  private calculateOptimalResolution(displayWidth: number, displayHeight: number): {
    internalWidth: number;
    internalHeight: number;
    scale: number;
  } {
    // Cap internal resolution to configured maximums
    let internalWidth = Math.min(displayWidth, this.config.maxInternalWidth);
    let internalHeight = Math.min(displayHeight, this.config.maxInternalHeight);

    // Maintain aspect ratio
    const displayAspect = displayWidth / displayHeight;
    const maxAspect = this.config.maxInternalWidth / this.config.maxInternalHeight;

    if (displayAspect > maxAspect) {
      // Display is wider - limit by height
      internalHeight = Math.min(internalHeight, this.config.maxInternalHeight);
      internalWidth = internalHeight * displayAspect;
      internalWidth = Math.min(internalWidth, this.config.maxInternalWidth);
    } else {
      // Display is taller - limit by width
      internalWidth = Math.min(internalWidth, this.config.maxInternalWidth);
      internalHeight = internalWidth / displayAspect;
      internalHeight = Math.min(internalHeight, this.config.maxInternalHeight);
    }

    const scale = displayWidth / internalWidth;
    
    return { internalWidth, internalHeight, scale };
  }

  /**
   * Update culling bounds based on current viewport
   */
  private updateCullingBounds(width: number, height: number): void {
    this.cullingBounds = {
      left: -this.cullingBounds.margin,
      right: width + this.cullingBounds.margin,
      top: -this.cullingBounds.margin,
      bottom: height + this.cullingBounds.margin,
      margin: this.cullingBounds.margin
    };
  }

  /**
   * Check if entity should be culled (not rendered/updated)
   */
  public shouldCullEntity(entity: CullableEntity): boolean {
    if (!this.config.cullingEnabled) return false;

    const size = entity.size || entity.radius || 0;
    const bounds = this.cullingBounds;

    return (
      entity.x + size < bounds.left ||
      entity.x - size > bounds.right ||
      entity.y + size < bounds.top ||
      entity.y - size > bounds.bottom
    );
  }

  /**
   * Check if non-critical update should be skipped for performance
   */
  public shouldThrottleUpdate(): boolean {
    if (!this.config.throttleNonCritical) return false;

    this.throttleCounter++;
    if (this.throttleCounter >= this.config.throttleInterval) {
      this.throttleCounter = 0;
      return false; // Don't skip this frame
    }
    return true; // Skip this frame
  }

  /**
   * Increment draw call counter for performance monitoring
   */
  public recordDrawCall(): void {
    this.drawCallCounter++;
  }

  /**
   * Start frame timing
   */
  public startFrame(): void {
    this.lastFrameTime = performance.now();
    this.drawCallCounter = 0;
  }

  /**
   * End frame timing and update stats
   */
  public endFrame(activeEntities: number, culledEntities: number): void {
    if (!this.config.performanceMonitoring) return;

    this.frameCount++;
    const currentTime = performance.now();
    const frameTime = currentTime - this.lastFrameTime;

    // Update FPS every second
    if (currentTime - this.fpsUpdateTime >= 1000) {
      this.stats.fps = Math.round((this.frameCount * 1000) / (currentTime - this.fpsUpdateTime));
      this.frameCount = 0;
      this.fpsUpdateTime = currentTime;
    }

    this.stats.frameTime = frameTime;
    this.stats.drawCalls = this.drawCallCounter;
    this.stats.activeEntities = activeEntities;
    this.stats.culledEntities = culledEntities;
    this.stats.renderScale = this.renderScale;

    // Update memory usage if available
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      this.stats.memoryUsage = Math.round(memory.usedJSHeapSize / 1024 / 1024);
    }
  }

  /**
   * Handle canvas resize with performance optimizations
   */
  public handleResize(canvas: HTMLCanvasElement): void {
    this.initializeCanvas(canvas);
  }

  /**
   * Get current performance statistics
   */
  public getStats(): PerformanceStats {
    return { ...this.stats };
  }

  /**
   * Update performance configuration
   */
  public updateConfig(newConfig: Partial<PerformanceConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  /**
   * Get current configuration
   */
  public getConfig(): PerformanceConfig {
    return { ...this.config };
  }

  /**
   * Update stats display information
   */
  private updateStats(displayWidth: number, displayHeight: number, internalWidth: number, internalHeight: number): void {
    this.stats.displayResolution = `${displayWidth}x${displayHeight}`;
    this.stats.internalResolution = `${internalWidth}x${internalHeight}`;
  }

  /**
   * Get culling bounds for external use
   */
  public getCullingBounds() {
    return { ...this.cullingBounds };
  }

  /**
   * Reset performance counters
   */
  public reset(): void {
    this.frameCount = 0;
    this.lastFrameTime = 0;
    this.fpsUpdateTime = performance.now();
    this.drawCallCounter = 0;
    this.throttleCounter = 0;
  }
}