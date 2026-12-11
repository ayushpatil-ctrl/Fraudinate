import React from 'react';
import { AlertTriangle, Zap, Network, UserPlus, Clock, ArrowRightLeft, DollarSign, Layers } from 'lucide-react';

interface RiskSignalsProps {
  signals: string[];
  size?: 'sm' | 'md';
  variant?: 'badges' | 'list';
}

export const RiskSignals: React.FC<RiskSignalsProps> = ({
  signals,
  size = 'md',
  variant = 'badges'
}) => {
  if (!signals || signals.length === 0) {
    return <span className="text-slate-500 text-xs italic">No anomaly signals triggered</span>;
  }

  const getSignalMetadata = (signal: string) => {
    const s = signal.toUpperCase();
    if (s.includes('HIGH TRANSACTION VALUE') || s.includes('ELEVATED VALUE')) {
      return { icon: DollarSign, color: 'text-pink-300 bg-pink-500/15 border-pink-500/40 shadow-[0_0_10px_rgba(244,63,94,0.2)]', category: 'Volume' };
    }
    if (s.includes('VELOCITY')) {
      return { icon: Zap, color: 'text-amber-300 bg-amber-500/15 border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.15)]', category: 'Temporal' };
    }
    if (s.includes('NEW ACCOUNT') || s.includes('ACCOUNT AGE')) {
      return { icon: UserPlus, color: 'text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-500/40', category: 'Entity' };
    }
    if (s.includes('MULE') || s.includes('FAN-OUT') || s.includes('NETWORK RISK') || s.includes('CLUSTER')) {
      return { icon: Network, color: 'text-pink-300 bg-pink-500/20 border-pink-500/50 shadow-[0_0_12px_rgba(244,63,94,0.3)]', category: 'Topology' };
    }
    if (s.includes('MULTI-BANK') || s.includes('CROSS-BORDER') || s.includes('HOPPING')) {
      return { icon: ArrowRightLeft, color: 'text-purple-300 bg-purple-500/15 border-purple-500/40', category: 'Routing' };
    }
    if (s.includes('RECIPIENTS')) {
      return { icon: Layers, color: 'text-amber-300 bg-amber-500/15 border-amber-500/40', category: 'Dispersion' };
    }
    if (s.includes('NORMAL') || s.includes('VERIFIED')) {
      return { icon: Clock, color: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/40', category: 'Baseline' };
    }
    return { icon: AlertTriangle, color: 'text-slate-300 bg-white/5 border-white/10', category: 'Indicator' };
  };

  if (variant === 'list') {
    return (
      <div id="risk-signals-list" className="space-y-2">
        {signals.map((signal, idx) => {
          const { icon: Icon, color, category } = getSignalMetadata(signal);
          return (
            <div
              key={idx}
              className={`flex items-center justify-between p-3 rounded-2xl border backdrop-blur-md text-xs font-mono transition-all ${color}`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="font-semibold tracking-wide">{signal}</span>
              </div>
              <span className="text-[10px] tracking-wider uppercase opacity-80 px-2 py-0.5 rounded-full bg-black/40 border border-white/10">
                {category}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div id="risk-signals-badges" className="flex flex-wrap gap-2">
      {signals.map((signal, idx) => {
        const { icon: Icon, color } = getSignalMetadata(signal);
        return (
          <span
            key={idx}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 border backdrop-blur-md text-[11px] font-mono font-medium tracking-wide ${color}`}
          >
            <Icon className="w-3 h-3 shrink-0" />
            <span>{signal}</span>
          </span>
        );
      })}
    </div>
  );
};
