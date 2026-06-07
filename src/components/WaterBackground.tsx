
import ProfessionalWaterRenderer from './water/ProfessionalWaterRenderer';
import PenroseTiles from './PenroseTiles';

interface WaterBackgroundProps {
  currentPond: string;
}

const WaterBackground = ({ currentPond }: WaterBackgroundProps) => {
  // Show Penrose tiles for mystical pond
  const showPenrose = currentPond === 'mystical';

  return (
    <>
    //  <ProfessionalWaterRenderer currentPond={currentPond} />
      <PenroseTiles isActive={showPenrose} />
    </>
  );
};

export default WaterBackground;
