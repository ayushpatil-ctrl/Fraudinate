import React from 'react';
import { motion } from 'motion/react';
import { ActiveView } from '../types';
import {
  ShieldAlert,
  Flame,
  Activity,
  Network,
  Bell,
  Play,
  Server,
  Layers,
  Sparkles,
  Home
} from 'lucide-react';

interface HeaderProps {
  currentView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  systemStatus: 'ONLINE' | 'DEGRADED' | 'OFFLINE';
  backendConnected: boolean;
  onOpenDemoController: () => void;
  onSimulateTx: () => void;
  unreadAlertsCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  systemStatus,
  backendConnected,
  onOpenDemoController,
  onSimulateTx,
  unreadAlertsCount = 2
}) => {
  const navItems: { view: ActiveView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { view: 'landing', label: 'Home', icon: Home },
    { view: 'overview', label: 'Overview', icon: Activity },
    { view: 'transactions', label: 'Transactions', icon: Layers },
    { view: 'network', label: 'Network', icon: Network },
    { view: 'alerts', label: 'Alerts', icon: Bell }
  ];

  return (
    <header
      id="main-header"
      className="sticky top-2 sm:top-3 z-40 w-full max-w-7xl mx-auto px-2 sm:px-4 py-1 pointer-events-auto"
    >
      <div className="rounded-2xl lg:rounded-full backdrop-blur-2xl bg-[#0e0c18]/90 sm:bg-white/[0.06] border border-white/12 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] px-3 sm:px-5 py-2 flex items-center justify-between gap-2 sm:gap-3 transition-all duration-300 hover:border-white/20">
        {/* Brand & System Status */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div
            id="brand-logo"
            onClick={() => onNavigate('landing')}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-pink-500/20 via-rose-500/15 to-transparent border border-pink-500/40 flex items-center justify-center text-pink-400 group-hover:border-pink-400 group-hover:shadow-[0_0_15px_rgba(244,63,94,0.5)] transition-all shrink-0">
              <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-400" />
            </div>
            <span className="font-extrabold tracking-widest text-sm sm:text-base text-white font-mono">
              FRAUDINATE
            </span>
          </div>

          {/* System Online Dot (Shown on wide screens) */}
          <div
            id="system-status-indicator"
            className="hidden xl:flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-xs font-mono text-slate-300 shrink-0"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500 shadow-[0_0_6px_#f43f5e]" />
            </span>
            <span className="text-pink-300 font-medium">Online</span>
          </div>
        </div>

        {/* Navigation - Responsive: Icons on medium/windowed, Icons+Text on wide */}
        <nav id="desktop-navigation" className="flex items-center gap-0.5 sm:gap-1 backdrop-blur-md bg-black/40 p-1 rounded-full border border-white/10 shrink-0 overflow-x-auto no-scrollbar">
          {navItems.map(({ view, label, icon: Icon }) => {
            const isActive = currentView === view;
            return (
              <button
                key={view}
                id={`nav-link-${view}`}
                onClick={() => onNavigate(view)}
                title={label}
                className={`relative flex items-center gap-1.5 px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-mono font-medium transition-colors duration-200 cursor-pointer shrink-0 ${
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    className="absolute inset-0 rounded-full bg-white/[0.14] border border-white/20 shadow-[0_0_15px_rgba(244,63,94,0.3)] z-0 pointer-events-none"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
                <Icon className={`relative z-10 w-3.5 h-3.5 shrink-0 ${isActive ? 'text-pink-400' : 'text-slate-400'}`} />
                <span className="relative z-10 hidden lg:inline whitespace-nowrap">{label}</span>
                {view === 'alerts' && unreadAlertsCount > 0 && (
                  <span className="relative z-10 px-1.5 py-0.2 rounded-full text-[10px] bg-pink-500/30 text-pink-200 font-bold border border-pink-500/40">
                    {unreadAlertsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            id="btn-trigger-demo-walkthrough"
            onClick={onOpenDemoController}
            className="px-2.5 sm:px-3.5 py-1.5 rounded-full bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 font-mono text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border border-pink-500/40 shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-pink-400 shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap">Demo Story</span>
            <span className="sm:hidden whitespace-nowrap">Demo</span>
          </button>

          <button
            id="btn-quick-inject-tx"
            onClick={onSimulateTx}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/10 text-xs font-mono transition-all shrink-0 cursor-pointer"
            title="Simulate transaction"
          >
            <Flame className="w-3.5 h-3.5 text-pink-400 shrink-0" />
            <span className="hidden md:inline whitespace-nowrap">Simulate</span>
          </button>
        </div>
      </div>
    </header>
  );
};
