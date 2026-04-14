'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { getPriorityWeights, updatePriorityWeights } from '@/lib/storage';
import type { PriorityWeights } from '@/lib/types';
import { RotateCcw, DollarSign, GraduationCap, TrendingUp, Award, Building2, PartyPopper, MapPin, Trophy } from 'lucide-react';

interface PriorityWeightsEditorProps {
  onChange?: (weights: PriorityWeights) => void;
}

const DEFAULT_WEIGHTS: PriorityWeights = {
  affordability: 70,
  academicQuality: 60,
  majorStrength: 80,
  postGradEarnings: 50,
  graduationRate: 60,
  transferFriendliness: 70,
  housingQuality: 40,
  socialScene: 30,
  location: 50,
  prestige: 40,
};

const weightConfig: Array<{
  key: keyof PriorityWeights;
  label: string;
  description: string;
  icon: typeof DollarSign;
}> = [
  {
    key: 'affordability',
    label: 'Affordability',
    description: 'Lower cost = higher score',
    icon: DollarSign,
  },
  {
    key: 'academicQuality',
    label: 'Academic Quality',
    description: 'Rankings, research status, reviews',
    icon: GraduationCap,
  },
  {
    key: 'majorStrength',
    label: 'Your Major',
    description: 'Program ranking and fit',
    icon: Award,
  },
  {
    key: 'postGradEarnings',
    label: 'Post-Grad Earnings',
    description: 'Higher salary outcomes = higher score',
    icon: TrendingUp,
  },
  {
    key: 'graduationRate',
    label: 'Graduation Rate',
    description: 'Completion and retention rates',
    icon: GraduationCap,
  },
  {
    key: 'transferFriendliness',
    label: 'Transfer Friendly',
    description: 'Acceptance rate, credit policies',
    icon: Award,
  },
  {
    key: 'housingQuality',
    label: 'Housing & Dining',
    description: 'Dorm quality, food, safety',
    icon: Building2,
  },
  {
    key: 'socialScene',
    label: 'Social Scene',
    description: 'Campus life and activities',
    icon: PartyPopper,
  },
  {
    key: 'location',
    label: 'Location',
    description: 'Setting, climate, distance',
    icon: MapPin,
  },
  {
    key: 'prestige',
    label: 'Prestige',
    description: 'Name recognition, R1 status',
    icon: Trophy,
  },
];

export function PriorityWeightsEditor({ onChange }: PriorityWeightsEditorProps) {
  const [weights, setWeights] = useState<PriorityWeights>(DEFAULT_WEIGHTS);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    setWeights(getPriorityWeights());
  }, []);

  const handleChange = (key: keyof PriorityWeights, value: number[]) => {
    const newWeights = { ...weights, [key]: value[0] };
    setWeights(newWeights);
    updatePriorityWeights(newWeights);
    onChange?.(newWeights);
  };

  const handleReset = () => {
    setWeights(DEFAULT_WEIGHTS);
    updatePriorityWeights(DEFAULT_WEIGHTS);
    onChange?.(DEFAULT_WEIGHTS);
  };

  if (!isClient) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Your Priorities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 w-24 rounded bg-muted mb-2" />
                <div className="h-2 w-full rounded bg-muted" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">Your Priorities</CardTitle>
            <CardDescription className="text-xs">
              Weight what matters most to you
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={handleReset} className="gap-1 h-8 text-xs">
            <RotateCcw className="h-3 w-3" />
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {weightConfig.map(({ key, label, description, icon: Icon }) => (
          <div key={key} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                <label className="text-sm font-medium">{label}</label>
              </div>
              <span className="text-xs tabular-nums text-muted-foreground">{weights[key]}</span>
            </div>
            <Slider
              value={[weights[key]]}
              onValueChange={(value) => handleChange(key, value)}
              max={100}
              step={5}
              className="w-full"
            />
            <p className="text-[10px] text-muted-foreground">{description}</p>
          </div>
        ))}
        
        <div className="pt-2 border-t">
          <p className="text-[10px] text-muted-foreground text-center">
            Higher values = more important to you
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
