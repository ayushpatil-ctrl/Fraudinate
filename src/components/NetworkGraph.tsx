import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { GraphData, GraphNode, GraphEdge } from '../types';
import { NodeDetails } from './NodeDetails';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  Search,
  Filter,
  Layers,
  Building2,
  Network,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  Info,
  SlidersHorizontal,
  Clock
} from 'lucide-react';

interface NetworkGraphProps {
  data: GraphData;
  onSelectNode?: (node: GraphNode | null) => void;
  selectedNodeId?: string | null;
  onFilterTransactions?: (accountOrBank: string) => void;
  height?: string;
  isInteractive?: boolean;
}

export const NetworkGraph: React.FC<NetworkGraphProps> = ({
  data,
  onSelectNode,
  selectedNodeId: propSelectedNodeId,
  onFilterTransactions,
  height = 'h-[640px]',
  isInteractive = true
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Zoom & Pan state
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);

  // High-performance mutable drag refs to eliminate listener churn and GC stutters
  const transformRef = useRef({ x: 0, y: 0, scale: 1 });
  useEffect(() => {
    transformRef.current = transform;
  }, [transform]);

  const panRef = useRef<{
    isPanning: boolean;
    startX: number;
    startY: number;
    initTxX: number;
    initTxY: number;
  }>({
    isPanning: false,
    startX: 0,
    startY: 0,
    initTxX: 0,
    initTxY: 0
  });

  const nodeDragRef = useRef<{
    isDragging: boolean;
    nodeId: string | null;
    offsetX: number;
    offsetY: number;
  }>({
    isDragging: false,
    nodeId: null,
    offsetX: 0,
    offsetY: 0
  });

  const rafIdRef = useRef<number | null>(null);
  const pendingPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Selected & Hovered state
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(propSelectedNodeId || null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  // Dragging node state
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Editable local node coordinates to allow user to drag & reposition nodes freely
  const [nodePositions, setNodePositions] = useState<Record<string, { x: number; y: number }>>({});

  // Filter controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBank, setSelectedBank] = useState<string>('ALL');
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'LOW'>('ALL');
  const [timeRange, setTimeRange] = useState<'15m' | '1h' | '24h'>('1h');
  const [showLegend, setShowLegend] = useState(true);

  // Sync prop selectedNodeId
  useEffect(() => {
    if (propSelectedNodeId !== undefined) {
      setSelectedNodeId(propSelectedNodeId);
    }
  }, [propSelectedNodeId]);

  // Initialize node positions
  useEffect(() => {
    const posMap: Record<string, { x: number; y: number }> = {};
    const width = 1000;
    const heightVal = 600;

    data.nodes.forEach((node, i) => {
      if (node.x !== undefined && node.y !== undefined) {
        posMap[node.id] = { x: node.x, y: node.y };
      } else {
        // Compute circular/layered fallback layout
        const angle = (i / data.nodes.length) * 2 * Math.PI;
        const radius = node.type === 'bank' ? 220 : 140;
        posMap[node.id] = {
          x: width / 2 + Math.cos(angle) * radius,
          y: heightVal / 2 + Math.sin(angle) * radius
        };
      }
    });

    setNodePositions(posMap);
  }, [data.nodes]);

  // Distinct banks
  const banks = useMemo(() => {
    const set = new Set<string>();
    data.nodes.forEach((n) => set.add(n.bank));
    return Array.from(set).sort();
  }, [data.nodes]);

  // Filtered nodes
  const filteredNodes = useMemo(() => {
    return data.nodes.filter((node) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          node.label.toLowerCase().includes(q) ||
          node.bank.toLowerCase().includes(q) ||
          node.id.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Bank filter
      if (selectedBank !== 'ALL' && node.bank !== selectedBank) {
        return false;
      }

      // Risk filter
      if (riskFilter === 'CRITICAL' && node.risk_score < 80) return false;
      if (riskFilter === 'HIGH' && node.risk_score < 60) return false;
      if (riskFilter === 'LOW' && node.risk_score >= 60) return false;

      return true;
    });
  }, [data.nodes, searchQuery, selectedBank, riskFilter]);

  const filteredNodeIds = useMemo(() => new Set(filteredNodes.map((n) => n.id)), [filteredNodes]);

  // Filtered edges
  const filteredEdges = useMemo(() => {
    return data.edges.filter(
      (edge) => filteredNodeIds.has(edge.source) && filteredNodeIds.has(edge.target)
    );
  }, [data.edges, filteredNodeIds]);

  // Node by ID map
  const nodeMap = useMemo(() => {
    const map = new Map<string, GraphNode>();
    data.nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [data.nodes]);

  // Selected node object
  const activeSelectedNode = useMemo(() => {
    if (!selectedNodeId) return null;
    return nodeMap.get(selectedNodeId) || null;
  }, [selectedNodeId, nodeMap]);

  // Connected nodes & edges to currently hovered or selected node
  const activeTargetId = hoveredNodeId || selectedNodeId;
  const connectedNodeIds = useMemo(() => {
    if (!activeTargetId) return null;
    const set = new Set<string>([activeTargetId]);
    data.edges.forEach((edge) => {
      if (edge.source === activeTargetId) set.add(edge.target);
      if (edge.target === activeTargetId) set.add(edge.source);
    });
    return set;
  }, [activeTargetId, data.edges]);

  // Zoom handlers
  const handleZoom = (factor: number) => {
    setTransform((prev) => {
      const newScale = Math.min(Math.max(prev.scale * factor, 0.35), 2.8);
      return { ...prev, scale: Number(newScale.toFixed(2)) };
    });
  };

  const handleResetView = () => {
    setTransform({ x: 0, y: 0, scale: 1 });
    setSelectedNodeId(null);
  };

  const handleFocusMules = () => {
    // Zoom in on central mule cluster
    const mulePos = nodePositions['acc-mule-central'];
    if (mulePos) {
      setTransform({
        x: -mulePos.x * 1.3 + 500,
        y: -mulePos.y * 1.3 + 300,
        scale: 1.3
      });
      setSelectedNodeId('acc-mule-central');
    }
  };

  // Intuitive Pan interaction: clicking anywhere that is not a node or button starts panning
  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (
      target.closest('[data-node="true"]') ||
      target.closest('button') ||
      target.closest('input') ||
      target.closest('select')
    ) {
      return;
    }

    e.preventDefault();

    panRef.current = {
      isPanning: true,
      startX: e.clientX,
      startY: e.clientY,
      initTxX: transformRef.current.x,
      initTxY: transformRef.current.y
    };
    setIsDraggingCanvas(true);
  };

  // Touch pan support for trackpads and touch displays
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      const target = e.target as HTMLElement;
      if (target.closest('[data-node="true"]') || target.closest('button')) return;

      panRef.current = {
        isPanning: true,
        startX: touch.clientX,
        startY: touch.clientY,
        initTxX: transformRef.current.x,
        initTxY: transformRef.current.y
      };
      setIsDraggingCanvas(true);
    }
  };

  // High-performance window listeners utilizing requestAnimationFrame for buttery smooth 60fps/120fps dragging
  useEffect(() => {
    const onPointerMove = (clientX: number, clientY: number) => {
      if (!panRef.current.isPanning && !nodeDragRef.current.isDragging) return;

      pendingPosRef.current = { x: clientX, y: clientY };

      if (!rafIdRef.current) {
        rafIdRef.current = requestAnimationFrame(() => {
          rafIdRef.current = null;

          if (panRef.current.isPanning) {
            const dx = pendingPosRef.current.x - panRef.current.startX;
            const dy = pendingPosRef.current.y - panRef.current.startY;
            const newX = Math.round(panRef.current.initTxX + dx);
            const newY = Math.round(panRef.current.initTxY + dy);

            transformRef.current = { ...transformRef.current, x: newX, y: newY };
            setTransform((prev) => ({ ...prev, x: newX, y: newY }));
          } else if (nodeDragRef.current.isDragging && nodeDragRef.current.nodeId && svgRef.current) {
            const rect = svgRef.current.getBoundingClientRect();
            const currScale = transformRef.current.scale;
            const currX = transformRef.current.x;
            const currY = transformRef.current.y;

            const rawX = (pendingPosRef.current.x - rect.left - currX) / currScale;
            const rawY = (pendingPosRef.current.y - rect.top - currY) / currScale;
            const id = nodeDragRef.current.nodeId;

            setNodePositions((prev) => ({
              ...prev,
              [id]: {
                x: Math.round(rawX - nodeDragRef.current.offsetX),
                y: Math.round(rawY - nodeDragRef.current.offsetY)
              }
            }));
          }
        });
      }
    };

    const onGlobalMouseMove = (e: MouseEvent) => {
      onPointerMove(e.clientX, e.clientY);
    };

    const onGlobalMouseUp = () => {
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      if (panRef.current.isPanning) {
        panRef.current.isPanning = false;
        setIsDraggingCanvas(false);
      }
      if (nodeDragRef.current.isDragging) {
        nodeDragRef.current.isDragging = false;
        nodeDragRef.current.nodeId = null;
        setDraggingNodeId(null);
      }
    };

    const onGlobalTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onGlobalTouchEnd = () => {
      onGlobalMouseUp();
    };

    window.addEventListener('mousemove', onGlobalMouseMove, { passive: true });
    window.addEventListener('mouseup', onGlobalMouseUp);
    window.addEventListener('touchmove', onGlobalTouchMove, { passive: true });
    window.addEventListener('touchend', onGlobalTouchEnd);

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
      window.removeEventListener('mousemove', onGlobalMouseMove);
      window.removeEventListener('mouseup', onGlobalMouseUp);
      window.removeEventListener('touchmove', onGlobalTouchMove);
      window.removeEventListener('touchend', onGlobalTouchEnd);
    };
  }, []);

  // Point-anchored focal zoom with mouse wheel: point directly under cursor stays locked in place!
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const zoomMultiplier = e.deltaY < 0 ? 1.12 : 0.89;

    setTransform((prev) => {
      const newScale = Math.min(Math.max(prev.scale * zoomMultiplier, 0.35), 2.8);
      if (newScale === prev.scale) return prev;

      const graphX = (mouseX - prev.x) / prev.scale;
      const graphY = (mouseY - prev.y) / prev.scale;

      const newX = mouseX - graphX * newScale;
      const newY = mouseY - graphY * newScale;

      const updated = {
        x: Math.round(newX),
        y: Math.round(newY),
        scale: Number(newScale.toFixed(3))
      };
      transformRef.current = updated;
      return updated;
    });
  };

  const handleNodeClick = (node: GraphNode, e: React.MouseEvent) => {
    e.stopPropagation();
    const newId = selectedNodeId === node.id ? null : node.id;
    setSelectedNodeId(newId);
    if (onSelectNode) onSelectNode(newId ? node : null);
  };

  const handleNodeMouseDown = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const pos = nodePositions[nodeId];
    if (pos && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const currScale = transformRef.current.scale;
      const currX = transformRef.current.x;
      const currY = transformRef.current.y;

      const clickX = (e.clientX - rect.left - currX) / currScale;
      const clickY = (e.clientY - rect.top - currY) / currScale;

      nodeDragRef.current = {
        isDragging: true,
        nodeId,
        offsetX: clickX - pos.x,
        offsetY: clickY - pos.y
      };
      setDraggingNodeId(nodeId);
    }
  };

  const formatAmount = (num: number) => {
    if (num >= 1000) return `$${(num / 1000).toFixed(0)}k`;
    return `$${num}`;
  };

  return (
    <div
      id="network-graph-container"
      ref={containerRef}
      className={`relative w-full ${height} backdrop-blur-2xl bg-white/[0.03] border border-white/10 rounded-3xl overflow-hidden flex flex-col select-none shadow-[0_8px_32px_0_rgba(0,0,0,0.35)]`}
    >
      {/* Top Controls Toolbar */}
      <div className="z-10 px-4 sm:px-5 py-3.5 bg-white/[0.02] border-b border-white/10 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="input-graph-search-account"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search account, bank or mule node..."
              className="w-full bg-white/[0.04] border border-white/10 rounded-full pl-9 pr-3.5 py-1.5 text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-pink-500/50 focus:bg-white/[0.08] transition-all"
            />
          </div>

          {/* Filter by bank */}
          <div className="relative">
            <select
              id="select-graph-bank-filter"
              value={selectedBank}
              onChange={(e) => setSelectedBank(e.target.value)}
              className="bg-white/[0.04] border border-white/10 rounded-full px-3.5 py-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-pink-500/50 transition-all cursor-pointer"
            >
              <option value="ALL" className="bg-[#0e0c18] text-slate-200">All Banks ({banks.length})</option>
              {banks.map((b) => (
                <option key={b} value={b} className="bg-[#0e0c18] text-slate-200">
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Filter by risk level */}
          <div className="flex items-center bg-black/40 backdrop-blur-md p-1 rounded-full border border-white/10 text-[11px] font-mono">
            {(['ALL', 'CRITICAL', 'HIGH', 'LOW'] as const).map((r) => (
              <button
                key={r}
                id={`btn-risk-filter-${r.toLowerCase()}`}
                onClick={() => setRiskFilter(r)}
                className={`px-3 py-1 rounded-full font-semibold transition-all cursor-pointer ${
                  riskFilter === r
                    ? r === 'CRITICAL'
                      ? 'bg-pink-500/30 text-pink-200 border border-pink-500/50 shadow-[0_0_12px_rgba(244,63,94,0.4)]'
                      : r === 'HIGH'
                      ? 'bg-amber-500/25 text-amber-200 border border-amber-500/40 shadow-[0_0_10px_rgba(245,158,11,0.3)]'
                      : r === 'LOW'
                      ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-500/40 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                      : 'bg-white/[0.14] text-white border border-white/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Action buttons & Zoom controls */}
        <div className="flex items-center gap-2">
          <button
            id="btn-focus-mule-network"
            onClick={handleFocusMules}
            className="px-3.5 py-1.5 rounded-full bg-pink-500/20 hover:bg-pink-500/30 text-pink-200 border border-pink-500/40 text-xs font-mono font-semibold flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(244,63,94,0.25)] hover:scale-105 active:scale-95 cursor-pointer"
            title="Isolate and focus coordinated mule cluster"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-pink-400" />
            <span>Target Mule Ring</span>
          </button>

          <div className="h-5 w-px bg-white/10 mx-1" />

          {/* Zoom percentage badge */}
          <button
            id="btn-graph-zoom-reset-badge"
            onClick={handleResetView}
            className="px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-[11px] font-mono text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Click to reset zoom to 100%"
          >
            {Math.round(transform.scale * 100)}%
          </button>

          <button
            id="btn-graph-zoom-in"
            onClick={() => handleZoom(1.15)}
            className="p-2 rounded-full bg-white/[0.04] border border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08] hover:border-pink-500/40 transition-all cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            id="btn-graph-zoom-out"
            onClick={() => handleZoom(0.85)}
            className="p-2 rounded-full bg-white/[0.04] border border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08] hover:border-pink-500/40 transition-all cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            id="btn-graph-reset-view"
            onClick={handleResetView}
            className="p-2 rounded-full bg-white/[0.04] border border-white/10 text-slate-400 hover:text-white hover:bg-white/[0.08] hover:border-pink-500/40 transition-all cursor-pointer"
            title="Reset View"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div
        ref={containerRef}
        className={`relative flex-1 w-full overflow-hidden select-none touch-none ${
          isDraggingCanvas ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onWheel={handleWheel}
      >
        <svg
          id="svg-network-canvas"
          ref={svgRef}
          className="w-full h-full select-none"
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Arrow marker for normal transfer */}
            <marker
              id="arrow-normal"
              viewBox="0 0 10 10"
              refX="22"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
            </marker>

            {/* Arrow marker for high-risk / mule transfer */}
            <marker
              id="arrow-mule"
              viewBox="0 0 10 10"
              refX="24"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#f43f5e" />
            </marker>

            {/* Subtle grid pattern */}
            <pattern id="cyber-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#101726" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="1" fill="#1e293b" />
            </pattern>
          </defs>

          {/* Background pattern */}
          <rect id="graph-backdrop" width="100%" height="100%" fill="url(#cyber-grid)" />

          {/* Transformation Layer with GPU layer acceleration */}
          <g
            transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}
            style={{ willChange: 'transform' }}
          >
            {/* Edges Layer */}
            {filteredEdges.map((edge) => {
              const srcPos = nodePositions[edge.source];
              const tgtPos = nodePositions[edge.target];
              if (!srcPos || !tgtPos) return null;

              const isMuleRoute = edge.is_mule_route || edge.risk_score > 75;
              const isHighlight =
                connectedNodeIds === null ||
                (connectedNodeIds.has(edge.source) && connectedNodeIds.has(edge.target));

              const midX = (srcPos.x + tgtPos.x) / 2;
              const midY = (srcPos.y + tgtPos.y) / 2;

              return (
                <g
                  key={edge.id}
                  id={`edge-${edge.id}`}
                  className="transition-opacity duration-300"
                  opacity={isHighlight ? 1 : 0.15}
                >
                  {/* Outer glow line if mule route */}
                  {isMuleRoute && (
                    <line
                      x1={srcPos.x}
                      y1={srcPos.y}
                      x2={tgtPos.x}
                      y2={tgtPos.y}
                      stroke="#f43f5e"
                      strokeWidth="6"
                      strokeOpacity="0.25"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Animated Base edge line with directional flow */}
                  <line
                    x1={srcPos.x}
                    y1={srcPos.y}
                    x2={tgtPos.x}
                    y2={tgtPos.y}
                    stroke={isMuleRoute ? '#f43f5e' : '#3b4d66'}
                    strokeWidth={isMuleRoute ? '2.5' : '1.5'}
                    strokeDasharray={isMuleRoute ? '8 4' : '5 5'}
                    className={isMuleRoute ? 'animate-line-flow' : 'animate-line-flow-slow'}
                    markerEnd={isMuleRoute ? 'url(#arrow-mule)' : 'url(#arrow-normal)'}
                  />

                  {/* Animated transaction transfer packets traveling along the line */}
                  <circle
                    r={isMuleRoute ? 3.5 : 2.5}
                    fill={isMuleRoute ? '#f43f5e' : '#38bdf8'}
                    className="pointer-events-none"
                  >
                    <animateMotion
                      path={`M ${srcPos.x} ${srcPos.y} L ${tgtPos.x} ${tgtPos.y}`}
                      dur={isMuleRoute ? '1.8s' : '3.2s'}
                      repeatCount="indefinite"
                    />
                  </circle>
                  {isMuleRoute && (
                    <circle
                      r={2.5}
                      fill="#fb7185"
                      opacity={0.85}
                      className="pointer-events-none"
                    >
                      <animateMotion
                        path={`M ${srcPos.x} ${srcPos.y} L ${tgtPos.x} ${tgtPos.y}`}
                        dur="1.8s"
                        begin="0.9s"
                        repeatCount="indefinite"
                      />
                    </circle>
                  )}

                  {/* Transfer volume label badge */}
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x="-22"
                      y="-9"
                      width="44"
                      height="18"
                      rx="4"
                      fill="#06090f"
                      stroke={isMuleRoute ? '#e11d48' : '#334155'}
                      strokeWidth="1"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      fill={isMuleRoute ? '#fda4af' : '#94a3b8'}
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {formatAmount(edge.amount)}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Nodes Layer */}
            {filteredNodes.map((node) => {
              const pos = nodePositions[node.id];
              if (!pos) return null;

              const isBank = node.type === 'bank';
              const isMule = node.is_mule || node.risk_score > 75;
              const isSelected = selectedNodeId === node.id;
              const isHovered = hoveredNodeId === node.id;
              const isHighlight =
                connectedNodeIds === null || connectedNodeIds.has(node.id);

              return (
                <g
                  key={node.id}
                  id={`node-${node.id}`}
                  data-node="true"
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className="cursor-pointer transition-transform duration-100"
                  opacity={isHighlight ? 1 : 0.25}
                  onClick={(e) => handleNodeClick(node, e)}
                  onMouseDown={(e) => handleNodeMouseDown(node.id, e)}
                  onMouseEnter={() => setHoveredNodeId(node.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                >
                  {/* Node Background & Halo */}
                  {isBank ? (
                    // Bank Institutional Box
                    <g data-node="true">
                      {isSelected && (
                        <rect
                          x="-46"
                          y="-26"
                          width="92"
                          height="52"
                          rx="12"
                          fill="none"
                          stroke="#38bdf8"
                          strokeWidth="1.5"
                          strokeDasharray="4 2"
                          className="animate-pulse"
                          pointerEvents="none"
                        />
                      )}
                      <rect
                        x="-42"
                        y="-22"
                        width="84"
                        height="44"
                        rx="8"
                        fill="#0b1220"
                        stroke={isSelected ? '#38bdf8' : isMule ? '#f43f5e' : '#3b82f6'}
                        strokeWidth={isSelected ? '2.5' : '1.5'}
                        filter="drop-shadow(0 4px 6px rgba(0, 0, 0, 0.5))"
                      />
                      <Building2
                        x="-34"
                        y="-12"
                        width="16"
                        height="16"
                        stroke="#60a5fa"
                      />
                      <text
                        x="-14"
                        y="1"
                        fill="#f8fafc"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="sans-serif"
                      >
                        {node.bank.length > 10 ? node.bank.slice(0, 8) + '..' : node.bank}
                      </text>
                      <text
                        x="-14"
                        y="12"
                        fill="#64748b"
                        fontSize="8"
                        fontFamily="monospace"
                      >
                        SETTLEMENT
                      </text>
                    </g>
                  ) : (
                    // Account Circular Node
                    <g data-node="true">
                      {/* Animated Radar Pulse Ring on suspicious/mule nodes */}
                      {isMule && (
                        <circle
                          r="22"
                          fill="none"
                          stroke="#f43f5e"
                          strokeWidth="1.5"
                          className="animate-pulse-ring"
                          pointerEvents="none"
                        />
                      )}
                      {/* Concentric, steady selection halo - no runaway canvas-centered orbit */}
                      {isSelected && (
                        <>
                          <circle
                            r={isMule ? 29 : 25}
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="2"
                            strokeDasharray="4 3"
                            className="animate-pulse"
                            pointerEvents="none"
                          />
                          <circle
                            r={isMule ? 35 : 31}
                            fill="none"
                            stroke="#38bdf8"
                            strokeWidth="1"
                            strokeOpacity="0.4"
                            pointerEvents="none"
                          />
                        </>
                      )}
                      <circle
                        r={isMule ? 22 : 18}
                        fill={isMule ? '#1f131a' : '#0c1626'}
                        stroke={
                          isSelected
                            ? '#38bdf8'
                            : isMule
                            ? '#f43f5e'
                            : node.risk_score > 50
                            ? '#f59e0b'
                            : '#10b981'
                        }
                        strokeWidth={isSelected ? '3' : isMule ? '2.5' : '1.5'}
                      />
                      {/* Risk score indicator inside circle */}
                      <text
                        x="0"
                        y="4"
                        textAnchor="middle"
                        fill={isMule ? '#fda4af' : '#e2e8f0'}
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {node.risk_score}
                      </text>

                      {/* Label below */}
                      <rect
                        x="-48"
                        y="26"
                        width="96"
                        height="16"
                        rx="4"
                        fill="#04060a"
                        stroke="#1e293b"
                        strokeWidth="0.8"
                        opacity="0.9"
                      />
                      <text
                        x="0"
                        y="37"
                        textAnchor="middle"
                        fill={isMule ? '#f87171' : '#cbd5e1'}
                        fontSize="8.5"
                        fontFamily="monospace"
                        fontWeight={isMule ? 'bold' : 'normal'}
                      >
                        {node.label.length > 15 ? node.label.slice(0, 13) + '..' : node.label}
                      </text>

                      {/* Mule Warning Tag */}
                      {isMule && (
                        <g transform="translate(10, -18)">
                          <rect
                            x="-2"
                            y="-6"
                            width="28"
                            height="12"
                            rx="3"
                            fill="#881337"
                            stroke="#f43f5e"
                            strokeWidth="0.8"
                          />
                          <text
                            x="12"
                            y="3"
                            textAnchor="middle"
                            fill="#ffe4e6"
                            fontSize="7"
                            fontFamily="monospace"
                            fontWeight="bold"
                          >
                            MULE
                          </text>
                        </g>
                      )}
                    </g>
                  )}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Legend Overlay */}
        {showLegend && (
          <div className="absolute bottom-4 left-4 p-3.5 rounded-2xl bg-black/50 border border-white/10 backdrop-blur-2xl text-[11px] font-mono text-slate-300 pointer-events-auto shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] space-y-2 max-w-xs">
            <div className="flex items-center justify-between text-slate-400 font-bold uppercase text-[10px]">
              <span>Graph Legend</span>
              <button
                onClick={() => setShowLegend(false)}
                className="text-slate-400 hover:text-white p-0.5 cursor-pointer"
              >
                ×
              </button>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-rose-500/20 border border-rose-500" />
              <span>Coordinated Mule Account</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3.5 h-2.5 rounded bg-blue-950 border border-blue-500" />
              <span>Institutional Bank Rail</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-5 h-0.5 border-t-2 border-dashed border-rose-500" />
              <span>High-Risk Transfer Flow</span>
            </div>
          </div>
        )}

        {/* Floating Subtle Gesture Hint */}
        <div className="absolute bottom-4 right-4 hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/45 border border-white/10 backdrop-blur-xl text-[11px] font-mono text-slate-300 pointer-events-none">
          <span>Drag canvas to pan</span>
          <span className="text-white/20">•</span>
          <span>Scroll to zoom</span>
          <span className="text-white/20">•</span>
          <span>Click node to inspect</span>
        </div>

        {/* Selected Node Details Drawer Sliding in on right */}
        {activeSelectedNode && (
          <div className="absolute top-4 right-4 bottom-4 z-20 w-80 sm:w-96">
            <NodeDetails
              node={activeSelectedNode}
              onClose={() => setSelectedNodeId(null)}
              onFilterTransactions={onFilterTransactions}
              onToggleFreeze={(nodeId) => {
                // Toggle frozen status locally
                const target = data.nodes.find((n) => n.id === nodeId);
                if (target) {
                  target.status = target.status === 'frozen' ? 'flagged' : 'frozen';
                  setSelectedNodeId(null);
                  setTimeout(() => setSelectedNodeId(nodeId), 50);
                }
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
