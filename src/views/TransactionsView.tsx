import React from 'react';
import { Transaction } from '../types';
import { TransactionTable } from '../components/TransactionTable';
import { TransactionDetails } from '../components/TransactionDetails';
import { LiveTransactionTicker } from '../components/LiveTransactionTicker';
import { Layers } from 'lucide-react';

interface TransactionsViewProps {
  transactions: Transaction[];
  selectedTransaction: Transaction | null;
  onSelectTransaction: (tx: Transaction | null) => void;
  onInspectInGraph: (accountId: string) => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  isStreaming?: boolean;
  onToggleStreaming?: () => void;
  onInjectSimulatedTx?: () => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  selectedTransaction,
  onSelectTransaction,
  onInspectInGraph,
  onRefresh,
  isRefreshing,
  isStreaming = true,
  onToggleStreaming,
  onInjectSimulatedTx
}) => {
  return (
    <div id="transactions-dedicated-view" className="space-y-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400">
            <Layers className="w-4 h-4" />
          </div>
          <h1 className="text-lg font-bold font-mono text-white tracking-wide">
            Transactions
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-slate-300">
            Total: <strong className="text-white">{transactions.length}</strong>
          </span>
          <span className="px-3 py-1 rounded-full bg-pink-500/15 text-pink-300 border border-pink-500/30">
            Blocked: <strong className="text-pink-200">{transactions.filter(t => t.decision === 'BLOCK').length}</strong>
          </span>
        </div>
      </div>

      {/* Continuously Moving Live Stock-Style Transaction Ticker */}
      <LiveTransactionTicker
        transactions={transactions}
        onSelectTransaction={onSelectTransaction}
        selectedId={selectedTransaction?.id}
        isStreaming={isStreaming}
        onToggleStreaming={onToggleStreaming}
        onInjectSimulatedTx={onInjectSimulatedTx}
      />

      {/* Main Grid: Table & Investigation Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${selectedTransaction ? 'lg:col-span-7' : 'lg:col-span-12'} min-w-0 transition-all duration-300`}>
          <TransactionTable
            transactions={transactions}
            onSelectTransaction={onSelectTransaction}
            selectedId={selectedTransaction?.id}
            onRefresh={onRefresh}
            isRefreshing={isRefreshing}
            isLiveStreaming={isStreaming}
            onToggleLiveStream={onToggleStreaming}
            onInjectSimulatedTx={onInjectSimulatedTx}
          />
        </div>

        {selectedTransaction && (
          <div className="lg:col-span-5 min-w-0 w-full animate-in fade-in slide-in-from-right-4">
            <TransactionDetails
              transaction={selectedTransaction}
              onClose={() => onSelectTransaction(null)}
              onInspectInGraph={onInspectInGraph}
            />
          </div>
        )}
      </div>
    </div>
  );
};
