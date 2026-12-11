import React from 'react';
import { SystemStats, ActiveView } from '../types';
import {
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Activity,
  Network,
  Lock,
  Layers
} from 'lucide-react';

interface LandingPageProps {
  onLaunchDashboard: () => void;
  onExploreDemo?: () => void;
  onNavigateToView?: (view: ActiveView) => void;
  stats: SystemStats;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchDashboard,
  onNavigateToView,
  stats
}) => {
  const formattedProtectedVolume = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 1,
    notation: 'compact'
  }).format(stats.blocked_volume_usd || 8492000);

  return (
    <div id="landing-page-view" className="text-slate-100 flex flex-col relative py-8 sm:py-16">
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto flex flex-col space-y-16 sm:space-y-24">
        {/* Minimalist Hero Section */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-xs font-mono text-pink-300">
            <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse shadow-[0_0_8px_#f43f5e]" />
            <span>Autonomous Transaction Firewall</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight font-mono text-white max-w-3xl mx-auto leading-tight">
            Real-time defense for <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-400 to-fuchsia-400">
              banking rails
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto font-sans leading-relaxed">
            Stopping coordinated mule networks, velocity bursts, and cross-bank laundering before settlement propagation.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4 font-mono text-xs sm:text-sm">
            <button
              id="btn-hero-launch-dashboard"
              onClick={onLaunchDashboard}
              className="px-6 py-3 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-bold tracking-wide flex items-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.45)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <span>Launch Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {onNavigateToView && (
              <button
                id="btn-hero-explore-transactions"
                onClick={() => onNavigateToView('transactions')}
                className="px-6 py-3 rounded-full bg-white/[0.05] hover:bg-white/10 text-white font-semibold border border-white/10 hover:border-white/20 flex items-center gap-2 transition-all cursor-pointer"
              >
                <Layers className="w-4 h-4 text-pink-400" />
                <span>Live Transactions</span>
              </button>
            )}
          </div>
        </div>

        {/* Minimalist 3 Core Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            id="feature-card-intelligence"
            className="p-6 rounded-3xl backdrop-blur-2xl bg-white/[0.03] border border-white/8 hover:border-pink-500/30 transition-all group shadow-[0_8px_32px_0_rgba(0,0,0,0.2)]"
          >
            <div className="w-10 h-10 rounded-2xl bg-pink-500/10 border border-pink-500/20 text-pink-400 flex items-center justify-center mb-4">
              <Activity className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold font-mono text-white mb-2">
              Behavioral Intelligence
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
              Instant anomaly profiling and explainable risk scores evaluated at wire speed without black-box delays.
            </p>
          </div>

          <div
            id="feature-card-network"
            className="p-6 rounded-3xl backdrop-blur-2xl bg-white/[0.03] border border-white/8 hover:border-purple-500/30 transition-all group shadow-[0_8px_32px_0_rgba(0,0,0,0.2)]"
          >
            <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
              <Network className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold font-mono text-white mb-2">
              Mule Ring Topology
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
              Automated graph intelligence uncovering fan-out syndicates and synthetic account rings across rails.
            </p>
          </div>

          <div
            id="feature-card-intervention"
            className="p-6 rounded-3xl backdrop-blur-2xl bg-white/[0.03] border border-white/8 hover:border-rose-500/30 transition-all group shadow-[0_8px_32px_0_rgba(0,0,0,0.2)]"
          >
            <div className="w-10 h-10 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-base font-bold font-mono text-white mb-2">
              Edge Interception
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-sans">
              Autonomous sub-12ms settlement intervention preventing illicit fund dispersion in real time.
            </p>
          </div>
        </div>

        {/* Minimalist Live Metrics Strip */}
        <div className="p-6 sm:p-8 rounded-3xl backdrop-blur-2xl bg-white/[0.03] border border-white/8 shadow-[0_8px_32px_0_rgba(0,0,0,0.25)]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white">
                {stats.transactions_processed.toLocaleString()}
              </div>
              <div className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider">
                Evaluated
              </div>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-rose-400">
                {stats.transactions_blocked.toLocaleString()}
              </div>
              <div className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider">
                Blocked
              </div>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-purple-400">
                {stats.suspicious_networks}
              </div>
              <div className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider">
                Mule Rings
              </div>
            </div>

            <div>
              <div className="text-3xl sm:text-4xl font-extrabold font-mono text-pink-400">
                {stats.firewall_latency_ms || 12}ms
              </div>
              <div className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider">
                Latency
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
