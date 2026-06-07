
import { memo } from 'react';
import Particles from '../Particles';
import { getParticleSettings } from './ParticleConfig';

interface ParticleLayerProps {
  currentPond: string;
  layer: 'background' | 'foreground';
  camera?: { x: number; y: number };
  parallaxSpeed?: number;
}

const ParticleLayer = memo(({ currentPond, layer, camera, parallaxSpeed = 0 }: ParticleLayerProps) => {
  const particleSettings = getParticleSettings(currentPond);
  const zIndex = layer === 'background' ? 5 : 25;

  // Default camera offset if none passed
  const cam = camera || { x: 0, y: 0 };

  const offsetX = -cam.x * parallaxSpeed;
  const offsetY = -cam.y * parallaxSpeed;

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        zIndex,
        width: '200vw',
        
        height: '200vh',
        left: `calc(${offsetX}px - 50vw)`,
        top: `calc(${offsetY}px - 50vh)`,
        transform: 'translate3d(0,0,0)'
      }}
    >
      <Particles key={`${currentPond}-${layer}`} {...particleSettings} />
    </div>
  );
});

ParticleLayer.displayName = 'ParticleLayer';

export default ParticleLayer;
