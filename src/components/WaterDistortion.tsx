import { useEffect, useRef } from 'react';

interface WaterDistortionProps {
  ripples: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
    startTime: number;
  }>;
}

// 🎛️ Improved Perlin-style fake noise generator (multi-layered)
function complexNoiseOffset(time: number, seed: number): number {
  return (
    Math.sin((time + seed * 13.3) * 0.001) * 4 +
    Math.sin((time + seed * 7.7) * 0.0013) * 2 +
    Math.cos((time + seed * 3.3) * 0.0017) * 3
  );
}

const WaterDistortion = ({ ripples }: WaterDistortionProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const container = canvas.parentElement;
    if (container) {
      canvas.width = container.clientWidth;
      canvas.height = container.clientHeight;
    }

    const renderDistortion = () => {
      const time = Date.now();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ripples.forEach((ripple) => {
        const { x, y, radius, alpha, startTime } = ripple;

        const elapsed = time - startTime;

        // 💦 Wave evolution over time
        const wavePhase = Math.sin(elapsed * 0.003 + (x + y) * 0.002);
        const waveDecay = Math.exp(-elapsed * 0.0004);
        const dynamicRadius = radius * (1 + 0.15 * wavePhase);

        // 🌀 Dynamic turbulence distortion
        const offsetX = complexNoiseOffset(time, x * 0.3 + y * 0.7) * waveDecay;
        const offsetY = complexNoiseOffset(time, y * 0.3 + x * 0.7) * waveDecay;

        const distortedX = x + offsetX;
        const distortedY = y + offsetY;

        // 🌊 Gradient for realistic ripple edge + center glow
        const gradient = ctx.createRadialGradient(distortedX, distortedY, 0, distortedX, distortedY, dynamicRadius);
        gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.25 * waveDecay})`);
        gradient.addColorStop(0.25, `rgba(173, 216, 230, ${alpha * 0.2 * waveDecay})`);
        gradient.addColorStop(0.6, `rgba(30, 144, 255, ${alpha * 0.1 * waveDecay})`);
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(distortedX, distortedY, dynamicRadius, 0, Math.PI * 2);
        ctx.fill();

        // ✨ Subtle shimmer
        ctx.globalCompositeOperation = 'screen';
        const shimmer = ctx.createRadialGradient(distortedX, distortedY, dynamicRadius * 0.3, distortedX, distortedY, dynamicRadius);
        shimmer.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.3 * waveDecay})`);
        shimmer.addColorStop(0.5, `rgba(200, 230, 255, ${alpha * 0.15 * waveDecay})`);
        shimmer.addColorStop(1, 'rgba(255, 255, 255, 0)');

        ctx.fillStyle = shimmer;
        ctx.beginPath();
        ctx.arc(distortedX, distortedY, dynamicRadius, 0, Math.PI * 2);
        ctx.fill();

        // 🧬 Caustic light shimmer animation
        ctx.globalCompositeOperation = 'overlay';
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + time * 0.001;
          const causticX = distortedX + Math.cos(angle) * dynamicRadius * 0.4;
          const causticY = distortedY + Math.sin(angle) * dynamicRadius * 0.4;

          const caustic = ctx.createRadialGradient(causticX, causticY, 0, causticX, causticY, dynamicRadius * 0.2);
          caustic.addColorStop(0, `rgba(255, 255, 255, ${alpha * 0.5 * waveDecay})`);
          caustic.addColorStop(1, 'rgba(255, 255, 255, 0)');

          ctx.fillStyle = caustic;
          ctx.beginPath();
          ctx.arc(causticX, causticY, dynamicRadius * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalCompositeOperation = 'source-over';
      });
    };

    const animateDistortion = () => {
      renderDistortion();
      requestAnimationFrame(animateDistortion);
    };

    const animationId = requestAnimationFrame(animateDistortion);

    return () => cancelAnimationFrame(animationId);
  }, [ripples]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{
        zIndex: 35,
        mixBlendMode: 'multiply',
        filter: 'blur(0.6px)',
      }}
    />
  );
};

export default WaterDistortion;
