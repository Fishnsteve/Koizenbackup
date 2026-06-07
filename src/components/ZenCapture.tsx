import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, X, Camera, Share2 } from 'lucide-react';

interface ZenCaptureProps {
  isOpen: boolean;
  onClose: () => void;
}

const ZenCapture: React.FC<ZenCaptureProps> = ({ isOpen, onClose }) => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;

    setCapturedImage(null);
    setError(null);
    setLoading(true);

    const timeout = setTimeout(() => {
      try {
        const gameContainer = document.querySelector('.fixed.inset-0.overflow-hidden') as HTMLElement;
        if (!gameContainer) throw new Error('Game container not found.');

        const rect = gameContainer.getBoundingClientRect();
        const canvas = document.createElement('canvas');
        canvas.width = rect.width;
        canvas.height = rect.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas context not found.');

        const layers = [
          'canvas',
          '.absolute canvas',
          '.particle-canvas',
          '.water-background',
          '.game-canvas'
        ];

        let anyCaptured = false;

        const allCanvases = gameContainer.querySelectorAll<HTMLCanvasElement>('canvas');
        allCanvases.forEach(layer => {
          if (layer && layer.width > 0 && layer.height > 0) {
            try {
              const layerRect = layer.getBoundingClientRect();
              const offsetX = layerRect.left - rect.left;
              const offsetY = layerRect.top - rect.top;
              ctx.drawImage(layer, offsetX, offsetY, layerRect.width, layerRect.height);
              anyCaptured = true;
            } catch (e) {
              console.warn('Could not capture canvas:', e);
            }
          }
        });

        if (!anyCaptured) {
          layers.forEach(selector => {
            const layer = gameContainer.querySelector<HTMLCanvasElement>(selector);
            if (layer && layer.width > 0 && layer.height > 0) {
              try {
                ctx.drawImage(layer, 0, 0, rect.width, rect.height);
                anyCaptured = true;
              } catch (e) {
                console.warn('Could not capture layer:', selector, e);
              }
            }
          });
        }

        if (!anyCaptured) throw new Error('No visible canvas found.');

        const dataUrl = canvas.toDataURL('image/png');
        setCapturedImage(dataUrl);
        setLoading(false);
      } catch (err: any) {
        setError(err.message || 'Capture failed.');
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timeout);
  }, [isOpen]);

  const handleDownload = () => {
    if (!capturedImage) return;
    const link = document.createElement('a');
    link.href = capturedImage;
    link.download = 'zenmoment.png';
    link.click();
  };

  const handleShare = async () => {
    if (!capturedImage) return;
    
    try {
      const response = await fetch(capturedImage);
      const blob = await response.blob();
      const file = new File([blob], 'zenmoment.png', { type: 'image/png' });
      
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: 'My Zen Moment',
          text: 'Check out my peaceful pond!'
        });
      } else {
        handleDownload();
      }
    } catch (e) {
      handleDownload();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="!p-0 !m-0 w-screen h-screen max-w-none max-h-none rounded-none border-0 bg-black/95 backdrop-blur-xl overflow-hidden"
        style={{ 
          width: '100vw', 
          height: '100vh',
          maxWidth: '100vw',
          maxHeight: '100vh'
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-50 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/80 hover:text-white hover:bg-white/20 transition-all shadow-lg"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Header */}
        <div className="absolute top-6 left-6 z-50">
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
              <Camera className="w-5 h-5 text-white" />
            </div>
            Your Zen Moment
          </h2>
        </div>

        {/* Main content */}
        <div className="absolute inset-0 flex items-center justify-center p-8">
          {error && (
            <div className="text-center">
              <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                <X className="w-10 h-10 text-red-400" />
              </div>
              <p className="text-red-400 text-lg">{error}</p>
              <Button 
                onClick={onClose}
                className="mt-6 bg-white/10 hover:bg-white/20 text-white"
              >
                Close
              </Button>
            </div>
          )}

          {capturedImage && (
            <div className="relative w-full h-full flex flex-col items-center justify-center">
              {/* Captured image - fills available space */}
              <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
                <img
                  src={capturedImage}
                  alt="Zen Moment"
                  className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl ring-1 ring-white/10"
                  style={{ 
                    maxHeight: 'calc(100vh - 180px)',
                    maxWidth: 'calc(100vw - 64px)'
                  }}
                />
                
                {/* Subtle glow effect */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent rounded-2xl" />
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-4 mt-6 mb-4">
                <Button
                  onClick={handleDownload}
                  className="px-8 py-6 text-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl shadow-lg shadow-purple-500/20 transition-all hover:scale-105"
                >
                  <Download className="mr-2 h-5 w-5" /> 
                  Download
                </Button>
                <Button
                  onClick={handleShare}
                  variant="outline"
                  className="px-8 py-6 text-lg bg-white/5 hover:bg-white/10 text-white border-white/20 rounded-xl transition-all hover:scale-105"
                >
                  <Share2 className="mr-2 h-5 w-5" /> 
                  Share
                </Button>
              </div>
            </div>
          )}

          {loading && !capturedImage && !error && (
            <div className="text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mx-auto mb-6 animate-pulse">
                <Camera className="w-12 h-12 text-white/80" />
              </div>
              <p className="text-white/70 text-xl animate-pulse">Capturing your moment...</p>
              <div className="flex justify-center gap-1 mt-4">
                {[0, 1, 2].map((i) => (
                  <div 
                    key={i}
                    className="w-2 h-2 rounded-full bg-white/50 animate-bounce"
                    style={{ animationDelay: `${i * 150}ms` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ZenCapture;
