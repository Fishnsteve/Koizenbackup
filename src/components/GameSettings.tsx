import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ElasticSlider from '@/components/ui/ElasticSlider';
import { 
  Volume2, VolumeX, Waves, Music, Bird, Zap, Settings, 
  Droplets, Sparkles, Fish, Eye, Gauge, RotateCcw,
  Sun, Palette
} from 'lucide-react';
import { useSettingsStore } from '@/store/settingsStore';
import { soundService } from '@/services/SoundService';

// Moved outside component to prevent re-creation on every render
const SliderRow = ({ 
  icon, 
  label, 
  value, 
  onChange, 
  disabled = false,
  leftIcon,
  rightIcon
}: { 
  icon?: React.ReactNode; 
  label: string; 
  value: number; 
  onChange: (v: number) => void; 
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}) => (
  <div className="space-y-1">
    <div className="flex items-center gap-2 mb-1">
      {icon && <span className="text-white/60">{icon}</span>}
      <span className="text-xs text-white/80 flex-1">{label}</span>
    </div>
    <ElasticSlider
      defaultValue={Math.round(value * 100)}
      startingValue={0}
      maxValue={100}
      isStepped
      stepSize={1}
      leftIcon={leftIcon}
      rightIcon={rightIcon}
      onChange={(v) => onChange(v / 100)}
      disabled={disabled}
    />
  </div>
);

const ToggleRow = ({
  icon,
  label,
  description,
  checked,
  onChange,
  color = 'text-white/60'
}: {
  icon: React.ReactNode;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  color?: string;
}) => (
  <div className="flex items-center justify-between py-2">
    <div className="flex items-center gap-3">
      <span className={color}>{icon}</span>
      <div>
        <span className="text-sm text-white/90">{label}</span>
        {description && <p className="text-xs text-white/50">{description}</p>}
      </div>
    </div>
    <Switch checked={checked} onCheckedChange={onChange} />
  </div>
);

const GameSettings = () => {
  const [isOpen, setIsOpen] = useState(false);
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const updateSetting = useSettingsStore((state) => state.updateSetting);
  const resetToDefaults = useSettingsStore((state) => state.resetToDefaults);
  
  // Audio settings
  const enabled = useSettingsStore((state) => state.enabled);
  const masterVolume = useSettingsStore((state) => state.masterVolume);
  const waterVolume = useSettingsStore((state) => state.waterVolume);
  const musicVolume = useSettingsStore((state) => state.musicVolume);
  const effectsVolume = useSettingsStore((state) => state.effectsVolume);
  const chimesVolume = useSettingsStore((state) => state.chimesVolume);
  const birdsVolume = useSettingsStore((state) => state.birdsVolume);
  
  // Water settings
  const showRipples = useSettingsStore((state) => state.showRipples);
  const rippleIntensity = useSettingsStore((state) => state.rippleIntensity);
  const causticsEnabled = useSettingsStore((state) => state.causticsEnabled);
  const causticsIntensity = useSettingsStore((state) => state.causticsIntensity);
  const reflectionsEnabled = useSettingsStore((state) => state.reflectionsEnabled);
  const particleDensity = useSettingsStore((state) => state.particleDensity);
  
  // Fish settings
  const fishSpeed = useSettingsStore((state) => state.fishSpeed);
  const tailWiggle = useSettingsStore((state) => state.tailWiggle);
  const companionFollowDistance = useSettingsStore((state) => state.companionFollowDistance);
  
  // Visual settings
  const ambientBrightness = useSettingsStore((state) => state.ambientBrightness);
  const colorSaturation = useSettingsStore((state) => state.colorSaturation);
  const highQualityEffects = useSettingsStore((state) => state.highQualityEffects);
  const reducedMotion = useSettingsStore((state) => state.reducedMotion);
  const showParticles = useSettingsStore((state) => state.showParticles);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  // Sync audio settings with sound service
  useEffect(() => {
    soundService.updateSettings({
      enabled,
      masterVolume,
      waterVolume,
      musicVolume,
      effectsVolume,
      chimesVolume,
      birdsVolume,
    });
  }, [enabled, masterVolume, waterVolume, musicVolume, effectsVolume, chimesVolume, birdsVolume]);

  const toggleMute = () => {
    updateSetting('enabled', !enabled);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="bg-white/10 text-white hover:bg-white/20 backdrop-blur-xl w-12 h-12 p-0 rounded-full border border-white/10 shadow-md transition-all duration-150"
          title="Settings"
        >
          <Settings className="w-[18px] h-[18px]" />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-lg backdrop-blur-xl rounded-2xl bg-gradient-to-br from-slate-900/95 to-slate-800/95 border border-white/10 shadow-2xl sm:p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="flex items-center justify-between text-white/90">
            <div className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-blue-400" />
              Game Settings
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={resetToDefaults}
              className="text-xs text-white/50 hover:text-white/80 hover:bg-white/10"
            >
              <RotateCcw className="w-3 h-3 mr-1" />
              Reset
            </Button>
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="audio" className="w-full">
          <TabsList className="w-full bg-white/5 rounded-none border-y border-white/10 p-1 h-auto">
            <TabsTrigger 
              value="audio" 
              className="flex-1 data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-400 text-white/60 rounded-lg py-2"
            >
              <Volume2 className="w-4 h-4 mr-1.5" />
              Audio
            </TabsTrigger>
            <TabsTrigger 
              value="water" 
              className="flex-1 data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-400 text-white/60 rounded-lg py-2"
            >
              <Droplets className="w-4 h-4 mr-1.5" />
              Water
            </TabsTrigger>
            <TabsTrigger 
              value="fish" 
              className="flex-1 data-[state=active]:bg-orange-500/20 data-[state=active]:text-orange-400 text-white/60 rounded-lg py-2"
            >
              <Fish className="w-4 h-4 mr-1.5" />
              Fish
            </TabsTrigger>
            <TabsTrigger 
              value="visuals" 
              className="flex-1 data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400 text-white/60 rounded-lg py-2"
            >
              <Sparkles className="w-4 h-4 mr-1.5" />
              Visuals
            </TabsTrigger>
          </TabsList>

          {/* Audio Tab */}
          <TabsContent value="audio" className="p-6 pt-4 space-y-4 max-h-[50vh] overflow-y-auto">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm text-white/80">Master Volume</span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={toggleMute} 
                  className={`h-8 w-8 ${enabled ? 'text-white/60 hover:text-white' : 'text-red-400'}`}
                >
                  {enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </Button>
              </div>
              <ElasticSlider
                defaultValue={Math.round(masterVolume * 100)}
                startingValue={0}
                maxValue={100}
                isStepped
                stepSize={1}
                leftIcon={<VolumeX className="w-3.5 h-3.5" />}
                rightIcon={<Volume2 className="w-3.5 h-3.5" />}
                onChange={(v) => updateSetting('masterVolume', v / 100)}
                disabled={!enabled}
              />
            </div>

            <div className="space-y-4 pt-2">
              <h3 className="font-semibold text-xs text-white/40 uppercase tracking-widest">Sound Mix</h3>
              
              <SliderRow
                label="Water Sounds"
                value={waterVolume}
                onChange={(v) => updateSetting('waterVolume', v)}
                disabled={!enabled}
                leftIcon={<Waves className="w-3.5 h-3.5 text-blue-400" />}
                rightIcon={<Waves className="w-3.5 h-3.5 text-blue-400" />}
              />
              
              <SliderRow
                label="Ambient Music"
                value={musicVolume}
                onChange={(v) => updateSetting('musicVolume', v)}
                disabled={!enabled}
                leftIcon={<Music className="w-3.5 h-3.5 text-purple-400" />}
                rightIcon={<Music className="w-3.5 h-3.5 text-purple-400" />}
              />
              
              <SliderRow
                label="Sound Effects"
                value={effectsVolume}
                onChange={(v) => updateSetting('effectsVolume', v)}
                disabled={!enabled}
                leftIcon={<Zap className="w-3.5 h-3.5 text-orange-400" />}
                rightIcon={<Zap className="w-3.5 h-3.5 text-orange-400" />}
              />
              
              <SliderRow
                label="Wind Chimes"
                value={chimesVolume}
                onChange={(v) => updateSetting('chimesVolume', v)}
                disabled={!enabled}
                leftIcon={<Sparkles className="w-3.5 h-3.5 text-yellow-400" />}
                rightIcon={<Sparkles className="w-3.5 h-3.5 text-yellow-400" />}
              />
              
              <SliderRow
                label="Bird Sounds"
                value={birdsVolume}
                onChange={(v) => updateSetting('birdsVolume', v)}
                disabled={!enabled}
                leftIcon={<Bird className="w-3.5 h-3.5 text-green-400" />}
                rightIcon={<Bird className="w-3.5 h-3.5 text-green-400" />}
              />
            </div>
          </TabsContent>

          {/* Water Effects Tab */}
          <TabsContent value="water" className="p-6 pt-4 space-y-4 max-h-[50vh] overflow-y-auto">
            <div className="space-y-4">
              <h3 className="font-semibold text-xs text-white/40 uppercase tracking-widest">Water Effects</h3>
              
              <ToggleRow
                icon={<Waves className="w-4 h-4" />}
                label="Ripple Effects"
                description="Water ripples when fish swim"
                checked={showRipples}
                onChange={(v) => updateSetting('showRipples', v)}
                color="text-cyan-400"
              />
              
              {showRipples && (
                <SliderRow
                  label="Ripple Intensity"
                  value={rippleIntensity}
                  onChange={(v) => updateSetting('rippleIntensity', v)}
                  leftIcon={<Waves className="w-3.5 h-3.5 text-cyan-400" />}
                  rightIcon={<Waves className="w-3.5 h-3.5 text-cyan-400" />}
                />
              )}
              
              <ToggleRow
                icon={<Sparkles className="w-4 h-4" />}
                label="Caustic Light"
                description="Shimmering light patterns underwater"
                checked={causticsEnabled}
                onChange={(v) => updateSetting('causticsEnabled', v)}
                color="text-yellow-400"
              />
              
              {causticsEnabled && (
                <SliderRow
                  label="Caustics Intensity"
                  value={causticsIntensity}
                  onChange={(v) => updateSetting('causticsIntensity', v)}
                  leftIcon={<Sparkles className="w-3.5 h-3.5 text-yellow-400" />}
                  rightIcon={<Sparkles className="w-3.5 h-3.5 text-yellow-400" />}
                />
              )}
              
              <ToggleRow
                icon={<Eye className="w-4 h-4" />}
                label="Reflections"
                description="Surface reflections on water"
                checked={reflectionsEnabled}
                onChange={(v) => updateSetting('reflectionsEnabled', v)}
                color="text-blue-400"
              />
              
              <SliderRow
                label="Particle Density"
                value={particleDensity}
                onChange={(v) => updateSetting('particleDensity', v)}
                leftIcon={<Droplets className="w-3.5 h-3.5 text-teal-400" />}
                rightIcon={<Droplets className="w-3.5 h-3.5 text-teal-400" />}
              />
            </div>
          </TabsContent>

          {/* Fish Behavior Tab */}
          <TabsContent value="fish" className="p-6 pt-4 space-y-4 max-h-[50vh] overflow-y-auto">
            <div className="space-y-4">
              <h3 className="font-semibold text-xs text-white/40 uppercase tracking-widest">Fish Behavior</h3>
              
              <SliderRow
                label="Swimming Speed"
                value={fishSpeed}
                onChange={(v) => updateSetting('fishSpeed', v)}
                leftIcon={<Gauge className="w-3.5 h-3.5 text-orange-400" />}
                rightIcon={<Gauge className="w-3.5 h-3.5 text-orange-400" />}
              />
              
              <SliderRow
                label="Tail Wiggle"
                value={tailWiggle}
                onChange={(v) => updateSetting('tailWiggle', v)}
                leftIcon={<Fish className="w-3.5 h-3.5 text-pink-400" />}
                rightIcon={<Fish className="w-3.5 h-3.5 text-pink-400" />}
              />
              
              <SliderRow
                label="Companion Distance"
                value={companionFollowDistance}
                onChange={(v) => updateSetting('companionFollowDistance', v)}
                leftIcon={<Fish className="w-3.5 h-3.5 text-green-400" />}
                rightIcon={<Fish className="w-3.5 h-3.5 text-green-400" />}
              />
            </div>
            
            <div className="pt-4 border-t border-white/10">
              <p className="text-xs text-white/40 text-center">
                Adjust how your koi fish move and behave in the pond
              </p>
            </div>
          </TabsContent>

          {/* Visual Settings Tab */}
          <TabsContent value="visuals" className="p-6 pt-4 space-y-4 max-h-[50vh] overflow-y-auto">
            <div className="space-y-4">
              <h3 className="font-semibold text-xs text-white/40 uppercase tracking-widest">Atmosphere</h3>
              
              <SliderRow
                label="Ambient Brightness"
                value={ambientBrightness}
                onChange={(v) => updateSetting('ambientBrightness', v)}
                leftIcon={<Sun className="w-3.5 h-3.5 text-yellow-400" />}
                rightIcon={<Sun className="w-3.5 h-3.5 text-yellow-400" />}
              />
              
              <SliderRow
                label="Color Saturation"
                value={colorSaturation}
                onChange={(v) => updateSetting('colorSaturation', v)}
                leftIcon={<Palette className="w-3.5 h-3.5 text-pink-400" />}
                rightIcon={<Palette className="w-3.5 h-3.5 text-pink-400" />}
              />
            </div>
            
            <div className="space-y-3 pt-4 border-t border-white/10">
              <h3 className="font-semibold text-xs text-white/40 uppercase tracking-widest">Performance</h3>
              
              <ToggleRow
                icon={<Gauge className="w-4 h-4" />}
                label="High Quality Effects"
                description="Enable for better visuals, disable for performance"
                checked={highQualityEffects}
                onChange={(v) => updateSetting('highQualityEffects', v)}
                color="text-purple-400"
              />
              
              <ToggleRow
                icon={<Eye className="w-4 h-4" />}
                label="Reduced Motion"
                description="Minimize animations for accessibility"
                checked={reducedMotion}
                onChange={(v) => updateSetting('reducedMotion', v)}
                color="text-blue-400"
              />
              
              <ToggleRow
                icon={<Sparkles className="w-4 h-4" />}
                label="Show Particles"
                description="Floating ambient particles"
                checked={showParticles}
                onChange={(v) => updateSetting('showParticles', v)}
                color="text-cyan-400"
              />
            </div>
          </TabsContent>
        </Tabs>

        <div className="p-4 border-t border-white/10 bg-white/5">
          <p className="text-xs text-center text-white/40">
            Customize your zen experience
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GameSettings;
