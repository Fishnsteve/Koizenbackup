
// Enhanced color variation generator that ensures unique colors
export const generateColorVariation = (baseColor: string, variationIndex: number): string => {
  // Parse hex to HSL for better color manipulation
  const hexToHsl = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }
    
    return [h * 360, s * 100, l * 100];
  };
  
  // Convert HSL back to hex
  const hslToHex = (h: number, s: number, l: number) => {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = l - c / 2;
    let r = 0, g = 0, b = 0;
    
    if (0 <= h && h < 60) { r = c; g = x; b = 0; }
    else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
    else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
    else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
    else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
    else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
    
    r = Math.round((r + m) * 255);
    g = Math.round((g + m) * 255);
    b = Math.round((b + m) * 255);
    
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  };
  
  if (variationIndex === 0) return baseColor; // Original color
  
  const [h, s, l] = hexToHsl(baseColor);
  
  // Generate unique variations using systematic variation with more spread
  const hueShift = ((variationIndex - 1) * 11) % 50 - 25; // Better spread over ±25 degrees
  const satShift = ((variationIndex - 1) * 7) % 40 - 20; // Saturation variations ±20
  const lightShift = ((variationIndex - 1) * 13) % 30 - 15; // Lightness variations ±15
  
  const newH = (h + hueShift + 360) % 360;
  const newS = Math.max(20, Math.min(90, s + satShift));
  const newL = Math.max(25, Math.min(75, l + lightShift));
  
  return hslToHex(newH, newS, newL);
};

// Get fish base type from any color variation - improved logic
export const getFishTypeFromColor = (color: string, koiColors: any[]): string => {
  // Check if it's a base color first
  const exactMatch = koiColors.find(koi => koi.color === color);
  if (exactMatch) return color;

  // Check against all possible variations of each base color
  for (const koi of koiColors) {
    // Check more variations to ensure we catch all generated colors
    for (let i = 0; i < 200; i++) {
      if (generateColorVariation(koi.color, i) === color) {
        return koi.color;
      }
    }
  }
  
  // If no match found, try to find the closest base color by comparing hex values
  let closestBase = koiColors[0].color;
  let minDistance = Infinity;
  
  for (const koi of koiColors) {
    const distance = getColorDistance(color, koi.color);
    if (distance < minDistance) {
      minDistance = distance;
      closestBase = koi.color;
    }
  }
  
  return closestBase;
};

// Helper function to calculate color distance
const getColorDistance = (color1: string, color2: string): number => {
  const r1 = parseInt(color1.slice(1, 3), 16);
  const g1 = parseInt(color1.slice(3, 5), 16);
  const b1 = parseInt(color1.slice(5, 7), 16);
  
  const r2 = parseInt(color2.slice(1, 3), 16);
  const g2 = parseInt(color2.slice(3, 5), 16);
  const b2 = parseInt(color2.slice(5, 7), 16);
  
  return Math.sqrt(Math.pow(r2 - r1, 2) + Math.pow(g2 - g1, 2) + Math.pow(b2 - b1, 2));
};

// Generate unique color for new companion - improved to avoid conflicts
export const generateUniqueCompanionColor = (baseColor: string, existingColors: string[]): string => {
  // Generate variations until we find one not in use
  for (let i = 1; i < 500; i++) { // Increased range for more variations
    const variation = generateColorVariation(baseColor, i);
    if (!existingColors.includes(variation)) {
      return variation;
    }
  }
  
  // Fallback: return a highly varied version with timestamp for uniqueness
  const timestamp = Date.now() % 1000;
  return generateColorVariation(baseColor, timestamp + Math.floor(Math.random() * 100));
};
