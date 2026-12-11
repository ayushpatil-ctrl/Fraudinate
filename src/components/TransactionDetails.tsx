import React, { useState } from 'react';
import { Transaction } from '../types';
import { RiskBadge } from './RiskBadge';
import { RiskSignalsInfographicModal } from './RiskSignalsInfographicModal';
import {
  X,
  ArrowRight,
  ShieldAlert,
  Building2,
  ExternalLink,
  Sparkles
} from 'lucide-react';

interface TransactionDetailsProps {
  transaction: Transaction | null;
  onClose: () => void;
  onInspectInGraph?: (accountId: string) => void;
}

export const TransactionDetails: React.FC<TransactionDetailsProps> = ({
  transaction,
  onClose,
  onInspectInGraph
}) => {
  const [isInfographicOpen, setIsInfographicOpen] = useState<boolean>(false);

  if (!transaction) return null;

  const formattedAmount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(transaction.amount);

  const formattedDate = new Date(transaction.created_at).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'medium'
  });

  return (
    <>
      <div
        id="transaction-investigation-panel"
        className="rounded-3xl backdrop-blur-2xl bg-[#0b0816]/95 border border-white/10 shadow-[0_16px_48px_0_rgba(0,0,0,0.5)] flex flex-col overflow-hidden max-h-[820px] w-full"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/10 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-pink-500/15 text-pink-400 border border-pink-500/30">
              <ShieldAlert className="w-4 h-4 text-pink-400" />
            </div>
            <div>
              <h2 className="text-base font-bold font-mono text-white tracking-tight">
                Transaction #{transaction.id}
              </h2>
              <span className="text-xs text-slate-400 font-mono">
                {formattedDate}
              </span>
            </div>
          </div>

          <button
            id="btn-close-investigation-panel"
            onClick={onClose}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 border border-white/10 transition-all cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {/* Top Section: Decision & Risk Gauge */}
          <div className="p-5 bg-white/[0.03] rounded-3xl border border-white/10 backdrop-blur-xl">
            <div className="flex items-center justify-between gap-4">
              {/* Left: Decision & Amount */}
              <div className="flex-1 min-w-0">
                <div className="mb-2">
                  <RiskBadge decision={transaction.decision} size="md" />
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white tracking-tight">
                  {formattedAmount}
                </div>
              </div>

              {/* Right: Risk Score */}
              <div className="shrink-0 flex flex-col items-center justify-center p-3 rounded-2xl bg-white/[0.03] border border-white/10">
                <span className="text-[10px] font-mono uppercase text-slate-400 mb-1">
                  Risk
                </span>
                <div className="relative w-16 h-16 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="32" stroke="rgba(255, 255, 255, 0.08)" strokeWidth="6" fill="transparent" />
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
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className={`text-xl font-bold font-mono ${
                      transaction.risk_score >= 80 ? 'text-pink-400' : transaction.risk_score >= 60 ? 'text-amber-300' : 'text-emerald-300'
                    }`}>
                      {transaction.risk_score}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-4 border-t border-white/10 text-xs font-mono">
              <div className="p-2 rounded-xl bg-white/[0.02] border border-white/6">
                <span className="text-slate-400 block text-[10px]">Velocity</span>
                <span className="text-pink-300 font-bold">{transaction.velocity}</span>
              </div>
              <div className="p-2 rounded-xl bg-white/[0.02] border border-white/6">
                <span className="text-slate-400 block text-[10px]">Age</span>
                <span className="text-slate-200 font-bold">{transaction.account_age}d</span>
              </div>
              <div className="p-2 rounded-xl bg-white/[0.02] border border-white/6">
                <span className="text-slate-400 block text-[10px]">Recipients</span>
                <span className="text-slate-200 font-bold">{transaction.recipients}</span>
              </div>
              <div className="p-2 rounded-xl bg-white/[0.02] border border-white/6">
                <span className="text-slate-400 block text-[10px]">Latency</span>
                <span className="text-emerald-300 font-bold">8.2ms</span>
              </div>
            </div>
          </div>

          {/* Clean Risk Signals Trigger */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 text-xs font-mono">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-pink-400" />
              <span className="text-white font-medium">Risk Signals ({transaction.signals.length})</span>
            </div>
            <button
              id="btn-open-risk-signals-infographic"
              onClick={() => setIsInfographicOpen(true)}
              className="text-pink-300 hover:text-pink-200 font-semibold flex items-center gap-1.5 cursor-pointer text-xs"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Settlement Route */}
          <div className="p-4 bg-white/[0.03] rounded-3xl border border-white/10 backdrop-blur-xl">
            <div className="text-xs font-mono text-slate-400 font-semibold mb-3">
              Route
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5 items-center">
              {/* Sender */}
              <div className="sm:col-span-3 p-3 rounded-2xl bg-white/[0.02] border border-white/8">
                <div className="flex items-center gap-1.5 mb-1 text-slate-400">
                  <Building2 className="w-3.5 h-3.5 text-pink-400" />
                  <span className="text-[11px] font-mono text-slate-300">{transaction.sender_bank}</span>
                </div>
                <div className="text-[11px] font-mono text-pink-300 break-all bg-black/40 px-2 py-1 rounded-lg">
                  {transaction.sender_account}
                </div>
              </div>

              {/* Arrow */}
              <div className="sm:col-span-1 flex items-center justify-center py-1">
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </div>

              {/* Receiver */}
              <div className="sm:col-span-3 p-3 rounded-2xl bg-white/[0.02] border border-white/8">
                <div className="flex items-center gap-1.5 mb-1 text-slate-400">
                  <Building2 className="w-3.5 h-3.5 text-purple-400" />
                  <span className="text-[11px] font-mono text-slate-300">{transaction.receiver_bank}</span>
                </div>
                <div className="text-[11px] font-mono text-purple-300 break-all bg-black/40 px-2 py-1 rounded-lg">
                  {transaction.receiver_account}
                </div>
              </div>
            </div>
          </div>

          {/* Footer Action */}
          {onInspectInGraph && (
            <div className="pt-2">
              <button
                id="btn-inspect-in-network-graph"
                onClick={() => onInspectInGraph(transaction.receiver_account)}
                className="w-full py-2.5 rounded-full bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 border border-pink-500/40 font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_12px_rgba(244,63,94,0.2)]"
              >
                <span>Inspect in Network Graph</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* On-Demand Explainable Risk Signals Infographic Modal */}
      <RiskSignalsInfographicModal
        isOpen={isInfographicOpen}
        onClose={() => setIsInfographicOpen(false)}
        transaction={transaction}
        onInspectInGraph={onInspectInGraph}
      />
    </>
  );
};

