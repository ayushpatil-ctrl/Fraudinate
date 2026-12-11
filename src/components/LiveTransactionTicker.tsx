import React from 'react';
import { Transaction } from '../types';
import { Radio, ArrowRight, Play, Pause, Zap, ShieldAlert, CheckCircle2, Clock } from 'lucide-react';

interface LiveTransactionTickerProps {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
  selectedId?: number | null;
  isStreaming?: boolean;
  onToggleStreaming?: () => void;
  onInjectSimulatedTx?: () => void;
}

export const LiveTransactionTicker: React.FC<LiveTransactionTickerProps> = ({
  transactions,
  onSelectTransaction,
  selectedId,
  isStreaming = true,
  onToggleStreaming,
  onInjectSimulatedTx
}) => {
  // Take the most recent 14 transactions for the ticker
  const recentTxs = transactions.slice(0, 14);

  // Format currency
  const formatAmount = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(num);
  };

  // Duplicate for seamless infinite marquee loop
  const tickerItems = [...recentTxs, ...recentTxs];

  return (
    <div
      id="continuous-live-txn-ticker"
      className="relative w-full rounded-2xl backdrop-blur-2xl bg-black/40 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] overflow-hidden flex flex-col sm:flex-row items-stretch gap-0 z-10"
    >
      {/* Left Station Header Badge */}
      <div className="flex items-center justify-between sm:justify-start gap-3 px-4 py-2.5 bg-white/[0.02] border-b sm:border-b-0 sm:border-r border-white/10 shrink-0 z-20">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            {isStreaming ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500 shadow-[0_0_8px_#f43f5e]" />
              </>
            ) : (
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
            )}
          </span>
          <span className="text-xs font-mono font-bold text-white tracking-wider">
            LIVE TICKER
          </span>
        </div>

        {/* Stream Controls */}
        <div className="flex items-center gap-1.5">
          {onToggleStreaming && (
            <button
              id="btn-toggle-stream-ticker"
              onClick={onToggleStreaming}
              className="p-1 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
              title={isStreaming ? 'Pause ticker' : 'Resume ticker'}
            >
              {isStreaming ? <Pause className="w-3 h-3 text-pink-400" /> : <Play className="w-3 h-3 text-emerald-400" />}
            </button>
          )}

          {onInjectSimulatedTx && (
            <button
              id="btn-inject-fast-stream"
              onClick={onInjectSimulatedTx}
              className="px-2 py-0.5 rounded-full bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/30 text-pink-300 text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer hover:scale-105 active:scale-95"
              title="Simulate instant transaction pulse"
            >
              <Zap className="w-2.5 h-2.5" />
              <span>+ Pulse</span>
            </button>
          )}
        </div>
      </div>

      {/* Moving Marquee Stream Track */}
      <div className="relative flex-1 overflow-hidden py-2 px-1 flex items-center bg-black/10">
        {/* Soft edge gradient fades */}
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-black/80 to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-black/80 to-transparent z-10 pointer-events-none" />

        <div className={`animate-marquee-stream flex items-center gap-2.5 ${!isStreaming ? '[animation-play-state:paused]' : ''}`}>
          {tickerItems.map((tx, idx) => {
            const isSelected = selectedId === tx.id;
            const isBlocked = tx.decision === 'BLOCK';
            const isHold = tx.decision === 'HOLD';

            return (
              <div
                key={`${tx.id}-${idx}`}
                id={`ticker-item-${tx.id}-${idx}`}
                onClick={() => onSelectTransaction(tx)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono transition-all duration-200 cursor-pointer select-none shrink-0 ${
                  isSelected
                    ? 'bg-pink-500/25 border border-pink-500/80 text-white shadow-[0_0_15px_rgba(244,63,94,0.35)]'
                    : 'bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-pink-500/30 text-slate-300 hover:text-white'
                }`}
              >
                {/* Status Dot */}
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isBlocked
                    ? 'bg-pink-400 shadow-[0_0_6px_#f43f5e]'
                    : isHold
                    ? 'bg-amber-400 shadow-[0_0_6px_#f59e0b]'
                    : 'bg-emerald-400 shadow-[0_0_6px_#10b981]'
                }`} />

                {/* ID */}
                <span className="font-bold text-slate-200">#{tx.id}</span>

                {/* Banks flow */}
                <span className="text-slate-400 text-[11px] flex items-center gap-1">
                  <span>{tx.sender_bank.split(' ')[0]}</span>
                  <ArrowRight className="w-2.5 h-2.5 text-slate-500" />
                  <span>{tx.receiver_bank.split(' ')[0]}</span>
                </span>

                {/* Amount */}
                <span className="font-bold text-white">{formatAmount(tx.amount)}</span>

                {/* Risk score pill */}
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  isBlocked
                    ? 'bg-pink-500/20 text-pink-300'
                    : isHold
                    ? 'bg-amber-500/20 text-amber-300'
                    : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  {tx.risk_score}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
