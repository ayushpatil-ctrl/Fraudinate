import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Transaction, DecisionType } from '../types';
import { RiskBadge } from './RiskBadge';
import { RiskScore } from './RiskScore';
import {
  Search,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  ChevronRight,
  Radio,
  Play,
  Pause,
  Zap
} from 'lucide-react';

interface TransactionTableProps {
  transactions: Transaction[];
  onSelectTransaction: (tx: Transaction) => void;
  selectedId?: number | null;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  isLiveStreaming?: boolean;
  onToggleLiveStream?: () => void;
  onInjectSimulatedTx?: () => void;
}

type SortField = 'created_at' | 'amount' | 'risk_score' | 'id';
type SortOrder = 'asc' | 'desc';

export const TransactionTable: React.FC<TransactionTableProps> = ({
  transactions,
  onSelectTransaction,
  selectedId,
  onRefresh,
  isRefreshing = false,
  isLiveStreaming = true,
  onToggleLiveStream,
  onInjectSimulatedTx
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [decisionFilter, setDecisionFilter] = useState<'ALL' | DecisionType>('ALL');
  const [bankFilter, setBankFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  // Most recent transaction ID to highlight new arrivals
  const latestTxId = transactions[0]?.id;

  // Distinct banks for filter dropdown
  const banks = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      set.add(t.sender_bank);
      set.add(t.receiver_bank);
    });
    return Array.from(set).sort();
  }, [transactions]);

  // Filter and sort transactions
  const filteredAndSorted = useMemo(() => {
    return transactions
      .filter((tx) => {
        // Search filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matches =
            tx.id.toString().includes(q) ||
            tx.sender_account.toLowerCase().includes(q) ||
            tx.receiver_account.toLowerCase().includes(q) ||
            tx.sender_bank.toLowerCase().includes(q) ||
            tx.receiver_bank.toLowerCase().includes(q);
          if (!matches) return false;
        }

        // Decision filter
        if (decisionFilter !== 'ALL' && tx.decision !== decisionFilter) {
          return false;
        }

        // Bank filter
        if (
          bankFilter !== 'ALL' &&
          tx.sender_bank !== bankFilter &&
          tx.receiver_bank !== bankFilter
        ) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        let valA: number | string = a[sortField];
        let valB: number | string = b[sortField];

        if (sortField === 'created_at') {
          valA = new Date(a.created_at).getTime();
          valB = new Date(b.created_at).getTime();
        }

        if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
        return 0;
      });
  }, [transactions, searchQuery, decisionFilter, bankFilter, sortField, sortOrder]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const formatAmount = (num: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(num);
  };

  const formatTime = (isoString: string) => {
    const d = new Date(isoString);
    return d.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  return (
    <div
      id="transaction-table-container"
      className="rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.35)] flex flex-col overflow-hidden transition-all duration-300 w-full"
    >
      {/* Control bar: search, filters, live stream status, refresh */}
      <div className="p-3.5 sm:p-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-white/[0.02]">
        <div className="flex items-center gap-2.5 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="input-search-transactions"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by ID, bank, or account..."
              className="w-full bg-white/[0.04] border border-white/10 rounded-full pl-9 pr-4 py-2 text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.07] transition-all"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* iOS-Style Sliding Frosted Glass Segmented Control */}
          <div className="relative flex items-center bg-black/40 backdrop-blur-md p-1 rounded-full border border-white/10 text-xs font-mono">
            {(['ALL', 'ALLOW', 'HOLD', 'BLOCK'] as const).map((dec) => {
              const isSelected = decisionFilter === dec;
              return (
                <button
                  key={dec}
                  id={`filter-decision-${dec.toLowerCase()}`}
                  onClick={() => setDecisionFilter(dec)}
                  className={`relative px-3 py-1 rounded-full text-[11px] font-semibold transition-colors duration-200 z-10 cursor-pointer ${
                    isSelected ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="active-decision-indicator"
                      className={`absolute inset-0 rounded-full -z-10 border ${
                        dec === 'BLOCK'
                          ? 'bg-pink-500/30 border-pink-500/50 shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                          : dec === 'HOLD'
                          ? 'bg-amber-500/25 border-amber-500/40 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                          : dec === 'ALLOW'
                          ? 'bg-emerald-500/25 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                          : 'bg-white/[0.14] border-white/20 backdrop-blur-xl shadow-[0_0_12px_rgba(255,255,255,0.15)]'
                      }`}
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    />
                  )}
                  <span>{dec}</span>
                </button>
              );
            })}
          </div>

          {/* Bank filter - Frosted glass pill */}
          <div className="relative">
            <select
              id="select-bank-filter"
              value={bankFilter}
              onChange={(e) => setBankFilter(e.target.value)}
              className="bg-white/[0.04] border border-white/10 rounded-full px-3 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all cursor-pointer"
            >
              <option value="ALL" className="bg-[#0e0c18] text-slate-200">All Banks</option>
              {banks.map((b) => (
                <option key={b} value={b} className="bg-[#0e0c18] text-slate-200">
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Live stream pause/play button */}
          {onToggleLiveStream && (
            <button
              id="btn-toggle-live-feed-table"
              onClick={onToggleLiveStream}
              className={`px-3 py-1.5 rounded-full border text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                isLiveStreaming
                  ? 'bg-pink-500/15 border-pink-500/40 text-pink-300 shadow-[0_0_10px_rgba(244,63,94,0.25)]'
                  : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
              }`}
              title={isLiveStreaming ? 'Pause auto-incoming transactions' : 'Resume live stream'}
            >
              {isLiveStreaming ? (
                <>
                  <Pause className="w-3 h-3 text-pink-400" />
                  <span className="hidden sm:inline">Streaming</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-amber-400" />
                  <span className="hidden sm:inline">Paused</span>
                </>
              )}
            </button>
          )}

          {/* Manual Pulse trigger */}
          {onInjectSimulatedTx && (
            <button
              id="btn-trigger-pulse-table"
              onClick={onInjectSimulatedTx}
              className="px-2.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-pink-500/20 text-slate-300 hover:text-pink-300 border border-white/10 hover:border-pink-500/30 text-xs font-mono flex items-center gap-1 transition-all cursor-pointer"
              title="Simulate instant transaction event"
            >
              <Zap className="w-3 h-3 text-pink-400" />
              <span className="hidden sm:inline">+ Pulse</span>
            </button>
          )}

          {onRefresh && (
            <button
              id="btn-refresh-transactions"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-full bg-white/[0.04] border border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08] hover:border-pink-500/40 transition-all disabled:opacity-50 cursor-pointer"
              title="Refresh ledger state"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-pink-400' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Internal Scrollable Table Area: Fixed height viewport with sticky header */}
      <div className="flex-1 overflow-y-auto overflow-x-auto max-h-[560px] xl:max-h-[calc(100vh-330px)] min-h-[440px]">
        <table id="table-live-transactions" className="w-full text-left border-collapse min-w-[840px]">
          <thead className="sticky top-0 z-20 backdrop-blur-2xl bg-[#0c0916]/95 border-b border-white/10 shadow-sm">
            <tr className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              <th
                className="py-3 px-4 cursor-pointer hover:text-white select-none min-w-[90px]"
                onClick={() => handleSort('id')}
              >
                <div className="flex items-center gap-1.5">
                  <span>TX ID</span>
                  {sortField === 'id' && (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-pink-400" /> : <ArrowDown className="w-3 h-3 text-pink-400" />)}
                </div>
              </th>
              <th className="py-3 px-4 min-w-[150px]">Sender Bank</th>
              <th className="py-3 px-4 min-w-[150px]">Receiver Bank</th>
              <th
                className="py-3 px-4 cursor-pointer hover:text-white select-none min-w-[105px]"
                onClick={() => handleSort('amount')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Amount</span>
                  {sortField === 'amount' && (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-pink-400" /> : <ArrowDown className="w-3 h-3 text-pink-400" />)}
                </div>
              </th>
              <th
                className="py-3 px-4 cursor-pointer hover:text-white select-none min-w-[110px]"
                onClick={() => handleSort('risk_score')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Risk Score</span>
                  {sortField === 'risk_score' && (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-pink-400" /> : <ArrowDown className="w-3 h-3 text-pink-400" />)}
                </div>
              </th>
              <th className="py-3 px-4 min-w-[95px]">Decision</th>
              <th
                className="py-3 px-4 cursor-pointer hover:text-white select-none min-w-[90px]"
                onClick={() => handleSort('created_at')}
              >
                <div className="flex items-center gap-1.5">
                  <span>Time</span>
                  {sortField === 'created_at' && (sortOrder === 'asc' ? <ArrowUp className="w-3 h-3 text-pink-400" /> : <ArrowDown className="w-3 h-3 text-pink-400" />)}
                </div>
              </th>
              <th className="py-3 px-4 text-right min-w-[80px]">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-mono text-xs">
            {filteredAndSorted.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-20 text-center text-slate-400 font-mono">
                  No transactions match the selected filters.
                </td>
              </tr>
            ) : (
              filteredAndSorted.map((tx) => {
                const isSelected = selectedId === tx.id;
                const isLatest = tx.id === latestTxId;

                return (
                  <tr
                    key={tx.id}
                    id={`tx-row-${tx.id}`}
                    onClick={() => onSelectTransaction(tx)}
                    className={`cursor-pointer transition-all duration-200 group ${
                      isSelected
                        ? 'bg-pink-500/[0.16] border-l-2 border-l-pink-400 shadow-[inset_0_0_24px_rgba(244,63,94,0.12)]'
                        : isLatest
                        ? 'bg-pink-500/[0.08] hover:bg-white/[0.08]'
                        : 'hover:bg-white/[0.08]'
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-slate-200 group-hover:text-pink-300 transition-colors">
                      <div className="flex items-center gap-1.5">
                        {isLatest && (
                          <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse shadow-[0_0_6px_#f43f5e]" />
                        )}
                        <span>#{tx.id}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-slate-200 font-medium font-sans text-xs">{tx.sender_bank}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-slate-200 font-medium font-sans text-xs">{tx.receiver_bank}</span>
                    </td>
                    <td className="py-3 px-4 font-bold text-white whitespace-nowrap">
                      {formatAmount(tx.amount)}
                    </td>
                    <td className="py-3 px-4">
                      <RiskScore score={tx.risk_score} size="sm" />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <RiskBadge decision={tx.decision} size="sm" />
                    </td>
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap text-[11px]">
                      {formatTime(tx.created_at)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400 group-hover:text-pink-300 transition-colors font-medium">
                        <span>Inspect</span>
                        <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pinned Footer Bar */}
      <div className="p-3.5 border-t border-white/10 bg-black/20 flex items-center justify-between text-xs font-mono text-slate-400 rounded-b-3xl">
        <div className="flex items-center gap-3">
          <span>
            <strong className="text-white">{filteredAndSorted.length}</strong> of{' '}
            <strong className="text-white">{transactions.length}</strong> transactions
          </span>
          <span className="hidden sm:inline text-white/20">|</span>
          <span className="hidden sm:flex items-center gap-1.5 text-xs text-pink-300">
            <Radio className="w-3 h-3 text-pink-400 animate-pulse" />
            {isLiveStreaming ? 'Live' : 'Paused'}
          </span>
        </div>
      </div>
    </div>
  );
};

