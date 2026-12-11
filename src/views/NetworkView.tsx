import React, { useState } from 'react';
import { GraphData, GraphNode } from '../types';
import { NetworkGraph } from '../components/NetworkGraph';
import {
  Network,
  ShieldAlert,
  SlidersHorizontal,
  Info,
  Maximize2,
  Minimize2,
  Layers,
  ArrowRight
} from 'lucide-react';

interface NetworkViewProps {
  graphData: GraphData;
  onFilterTransactions: (accountOrBank: string) => void;
  selectedNodeId?: string | null;
  onSelectNode?: (node: GraphNode | null) => void;
}

export const NetworkView: React.FC<NetworkViewProps> = ({
  graphData,
  onFilterTransactions,
  selectedNodeId,
  onSelectNode
}) => {
  const [isFullScreen, setIsFullScreen] = useState(false);

  const muleCount = graphData.nodes.filter((n) => n.is_mule || n.risk_score > 75).length;
  const bankCount = graphData.nodes.filter((n) => n.type === 'bank').length;

  return (
    <div
      id="network-intelligence-view"
      className={`space-y-5 ${isFullScreen ? 'fixed inset-0 z-50 bg-[#06040a]/95 backdrop-blur-2xl p-4 flex flex-col space-y-3' : ''}`}
    >
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-3xl backdrop-blur-2xl bg-white/[0.04] border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-pink-500/15 border border-pink-500/30 text-pink-400">
            <Network className="w-4 h-4" />
          </div>
          <h1 className="text-lg font-bold font-mono text-white tracking-wide">
            Network Topology
          </h1>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1 rounded-full bg-pink-500/15 text-pink-200 border border-pink-500/30">
              Mules: <strong className="text-pink-300">{muleCount}</strong>
            </span>
            <span className="px-3 py-1 rounded-full bg-white/[0.04] text-slate-200 border border-white/10">
              Rails: <strong className="text-white">{bankCount}</strong>
            </span>
          </div>

          <button
            id="btn-toggle-fullscreen-graph"
            onClick={() => setIsFullScreen(!isFullScreen)}
            className="px-3.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 border border-white/10 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer hover:border-pink-500/40"
            title={isFullScreen ? 'Exit Full Screen' : 'Enter Full Screen Canvas'}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isFullScreen ? 'Exit Full' : 'Full Screen'}</span>
          </button>
        </div>
      </div>

      {/* Network Graph Container */}
      <div className={isFullScreen ? 'flex-1 w-full h-[calc(100vh-110px)]' : 'w-full'}>
        <NetworkGraph
          data={graphData}
          selectedNodeId={selectedNodeId}
          onSelectNode={onSelectNode}
          onFilterTransactions={onFilterTransactions}
          height={isFullScreen ? 'h-full' : 'h-[720px]'}
        />
      </div>
    </div>
  );
};
