import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: LucideIcon;
  badgeText?: string;
  accentColor?: 'emerald' | 'amber' | 'rose' | 'cyan' | 'indigo' | 'pink';
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  change,
  changeType = 'neutral',
  icon: Icon,
  badgeText,
  accentColor = 'pink',
  delay = 0
}) => {
  const getAccent = () => {
    switch (accentColor) {
      case 'rose':
      case 'pink':
        return {
          iconBg: 'bg-pink-500/15 text-pink-400 border-pink-500/30 shadow-[0_0_15px_rgba(244,63,94,0.25)]',
          borderHover: 'hover:border-pink-500/50',
          glow: 'from-pink-500/10 via-rose-500/5'
        };
      case 'amber':
        return {
          iconBg: 'bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.2)]',
          borderHover: 'hover:border-amber-500/40',
          glow: 'from-amber-500/10'
        };
      case 'emerald':
        return {
          iconBg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
          borderHover: 'hover:border-emerald-500/40',
          glow: 'from-emerald-500/10'
        };
      case 'cyan':
      default:
        return {
          iconBg: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30 shadow-[0_0_15px_rgba(217,70,239,0.25)]',
          borderHover: 'hover:border-fuchsia-500/40',
          glow: 'from-fuchsia-500/10 via-pink-500/5'
        };
    }
  };

  const accent = getAccent();

  return (
    <motion.div
      id={`stat-card-${title.toLowerCase().replace(/\s+/g, '-')}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 300,
        damping: 24,
        delay: delay
      }}
      whileHover={{
        scale: 1.02,
        transition: { type: 'spring', stiffness: 400, damping: 25 }
      }}
      className={`relative overflow-hidden rounded-3xl backdrop-blur-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/10 ${accent.borderHover} p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] transition-colors duration-300 group cursor-default`}
    >
      {/* Ambient glass light diffusion orb */}
      <div className={`absolute -top-14 -right-14 w-32 h-32 rounded-full bg-gradient-to-br ${accent.glow} to-transparent pointer-events-none blur-2xl opacity-80 group-hover:opacity-100 transition-opacity duration-500`} />

      <div className="flex items-center justify-between mb-3 relative z-10">
        <span className="text-xs font-mono tracking-wider uppercase text-slate-400 font-medium">
          {title}
        </span>
        <div className={`p-2.5 rounded-2xl border ${accent.iconBg} transition-transform duration-300 group-hover:scale-110`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline gap-2 relative z-10">
        <div className="text-3xl font-extrabold font-mono tracking-tight text-white drop-shadow-[0_0_14px_rgba(255,255,255,0.45)] group-hover:text-white transition-colors">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {badgeText && (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white/10 text-slate-200 border border-white/15 backdrop-blur-md">
            {badgeText}
          </span>
        )}
      </div>

      {(subtitle || change) && (
        <div className="mt-3 flex items-center relative z-10">
          {change && (
            <span
              className={`font-mono text-xs font-medium px-2.5 py-0.5 rounded-full backdrop-blur-md border ${
                changeType === 'positive'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : changeType === 'negative'
                  ? 'bg-pink-500/15 text-pink-300 border-pink-500/30'
                  : 'bg-white/5 text-slate-300 border-white/10'
              }`}
            >
              {change}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
};
