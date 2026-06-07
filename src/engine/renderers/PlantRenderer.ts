export interface Plant {
  x: number;
  y: number;
  height: number;
  segments: Array<{ x: number; y: number; sway: number }>;
  swaySpeed: number;
  color: string;
}

export class PlantRenderer {
  static drawPlants(ctx: CanvasRenderingContext2D, plants: Plant[]) {
    plants.forEach(plant => {
      ctx.strokeStyle = plant.color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(plant.segments[0].x, plant.segments[0].y);
      
      for (let i = 1; i < plant.segments.length; i++) {
        ctx.lineTo(plant.segments[i].x, plant.segments[i].y);
      }
      
      ctx.stroke();
      
      // Add leaves
      plant.segments.forEach((segment, index) => {
        if (index % 2 === 0 && index > 2) {
          ctx.fillStyle = plant.color;
          ctx.beginPath();
          ctx.ellipse(segment.x + 15, segment.y, 8, 4, Math.sin(segment.sway) * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    });
  }
}