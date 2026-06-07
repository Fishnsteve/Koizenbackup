import { useEffect, useRef, useState } from 'react';
import WaterSurfaceLayer from './WaterSurfaceLayer';
import CausticsRenderer from './CausticsRenderer';
import WaterParticleSystem from './WaterParticleSystem';
import ReflectionLayer from './ReflectionLayer';
import WaterDepthShader from './WaterDepthShader';
import { perlin2D } from '../../utils/perlin';

interface ProfessionalWaterRendererProps {
  currentPond: string;
  ripples?: Array<{
    x: number;
    y: number;
    radius: number;
    alpha: number;
    startTime: number;
    waveHeight?: number;
    frequency?: number;
    phase?: number;
  }>;
}

interface WaterParams {
  baseColor: { r: number; g: number; b: number };
  surfaceColor: { r: number; g: number; b: number };
  deepColor: { r: number; g: number; b: number };
  transparency: number;
  refractiveIndex: number;
  waveIntensity: number;
  causticStrength: number;
  particleDensity: number;
  glowIntensity: number;
}

const ProfessionalWaterRenderer = ({ currentPond, ripples = [] }: ProfessionalWaterRendererProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [waterParams, setWaterParams] = useState<WaterParams>({
    baseColor: { r: 135, g: 206, b: 235 },
    surfaceColor: { r: 200, g: 240, b: 255 },
    deepColor: { r: 70, g: 130, b: 180 },
    transparency: 0.85,
    refractiveIndex: 1.33,
    waveIntensity: 1.0,
    causticStrength: 0.8,
    particleDensity: 1.0,
    glowIntensity: 0.6
  });

  useEffect(() => {
    // Configure water parameters based on pond type
    const configurePondWater = () => {
      switch (currentPond) {
        case 'tranquil':
          setWaterParams({
            baseColor: { r: 135, g: 206, b: 235 },
            surfaceColor: { r: 200, g: 240, b: 255 },
            deepColor: { r: 70, g: 130, b: 180 },
            transparency: 0.9,
            refractiveIndex: 1.33,
            waveIntensity: 0.7,
            causticStrength: 0.6,
            particleDensity: 0.8,
            glowIntensity: 0.4
          });
          break;
        case 'mystical':
          setWaterParams({
            baseColor: { r: 153, g: 102, b: 204 },
            surfaceColor: { r: 230, g: 215, b: 255 },
            deepColor: { r: 75, g: 50, b: 130 },
            transparency: 0.8,
            refractiveIndex: 1.5,
            waveIntensity: 1.2,
            causticStrength: 1.0,
            particleDensity: 1.5,
            glowIntensity: 0.9
          });
          break;
        case 'sunset':
          setWaterParams({
            baseColor: { r: 255, g: 165, b: 0 },
            surfaceColor: { r: 255, g: 228, b: 181 },
            deepColor: { r: 255, g: 99, b: 71 },
            transparency: 0.85,
            refractiveIndex: 1.35,
            waveIntensity: 1.0,
            causticStrength: 1.2,
            particleDensity: 1.2,
            glowIntensity: 0.8
          });
          break;
        case 'emerald':
          setWaterParams({
            baseColor: { r: 16, g: 185, b: 129 },
            surfaceColor: { r: 110, g: 231, b: 183 },
            deepColor: { r: 6, g: 78, b: 59 },
            transparency: 0.88,
            refractiveIndex: 1.4,
            waveIntensity: 0.9,
            causticStrength: 0.9,
            particleDensity: 1.0,
            glowIntensity: 0.7
          });
          break;
        case 'crystal':
          setWaterParams({
            baseColor: { r: 6, g: 182, b: 212 },
            surfaceColor: { r: 165, g: 243, b: 252 },
            deepColor: { r: 22, g: 78, b: 99 },
            transparency: 0.95,
            refractiveIndex: 1.31,
            waveIntensity: 0.8,
            causticStrength: 1.1,
            particleDensity: 0.9,
            glowIntensity: 0.6
          });
          break;
        default:
          // Keep default tranquil settings
          break;
      }
    };

    configurePondWater();
  }, [currentPond]);

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        setDimensions({ width: clientWidth, height: clientHeight });
      }
    };

    updateDimensions();
    const resizeObserver = new ResizeObserver(updateDimensions);
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Generate enhanced ripples with physics simulation
  const enhancedRipples = ripples.map((ripple, index) => ({
    ...ripple,
    waveHeight: ripple.waveHeight || (0.3 + Math.sin(Date.now() * 0.001 + index) * 0.2),
    frequency: ripple.frequency || (2 + index * 0.5),
    phase: ripple.phase || (index * Math.PI / 3),
    refractionStrength: waterParams.refractiveIndex,
    color: waterParams.baseColor
  }));

  return (
    <div 
      ref={containerRef}
      className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none"
      style={{ zIndex: 25, mixBlendMode: 'multiply' }}
    >
      {/* Base depth layer - deepest water colors */}
      <WaterDepthShader
        width={dimensions.width}
        height={dimensions.height}
        waterParams={waterParams}
        currentPond={currentPond}
      />
      
      {/* Reflection layer - mirror effects and surface reflections */}
      <ReflectionLayer
        width={dimensions.width}
        height={dimensions.height}
        waterParams={waterParams}
        ripples={enhancedRipples}
      />
      
      {/* Main water surface with realistic physics */}
      <WaterSurfaceLayer
        width={dimensions.width}
        height={dimensions.height}
        waterParams={waterParams}
        ripples={enhancedRipples}
        currentPond={currentPond}
      />
      
      {/* Professional caustic lighting */}
      <CausticsRenderer
        width={dimensions.width}
        height={dimensions.height}
        waterParams={waterParams}
        ripples={enhancedRipples}
      />
      
      {/* Floating particles and atmospheric effects */}
      <WaterParticleSystem
        width={dimensions.width}
        height={dimensions.height}
        waterParams={waterParams}
        currentPond={currentPond}
      />
    </div>
  );
};

export default ProfessionalWaterRenderer;
