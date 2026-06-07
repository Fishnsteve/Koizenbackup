
import { memo } from 'react';

const FloatingElements = memo(() => {
  return (
    <div className="hidden lg:block absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="absolute w-2 h-2 bg-white/20 rounded-full animate-float"
          style={{
            left: `${10 + i * 11}%`,
            top: `${20 + i % 3 * 25}%`,
            animationDelay: `${i * 1.2}s`,
            animationDuration: `${4 + Math.random() * 3}s`
          }}
        />
      ))}
    </div>
  );
});

FloatingElements.displayName = 'FloatingElements';

export default FloatingElements;
