/**
 * StaticLayerCache - Caches static background layers for performance
 * Flattens terrain, pond floor, and other static elements into single render passes
 */

export interface CachedLayer {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  isDirty: boolean;
  lastUpdate: number;
}

export interface LayerDependencies {
  currentPond: string;
  canvasWidth: number;
  canvasHeight: number;
  [key: string]: any;
}

export class StaticLayerCache {
  private layers: Map<string, CachedLayer> = new Map();
  private dependencies: Map<string, LayerDependencies> = new Map();

  /**
   * Create or get a cached layer
   */
  public getLayer(layerName: string, width: number, height: number): CachedLayer {
    let layer = this.layers.get(layerName);
    
    if (!layer || layer.canvas.width !== width || layer.canvas.height !== height) {
      // Create new layer or resize existing
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error(`Failed to get 2D context for layer: ${layerName}`);
      }

      layer = {
        canvas,
        ctx,
        isDirty: true,
        lastUpdate: 0
      };
      
      this.layers.set(layerName, layer);
    }

    return layer;
  }

  /**
   * Mark a layer as dirty (needs re-rendering)
   */
  public markDirty(layerName: string): void {
    const layer = this.layers.get(layerName);
    if (layer) {
      layer.isDirty = true;
    }
  }

  /**
   * Mark all layers as dirty
   */
  public markAllDirty(): void {
    for (const layer of this.layers.values()) {
      layer.isDirty = true;
    }
  }

  /**
   * Check if layer needs update based on dependencies
   */
  public needsUpdate(layerName: string, dependencies: LayerDependencies): boolean {
    const layer = this.layers.get(layerName);
    if (!layer) return true;

    if (layer.isDirty) return true;

    const oldDeps = this.dependencies.get(layerName);
    if (!oldDeps) return true;

    // Check if any dependencies changed
    for (const [key, value] of Object.entries(dependencies)) {
      if (oldDeps[key] !== value) {
        return true;
      }
    }

    return false;
  }

  /**
   * Update dependencies for a layer
   */
  public updateDependencies(layerName: string, dependencies: LayerDependencies): void {
    this.dependencies.set(layerName, { ...dependencies });
  }

  /**
   * Render cached layer to target canvas
   */
  public renderLayer(targetCtx: CanvasRenderingContext2D, layerName: string, x = 0, y = 0): boolean {
    const layer = this.layers.get(layerName);
    if (!layer || layer.isDirty) return false;

    targetCtx.drawImage(layer.canvas, x, y);
    return true;
  }

  /**
   * Cache pond background layer
   */
  public cachePondBackground(
    layerName: string,
    width: number,
    height: number,
    currentPond: string,
    renderFunction: (ctx: CanvasRenderingContext2D) => void
  ): void {
    const dependencies: LayerDependencies = {
      currentPond,
      canvasWidth: width,
      canvasHeight: height
    };

    if (!this.needsUpdate(layerName, dependencies)) {
      return; // Layer is up to date
    }

    const layer = this.getLayer(layerName, width, height);
    
    // Clear the layer
    layer.ctx.clearRect(0, 0, width, height);
    
    // Render the static content
    renderFunction(layer.ctx);
    
    // Mark as clean and update timestamp
    layer.isDirty = false;
    layer.lastUpdate = Date.now();
    
    // Update dependencies
    this.updateDependencies(layerName, dependencies);
    
    console.log(`🎨 Cached static layer: ${layerName} (${width}x${height})`);
  }

  /**
   * Cache pond floor layer with static elements
   */
  public cachePondFloor(
    layerName: string,
    width: number,
    height: number,
    currentPond: string,
    pondFloorElements: any[],
    renderFunction: (ctx: CanvasRenderingContext2D, elements: any[]) => void
  ): void {
    const dependencies: LayerDependencies = {
      currentPond,
      canvasWidth: width,
      canvasHeight: height,
      elementCount: pondFloorElements.length
    };

    if (!this.needsUpdate(layerName, dependencies)) {
      return;
    }

    const layer = this.getLayer(layerName, width, height);
    
    // Clear and render
    layer.ctx.clearRect(0, 0, width, height);
    renderFunction(layer.ctx, pondFloorElements);
    
    layer.isDirty = false;
    layer.lastUpdate = Date.now();
    this.updateDependencies(layerName, dependencies);
  }

  /**
   * Cache terrain/cliff layer
   */
  public cacheTerrainLayer(
    layerName: string,
    width: number,
    height: number,
    currentPond: string,
    terrainData: any,
    renderFunction: (ctx: CanvasRenderingContext2D, data: any) => void
  ): void {
    const dependencies: LayerDependencies = {
      currentPond,
      canvasWidth: width,
      canvasHeight: height,
      terrainHash: this.hashObject(terrainData)
    };

    if (!this.needsUpdate(layerName, dependencies)) {
      return;
    }

    const layer = this.getLayer(layerName, width, height);
    
    layer.ctx.clearRect(0, 0, width, height);
    renderFunction(layer.ctx, terrainData);
    
    layer.isDirty = false;
    layer.lastUpdate = Date.now();
    this.updateDependencies(layerName, dependencies);
  }

  /**
   * Get cached layer canvas for direct use
   */
  public getLayerCanvas(layerName: string): HTMLCanvasElement | null {
    const layer = this.layers.get(layerName);
    return layer?.canvas || null;
  }

  /**
   * Clear all cached layers
   */
  public clearAll(): void {
    this.layers.clear();
    this.dependencies.clear();
  }

  /**
   * Remove specific layer
   */
  public removeLayer(layerName: string): void {
    this.layers.delete(layerName);
    this.dependencies.delete(layerName);
  }

  /**
   * Get cache statistics
   */
  public getStats() {
    const stats = {
      totalLayers: this.layers.size,
      dirtyLayers: 0,
      totalMemory: 0
    };

    for (const layer of this.layers.values()) {
      if (layer.isDirty) stats.dirtyLayers++;
      stats.totalMemory += layer.canvas.width * layer.canvas.height * 4; // 4 bytes per pixel
    }

    stats.totalMemory = Math.round(stats.totalMemory / 1024 / 1024); // Convert to MB

    return stats;
  }

  /**
   * Simple hash function for objects
   */
  private hashObject(obj: any): string {
    return JSON.stringify(obj);
  }

  /**
   * Preload common layers for better performance
   */
  public preloadLayers(width: number, height: number, ponds: string[]): void {
    const commonLayers = ['background', 'pondFloor', 'terrain'];
    
    for (const pond of ponds) {
      for (const layerType of commonLayers) {
        const layerName = `${pond}_${layerType}`;
        this.getLayer(layerName, width, height);
      }
    }
    
    console.log(`🚀 Preloaded ${commonLayers.length * ponds.length} static layers`);
  }
}