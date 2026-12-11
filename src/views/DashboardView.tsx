import React from 'react';
import { motion } from 'motion/react';
import { SystemStats } from '../types';
import { StatCard } from '../components/StatCard';
import {
  Activity,
  ShieldBan,
  AlertTriangle,
  Network,
  Flame,
  Zap,
  ShieldCheck
} from 'lucide-react';

interface DashboardViewProps {
  stats: SystemStats;
  onOpenSimulator: () => void;
  onInspectInGraph?: (accountId: string) => void;
  onRefreshFeed?: () => void;
  isRefreshing?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  onOpenSimulator
}) => {
  return (
    <motion.div
      id="dashboard-overview-view"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      className="space-y-8 max-w-6xl mx-auto py-2"
    >
      {/* Top Clean Minimalist Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 py-2">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-pink-500 shadow-[0_0_8px_#f43f5e]" />
          </span>
          <h1 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-white">
            System Overview
          </h1>
        </div>

        <button
          id="btn-open-simulator-soc"
          onClick={onOpenSimulator}
          className="px-4 py-2 rounded-full bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/30 text-xs font-mono font-semibold flex items-center gap-2 transition-all cursor-pointer hover:scale-105 active:scale-95 shadow-[0_0_12px_rgba(244,63,94,0.2)]"
        >
          <Flame className="w-3.5 h-3.5 text-pink-400" />
          <span>Simulate Transaction</span>
        </button>
      </div>

      {/* 4 Clean Minimalist KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <StatCard
          title="Processed"
          value={stats.transactions_processed}
          change="+14.2%"
          changeType="positive"
          icon={Activity}
          accentColor="pink"
          delay={0}
        />

        <StatCard
          title="Blocked"
          value={stats.transactions_blocked}
          change="100% Prevented"
          changeType="negative"
          icon={ShieldBan}
          accentColor="rose"
          delay={0.05}
        />

        <StatCard
          title="High Risk"
          value={stats.high_risk_transactions}
          change="Flagged"
          changeType="neutral"
          icon={AlertTriangle}
          accentColor="amber"
          delay={0.1}
        />

        <StatCard
          title="Mule Networks"
          value={stats.suspicious_networks}
          change="Active Rings"
          changeType="negative"
          icon={Network}
          accentColor="cyan"
          delay={0.15}
        />
      </div>

      {/* Minimalist Operational Telemetry Summary */}
      <div className="p-6 sm:p-8 rounded-3xl backdrop-blur-2xl bg-white/[0.03] border border-white/8 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y sm:divide-y-0 sm:divide-x divide-white/8">
          <div className="pt-3 sm:pt-0">
            <div className="text-3xl font-extrabold font-mono text-white tracking-tight">
              {stats.firewall_latency_ms || 12}
              <span className="text-sm font-normal text-pink-400 ml-1">ms</span>
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider">
              Latency
            </div>
          </div>

          <div className="pt-3 sm:pt-0">
            <div className="text-3xl font-extrabold font-mono text-emerald-400 tracking-tight">
              100%
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider">
              Intercept Rate
            </div>
          </div>

          <div className="pt-3 sm:pt-0">
            <div className="text-3xl font-extrabold font-mono text-white tracking-tight">
              ${((stats.blocked_volume_usd || 8492000) / 1000000).toFixed(1)}M
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider">
              Protected Capital
            </div>
          </div>

          <div className="pt-3 sm:pt-0">
            <div className="text-3xl font-extrabold font-mono text-pink-400 tracking-tight">
              Active
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1 uppercase tracking-wider">
              Zero-Trust Rail
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
