import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SecurityAlert } from '../types';
import { AlertCard } from '../components/AlertCard';
import { RiskScore } from '../components/RiskScore';
import { RiskSignals } from '../components/RiskSignals';
import {
  Bell,
  AlertOctagon,
  ShieldAlert,
  Building2,
  Users,
  DollarSign,
  Clock,
  ExternalLink,
  ShieldBan,
  CheckCircle2,
  Filter,
  X,
  MousePointerClick
} from 'lucide-react';

interface AlertsViewProps {
  alerts: SecurityAlert[];
  onInvestigateInGraph: (nodeId: string) => void;
  onFilterTransactionsByAlert: (alert: SecurityAlert) => void;
  onResolveAlert?: (alertId: string) => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  onInvestigateInGraph,
  onFilterTransactionsByAlert,
  onResolveAlert
}) => {
  // Show details ONLY when user explicitly clicks an alert
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM'>('ALL');
  const [quarantineSuccessId, setQuarantineSuccessId] = useState<string | null>(null);

  const filteredAlerts = alerts.filter((a) => {
    if (severityFilter !== 'ALL' && a.severity !== severityFilter) return false;
    return true;
  });

  const selectedAlert = selectedAlertId
    ? alerts.find((a) => a.id === selectedAlertId) || null
    : null;

  const handleCardClick = (alert: SecurityAlert) => {
    // If clicking already selected card, toggle close
    if (selectedAlertId === alert.id) {
      setSelectedAlertId(null);
    } else {
      setSelectedAlertId(alert.id);
      setQuarantineSuccessId(null);
    }
  };

  const criticalCount = alerts.filter((a) => a.severity === 'CRITICAL').length;
  const highCount = alerts.filter((a) => a.severity === 'HIGH').length;

  return (
    <div id="alerts-investigator-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-3xl backdrop-blur-2xl bg-black/40 border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold font-mono text-white tracking-wide">
                Security Alerts
              </h1>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/[0.06] text-slate-300 border border-white/10">
                {alerts.length} Total
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans">
              Autonomous fraud telemetry and mule cluster detections
            </p>
          </div>
        </div>

        {/* Severity Filter pills */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-black/50 backdrop-blur-md p-1 rounded-full border border-white/10 text-xs font-mono">
            {(['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'] as const).map((sev) => {
              const count =
                sev === 'ALL'
                  ? alerts.length
                  : sev === 'CRITICAL'
                  ? criticalCount
                  : sev === 'HIGH'
                  ? highCount
                  : alerts.filter((a) => a.severity === sev).length;

              return (
                <button
                  key={sev}
                  id={`filter-severity-${sev.toLowerCase()}`}
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-3 py-1.5 rounded-full font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    severityFilter === sev
                      ? sev === 'CRITICAL'
                        ? 'bg-pink-500/30 text-pink-200 border border-pink-500/50 shadow-[0_0_12px_rgba(244,63,94,0.35)]'
                        : sev === 'HIGH'
                        ? 'bg-amber-500/25 text-amber-200 border border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                        : sev === 'MEDIUM'
                        ? 'bg-yellow-500/20 text-yellow-200 border border-yellow-500/40'
                        : 'bg-white/[0.14] text-white border border-white/20'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{sev}</span>
                  <span className="text-[10px] opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Helper Banner when no alert is inspected */}
      {!selectedAlert && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-slate-400 font-mono">
          <div className="flex items-center gap-2">
            <MousePointerClick className="w-3.5 h-3.5 text-pink-400 shrink-0" />
            <span>Click any alert card below to inspect full incident telemetry, triggered signals, and containment actions.</span>
          </div>
          <span className="hidden sm:inline text-slate-500">Uncluttered View</span>
        </div>
      )}

      {/* Main Dynamic Layout: Full Grid when unselected, Side-by-Side when selected */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Alerts List Container */}
        <div className={`${selectedAlert ? 'lg:col-span-7' : 'lg:col-span-12'} transition-all duration-300`}>
          {filteredAlerts.length === 0 ? (
            <div className="p-12 text-center text-slate-400 font-mono border border-dashed border-white/10 rounded-3xl backdrop-blur-xl bg-white/[0.02]">
              No alerts matching the selected severity level.
            </div>
          ) : (
            <div className={`grid gap-3.5 ${selectedAlert ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
              {filteredAlerts.map((alert) => (
                <AlertCard
                  key={alert.id}
                  alert={alert}
                  isSelected={selectedAlert?.id === alert.id}
                  onInvestigate={() => handleCardClick(alert)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Selected Alert Forensic Dossier (ONLY renders when user clicks an alert!) */}
        <AnimatePresence>
          {selectedAlert && (
            <motion.div
              key={selectedAlert.id}
              initial={{ opacity: 0, x: 20, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 sticky top-20 backdrop-blur-2xl bg-black/60 border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] space-y-5"
            >
              {/* Header with Title and Close Button */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-[11px] font-mono text-pink-400 font-bold px-2.5 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/30">
                      Incident #{selectedAlert.id}
                    </span>
                    <span className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-full border ${
                      selectedAlert.severity === 'CRITICAL'
                        ? 'bg-pink-500/20 text-pink-300 border-pink-500/40'
                        : selectedAlert.severity === 'HIGH'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40'
                    }`}>
                      {selectedAlert.severity}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white tracking-tight leading-snug">
                    {selectedAlert.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <RiskScore score={selectedAlert.risk_score} size="md" />
                  <button
                    id="btn-close-alert-dossier"
                    onClick={() => setSelectedAlertId(null)}
                    className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
                    title="Close details"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Description */}
              <p className="text-xs text-slate-300 leading-relaxed font-sans bg-white/[0.02] p-3 rounded-2xl border border-white/5">
                {selectedAlert.description}
              </p>

              {/* Exposure Metrics Breakdown */}
              <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 text-xs font-mono">
                <div>
                  <span className="text-slate-400 text-[10px] block mb-0.5">Total Exposure</span>
                  <span className="text-sm font-bold text-white">
                    ${selectedAlert.amount_involved.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block mb-0.5">Accounts</span>
                  <span className="text-sm font-bold text-pink-400">
                    {selectedAlert.accounts_count} suspect
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block mb-0.5">Bank Rails</span>
                  <span className="text-sm font-bold text-slate-200">
                    {selectedAlert.banks_count} entities
                  </span>
                </div>
              </div>

              {/* Signals Responsible */}
              <div>
                <span className="text-xs font-mono text-slate-400 block mb-2 font-medium">
                  Triggered Detection Signals ({selectedAlert.signals.length})
                </span>
                <RiskSignals signals={selectedAlert.signals} variant="list" />
              </div>

              {/* Quarantine Feedback Toast */}
              {quarantineSuccessId === selectedAlert.id && (
                <div className="p-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Quarantine active: Transacting nodes isolated across settlement rails.</span>
                </div>
              )}

              {/* Investigator Action Controls */}
              <div className="pt-3 border-t border-white/10 space-y-2 font-mono text-xs">
                <button
                  id="btn-alert-investigate-graph"
                  onClick={() =>
                    onInvestigateInGraph(selectedAlert.primary_account_id || 'acc-mule-central')
                  }
                  className="w-full py-2.5 px-4 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-500 hover:from-pink-400 hover:to-fuchsia-400 text-white font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(244,63,94,0.3)] hover:scale-[1.01] active:scale-[0.99]"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Inspect in Network Graph</span>
                </button>

                <button
                  id="btn-alert-view-transactions"
                  onClick={() => onFilterTransactionsByAlert(selectedAlert)}
                  className="w-full py-2.5 px-4 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-slate-200 border border-white/10 font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <DollarSign className="w-4 h-4 text-pink-400" />
                  <span>View Related Transactions</span>
                </button>

                <div className="flex gap-2">
                  <button
                    id="btn-alert-quarantine-mules"
                    onClick={() => {
                      setQuarantineSuccessId(selectedAlert.id);
                    }}
                    className="flex-1 py-2 px-3 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/40 font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer text-[11px]"
                  >
                    <ShieldBan className="w-3.5 h-3.5" />
                    <span>Quarantine Network</span>
                  </button>

                  <button
                    id="btn-alert-dismiss-view"
                    onClick={() => setSelectedAlertId(null)}
                    className="py-2 px-4 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-slate-400 hover:text-white border border-white/10 font-semibold transition-all cursor-pointer text-[11px]"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
