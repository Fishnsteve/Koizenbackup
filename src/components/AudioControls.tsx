import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Volume2, VolumeX, Waves, Music, Bird, Zap, Settings } from 'lucide-react';
import { soundService, SoundSettings } from '../services/SoundService';
const fancyToggle = (on: boolean) => on ? 'rotate-0 scale-100' : 'rotate-45 scale-75 opacity-60';
const AudioControls = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [settings, setSettings] = useState<SoundSettings>(soundService.getSettings());
  useEffect(() => {
    soundService.loadSettings();
    setSettings(soundService.getSettings());
  }, []);
  const updateSetting = (key: keyof SoundSettings, value: number | boolean) => {
    const newSettings = {
      ...settings,
      [key]: value
    };
    setSettings(newSettings);
    soundService.updateSettings({
      [key]: value
    });
  };
  const toggleMute = () => {
    updateSetting('enabled', !settings.enabled);
  };
  const getVolumeValue = (key: keyof SoundSettings): number => {
    const val = settings[key];
    return typeof val === 'number' ? val * 100 : 0;
  };
  const handleVolumeChange = (key: keyof SoundSettings, value: number[]) => {
    const vol = Array.isArray(value) && typeof value[0] === 'number' ? value[0] : 0;
    updateSetting(key, vol / 100);
  };
  return <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="backdrop-blur-md px-2 py-1 h-8 w-8 rounded-full text-white bg-gradient-to-br from-slate-800/60 to-slate-700/60 hover:scale-105 transition-transform shadow-md">
          <Settings className={`w-4 h-4 transition-all duration-300 ease-in-out ${fancyToggle(settings.enabled)}`} />
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md backdrop-blur-lg rounded-2xl bg-white/10 border border-white/20 shadow-2xl animate-in fade-in slide-in-from-bottom duration-500 sm:p-8 ">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-white/90">
            <Volume2 className="w-5 h-5 text-blue-400" />
            Audio Settings
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Master Volume */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-medium text-sm text-white/80">Master Volume</span>
              <Button variant="ghost" size="icon" onClick={toggleMute} className={`transition-transform duration-200 ${settings.enabled ? 'hover:rotate-6' : 'text-red-400'}`}>
                {settings.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </Button>
            </div>
            <Slider value={[getVolumeValue('masterVolume')]} onValueChange={value => handleVolumeChange('masterVolume', value)} max={100} step={1} disabled={!settings.enabled} className="w-full" />
          </div>

          {/* Sound Categories */}
          <div className="space-y-4">
            <h3 className="font-semibold text-xs text-white/60 uppercase tracking-widest">Sound Mix</h3>

            {[{
            icon: <Waves className="w-3 h-3 text-blue-400" />,
            label: 'Water',
            key: 'waterVolume'
          }, {
            icon: <Music className="w-3 h-3 text-purple-400" />,
            label: 'Ambient',
            key: 'musicVolume'
          }, {
            icon: <Zap className="w-3 h-3 text-orange-400" />,
            label: 'Effects',
            key: 'effectsVolume'
          }, {
            icon: <div className="w-3 h-3 rounded-full bg-yellow-400 flex items-center justify-center"><div className="w-1.5 h-1.5 rounded-full bg-white" /></div>,
            label: 'Chimes',
            key: 'chimesVolume'
          }, {
            icon: <Bird className="w-3 h-3 text-green-400" />,
            label: 'Birds',
            key: 'birdsVolume'
          }].map(({
            icon,
            label,
            key
          }) => <div key={key} className="space-y-1">
                <div className="flex items-center gap-2">
                  {icon}
                  <span className="text-xs text-white/80">{label}</span>
                </div>
                <Slider value={[getVolumeValue(key as keyof SoundSettings)]} onValueChange={value => handleVolumeChange(key as keyof SoundSettings, value)} max={100} step={1} disabled={!settings.enabled} className="w-full" />
              </div>)}
          </div>

          <div className="pt-4 border-t border-white/20">
            <p className="text-xs text-center text-white/50">
              Create your perfect zen atmosphere
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>;
};
export default AudioControls;