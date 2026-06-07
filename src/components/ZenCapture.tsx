import React, { useEffect, useRef, useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, X, Camera } from 'lucide-react';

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

        // Capture all game elements including particles and lilypads
        const layers = [
          'canvas', // All canvas elements
          '.absolute canvas', // Canvas elements in absolute positioned containers
          '.particle-canvas',
          '.water-background',
          '.game-canvas'
        ];

        let anyCaptured = false;

        // First try to capture all canvas elements
        const allCanvases = gameContainer.querySelectorAll<HTMLCanvasElement>('canvas');
        allCanvases.forEach(layer => {
          if (layer && layer.width > 0 && layer.height > 0) {
            try {
              // Get the position of the canvas relative to game container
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

        // Fallback to specific selectors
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent
        className="
          w-full 
          max-w-[calc(100vw-2rem)] 
          md:max-w-4xl 
          rounded-2xl 
          border border-white/10 
          bg-white/10 
          backdrop-blur-lg 
          shadow-xl 
          p-5 
          md:p-8 
          flex flex-col items-center justify-center text-center
          mx-auto
          overflow-hidden
        "
        style={{ maxHeight: '90vh' }}
      >
        <div className="w-full flex justify-end mb-2">
          <Button variant="ghost" onClick={onClose} className="text-white hover:bg-white/10 p-2 rounded-full">
            <X className="w-5 h-5" />
          </Button>
        </div>

        <h2 className="text-2xl font-semibold mb-4 text-white drop-shadow">Your Zen Moment</h2>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}

        {capturedImage && (
          <div className="w-full flex flex-col items-center">
            <img
              src={capturedImage}
              alt="Zen Moment"
              className="rounded-xl shadow-lg max-w-full max-h-[60vh] object-contain"
            />
            <Button
              onClick={handleDownload}
              className="mt-4 text-white bg-white/10 hover:bg-white/20 px-6 py-2 rounded-lg shadow-md"
            >
              <Download className="mr-2 h-4 w-4" /> Download
            </Button>
          </div>
        )}

        {loading && !capturedImage && !error && (
          <div className="mt-10 text-white/70 text-sm animate-pulse">
            <Camera className="w-6 h-6 mb-2 mx-auto" /> Capturing...
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ZenCapture;