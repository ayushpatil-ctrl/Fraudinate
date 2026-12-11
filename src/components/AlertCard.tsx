import React from 'react';
import { SecurityAlert } from '../types';
import { RiskScore } from './RiskScore';
import {
  AlertTriangle,
  AlertOctagon,
  Info,
  ChevronRight,
  ShieldAlert,
  Clock
} from 'lucide-react';

interface AlertCardProps {
  alert: SecurityAlert;
  onInvestigate: (alert: SecurityAlert) => void;
  isSelected?: boolean;
}

export const AlertCard: React.FC<AlertCardProps> = ({
  alert,
  onInvestigate,
  isSelected = false
}) => {
  const getSeverityConfig = (severity: SecurityAlert['severity']) => {
    switch (severity) {
      case 'CRITICAL':
        return {
          badge: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
          border: isSelected
            ? 'border-pink-500/70 shadow-[0_0_25px_rgba(244,63,94,0.25)] bg-pink-500/[0.06]'
            : 'border-white/10 hover:border-pink-500/30 hover:bg-white/[0.05]',
          icon: AlertOctagon,
          iconColor: 'text-pink-400 bg-pink-500/10 border-pink-500/20',
          dot: 'bg-pink-400 animate-pulse'
        };
      case 'HIGH':
        return {
          badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
          border: isSelected
            ? 'border-amber-500/70 shadow-[0_0_20px_rgba(245,158,11,0.2)] bg-amber-500/[0.05]'
            : 'border-white/10 hover:border-amber-500/30 hover:bg-white/[0.05]',
          icon: AlertTriangle,
          iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
          dot: 'bg-amber-400'
        };
      case 'MEDIUM':
        return {
          badge: 'bg-yellow-500/10 text-yellow-300 border-yellow-500/25',
          border: isSelected
            ? 'border-yellow-500/70 shadow-[0_0_18px_rgba(234,179,8,0.18)] bg-yellow-500/[0.04]'
            : 'border-white/10 hover:border-white/20 hover:bg-white/[0.05]',
          icon: ShieldAlert,
          iconColor: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
          dot: 'bg-yellow-400'
        };
      default:
        return {
          badge: 'bg-white/10 text-slate-300 border-white/10',
          border: isSelected
            ? 'border-white/40 shadow-[0_0_15px_rgba(255,255,255,0.1)] bg-white/[0.06]'
            : 'border-white/10 hover:border-white/20 hover:bg-white/[0.05]',
          icon: Info,
          iconColor: 'text-slate-400 bg-white/[0.06] border-white/10',
          dot: 'bg-slate-400'
        };
    }
  };

  const config = getSeverityConfig(alert.severity);
  const Icon = config.icon;

  const formattedAmount = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  }).format(alert.amount_involved);

  const formattedTime = new Date(alert.timestamp).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div
      id={`alert-card-${alert.id}`}
      onClick={() => onInvestigate(alert)}
      className={`p-4 sm:p-5 rounded-2xl backdrop-blur-xl bg-white/[0.03] border transition-all duration-200 cursor-pointer ${config.border} shadow-[0_4px_20px_0_rgba(0,0,0,0.25)] hover:scale-[1.008] group relative`}
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        {/* Left: Severity pill & timestamp */}
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg border ${config.iconColor}`}>
            <Icon className="w-3.5 h-3.5" />
          </div>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${config.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
            {alert.severity}
          </span>
          <span className="text-[11px] font-mono text-slate-500">#{alert.id}</span>
        </div>

        {/* Right: Risk score & formatted amount */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono font-bold text-white">{formattedAmount}</span>
          <RiskScore score={alert.risk_score} size="sm" />
        </div>
      </div>

      {/* Title */}
      <h3 className="text-sm font-semibold text-white group-hover:text-pink-200 transition-colors mb-1.5">
        {alert.title}
      </h3>

      {/* Clean 1-line description snippet */}
      <p className="text-xs text-slate-400 font-sans line-clamp-1 mb-3">
        {alert.description}
      </p>

      {/* Bottom status bar */}
      <div className="flex items-center justify-between pt-2.5 border-t border-white/5 text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 text-slate-500" />
          <span>{formattedTime}</span>
          <span className="text-white/20">•</span>
          <span>{alert.accounts_count} accounts</span>
          <span className="text-white/20">•</span>
          <span>{alert.banks_count} rails</span>
        </div>

        <div className={`inline-flex items-center gap-1 font-medium transition-colors ${
          isSelected ? 'text-pink-400' : 'text-slate-400 group-hover:text-pink-300'
        }`}>
          <span>{isSelected ? 'Inspecting' : 'Click to inspect'}</span>
          <ChevronRight className={`w-3.5 h-3.5 transition-transform ${
            isSelected ? 'rotate-90' : 'group-hover:translate-x-0.5'
          }`} />
        </div>
      </div>
    </div>
  );
};
