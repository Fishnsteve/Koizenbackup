import { useState } from 'react';
import { Button } from '@/components/ui/button';
import PondSelector from './PondSelector';
import Shop from './Shop';
import ZenCapture from './ZenCapture';
import { ZenHome, ZenWaves, ZenEyeOff } from './icons/ZenIcons';
import { EyeOff, Camera } from 'lucide-react';
import './GooeyMenu.css';

interface GooeyMenuProps {
  onChangePond: () => void;
  onMainMenu: () => void;
  onToggleUI?: () => void;
  currentPond?: string;
}

const GooeyMenu = ({
  onChangePond,
  onMainMenu,
  onToggleUI,
  currentPond = 'tranquil'
}: GooeyMenuProps) => {
  const [showPondSelector, setShowPondSelector] = useState(false);
  const [showZenCapture, setShowZenCapture] = useState(false);

  const handleChangePond = () => {
    setShowPondSelector(true);
  };

  const handleSelectPond = (pondId: string) => {
    onChangePond();
  };

  return (
    <>
      {/* SVG Filters for gooey effect */}
      <svg xmlns="http://www.w3.org/2000/svg" version="1.1" className="fixed top-0 left-0 pointer-events-none">
        <defs>
          <filter id="shadowed-goo">
            <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="10" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
            <feGaussianBlur in="goo" stdDeviation="3" result="shadow" />
            <feColorMatrix in="shadow" mode="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 -0.2" result="shadow" />
            <feOffset in="shadow" dx="1" dy="1" result="shadow" />
            <feBlend in2="shadow" in="goo" result="goo" />
            <feBlend in2="goo" in="SourceGraphic" result="mix" />
          </filter>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="10" />
            <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
            <feBlend in2="goo" in="SourceGraphic" result="mix" />
          </filter>
        </defs>
      </svg>

      {/* Gooey Menu */}
      {/* Gooey Menu 
  <nav className="fixed top-1/2 left-1/2 z-40 menu safe-area-top -translate-x-1/2 -translate-y-1/2"> ori GOOEY
  <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 safe-area-bottom pointer-events-auto"> ORI joystick*/}
  <nav className="fixed bottom-12 left-1/2 translate-x-2 z-45 menu safe-area-top pointer-events-auto"> 
   
  <input type="checkbox" className="menu-open" name="menu-open" id="menu-open" />
  <label className="menu-open-button" htmlFor="menu-open">
    <span className="hamburger hamburger-1"></span>
    <span className="hamburger hamburger-2"></span>
    <span className="hamburger hamburger-3"></span>
  </label>
  
  <button 
    className="menu-item flex items-center justify-center"
    onClick={handleChangePond} 
    title="Choose Pond"
  >
    <ZenWaves size={20} />
  </button>
  
  <div className="menu-item flex items-center justify-center pointer-events-auto">
    <Shop />
  </div>
  
  <button 
    className="menu-item flex items-center justify-center"
    onClick={() => setShowZenCapture(true)} 
    title="Capture Zen"
  >
    <Camera size={20} />
  </button>
  
  <button 
    className="menu-item flex items-center justify-center"
    onClick={onMainMenu} 
    title="Home"
  >
    <ZenHome size={20} />
  </button>
  
  {onToggleUI && (
    <button 
      className="menu-item flex items-center justify-center"
      onClick={onToggleUI} 
      title="Toggle UI"
    >
      <ZenEyeOff size={20} />
    </button>
  )}
</nav>


      {/* Pond Selector Modal */}
      <PondSelector 
        isOpen={showPondSelector} 
        onClose={() => setShowPondSelector(false)} 
        onSelectPond={handleSelectPond} 
        currentPond={currentPond} 
      />

      {/* Zen Capture Modal */}
      <ZenCapture 
        isOpen={showZenCapture} 
        onClose={() => setShowZenCapture(false)} 
      />
    </>
  );
};

export default GooeyMenu;
