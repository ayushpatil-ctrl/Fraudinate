import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ActiveView,
  Transaction,
  GraphData,
  SecurityAlert,
  SystemStats
} from './types';
import { api } from './services/api';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';
import { DemoController } from './components/DemoController';
import { TransactionSimulatorModal } from './components/TransactionSimulatorModal';
import { LandingPage } from './views/LandingPage';
import { DashboardView } from './views/DashboardView';
import { TransactionsView } from './views/TransactionsView';
import { NetworkView } from './views/NetworkView';
import { AlertsView } from './views/AlertsView';

export default function App() {
  const [currentView, setCurrentView] = useState<ActiveView>('landing');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [graphData, setGraphData] = useState<GraphData>({ nodes: [], edges: [] });
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);

  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [backendConnected, setBackendConnected] = useState<boolean>(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);
  const [isDemoControllerOpen, setIsDemoControllerOpen] = useState<boolean>(false);
  const [demoStep, setDemoStep] = useState<number>(1);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);

  // Initial load
  const loadData = useCallback(async (showFullLoader = true) => {
    if (showFullLoader) setIsLoading(true);
    else setIsRefreshing(true);
    setErrorMessage(null);

    try {
      const health = await api.checkHealth();
      setBackendConnected(health.backend);

      const [txList, graph, alertList, statData] = await Promise.all([
        api.getTransactions(),
        api.getGraph(),
        api.getAlerts(),
        api.getStats()
      ]);

      setTransactions(txList);
      setGraphData(graph);
      setAlerts(alertList);
      setStats(statData);

      // Default select the high-risk transaction if none selected
      if (!selectedTransaction && txList.length > 0) {
        const suspicious = txList.find((t) => t.decision === 'BLOCK') || txList[0];
        setSelectedTransaction(suspicious);
      }
    } catch (err) {
      console.error('Failed loading telemetry:', err);
      setErrorMessage('Unable to initialize connection to transaction firewall telemetry.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [selectedTransaction]);

  useEffect(() => {
    loadData(true);
  }, [loadData]);

  // Continuous real-time live transaction feed stream
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      // Simulate real-time continuous stream pulse
      if (!backendConnected) {
        const newTx = api.injectSimulatedTransaction();
        setTransactions((prev) => [newTx, ...prev.slice(0, 49)]);
        api.getStats().then(setStats);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isStreaming, backendConnected]);

  // Handle Inspect in Network Graph (e.g. from transaction details or alert)
  const handleInspectInGraph = (accountOrNodeId: string) => {
    // Find node matching label or id
    const foundNode = graphData.nodes.find(
      (n) =>
        n.id === accountOrNodeId ||
        n.label.toLowerCase().includes(accountOrNodeId.toLowerCase()) ||
        accountOrNodeId.toLowerCase().includes(n.label.toLowerCase())
    );

    const targetId = foundNode ? foundNode.id : 'acc-mule-central';
    setSelectedNodeId(targetId);
    setCurrentView('network');
  };

  // Handle Filter Transactions by Alert or Node
  const handleFilterTransactions = (accountOrBank: string) => {
    setCurrentView('transactions');
  };

  // Quick manual simulate action
  const handleQuickSimulate = () => {
    const newTx = api.injectSimulatedTransaction();
    setTransactions((prev) => [newTx, ...prev.slice(0, 49)]);
    setSelectedTransaction(newTx);
    api.getStats().then(setStats);
  };

  // Demo step event dispatcher
  const handleSimulateDemoEvent = (step: number) => {
    if (step === 1) {
      // Baseline transactions
      api.resetToBaseline();
      loadData(false);
    } else if (step === 2) {
      // High velocity appears
      const tx = api.injectSimulatedTransaction({
        amount: 24200,
        velocity: 7.4,
        decision: 'HOLD',
        risk_score: 84,
        signals: ['HIGH VELOCITY', 'UNUSUAL BURST', 'NEW ACCOUNT']
      });
      loadData(false);
      setSelectedTransaction(tx);
    } else if (step === 3) {
      // Mule alert triggered
      setCurrentView('alerts');
    } else if (step === 4) {
      // Risk score surges
      setCurrentView('overview');
    } else if (step === 5) {
      // Real-time intervention: BLOCK
      setCurrentView('transactions');
      const blocked = transactions.find((t) => t.id === 10492) || transactions[0];
      if (blocked) setSelectedTransaction(blocked);
    } else if (step === 6) {
      // Alert investigation
      setCurrentView('alerts');
    } else if (step === 7) {
      // Network Graph reveals connected accounts
      handleInspectInGraph('acc-mule-central');
    } else if (step === 8) {
      // Explainable Signals
      setCurrentView('transactions');
      const blocked = transactions.find((t) => t.id === 10492) || transactions[0];
      if (blocked) setSelectedTransaction(blocked);
    }
  };

  if (isLoading && !stats) {
    return (
      <div className="min-h-screen bg-[#070a0f] flex items-center justify-center p-6">
        <LoadingState message="Initializing Fraudinate Firewall SOC..." />
      </div>
    );
  }

  if (errorMessage && !stats) {
    return (
      <div className="min-h-screen bg-[#070a0f] flex items-center justify-center p-6">
        <ErrorState message={errorMessage} onRetry={() => loadData(true)} />
      </div>
    );
  }

  return (
    <div id="fraudinate-app-root" className="min-h-screen bg-[#07060b] text-slate-100 flex flex-col font-sans relative overflow-x-hidden selection:bg-pink-500/30 selection:text-pink-200">
      {/* Ambient Pink/Purple Glassmorphic Mesh Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Top-left vibrant pink ambient glow */}
        <div className="absolute -top-32 -left-32 w-[650px] h-[650px] rounded-full bg-gradient-to-br from-pink-600/12 via-rose-600/8 to-transparent blur-[140px] opacity-80" />
        {/* Top-right violet/magenta ambient glow */}
        <div className="absolute top-20 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-bl from-fuchsia-600/10 via-purple-600/8 to-transparent blur-[150px] opacity-70" />
        {/* Center-bottom soft rose glow */}
        <div className="absolute top-1/2 left-1/3 -translate-x-1/2 w-[700px] h-[500px] rounded-full bg-gradient-to-tr from-pink-700/6 via-rose-900/6 to-transparent blur-[160px] opacity-60" />
        {/* Deep ambient grid overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff07_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />
      </div>

      {/* Persistent Security Header */}
      <div className="relative z-40">
        <Header
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          systemStatus={stats?.system_status || 'ONLINE'}
          backendConnected={backendConnected}
          onOpenDemoController={() => setIsDemoControllerOpen(true)}
          onSimulateTx={handleQuickSimulate}
          unreadAlertsCount={alerts.filter((a) => a.status === 'ACTIVE').length}
        />
      </div>

      {/* Mobile Drawer Navigation */}
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
        unreadAlertsCount={alerts.filter((a) => a.status === 'ACTIVE').length}
        stats={
          stats
            ? {
                processed: stats.transactions_processed,
                blocked: stats.transactions_blocked
              }
            : undefined
        }
      />

      {/* Main View Area */}
      <div className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 lg:px-6 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            {currentView === 'landing' && (
              <LandingPage
                onLaunchDashboard={() => setCurrentView('overview')}
                onExploreDemo={() => {
                  setCurrentView('overview');
                  setIsDemoControllerOpen(true);
                }}
                onNavigateToView={(view) => setCurrentView(view)}
                stats={
                  stats || {
                    transactions_processed: 142850,
                    transactions_blocked: 1240,
                    high_risk_transactions: 3180,
                    suspicious_networks: 14,
                    system_status: 'ONLINE',
                    firewall_latency_ms: 12,
                    mule_detection_rate: 99.4,
                    blocked_volume_usd: 8492000
                  }
                }
              />
            )}

            {currentView === 'overview' && stats && (
              <DashboardView
                stats={stats}
                onOpenSimulator={() => setIsSimulatorOpen(true)}
                onInspectInGraph={handleInspectInGraph}
                onRefreshFeed={() => loadData(false)}
                isRefreshing={isRefreshing}
              />
            )}

            {currentView === 'transactions' && (
              <TransactionsView
                transactions={transactions}
                selectedTransaction={selectedTransaction}
                onSelectTransaction={(tx) => setSelectedTransaction(tx)}
                onInspectInGraph={handleInspectInGraph}
                onRefresh={() => loadData(false)}
                isRefreshing={isRefreshing}
                isStreaming={isStreaming}
                onToggleStreaming={() => setIsStreaming(!isStreaming)}
                onInjectSimulatedTx={handleQuickSimulate}
              />
            )}

            {currentView === 'network' && (
              <NetworkView
                graphData={graphData}
                selectedNodeId={selectedNodeId}
                onSelectNode={(node) => setSelectedNodeId(node ? node.id : null)}
                onFilterTransactions={handleFilterTransactions}
              />
            )}

            {currentView === 'alerts' && (
              <AlertsView
                alerts={alerts}
                onInvestigateInGraph={handleInspectInGraph}
                onFilterTransactionsByAlert={(alert) => {
                  setCurrentView('transactions');
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Hackathon Judge Demo Story Walkthrough Controller */}
      {isDemoControllerOpen && (
        <DemoController
          currentStep={demoStep}
          onSetStep={(step) => setDemoStep(step)}
          onClose={() => setIsDemoControllerOpen(false)}
          onNavigate={(view) => setCurrentView(view)}
          onSimulateEvent={handleSimulateDemoEvent}
        />
      )}

      {/* Manual Payload Simulator Modal (POST /api/transactions/analyze) */}
      <TransactionSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        onTransactionCreated={() => {
          loadData(false);
        }}
      />
    </div>
  );
}
