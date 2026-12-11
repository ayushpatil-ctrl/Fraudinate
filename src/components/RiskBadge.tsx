import React from 'react';
import { DecisionType } from '../types';
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react';

interface RiskBadgeProps {
  decision: DecisionType;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  decision,
  size = 'md',
  showIcon = true
}) => {
  const getStyles = () => {
    switch (decision) {
      case 'ALLOW':
        return {
          container: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25 shadow-[0_0_12px_rgba(16,185,129,0.15)]',
          dot: 'bg-emerald-400',
          icon: ShieldCheck
        };
      case 'HOLD':
        return {
          container: 'bg-amber-500/15 text-amber-300 border-amber-500/30 hover:bg-amber-500/25 shadow-[0_0_12px_rgba(245,158,11,0.15)]',
          dot: 'bg-amber-400',
          icon: ShieldAlert
        };
      case 'BLOCK':
        return {
          container: 'bg-pink-500/20 text-pink-300 border-pink-500/40 hover:bg-pink-500/30 shadow-[0_0_16px_rgba(244,63,94,0.3)]',
          dot: 'bg-pink-400 animate-pulse shadow-[0_0_8px_#f43f5e]',
          icon: ShieldX
        };
      default:
        return {
          container: 'bg-white/10 text-slate-300 border-white/15',
          dot: 'bg-slate-400',
          icon: ShieldCheck
        };
    }
  };

  const { container, dot, icon: Icon } = getStyles();

  const sizeClasses = {
    sm: 'text-[11px] px-2.5 py-0.5 tracking-wider gap-1.5 font-mono font-medium',
    md: 'text-xs px-3 py-1 tracking-wider gap-1.5 font-mono font-semibold',
    lg: 'text-sm px-4 py-1.5 tracking-widest gap-2 font-mono font-bold'
  }[size];

  return (
    <span
      id={`risk-badge-${decision.toLowerCase()}`}
      className={`inline-flex items-center rounded-full backdrop-blur-md border uppercase transition-all duration-200 whitespace-nowrap ${container} ${sizeClasses}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {showIcon && <Icon className={size === 'lg' ? 'w-4 h-4' : 'w-3 h-3'} />}
      <span>{decision}</span>
    </span>
  );
};
