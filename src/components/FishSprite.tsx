import { useEffect, useRef } from 'react';

interface RealisticFishSpriteProps {
  x: number;
  y: number;
  size: number;
  color: string;
  angle: number;
  className?: string;
}


const FishSprite = ({ 
  x, 
  y, 
  size, 
  color, 
  angle, 
  className = '' 
}: RealisticFishSpriteProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const adjustColor = (color: string, adjustment: number): string => {
    // Convert hex to RGB
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    
    // Adjust brightness
    const newR = Math.max(0, Math.min(255, r + adjustment));
    const newG = Math.max(0, Math.min(255, g + adjustment));
    const newB = Math.max(0, Math.min(255, b + adjustment));
    
    return `rgb(${newR}, ${newG}, ${newB})`;
  };

  const drawRealisticFish = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number, 
    size: number,
    color: string, 
    angle: number,
    bodyWave: number,
    shimmer: number, 
    alpha: number = 1
  ) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.rotate(angle);

    const tailOffset = Math.sin(bodyWave + Math.PI) * 3;
    const bodyOffset = Math.sin(bodyWave) * 1.5;
    const shimmerOffset = Math.sin(shimmer) * 0.25;

    // Enhanced glow effect for the fish
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Outer Fins 
    ctx.fillStyle = adjustColor(color, -40);
    ctx.globalAlpha = alpha * 0.8;

    ctx.beginPath(); // L
    ctx.ellipse(0, -size * 0.35, size * 0.48, size * 0.32, Math.PI * 0.15, 0, Math.PI);
    ctx.fill();

    ctx.beginPath(); // R
    ctx.ellipse(0, size*0.45, size * 0.48, size * 0.32, Math.PI * 0.85, 0, Math.PI);
    ctx.fill();
    
    // Tail
 // this.ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.shadowBlur = 2;
  ctx.beginPath();
  ctx.ellipse(-size * 2.75 + tailOffset, 0, size * 0.55, size * 0.45, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
 // this.ctx.fill();
  
//tail high
 // this.ctx.globalAlpha = 0.4;
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(-size * 2.95 + tailOffset, 0, size * 0.75, size * 0.55, Math.sin(bodyWave) * 0.05, 0, Math.PI * 2);
//  this.ctx.fill();

  // Mid body (retail)
  ctx.globalAlpha = alpha;
  ctx.fillStyle = adjustColor(color,30);
  ctx.shadowBlur = 3;
  ctx.beginPath();
  ctx.ellipse(-size * 0.75, -size * 0.15, size * 1.3, size * 0.45, -Math.sin(bodyWave) * 0.75, 0, Math.PI);
  ctx.fill();

  ctx.globalAlpha = 0.4;
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(-size * 0.75, -size * 0.15, size * 1.1, size * 0.55, -Math.abs(Math.sin(bodyWave) * 0.75), 0, Math.PI);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(-size * 0.75, size * 0.05, size * 1, size * 0.55, -Math.abs(Math.sin(bodyWave) * 0.95), 0, Math.PI);
  ctx.fill();

  // Mid body2
  ctx.fillStyle = adjustColor(color,45);
  ctx.fillStyle = color;
  ctx.shadowBlur = 2;
  ctx.beginPath();
  ctx.ellipse(-size * 0.75, size * 0.15, size * 1.3, size * 0.45, Math.sin(bodyWave) * 0.75,  Math.PI,0 );
  ctx.fill();

  ctx.globalAlpha = 0.4;
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(-size * 0.75, size * 0.15, size * 1.1, size * 0.55, Math.abs(Math.sin(bodyWave) * 0.75),  Math.PI, 0);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(-size * 0.75, -size * 0.05, size * 1, size * 0.55, Math.abs(Math.sin(bodyWave) * 0.95), Math.PI, 0);
  ctx.fill();
  
ctx.globalAlpha = alpha;
   // Body with shimmer effect
    // Main body shadow
    ctx.fillStyle = adjustColor(color, 100);
    ctx.beginPath();
    ctx.ellipse(bodyOffset + 2, 2, size, size * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Main body - made less skinny
    ctx.fillStyle = color;
    ctx.shadowBlur = 3;
    ctx.shadowColor = color;
    ctx.beginPath();
    ctx.ellipse(bodyOffset, 0, size, size * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Shimmer highlights
    ctx.fillStyle = adjustColor(color, 80);
    ctx.shadowBlur = 5;
    ctx.beginPath();
    ctx.ellipse(bodyOffset + shimmerOffset * 8, -size * 0.2, size * 0.7, size * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
  
 // Scales pattern    
  ctx.strokeStyle = adjustColor(color, 20);   
  ctx.lineWidth = 0.8;  
  ctx.shadowBlur = 0;    
  for (let i = 0; i < 4; i++) {  
    for (let j = 0; j < 3; j++) {  
      const scaleX = bodyOffset + (i - 1.5) * size * 0.25;      
      const scaleY = (j - 1) * size * 0.25;   
      ctx.beginPath();      
      ctx.arc(scaleX, scaleY, size * 0.08, 0, Math.PI * 2);  
      ctx.stroke();    
    }    
  }  
  // Scales
  ctx.strokeStyle = adjustColor(color, 20);
  ctx.lineWidth = 0.8;
  ctx.shadowBlur = 0;
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 3; j++) {
      const scaleX = bodyOffset + (i - 1.5) * size * 0.25;
      const scaleY = (j - 1) * size * 0.25;
      ctx.beginPath();
      ctx.arc(scaleX, scaleY, size * 0.08, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Fins - slightly bigger
  ctx.fillStyle = adjustColor(color, -10);
  ctx.globalAlpha = alpha * 0.8;
  ctx.shadowBlur = 5;

  ctx.beginPath(); // dorsal - bigger
  ctx.ellipse(size * 0.15, -size * 0.45, size * 0.34, size * 0.28, Math.PI * 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath(); // pectoral - bigger
  ctx.ellipse(size * 0.25, size * 0.35, size * 0.28, size * 0.24, -Math.PI * 0.2, 0, Math.PI * 2);
  ctx.fill();


  
  // Eyes (L + R)
  const drawEye = (eyeY: number) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#000';
    ctx.shadowBlur = 3;
    ctx.shadowColor = '#000';
    ctx.beginPath();
    ctx.arc(size * 0.4, eyeY*0.9, size * 0.1, 0, Math.PI);
    ctx.fill();


    ctx.fillStyle = '#fff';
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(size * 0.42, eyeY*0.9 - 0.02 * size, size * 0.035, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath();
    ctx.arc(size * 0.41, eyeY*0.9 - 0.01 * size, size * 0.018, 0, Math.PI * 2);
    ctx.fill();
  };

  drawEye(-size * 0.65);
  drawEye(size * 0.65);


  ctx.globalAlpha = alpha;
     // Enhanced tail - connected to body, less rounded with half ellipses
    ctx.fillStyle = adjustColor(color, 20);
    ctx.shadowBlur = 5;
    ctx.shadowColor = color;
    
    // Main tail section - connected to main body
    ctx.beginPath();
    ctx.ellipse(-size * 0.8, 0, size * 0.5, size * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Upper tail fin - half ellipse with constant long radius, varying short radius
    ctx.beginPath();
    ctx.ellipse(-size * 1.0, 0, size * 0.7, Math.abs(Math.sin(bodyWave) * size * 0.25) + size * 0.12, Math.sin(bodyWave) * 0.2, 0, Math.PI);
    
    // Lower tail fin - half ellipse with constant long radius, varying short radius
    ctx.ellipse(-size * 1.0, 0, size * 0.7, Math.abs(Math.sin(bodyWave + Math.PI/3) * size * 0.25) + size * 0.12, -Math.sin(bodyWave) * 0.2, Math.PI, Math.PI * 2);

  ctx.fill();
  
  ctx.restore();
};

 useEffect(() => {
  const canvas = canvasRef.current;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const fishSize = size * 4;
  canvas.width = fishSize;
  canvas.height = fishSize;

  let animationFrameId: number;

  const render = () => {
    const time = Date.now() * 0.001;
    const bodyWave = time * 2;
    const shimmer = time * 3;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawRealisticFish(
      ctx,
      fishSize / 2,
      fishSize / 2,
      size,
      color,
      angle,
      bodyWave,
      shimmer,
      1
    );

    animationFrameId = requestAnimationFrame(render);
  };

  render();

  return () => cancelAnimationFrame(animationFrameId);
}, [x, y, size, color, angle]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute pointer-events-none ${className}`}
      style={{
        left: x - size * 2,
        top: y - size * 2,
        filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.4))'
      }}
    />
  );
};


export default FishSprite;
