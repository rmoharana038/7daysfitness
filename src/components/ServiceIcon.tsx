import React from 'react';
import {
  Flame,
  TrendingUp,
  Dumbbell,
  Scissors,
  Zap,
  Weight,
  Shield,
  HeartPulse,
  Utensils,
  UserCheck,
} from 'lucide-react';
import type { ServiceIconName } from '../types';

export const ServiceIcon: React.FC<{ name: ServiceIconName; className?: string }> = ({
  name,
  className = 'w-6 h-6',
}) => {
  switch (name) {
    case 'flame':
      return <Flame className={className} />;
    case 'trending-up':
      return <TrendingUp className={className} />;
    case 'dumbbell':
      return <Dumbbell className={className} />;
    case 'scissors':
      return <Scissors className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'weight':
      return <Weight className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'heart-pulse':
      return <HeartPulse className={className} />;
    case 'utensils':
      return <Utensils className={className} />;
    case 'user-check':
      return <UserCheck className={className} />;
    default:
      return <Dumbbell className={className} />;
  }
};
