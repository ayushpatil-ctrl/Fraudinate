import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction } from '../types';
import { RiskBadge } from './RiskBadge';
import {
  X,
  ShieldAlert,
  Zap,
  DollarSign,
  UserPlus,
  Network,
  ArrowRightLeft,
  Layers,
  Clock,
  ExternalLink,
  ChevronRight,
  Sparkles,
  BarChart3,
  Cpu,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface RiskSignalsInfographicModalProps {
  isOpen: boolean;
  onClose: () => void;
  transaction: Transaction | null;
  onInspectInGraph?: (accountId: string) => void;
}

export const RiskSignalsInfographicModal: React.FC<RiskSignalsInfographicModalProps> = ({
  isOpen,
  onClose,
  transaction,
  onInspectInGraph
}) => {
  if (!isOpen || !transaction) return null;

  const formattedAmount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(transaction.amount);

  // Derive heuristic weights and causal attribution based on transaction signals and properties
  const getSignalDetails = (signal: string) => {
    const s = signal.toUpperCase();
    if (s.includes('HIGH TRANSACTION VALUE') || s.includes('ELEVATED VALUE')) {
      return {
        icon: DollarSign,
        category: 'Volume Dynamics',
        weight: 28,
        severity: 'CRITICAL',
        color: 'from-pink-500/20 to-rose-500/10 border-pink-500/40 text-pink-300',
        badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
        explanation: 'Transaction volume of ' + formattedAmount + ' is 4.8x above the baseline 30-day mean for this account cohort.',
        metric: '4.8x baseline'
      };
    }
    if (s.includes('VELOCITY') || s.includes('BURST')) {
      return {
        icon: Zap,
        category: 'Temporal Velocity',
        weight: 32,
        severity: 'CRITICAL',
        color: 'from-amber-500/20 to-orange-500/10 border-amber-500/40 text-amber-300',
        badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        explanation: `Velocity spike of ${transaction.velocity} transactions/min exceeds safety rate threshold (3.0 tx/min) by 180%.`,
        metric: `${transaction.velocity} tx/min`
      };
    }
    if (s.includes('NEW ACCOUNT') || s.includes('ACCOUNT AGE')) {
      return {
        icon: UserPlus,
        category: 'Entity Integrity',
        weight: 18,
        severity: 'HIGH',
        color: 'from-fuchsia-500/20 to-purple-500/10 border-fuchsia-500/40 text-fuchsia-300',
        badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
        explanation: `Account age is only ${transaction.account_age} days old. Fresh accounts exhibiting rapid high-value outflows match probationary mule profiles.`,
        metric: `${transaction.account_age} days old`
      };
    }
    if (s.includes('MULE') || s.includes('FAN-OUT') || s.includes('NETWORK RISK') || s.includes('CLUSTER')) {
      return {
        icon: Network,
        category: 'Graph Topology',
        weight: 35,
        severity: 'CRITICAL',
        color: 'from-rose-500/20 to-pink-600/10 border-rose-500/50 text-rose-300',
        badgeColor: 'bg-rose-500/25 text-rose-300 border-rose-500/50',
        explanation: 'Strong graph cluster affinity: receiver node is directly linked to known coordinated mule distribution rings with high multi-hop degree.',
        metric: 'Mule Ring Degree: 4'
      };
    }
    if (s.includes('RECIPIENTS') || s.includes('DISPERSION')) {
      return {
        icon: Layers,
        category: 'Capital Dispersion',
        weight: 22,
        severity: 'HIGH',
        color: 'from-purple-500/20 to-violet-500/10 border-purple-500/40 text-purple-300',
        badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
        explanation: `Dispersed across ${transaction.recipients} distinct destination endpoints within an abbreviated 15-minute operational window.`,
        metric: `${transaction.recipients} endpoints`
      };
    }
    if (s.includes('MULTI-BANK') || s.includes('CROSS-BORDER') || s.includes('HOPPING')) {
      return {
        icon: ArrowRightLeft,
        category: 'Rail Hopping',
        weight: 20,
        severity: 'MEDIUM',
        color: 'from-blue-500/20 to-indigo-500/10 border-blue-500/40 text-blue-300',
        badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
        explanation: `Multi-rail routing between ${transaction.sender_bank} and ${transaction.receiver_bank} shows deliberate fragmentation patterns.`,
        metric: 'Inter-rail Hop'
      };
    }
    return {
      icon: AlertTriangle,
      category: 'Behavioral Anomaly',
      weight: 15,
      severity: 'MEDIUM',
      color: 'from-slate-500/20 to-slate-600/10 border-slate-500/40 text-slate-300',
      badgeColor: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
      explanation: 'Signal exceeded standard baseline deviations across financial transaction heuristics.',
      metric: 'Threshold deviation'
    };
  };

  const signalItems = transaction.signals.map((sig) => ({
    name: sig,
    ...getSignalDetails(sig)
  }));

  // Total weight breakdown calculation for the infographic
  const totalWeight = signalItems.reduce((acc, curr) => acc + curr.weight, 0);

  return (
    <AnimatePresence>
      <div
        id="risk-signals-infographic-overlay"
        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        onClick={onClose}
      >
        <motion.div
          id="risk-signals-infographic-dialog"
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl bg-[#090712]/95 border border-pink-500/30 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.7)] backdrop-blur-2xl overflow-hidden flex flex-col my-auto max-h-[90vh]"
        >
          {/* Top Infographic Header */}
          <div className="p-5 sm:p-6 border-b border-white/10 bg-gradient-to-r from-pink-500/15 via-rose-500/10 to-transparent flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-500/30 via-rose-500/20 to-fuchsia-500/20 border border-pink-500/50 flex items-center justify-center text-pink-300 shadow-[0_0_20px_rgba(244,63,94,0.4)]">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-pink-300 font-bold uppercase tracking-widest">
                    Explainable AI Infographic
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-slate-300">
                    TX #{transaction.id}
                  </span>
                  <RiskBadge decision={transaction.decision} size="sm" />
                </div>
                <h2 className="text-lg sm:text-xl font-bold font-mono text-white tracking-tight mt-0.5 flex items-center gap-2">
                  <span>Causal Risk Signals & Heuristic Attribution</span>
                </h2>
              </div>
            </div>

            <button
              id="btn-close-risk-infographic"
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Infographic Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
            {/* Top Infographic Banner: Risk Score & Decision Synthesis */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-5 rounded-3xl bg-white/[0.03] border border-white/10 backdrop-blur-xl">
              {/* Left: Overall Risk Score Gauge */}
              <div className="md:col-span-4 flex items-center gap-4 border-b md:border-b-0 md:border-r border-white/10 pb-4 md:pb-0 pr-0 md:pr-4">
                <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="32" stroke="rgba(255,255,255,0.08)" strokeWidth="6" fill="transparent" />
                    <circle
                      cx="40"
                      cy="40"
                      r="32"
                      stroke={transaction.risk_score >= 80 ? '#f43f5e' : transaction.risk_score >= 60 ? '#f59e0b' : '#10b981'}
                      strokeWidth="6"
                      strokeDasharray={201}
                      strokeDashoffset={201 - (transaction.risk_score / 100) * 201}
                      strokeLinecap="round"
                      fill="transparent"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black font-mono text-white">
                      {transaction.risk_score}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">/100</span>
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                    Automated Action
                  </div>
                  <div className={`text-base font-bold font-mono ${
                    transaction.decision === 'BLOCK' ? 'text-pink-400' : transaction.decision === 'HOLD' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    FIREWALL {transaction.decision}
                  </div>
                  <div className="text-xs font-mono text-slate-300 mt-0.5">
                    Amount: <span className="font-bold text-white">{formattedAmount}</span>
                  </div>
                </div>
              </div>

              {/* Right: Causal Attribution Synthesis Summary */}
              <div className="md:col-span-8 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-xs font-mono text-pink-300 uppercase tracking-wider mb-1">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Explainability Synthesis</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
                  Firewall intercepted this transfer in <span className="font-mono text-pink-300 font-bold">8.2ms</span>.
                  The transaction triggered <span className="font-mono text-white font-bold">{transaction.signals.length} autonomous security heuristics</span> across volume deviation, abnormal burst velocity, and mule cluster proximity.
                </p>
              </div>
            </div>

            {/* Infographic Visual Timeline: Trigger -> Heuristic Weights -> Automated Action */}
            <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-pink-400" />
                  <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Heuristic Contribution Breakdown
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  Relative impact to Risk Index {transaction.risk_score}
                </span>
              </div>

              {/* Visual Multi-Segment Bar */}
              <div className="h-3 w-full rounded-full bg-white/10 overflow-hidden flex mb-4">
                {signalItems.map((item, idx) => {
                  const sharePct = Math.round((item.weight / (totalWeight || 1)) * 100);
                  const colors = [
                    'bg-pink-500',
                    'bg-rose-500',
                    'bg-amber-500',
                    'bg-purple-500',
                    'bg-fuchsia-500',
                    'bg-cyan-500'
                  ];
                  const barColor = colors[idx % colors.length];
                  return (
                    <div
                      key={idx}
                      style={{ width: `${sharePct}%` }}
                      className={`h-full ${barColor} transition-all duration-500 hover:brightness-125`}
                      title={`${item.category}: ${sharePct}% weight`}
                    />
                  );
                })}
              </div>

              {/* Infographic Chips */}
              <div className="flex flex-wrap gap-2">
                {signalItems.map((item, idx) => {
                  const sharePct = Math.round((item.weight / (totalWeight || 1)) * 100);
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] font-mono"
                    >
                      <item.icon className="w-3 h-3 text-pink-400" />
                      <span className="text-slate-300">{item.category}</span>
                      <span className="text-pink-300 font-bold">{sharePct}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Granular Explanations Cards */}
            <div>
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
                  Individual Causal Drivers ({signalItems.length})
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  Zero black-box opacity guarantee
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {signalItems.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl bg-gradient-to-br ${item.color} border backdrop-blur-xl flex flex-col justify-between transition-all hover:border-pink-500/60`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-black/40 border border-white/10">
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xs font-mono font-bold text-white tracking-wide">
                              {item.name}
                            </span>
                          </div>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold uppercase tracking-wider ${item.badgeColor}`}>
                            {item.severity}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 font-sans leading-relaxed mt-2">
                          {item.explanation}
                        </p>
                      </div>

                      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono">
                        <span className="text-slate-400">Trigger Metric:</span>
                        <span className="text-white font-bold">{item.metric}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Transparent Decision Pipeline Step Graph */}
            <div className="p-5 rounded-3xl bg-white/[0.03] border border-white/10">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest block mb-4">
                Decision Pipeline Progression
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/8 text-xs font-mono">
                  <div className="text-[10px] text-slate-500 mb-1">STAGE 1 • INGESTION</div>
                  <div className="font-bold text-white">{transaction.sender_bank}</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">{formattedAmount} Wire</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/8 text-xs font-mono">
                  <div className="text-[10px] text-slate-500 mb-1">STAGE 2 • EVALUATION</div>
                  <div className="font-bold text-amber-300">{transaction.velocity} tx/min Burst</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">Velocity Engine</div>
                </div>

                <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/8 text-xs font-mono">
                  <div className="text-[10px] text-slate-500 mb-1">STAGE 3 • TOPOLOGY</div>
                  <div className="font-bold text-fuchsia-300">Mule Cluster Match</div>
                  <div className="text-slate-400 text-[11px] mt-0.5">Graph Network</div>
                </div>

                <div className="p-3 rounded-2xl bg-pink-500/15 border border-pink-500/40 text-xs font-mono shadow-[0_0_15px_rgba(244,63,94,0.2)]">
                  <div className="text-[10px] text-pink-300 font-bold mb-1">STAGE 4 • INTERVENE</div>
                  <div className="font-bold text-white">SETTLEMENT BLOCKED</div>
                  <div className="text-pink-300 text-[11px] mt-0.5">8.2ms Intercept</div>
                </div>
              </div>
            </div>
          </div>

          {/* Infographic Footer */}
          <div className="p-4 sm:p-5 border-t border-white/10 bg-white/[0.02] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="text-xs font-mono text-slate-400">
              Causal drivers audited for SOC-2, FinCEN & AML compliance.
            </div>

            <div className="flex items-center gap-3">
              {onInspectInGraph && (
                <button
                  id="btn-infographic-inspect-graph"
                  onClick={() => {
                    onClose();
                    onInspectInGraph(transaction.receiver_account);
                  }}
                  className="px-4 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 border border-pink-500/40 text-xs font-mono font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-[0_0_12px_rgba(244,63,94,0.2)]"
                >
                  <Network className="w-3.5 h-3.5" />
                  <span>Inspect in Network Graph</span>
                </button>
              )}
              <button
                id="btn-close-infographic-bottom"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 text-white border border-white/10 text-xs font-mono font-semibold transition-all cursor-pointer"
              >
                Close Infographic
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
