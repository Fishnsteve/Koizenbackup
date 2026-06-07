import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { initNoise } from './utils/perlin'

// Initialize Perlin noise
initNoise();

// Auto-fullscreen functionality
const requestFullscreen = () => {
  const element = document.documentElement;
  
  if (!document.fullscreenElement) {
    if (element.requestFullscreen) {
      element.requestFullscreen().catch(() => {
        // Fallback for browsers that don't support fullscreen
        console.log('Fullscreen not supported, scaling to viewport');
      });
    } else if ((element as any).webkitRequestFullscreen) {
      (element as any).webkitRequestFullscreen();
    } else if ((element as any).msRequestFullscreen) {
      (element as any).msRequestFullscreen();
    }
  }
};

// Request fullscreen on load and user interaction
document.addEventListener('DOMContentLoaded', () => {
  // Try to enter fullscreen immediately
  requestFullscreen();
  
  // Also try on first user interaction if immediate attempt fails
  const onFirstInteraction = () => {
    requestFullscreen();
    document.removeEventListener('click', onFirstInteraction);
    document.removeEventListener('touchstart', onFirstInteraction);
    document.removeEventListener('keydown', onFirstInteraction);
  };
  
  document.addEventListener('click', onFirstInteraction);
  document.addEventListener('touchstart', onFirstInteraction);
  document.addEventListener('keydown', onFirstInteraction);
});

createRoot(document.getElementById("root")!).render(<App />);
