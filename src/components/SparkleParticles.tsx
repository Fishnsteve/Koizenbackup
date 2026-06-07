import { cn } from '@/lib/utils';

export const SparkleParticles = ({ className = '' }: { className?: string }) => {
  return (
    <div className={cn('absolute inset-0 overflow-hidden pointer-events-none', className)}>
      <div className="w-full h-full animate-pulse bg-[radial-gradient(circle,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:20px_20px]" />
    </div>
  );
};
