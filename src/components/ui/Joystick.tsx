import { useRef, useState, useEffect } from 'react';
import { useGameStore } from '@/store/gameStore';
import GooeyMenu from '../GooeyMenu';

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
//interface JoystickProps {
//  onChangePond: () => void;
//  onMainMenu: () => void;
//  onToggleUI?: () => void;
//  currentPond?: string;
//}

const Joystick = ({}) => {
 // onChangePond,
//  onMainMenu,
 // onToggleUI,
 // currentPond
//}: JoystickProps) => {
  const { setJoystick } = useGameStore();
  const containerRef = useRef<HTMLDivElement>(null);

  const [dragging, setDragging] = useState(false);
  const [thumb, setThumb] = useState({ x: 0, y: 0 }); // normalized -1..1
  const [menuOpen, setMenuOpen] = useState(false);

  // For distinguishing tap vs drag
  const dragThreshold = 10; // px movement before considered drag
  const startPos = useRef<{x:number, y:number}|null>(null);

  useEffect(() => {
    return () => {
      setJoystick(0, 0, false);
    };
  }, [setJoystick]);

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const radius = rect.width / 2;
    const nx = clamp(dx / radius, -1, 1);
    const ny = clamp(dy / radius, -1, 1);
    // clamp to circle
    const mag = Math.hypot(nx, ny);
    const factor = mag > 1 ? 1 / mag : 1;
    const x = nx * factor;
    const y = ny * factor;
    setThumb({ x, y });
    setJoystick(x, y, true);
  };

  const endDrag = (clientX?: number, clientY?: number) => {
    if (startPos.current && clientX !== undefined && clientY !== undefined) {
      const dx = clientX - startPos.current.x;
      const dy = clientY - startPos.current.y;
      const dist = Math.hypot(dx, dy);
      if (dist < dragThreshold) {
        // treat as tap
        setMenuOpen((prev) => !prev);
      }
    }

    setDragging(false);
    setThumb({ x: 0, y: 0 });
    setJoystick(0, 0, false);
    startPos.current = null;
  };

  return (
    <div className="relative">
      <div
        ref={containerRef}
        className="relative w-28 h-28 rounded-full bg-background/40 border border-foreground/10 backdrop-blur-md shadow-lg select-none touch-none"
        onMouseDown={(e) => {
          e.preventDefault();
          setDragging(true);
          startPos.current = {x: e.clientX, y: e.clientY};
          updateFromPointer(e.clientX, e.clientY);
        }}
        onMouseMove={(e) => {
          if (!dragging) return;
          e.preventDefault();
          updateFromPointer(e.clientX, e.clientY);
        }}
        onMouseUp={(e) => {
          e.preventDefault();
          endDrag(e.clientX, e.clientY);
        }}
        onMouseLeave={() => { if (dragging) endDrag(); }}
        onTouchStart={(e) => {
          const t = e.touches[0]; if (!t) return;
          e.preventDefault();
          setDragging(true);
          startPos.current = {x: t.clientX, y: t.clientY};
          updateFromPointer(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.touches[0]; if (!t) return;
          e.preventDefault();
          updateFromPointer(t.clientX, t.clientY);
        }}
        onTouchEnd={(e) => {
          const t = e.changedTouches[0];
          e.preventDefault();
          endDrag(t?.clientX, t?.clientY);
        }}
        aria-label="Move fish joystick / open menu"
      >
        {/* base ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/15 to-primary/5" />
        <div className="absolute inset-2 rounded-full border border-foreground/10" />

        {/* thumb */}
        <div
          className="absolute w-12 h-12 rounded-full bg-primary/30 border border-primary/40 shadow-md"
          style={{
            left: `calc(50% + ${thumb.x * 40}px - 24px)`,
            top: `calc(50% + ${thumb.y * 40}px - 24px)`,
            transition: dragging ? 'none' : 'transform 120ms ease, left 120ms ease, top 120ms ease',
          }}/>
        
      </div>

      {/* GooeyMenu expands out from joystick
     {menuOpen && (
      <div
    className="absolute z-50 pointer-events-auto"
    style={{
      left: `calc(50% + ${thumb.x * 40}px - 100px)`, // adjust as needed
      top: `calc(50% + ${thumb.y * 40}px - 100px)`,
    }}
  >    <GooeyMenu
      onChangePond={onChangePond}
      onMainMenu={onMainMenu}
      onToggleUI={onToggleUI}
      currentPond={currentPond} />
      
     {/*    onChangePond={() => {}}
            onMainMenu={() => {}}
            onToggleUI={() => {}}
            currentPond={"0"}       
      
         
        </div>
      )} */}
    </div>
  );
};

export default Joystick;
