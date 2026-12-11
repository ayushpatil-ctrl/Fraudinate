import React, { useState } from 'react';
import { TransactionAnalysisRequest, TransactionAnalysisResponse } from '../types';
import { api } from '../services/api';
import { RiskBadge } from './RiskBadge';
import { RiskScore } from './RiskScore';
import { RiskSignals } from './RiskSignals';
import {
  X,
  Play,
  Flame,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Zap,
  Building2,
  DollarSign
} from 'lucide-react';

interface TransactionSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTransactionCreated?: () => void;
}

export const TransactionSimulatorModal: React.FC<TransactionSimulatorModalProps> = ({
  isOpen,
  onClose,
  onTransactionCreated
}) => {
  const [senderBank, setSenderBank] = useState('JPMorgan Chase');
  const [senderAccount, setSenderAccount] = useState('US-CHASE-88912');
  const [receiverBank, setReceiverBank] = useState('Wells Fargo');
  const [receiverAccount, setReceiverAccount] = useState('US-WF-44219 (Mule Node)');
  const [amount, setAmount] = useState<number>(48500);
  const [velocity, setVelocity] = useState<number>(8.4);
  const [accountAge, setAccountAge] = useState<number>(14);
  const [recipients, setRecipients] = useState<number>(6);

  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<TransactionAnalysisResponse | null>(null);

  if (!isOpen) return null;

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const payload: TransactionAnalysisRequest = {
      sender_bank: senderBank,
      sender_account: senderAccount,
      receiver_bank: receiverBank,
      receiver_account: receiverAccount,
      amount,
      velocity,
      account_age: accountAge,
      recipients
    };

    const res = await api.analyzeTransaction(payload);
    setAnalysisResult(res);
    setIsLoading(false);

    // Also inject into live transaction feed
    api.injectSimulatedTransaction({
      sender_bank: senderBank,
      sender_account: senderAccount,
      receiver_bank: receiverBank,
      receiver_account: receiverAccount,
      amount,
      velocity,
      account_age: accountAge,
      recipients,
      risk_score: res.risk_score,
      decision: res.decision,
      signals: res.signals
    });

    if (onTransactionCreated) {
      onTransactionCreated();
    }
  };

  const loadPreset = (type: 'normal' | 'mule' | 'velocity') => {
    if (type === 'normal') {
      setSenderBank('Citibank');
      setSenderAccount('US-CITI-12093');
      setReceiverBank('Bank of America');
      setReceiverAccount('US-BOA-77401');
      setAmount(1200);
      setVelocity(0.8);
      setAccountAge(650);
      setRecipients(1);
    } else if (type === 'mule') {
      setSenderBank('JPMorgan Chase');
      setSenderAccount('US-CHASE-88912');
      setReceiverBank('Wells Fargo');
      setReceiverAccount('US-WF-44219 (Mule Node)');
      setAmount(48500);
      setVelocity(8.4);
      setAccountAge(14);
      setRecipients(7);
    } else {
      setSenderBank('Barclays Private');
      setSenderAccount('UK-BARC-77312');
      setReceiverBank('Revolut Neo');
      setReceiverAccount('UK-REV-88321');
      setAmount(16400);
      setVelocity(6.2);
      setAccountAge(25);
      setRecipients(4);
    }
  };

  return (
    <div
      id="simulator-modal-overlay"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id="simulator-modal-dialog"
        className="rounded-3xl backdrop-blur-2xl bg-[#0d0a18]/90 border border-white/10 w-full max-w-2xl shadow-[0_24px_64px_0_rgba(0,0,0,0.6)] p-6 sm:p-7 text-white transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-2xl bg-pink-500/15 text-pink-400 border border-pink-500/30 shadow-[0_0_15px_rgba(244,63,94,0.25)]">
              <Flame className="w-5 h-5 text-pink-400" />
            </div>
            <div>
              <h3 className="text-base font-bold font-mono text-white">
                Transaction Firewall Analyzer (POST /api/transactions/analyze)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Send a custom transaction packet to test real-time risk scoring and intervention.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-full hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-2 py-3.5 border-b border-white/10 text-xs font-mono flex-wrap">
          <span className="text-slate-500 uppercase text-[10px] tracking-wider">Test Presets:</span>
          <button
            type="button"
            onClick={() => loadPreset('normal')}
            className="px-3 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-slate-300 border border-white/10 text-[11px] transition-all cursor-pointer"
          >
            Legitimate Wire ($1.2k)
          </button>
          <button
            type="button"
            onClick={() => loadPreset('mule')}
            className="px-3 py-1 rounded-full bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 border border-pink-500/40 text-[11px] transition-all shadow-[0_0_12px_rgba(244,63,94,0.25)] cursor-pointer"
          >
            Coordinated Mule Inflow ($48.5k)
          </button>
          <button
            type="button"
            onClick={() => loadPreset('velocity')}
            className="px-3 py-1 rounded-full bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-[11px] transition-all cursor-pointer"
          >
            High Velocity Cross-Border ($16.4k)
          </button>
        </div>

        <form onSubmit={handleRunAnalysis} className="py-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
                Sender Bank
              </label>
              <input
                type="text"
                value={senderBank}
                onChange={(e) => setSenderBank(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/10 rounded-full px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
                Sender Account
              </label>
              <input
                type="text"
                value={senderAccount}
                onChange={(e) => setSenderAccount(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/10 rounded-full px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
                Receiver Bank
              </label>
              <input
                type="text"
                value={receiverBank}
                onChange={(e) => setReceiverBank(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/10 rounded-full px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
                Receiver Account
              </label>
              <input
                type="text"
                value={receiverAccount}
                onChange={(e) => setReceiverAccount(e.target.value)}
                className="w-full bg-white/[0.04] border border-white/10 rounded-full px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
                Transfer Amount ($ USD)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full bg-white/[0.04] border border-white/10 rounded-full px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
                Velocity (Tx / min)
              </label>
              <input
                type="number"
                step="0.1"
                value={velocity}
                onChange={(e) => setVelocity(Number(e.target.value))}
                className="w-full bg-white/[0.04] border border-white/10 rounded-full px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
                Account Age (Days)
              </label>
              <input
                type="number"
                value={accountAge}
                onChange={(e) => setAccountAge(Number(e.target.value))}
                className="w-full bg-white/[0.04] border border-white/10 rounded-full px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase">
                Recent Counterparty Recipients
              </label>
              <input
                type="number"
                value={recipients}
                onChange={(e) => setRecipients(Number(e.target.value))}
                className="w-full bg-white/[0.04] border border-white/10 rounded-full px-4 py-2 text-xs font-mono text-slate-100 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-500 hover:from-pink-400 hover:to-fuchsia-400 text-white font-mono text-xs font-bold flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(244,63,94,0.4)] hover:shadow-[0_0_32px_rgba(244,63,94,0.6)] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4 text-white" />
            <span>{isLoading ? 'Evaluating Heuristics...' : 'Firewall & Intercept Transaction'}</span>
          </button>
        </form>

        {/* Live Analysis Result Card */}
        {analysisResult && (
          <div className="mt-4 p-5 rounded-3xl backdrop-blur-xl bg-white/[0.04] border border-white/10 space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase text-slate-400 tracking-wider">
                Firewall Inspection Verdict
              </span>
              <div className="flex items-center gap-2">
                <RiskBadge decision={analysisResult.decision} size="md" />
                <RiskScore score={analysisResult.risk_score} size="md" />
              </div>
            </div>

            <p className="text-xs text-slate-200 font-sans leading-relaxed">
              {analysisResult.explanation}
            </p>

            <RiskSignals signals={analysisResult.signals} size="sm" />

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-white/10">
              <span>Latency: <strong className="text-pink-300">{analysisResult.latency_ms} ms</strong></span>
              <span>Injected into live telemetry feed</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
