
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Crown, Camera, Palette, Volume2, Sparkles, Star, Check } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
}

const PremiumModal = ({ isOpen, onClose, onUpgrade }: PremiumModalProps) => {
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');

  const features = [
    {
      icon: Palette,
      title: 'Exclusive Koi Colors',
      description: 'Unlock 15+ premium koi colors and patterns',
      preview: (
        <div className="flex gap-2">
          {['#FF6B9D', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'].map((color, i) => (
            <div 
              key={i}
              className="w-6 h-6 rounded-full border-2 border-white shadow-lg animate-pulse"
              style={{ backgroundColor: color, animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>
      )
    },
    {
      icon: Camera,
      title: 'Zen Moments Capture',
      description: 'Take beautiful screenshots in special capture mode',
      preview: (
        <div className="relative w-16 h-12 bg-gradient-to-br from-blue-400 to-teal-400 rounded-lg overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          <Camera className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-white" />
        </div>
      )
    },
    {
      icon: Volume2,
      title: 'Advanced Audio Mix',
      description: 'Mix and match ambient sounds for perfect harmony',
      preview: (
        <div className="flex flex-col gap-1">
          {[0.8, 0.6, 0.4].map((height, i) => (
            <div key={i} className="flex items-center gap-1">
              <div className="w-2 h-1 bg-green-400 rounded animate-pulse" style={{ animationDelay: `${i * 0.3}s` }} />
              <div className="w-6 h-1 bg-gray-300 rounded overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-green-400 to-blue-400 rounded transition-all duration-1000"
                  style={{ width: `${height * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )
    },
    {
      icon: Sparkles,
      title: 'Premium Environments',
      description: 'Access to exclusive pond themes and decorations',
      preview: (
        <div className="grid grid-cols-2 gap-1">
          {[
            'linear-gradient(45deg, #FFB347, #FFCC33)',
            'linear-gradient(45deg, #87CEEB, #4682B4)',
            'linear-gradient(45deg, #DDA0DD, #9370DB)',
            'linear-gradient(45deg, #F0E68C, #BDB76B)'
          ].map((gradient, i) => (
            <div 
              key={i}
              className="w-6 h-4 rounded-sm"
              style={{ background: gradient }}
            />
          ))}
        </div>
      )
    }
  ];

  const handleUpgrade = () => {
    onUpgrade();
    toast({
      title: "Premium Activated! 🎉",
      description: "Welcome to the full Zen Koi experience"
    });
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 border-none bg-gradient-to-br from-slate-50 to-blue-50">
        {/* Header with animated background */}
        <div className="relative p-8 bg-gradient-to-r from-purple-600 via-blue-600 to-teal-600 text-white overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-2 h-2 bg-white rounded-full animate-float"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 3}s`,
                  animationDuration: `${3 + Math.random() * 2}s`
                }}
              />
            ))}
          </div>
          
          <DialogHeader className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white/20 rounded-full">
                <Crown className="w-8 h-8 text-yellow-300" />
              </div>
              <div>
                <h2 className="text-3xl font-bold">Go Premium</h2>
                <p className="text-blue-100">Unlock the complete zen experience</p>
              </div>
            </div>
          </DialogHeader>
        </div>

        <div className="p-8">
          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-6 mb-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index}
                  className="p-6 bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-gradient-to-br from-purple-100 to-blue-100 rounded-xl">
                      <Icon className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 mb-2">{feature.title}</h3>
                      <p className="text-gray-600 text-sm mb-3">{feature.description}</p>
                      <div className="flex justify-center">
                        {feature.preview}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing Toggle */}
          <div className="text-center mb-8">
            <div className="inline-flex bg-gray-100 rounded-full p-1 mb-4">
              <button
                onClick={() => setSelectedPlan('monthly')}
                className={`px-6 py-2 rounded-full transition-all ${
                  selectedPlan === 'monthly' 
                    ? 'bg-white text-purple-600 shadow-md' 
                    : 'text-gray-600'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setSelectedPlan('yearly')}
                className={`px-6 py-2 rounded-full transition-all relative ${
                  selectedPlan === 'yearly' 
                    ? 'bg-white text-purple-600 shadow-md' 
                    : 'text-gray-600'
                }`}
              >
                Yearly
                <span className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                  Save 40%
                </span>
              </button>
            </div>

            <div className="text-center">
              <div className="text-4xl font-bold text-gray-800 mb-2">
                ${selectedPlan === 'monthly' ? '4.99' : '29.99'}
                <span className="text-lg text-gray-500 font-normal">
                  /{selectedPlan === 'monthly' ? 'month' : 'year'}
                </span>
              </div>
              {selectedPlan === 'yearly' && (
                <p className="text-green-600 text-sm">
                  That's just $2.50/month - Save $30 annually!
                </p>
              )}
            </div>
          </div>

          {/* What's Included */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-6 mb-8 border border-green-100">
            <h3 className="font-semibold text-gray-800 mb-4 text-center">✨ What's Included</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                'All premium koi colors & patterns',
                'Zen Moments capture mode',
                'Audio mixing & advanced sounds',
                'Exclusive pond environments',
                'Priority customer support',
                'Future premium features included'
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-gray-700 text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1"
            >
              Maybe Later
            </Button>
            <Button
              onClick={handleUpgrade}
              className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold py-3"
            >
              <Star className="w-4 h-4 mr-2" />
              Start Premium Experience
            </Button>
          </div>

          <p className="text-center text-xs text-gray-500 mt-4">
            7-day free trial • Cancel anytime • No hidden fees
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PremiumModal;
