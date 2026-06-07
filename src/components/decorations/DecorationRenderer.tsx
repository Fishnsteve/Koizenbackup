import React from 'react';

export interface Decoration {
  id: string;
  type: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
  alpha: number;
  animation: number;
  layer: 'background' | 'foreground';
}

interface DecorationRendererProps {
  ctx: CanvasRenderingContext2D;
  decoration: Decoration;
  time: number;
  canvasWidth: number;
  canvasHeight: number;
}

export class DecorationRenderer {
  static render({
    ctx,
    decoration,
    time,
    canvasWidth,
    canvasHeight,
  }: DecorationRendererProps) {
    ctx.save();
    ctx.globalAlpha = decoration.alpha;
    ctx.translate(decoration.x, decoration.y);
    ctx.rotate(decoration.rotation);

    switch (decoration.type) {
      case 'lotus_flowers':
        this.renderLotusFlowers(ctx, decoration, time);
        break;
      case 'zen_statue':
        this.renderZenStatue(ctx, decoration, time);
        break;
      case 'pond_castle':
        this.renderPondCastle(ctx, decoration, time);
        break;
      case 'floating_lanterns':
        this.renderFloatingLanterns(ctx, decoration, time);
        break;
      case 'crystal_formations':
        this.renderCrystalFormations(ctx, decoration, time);
        break;
      case 'bamboo_shoots':
        this.renderBambooGarden(ctx, decoration, time);
        break;
      case 'golden_coins':
        this.renderGoldenCoins(ctx, decoration, time);
        break;
      case 'cherry_petals':
        this.renderCherryPetals(ctx, decoration, time, canvasWidth, canvasHeight);
        break;
    }

    ctx.restore();
  }

  private static renderLotusFlowers(ctx: CanvasRenderingContext2D, decoration: Decoration, time: number) {
    const bob = Math.sin(time * 0.001 + decoration.animation) * 2;
    const scale = decoration.size / 60;

    // Gentle floating motion
    ctx.translate(0, bob);
    ctx.scale(scale, scale);

    // Lotus petals - beautiful pink gradient
    const gradient = ctx.createRadialGradient(0, 0, 5, 0, 0, 25);
    gradient.addColorStop(0, '#FFB6C1');
    gradient.addColorStop(0.5, '#FF69B4');
    gradient.addColorStop(1, '#FF1493');

    // Draw 8 petals in a circle
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 4);
      
      // Petal shape
      ctx.beginPath();
      ctx.ellipse(0, -12, 8, 15, 0, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      
      // Petal highlight
      ctx.beginPath();
      ctx.ellipse(-2, -15, 3, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();
      
      ctx.restore();
    }

    // Center of flower - golden
    const centerGradient = ctx.createRadialGradient(0, 0, 2, 0, 0, 8);
    centerGradient.addColorStop(0, '#FFD700');
    centerGradient.addColorStop(1, '#FFA500');
    
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = centerGradient;
    ctx.fill();

    // Add sparkle effect
    const sparkle = Math.sin(time * 0.003 + decoration.animation) * 0.5 + 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${sparkle * 0.6})`;
    ctx.fill();
  }

  private static renderZenStatue(ctx: CanvasRenderingContext2D, decoration: Decoration, time: number) {
    const scale = decoration.size / 80;
    ctx.scale(scale, scale);

    // Stone statue gradient
    const gradient = ctx.createLinearGradient(-20, -30, 20, 30);
    gradient.addColorStop(0, '#8B8B8B');
    gradient.addColorStop(0.5, '#696969');
    gradient.addColorStop(1, '#2F2F2F');

    // Base/platform
    ctx.beginPath();
    ctx.ellipse(0, 25, 25, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Statue body
    ctx.beginPath();
    ctx.roundRect(-15, -10, 30, 35, 5);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Head
    ctx.beginPath();
    ctx.arc(0, -15, 12, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Meditation hands
    ctx.beginPath();
    ctx.ellipse(-8, 5, 4, 6, -0.5, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.beginPath();
    ctx.ellipse(8, 5, 4, 6, 0.5, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Serene aura effect
    const aura = Math.sin(time * 0.002) * 0.3 + 0.4;
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(173, 216, 230, ${aura})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Moss details
    ctx.fillStyle = 'rgba(34, 139, 34, 0.6)';
    ctx.beginPath();
    ctx.ellipse(-10, 15, 3, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(12, 8, 2, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  private static renderPondCastle(ctx: CanvasRenderingContext2D, decoration: Decoration, time: number) {
    const scale = decoration.size / 100;
    ctx.scale(scale, scale);

    // Castle gradient - mystical purple
    const gradient = ctx.createLinearGradient(-30, -40, 30, 40);
    gradient.addColorStop(0, '#9370DB');
    gradient.addColorStop(0.5, '#8A2BE2');
    gradient.addColorStop(1, '#4B0082');

    // Main tower
    ctx.beginPath();
    ctx.roundRect(-15, -20, 30, 50, 5);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Side towers
    ctx.beginPath();
    ctx.roundRect(-30, -10, 12, 40, 3);
    ctx.fillStyle = gradient;
    ctx.fill();
    
    ctx.beginPath();
    ctx.roundRect(18, -10, 12, 40, 3);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Roof details
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.lineTo(-20, -20);
    ctx.lineTo(20, -20);
    ctx.closePath();
    ctx.fillStyle = '#191970';
    ctx.fill();

    // Windows with mystical glow
    const glow = Math.sin(time * 0.004 + decoration.animation) * 0.3 + 0.7;
    ctx.fillStyle = `rgba(255, 215, 0, ${glow})`;
    
    // Main tower windows
    ctx.fillRect(-8, -10, 4, 6);
    ctx.fillRect(4, -10, 4, 6);
    ctx.fillRect(-8, 5, 4, 6);
    ctx.fillRect(4, 5, 4, 6);

    // Side tower windows
    ctx.fillRect(-27, 0, 3, 4);
    ctx.fillRect(24, 0, 3, 4);

    // Magic sparkles around castle
    for (let i = 0; i < 5; i++) {
      const angle = (time * 0.001 + i * Math.PI * 0.4) % (Math.PI * 2);
      const distance = 50 + Math.sin(time * 0.002 + i) * 10;
      const sparkleX = Math.cos(angle) * distance;
      const sparkleY = Math.sin(angle) * distance;
      
      ctx.beginPath();
      ctx.arc(sparkleX, sparkleY, 1 + Math.sin(time * 0.01 + i), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 215, 0, ${glow * 0.8})`;
      ctx.fill();
    }
  }

  private static renderFloatingLanterns(ctx: CanvasRenderingContext2D, decoration: Decoration, time: number) {
    const scale = decoration.size / 70;
    ctx.scale(scale, scale);

    // Floating motion
    const float1 = Math.sin(time * 0.0008 + decoration.animation) * 5;
    const float2 = Math.sin(time * 0.0012 + decoration.animation + 2) * 4;
    const float3 = Math.sin(time * 0.001 + decoration.animation + 4) * 6;

    // First lantern
    ctx.save();
    ctx.translate(-25, float1);
    this.renderSingleLantern(ctx, time, '#FF6B47');
    ctx.restore();

    // Second lantern
    ctx.save();
    ctx.translate(0, float2);
    this.renderSingleLantern(ctx, time, '#FFD700');
    ctx.restore();

    // Third lantern
    ctx.save();
    ctx.translate(25, float3);
    this.renderSingleLantern(ctx, time, '#FF69B4');
    ctx.restore();
  }

  private static renderSingleLantern(ctx: CanvasRenderingContext2D, time: number, color: string) {
    const glow = Math.sin(time * 0.003) * 0.2 + 0.8;

    // Lantern body
    const gradient = ctx.createRadialGradient(0, 0, 5, 0, 0, 15);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');

    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Inner glow
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 12, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${glow * 0.4})`;
    ctx.fill();

    // Paper texture lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(8, -6);
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.moveTo(-8, 6);
    ctx.lineTo(8, 6);
    ctx.stroke();

    // Top cap
    ctx.beginPath();
    ctx.ellipse(0, -18, 6, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#8B4513';
    ctx.fill();

    // Hanging string
    ctx.strokeStyle = 'rgba(139, 69, 19, 0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -21);
    ctx.lineTo(0, -35);
    ctx.stroke();
  }

  private static renderCrystalFormations(ctx: CanvasRenderingContext2D, decoration: Decoration, time: number) {
    const scale = decoration.size / 90;
    ctx.scale(scale, scale);

    const shimmer = Math.sin(time * 0.004 + decoration.animation) * 0.3 + 0.7;

    // Draw multiple crystal clusters
    const crystals = [
      { x: -20, y: 10, height: 35, color: '#87CEEB' },
      { x: 0, y: 5, height: 45, color: '#ADD8E6' },
      { x: 18, y: 15, height: 28, color: '#B0E0E6' },
      { x: -8, y: 20, height: 20, color: '#E0F6FF' },
      { x: 12, y: 25, height: 15, color: '#F0F8FF' },
    ];

    crystals.forEach((crystal, index) => {
      ctx.save();
      ctx.translate(crystal.x, crystal.y);

      // Crystal gradient
      const gradient = ctx.createLinearGradient(0, -crystal.height, 0, 0);
      gradient.addColorStop(0, crystal.color);
      gradient.addColorStop(0.6, `${crystal.color}88`);
      gradient.addColorStop(1, '#FFFFFF22');

      // Crystal facets
      ctx.beginPath();
      ctx.moveTo(0, -crystal.height);
      ctx.lineTo(-5, -crystal.height * 0.3);
      ctx.lineTo(-3, 0);
      ctx.lineTo(3, 0);
      ctx.lineTo(5, -crystal.height * 0.3);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();

      // Crystal highlights
      ctx.beginPath();
      ctx.moveTo(-1, -crystal.height * 0.9);
      ctx.lineTo(-3, -crystal.height * 0.4);
      ctx.lineTo(-1, -crystal.height * 0.1);
      ctx.strokeStyle = `rgba(255, 255, 255, ${shimmer})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Sparkle effects
      if (Math.sin(time * 0.005 + index) > 0.3) {
        ctx.beginPath();
        ctx.arc(-2, -crystal.height * 0.7, 1, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${shimmer})`;
        ctx.fill();
      }

      ctx.restore();
    });

    // Magical aura around the formation
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(135, 206, 235, ${shimmer * 0.3})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  private static renderBambooGarden(ctx: CanvasRenderingContext2D, decoration: Decoration, time: number) {
    const scale = decoration.size / 80;
    ctx.scale(scale, scale);

    const sway = Math.sin(time * 0.001 + decoration.animation) * 2;

    // Draw bamboo stalks
    const bambooSticks = [
      { x: -15, height: 50, segments: 5 },
      { x: -5, height: 60, segments: 6 },
      { x: 5, height: 45, segments: 4 },
      { x: 15, height: 55, segments: 5 },
      { x: 25, height: 40, segments: 4 },
    ];

    bambooSticks.forEach((stick, index) => {
      ctx.save();
      ctx.translate(stick.x, 0);
      
      // Bamboo sway
      const stickSway = sway * (1 + index * 0.2);
      ctx.rotate(stickSway * 0.02);

      // Bamboo gradient
      const gradient = ctx.createLinearGradient(0, -stick.height, 0, 0);
      gradient.addColorStop(0, '#90EE90');
      gradient.addColorStop(0.5, '#228B22');
      gradient.addColorStop(1, '#006400');

      // Main stalk
      ctx.beginPath();
      ctx.roundRect(-2, -stick.height, 4, stick.height, 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Bamboo segments
      const segmentHeight = stick.height / stick.segments;
      ctx.strokeStyle = '#006400';
      ctx.lineWidth = 1;
      for (let i = 1; i < stick.segments; i++) {
        const y = -stick.height + i * segmentHeight;
        ctx.beginPath();
        ctx.moveTo(-2, y);
        ctx.lineTo(2, y);
        ctx.stroke();
      }

      // Bamboo leaves
      for (let i = 0; i < 3; i++) {
        const leafY = -stick.height + (i + 1) * (stick.height / 4);
        const leafSide = i % 2 === 0 ? 1 : -1;
        
        ctx.save();
        ctx.translate(2 * leafSide, leafY);
        ctx.rotate(leafSide * 0.5 + stickSway * 0.05);
        
        // Leaf gradient
        const leafGradient = ctx.createLinearGradient(0, 0, 12, 0);
        leafGradient.addColorStop(0, '#90EE90');
        leafGradient.addColorStop(1, '#32CD32');
        
        ctx.beginPath();
        ctx.ellipse(6, 0, 8, 2, 0, 0, Math.PI * 2);
        ctx.fillStyle = leafGradient;
        ctx.fill();
        
        ctx.restore();
      }

      ctx.restore();
    });
  }

  private static renderGoldenCoins(ctx: CanvasRenderingContext2D, decoration: Decoration, time: number) {
    const scale = decoration.size / 60;
    ctx.scale(scale, scale);

    const shimmer = Math.sin(time * 0.003 + decoration.animation) * 0.4 + 0.6;

    // Scattered coins pattern
    const coins = [
      { x: -20, y: -10, size: 8, rotation: 0.3 },
      { x: 0, y: 5, size: 10, rotation: 0.8 },
      { x: 15, y: -5, size: 7, rotation: 1.2 },
      { x: -8, y: 15, size: 9, rotation: 2.1 },
      { x: 25, y: 10, size: 6, rotation: 0.6 },
      { x: 8, y: -15, size: 8, rotation: 1.8 },
    ];

    coins.forEach((coin, index) => {
      ctx.save();
      ctx.translate(coin.x, coin.y);
      ctx.rotate(coin.rotation + time * 0.0001);

      // Coin gradient
      const gradient = ctx.createRadialGradient(0, 0, 2, 0, 0, coin.size);
      gradient.addColorStop(0, '#FFD700');
      gradient.addColorStop(0.3, '#FFA500');
      gradient.addColorStop(0.7, '#FF8C00');
      gradient.addColorStop(1, '#B8860B');

      // Coin body
      ctx.beginPath();
      ctx.arc(0, 0, coin.size, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Coin rim
      ctx.beginPath();
      ctx.arc(0, 0, coin.size, 0, Math.PI * 2);
      ctx.strokeStyle = '#B8860B';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Coin symbol (Yin-Yang style)
      ctx.fillStyle = '#B8860B';
      ctx.beginPath();
      ctx.arc(0, -coin.size * 0.3, coin.size * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, coin.size * 0.3, coin.size * 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Shine effect
      ctx.beginPath();
      ctx.arc(-coin.size * 0.3, -coin.size * 0.3, coin.size * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${shimmer * 0.6})`;
      ctx.fill();

      ctx.restore();
    });
  }

  private static renderCherryPetals(
    ctx: CanvasRenderingContext2D, 
    decoration: Decoration, 
    time: number,
    canvasWidth: number,
    canvasHeight: number
  ) {
    const scale = decoration.size / 70;
    ctx.scale(scale, scale);

    // Generate floating petals
    const petals = [];
    for (let i = 0; i < 15; i++) {
      const phase = (time * 0.0005 + i * 0.4) % (Math.PI * 2);
      const x = (Math.sin(phase + i) * 60) + (Math.cos(time * 0.0008 + i) * 20);
      const y = (Math.cos(phase) * 40) + (Math.sin(time * 0.0006 + i) * 30);
      const rotation = time * 0.002 + i;
      const alpha = (Math.sin(time * 0.001 + i) * 0.3 + 0.7);
      
      petals.push({ x, y, rotation, alpha, size: 3 + Math.sin(i) * 1.5 });
    }

    petals.forEach((petal, index) => {
      ctx.save();
      ctx.translate(petal.x, petal.y);
      ctx.rotate(petal.rotation);
      ctx.globalAlpha = petal.alpha;

      // Petal gradient
      const gradient = ctx.createRadialGradient(0, 0, 1, 0, 0, petal.size);
      gradient.addColorStop(0, '#FFB6C1');
      gradient.addColorStop(0.5, '#FF69B4');
      gradient.addColorStop(1, '#FF1493');

      // Petal shape
      ctx.beginPath();
      ctx.ellipse(0, 0, petal.size, petal.size * 1.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Petal detail
      ctx.beginPath();
      ctx.ellipse(0, -petal.size * 0.3, petal.size * 0.3, petal.size * 0.8, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fill();

      ctx.restore();
    });
  }
}

export default DecorationRenderer;