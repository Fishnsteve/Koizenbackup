import { Decoration } from './DecorationRenderer';
import { collectibles } from '../shop/data';

export interface DecorationPlacement {
  id: string;
  type: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
  timestamp: number;
}

// Maps decoration IDs to their visual component types
export type DecorationComponentType = 
  | 'orbs' 
  | 'lily_pads' 
  | 'sparkles' 
  | 'particles' 
  | 'bg_layer' 
  | 'bg_fish'
  | 'caustics'
  | 'ripples'
  | 'glowing_plants';

export class DecorationManager {
  private placements: Map<string, DecorationPlacement> = new Map();
  private activeComponentTypes: Set<string> = new Set();
  private canvasWidth: number = 800;
  private canvasHeight: number = 600;

  constructor(canvasWidth: number = 800, canvasHeight: number = 600) {
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
  }

  updateCanvasSize(width: number, height: number) {
    this.canvasWidth = width;
    this.canvasHeight = height;
  }

  addDecoration(decorationId: string): DecorationPlacement | null {
    const collectible = collectibles.find(c => c.id === decorationId);
    if (!collectible) return null;

    // Track component type for game engine to query
    this.activeComponentTypes.add(decorationId);

    // For component-based decorations (orbs, layers, effects), we don't need physical placements
    if (this.isComponentDecoration(decorationId)) {
      return null;
    }

    // Find suitable placement based on decoration category
    const placement = this.findOptimalPlacement(collectible);
    if (!placement) return null;

    const decorationPlacement: DecorationPlacement = {
      id: decorationId,
      type: decorationId,
      x: placement.x,
      y: placement.y,
      size: placement.size,
      rotation: Math.random() * Math.PI * 2,
      timestamp: Date.now()
    };

    this.placements.set(decorationId, decorationPlacement);
    return decorationPlacement;
  }

  removeDecoration(decorationId: string): boolean {
    this.activeComponentTypes.delete(decorationId);
    return this.placements.delete(decorationId);
  }

  // Check if a specific decoration component is active
  isComponentActive(decorationId: string): boolean {
    return this.activeComponentTypes.has(decorationId);
  }

  // Check if a background layer is active (1-7)
  isLayerActive(layerNumber: number): boolean {
    return this.activeComponentTypes.has(`bg_layer_${layerNumber}`);
  }

  // Check if any orb enhancement is active
  hasOrbBonus(): boolean {
    return this.activeComponentTypes.has('orbs_bonus');
  }

  // Get all active component types
  getActiveComponentTypes(): string[] {
    return Array.from(this.activeComponentTypes);
  }

  // Component-based decorations don't need physical placement
  private isComponentDecoration(decorationId: string): boolean {
    const componentTypes = [
      'orbs_basic', 'orbs_bonus',
      'lily_pads', 'sparkles', 'particles',
      'bg_layer_1', 'bg_layer_2', 'bg_layer_3', 'bg_layer_4', 
      'bg_layer_5', 'bg_layer_6', 'bg_layer_7',
      'bg_fish', 'caustics', 'ripples', 'glowing_plants'
    ];
    return componentTypes.includes(decorationId);
  }

  getActiveDecorations(): Decoration[] {
    const time = Date.now();
    const decorations: Decoration[] = [];

    this.placements.forEach((placement) => {
      const collectible = collectibles.find(c => c.id === placement.id);
      if (!collectible) return;

      const decoration: Decoration = {
        id: placement.id,
        type: placement.type,
        x: placement.x,
        y: placement.y,
        size: placement.size,
        rotation: placement.rotation,
        alpha: 0.9,
        animation: time - placement.timestamp,
        layer: this.getDecorationLayer(collectible.category)
      };

      decorations.push(decoration);
    });

    return decorations;
  }

  private findOptimalPlacement(collectible: any): { x: number; y: number; size: number } | null {
    const attempts = 50;
    const baseSize = this.getDecorationBaseSize(collectible.id);
    
    for (let i = 0; i < attempts; i++) {
      let x: number, y: number;
      
      // Position based on decoration category
      switch (collectible.category) {
        case 'floating':
        case 'surface':
          // Float on surface, avoid edges
          x = 80 + Math.random() * (this.canvasWidth - 160);
          y = 60 + Math.random() * (this.canvasHeight * 0.4);
          break;
          
        case 'bottom':
          // Place on pond floor
          x = 60 + Math.random() * (this.canvasWidth - 120);
          y = this.canvasHeight * 0.6 + Math.random() * (this.canvasHeight * 0.35);
          break;
          
        case 'plants':
          // Along edges or corners
          if (Math.random() < 0.5) {
            x = Math.random() < 0.5 ? 40 + Math.random() * 80 : this.canvasWidth - 120 + Math.random() * 80;
            y = 80 + Math.random() * (this.canvasHeight - 160);
          } else {
            x = 80 + Math.random() * (this.canvasWidth - 160);
            y = Math.random() < 0.5 ? 40 + Math.random() * 80 : this.canvasHeight - 120 + Math.random() * 80;
          }
          break;
          
        case 'scattered':
          // Random but not too close to edges
          x = 50 + Math.random() * (this.canvasWidth - 100);
          y = 50 + Math.random() * (this.canvasHeight - 100);
          break;
          
        case 'effects':
          // Can be anywhere but prefer upper area
          x = 40 + Math.random() * (this.canvasWidth - 80);
          y = 40 + Math.random() * (this.canvasHeight * 0.7);
          break;
          
        default:
          // Default positioning
          x = 80 + Math.random() * (this.canvasWidth - 160);
          y = 80 + Math.random() * (this.canvasHeight - 160);
      }

      // Check for overlaps with existing decorations
      if (this.isPositionValid(x, y, baseSize)) {
        return { x, y, size: baseSize };
      }
    }

    // Fallback: place in center if no valid position found
    return {
      x: this.canvasWidth / 2,
      y: this.canvasHeight / 2,
      size: baseSize
    };
  }

  private isPositionValid(x: number, y: number, size: number): boolean {
    const minDistance = size * 1.5;

    for (const placement of this.placements.values()) {
      const distance = Math.sqrt(
        Math.pow(x - placement.x, 2) + Math.pow(y - placement.y, 2)
      );
      
      if (distance < minDistance + placement.size) {
        return false;
      }
    }

    return true;
  }

  private getDecorationBaseSize(decorationId: string): number {
    const sizes: Record<string, number> = {
      'lily_pads': 80,
      'glowing_plants': 70
    };

    return sizes[decorationId] || 60;
  }

  private getDecorationLayer(category: string): 'background' | 'foreground' {
    switch (category) {
      case 'bottom':
      case 'scattered':
      case 'background':
        return 'background';
      case 'floating':
      case 'surface':
      case 'effects':
      case 'plants':
      case 'water':
        return 'foreground';
      default:
        return 'foreground';
    }
  }

  // Save/load decoration placements
  saveToStorage(key: string) {
    const data = {
      placements: Array.from(this.placements.entries()),
      activeTypes: Array.from(this.activeComponentTypes)
    };
    localStorage.setItem(key, JSON.stringify(data));
  }

  loadFromStorage(key: string) {
    try {
      const data = localStorage.getItem(key);
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed.placements) {
          this.placements = new Map(parsed.placements);
        }
        if (parsed.activeTypes) {
          this.activeComponentTypes = new Set(parsed.activeTypes);
        }
      }
    } catch (error) {
      console.warn('Failed to load decoration placements:', error);
    }
  }

  clear() {
    this.placements.clear();
    this.activeComponentTypes.clear();
  }
}

export default DecorationManager;
