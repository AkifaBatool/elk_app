import { useEffect, useState, useCallback } from 'react';
import ELK, { ElkNode, ElkExtendedEdge } from 'elkjs/lib/elk.bundled.js';
import { Plus, Trash2, GitFork, ArrowRight, ArrowDown, Sparkles, Share2 } from 'lucide-react';

const elk = new ELK();

interface NodeItem {
  id: string;
  label: string;
}

interface EdgeItem {
  id: string;
  source: string;
  target: string;
}

export default function App() {
  // Initial sample workflow so the canvas looks alive on first load
  const [nodes, setNodes] = useState<NodeItem[]>([
    { id: 'n1', label: 'Client Request' },
    { id: 'n2', label: 'API Gateway' },
    { id: 'n3', label: 'Auth Service' },
    { id: 'n4', label: 'Primary DB' },
  ]);

  const [edges, setEdges] = useState<EdgeItem[]>([
    { id: 'e1', source: 'n1', target: 'n2' },
    { id: 'e2', source: 'n2', target: 'n3' },
    { id: 'e3', source: 'n2', target: 'n4' },
  ]);

  // Form states
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [sourceNode, setSourceNode] = useState('n1');
  const [targetNode, setTargetNode] = useState('n2');
  const [direction, setDirection] = useState<'RIGHT' | 'DOWN'>('RIGHT');

  // Computed ELK graph
  const [layout, setLayout] = useState<ElkNode | null>(null);
  const [isComputing, setIsComputing] = useState(false);

  const computeGraph = useCallback(async () => {
    if (nodes.length === 0) {
      setLayout(null);
      return;
    }

    setIsComputing(true);
    try {
      const response = await fetch('/api/graph', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes, edges, direction }),
      });
      const elkInput: ElkNode = await response.json();
      const computed = await elk.layout(elkInput);
      setLayout(computed);
    } catch (err) {
      console.error('Layout calculation failed:', err);
    } finally {
      setIsComputing(false);
    }
  }, [nodes, edges, direction]);

  // Re-calculate layout whenever nodes, edges, or direction change
  useEffect(() => {
    computeGraph();
  }, [computeGraph]);

  // Keep dropdown selections valid when nodes change
  useEffect(() => {
    if (nodes.length > 0 && !nodes.find((n) => n.id === sourceNode)) {
      setSourceNode(nodes[0].id);
    }
    if (nodes.length > 1 && !nodes.find((n) => n.id === targetNode)) {
      setTargetNode(nodes[1].id);
    } else if (nodes.length === 1) {
      setTargetNode(nodes[0].id);
    }
  }, [nodes, sourceNode, targetNode]);

  const handleAddNode = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newNodeLabel.trim();
    if (!trimmed) return;

    const id = `n_${Date.now()}`;
    setNodes((prev) => [...prev, { id, label: trimmed }]);
    setNewNodeLabel('');
  };

  const handleDeleteNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    setEdges((prev) => prev.filter((e) => e.source !== id && e.target !== id));
  };

  const handleAddEdge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceNode || !targetNode || sourceNode === targetNode) return;

    // Prevent duplicate connections
    const exists = edges.some((edge) => edge.source === sourceNode && edge.target === targetNode);
    if (exists) return;

    const id = `e_${Date.now()}`;
    setEdges((prev) => [...prev, { id, source: sourceNode, target: targetNode }]);
  };

  const handleDeleteEdge = (id: string) => {
    setEdges((prev) => prev.filter((e) => e.id !== id));
  };

  const getNodeLabel = (id: string) => nodes.find((n) => n.id === id)?.label || id;

  return (
    <div className="relative flex h-screen w-screen overflow-hidden bg-[#060913] text-slate-100 selection:bg-indigo-500/30">
      {/* Ambient SaaS Glow Orbs */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-indigo-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-cyan-500/15 blur-[130px]" />

      {/* LEFT GLASSMORPHISM SIDEBAR */}
      <aside className="z-10 flex w-96 flex-col border-r border-white/10 bg-white/[0.03] backdrop-blur-2xl">
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 shadow-lg shadow-indigo-500/25">
              <GitFork className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-white">NexusFlow</h1>
              <p className="text-xs text-slate-400">ELK Auto-Layout Engine</p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
            Live
          </span>
        </div>

        {/* Controls Scroll Area */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* 1. Add Node Section */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 shadow-inner">
            <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
              1. Create Node
            </label>
            <form onSubmit={handleAddNode} className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. Redis Cache"
                value={newNodeLabel}
                onChange={(e) => setNewNodeLabel(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-950/60 px-3.5 py-2 text-sm text-white placeholder-slate-500 outline-none transition focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
              />
              <button
                type="submit"
                className="flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-3.5 py-2 text-sm font-medium text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>
          </div>

          {/* 2. Connect Nodes Section */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <label className="mb-2.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Share2 className="h-3.5 w-3.5 text-cyan-400" />
              2. Connect Nodes
            </label>
            <form onSubmit={handleAddEdge} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="mb-1 block text-[11px] text-slate-400">From</span>
                  <select
                    value={sourceNode}
                    onChange={(e) => setSourceNode(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-2.5 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500/60"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="mb-1 block text-[11px] text-slate-400">To</span>
                  <select
                    value={targetNode}
                    onChange={(e) => setTargetNode(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-950/80 px-2.5 py-2 text-xs text-slate-200 outline-none focus:border-cyan-500/60"
                  >
                    {nodes.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={nodes.length < 2 || sourceNode === targetNode}
                className="w-full rounded-xl border border-cyan-500/30 bg-cyan-500/10 py-2 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/20 disabled:cursor-not-allowed disabled:opacity-40"
              >
                + Link Connection
              </button>
            </form>
          </div>

          {/* 3. Active Nodes List */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Nodes ({nodes.length})
              </span>
            </div>
            <div className="space-y-1.5">
              {nodes.map((node) => (
                <div
                  key={node.id}
                  className="group flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2 text-sm transition hover:border-white/15 hover:bg-white/[0.05]"
                >
                  <span className="truncate font-medium text-slate-200">{node.label}</span>
                  <button
                    onClick={() => handleDeleteNode(node.id)}
                    className="text-slate-500 opacity-0 transition hover:text-rose-400 group-hover:opacity-100"
                    title="Delete node"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

                    {/* 4. Active Connections List */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                Connections ({edges.length})
              </span>
            </div>

            {edges.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/10 py-4 text-center text-xs text-slate-500">
                No edges linked yet.
              </p>
            ) : (
              <div className="space-y-1.5">
                {edges.map((edge) => {
                  const sourceName =
                    nodes.find((n) => n.id === edge.source)?.label || edge.source;
                  const targetName =
                    nodes.find((n) => n.id === edge.target)?.label || edge.target;

                  return (
                    <div
                      key={edge.id}
                      className="group flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2 text-xs transition hover:border-white/10 hover:bg-white/[0.04]"
                    >
                      <div className="flex items-center gap-2 truncate text-slate-300">
                        <span className="truncate font-medium text-indigo-300">
                          {sourceName}
                        </span>
                        <span className="text-slate-600">→</span>
                        <span className="truncate font-medium text-cyan-300">
                          {targetName}
                        </span>
                      </div>
                      <button
                        onClick={() => handleRemoveEdge(edge.id)}
                        title="Remove connection"
                        className="ml-2 rounded p-1 text-slate-500 opacity-0 transition hover:bg-rose-500/10 hover:text-rose-400 group-hover:opacity-100"
                      >
                        ✕
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer Quick-Clear Action */}
        <div className="border-t border-white/10 p-4">
          <button
            onClick={() => {
              setNodes([]);
              setEdges([]);
            }}
            className="w-full rounded-xl border border-white/10 bg-white/[0.03] py-2 text-xs font-medium text-slate-400 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-300"
          >
            Clear Canvas
          </button>
        </div>
      </aside>

      {/* RIGHT CANVAS: Glassmorphic ELK.js Graph Viewport */}
      <main className="relative flex flex-1 flex-col overflow-hidden">
        {/* Top Floating Glass Bar */}
        <header className="pointer-events-none absolute top-4 right-4 left-4 z-10 flex items-center justify-between">
          <div className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900/60 px-4 py-2 backdrop-blur-xl">
            <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span className="text-xs font-medium text-slate-300">
              Live ELK Auto-Layout
            </span>
            <span className="text-slate-700">|</span>
            <span className="text-xs text-slate-400">
              {nodes.length} Nodes · {edges.length} Edges
            </span>
          </div>
        </header>

        {/* Scrollable Graph Canvas */}
        <div className="flex flex-1 items-center justify-center overflow-auto p-12">
          {nodes.length === 0 ? (
            <div className="rounded-3xl border border-white/10 bg-white/[0.02] px-10 py-12 text-center backdrop-blur-xl">
              <p className="text-sm font-medium text-slate-300">Your canvas is empty</p>
              <p className="mt-1 text-xs text-slate-500">
                Add nodes in the left panel to generate your architecture diagram.
              </p>
            </div>
          ) : (
            layout && (
              <div className="rounded-3xl border border-white/10 bg-slate-900/40 p-8 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-300">
                <svg
                  width={Math.max((layout.width || 400) + 40, 400)}
                  height={Math.max((layout.height || 300) + 40, 300)}
                  className="overflow-visible"
                >
                  <defs>
                    {/* Glowing Gradient for Edges */}
                    <linearGradient id="edgeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.9" />
                    </linearGradient>

                    {/* Arrowhead Marker */}
                    <marker
                      id="arrowhead"
                      markerWidth="8"
                      markerHeight="8"
                      refX="7"
                      refY="4"
                      orient="auto"
                    >
                      <path d="M 0 1 L 7 4 L 0 7 z" fill="#06b6d4" />
                    </marker>

                    {/* Subtle Node Glow Filter */}
                    <filter id="nodeGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow
                        dx="0"
                        dy="6"
                        stdDeviation="8"
                        floodColor="#4f46e5"
                        floodOpacity="0.25"
                      />
                    </filter>
                  </defs>

                  <g transform="translate(20, 20)">
                    {/* Render Edges */}
                    {layout.edges?.map((edge: ElkExtendedEdge) => {
                      const section = edge.sections?.[0];
                      if (!section) return null;

                      const points = [
                        section.startPoint,
                        ...(section.bendPoints || []),
                        section.endPoint,
                      ]
                        .map((p) => `${p.x},${p.y}`)
                        .join(' ');

                      return (
                        <polyline
                          key={edge.id}
                          points={points}
                          fill="none"
                          stroke="url(#edgeGradient)"
                          strokeWidth={2.25}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          markerEnd="url(#arrowhead)"
                          className="transition-all duration-300"
                        />
                      );
                    })}

                    {/* Render Glassmorphic Nodes */}
                    {layout.children?.map((node) => (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                        filter="url(#nodeGlow)"
                        className="transition-transform duration-300"
                      >
                        {/* Outer Glass Card */}
                        <rect
                          width={node.width}
                          height={node.height}
                          rx={14}
                          fill="rgba(15, 23, 42, 0.85)"
                          stroke="rgba(129, 140, 248, 0.45)"
                          strokeWidth={1.5}
                        />
                        {/* Top Accent Highlight Bar */}
                        <rect
                          x={12}
                          y={0}
                          width={(node.width || 140) - 24}
                          height={2}
                          rx={1}
                          fill="url(#edgeGradient)"
                        />
                        {/* Node Label */}
                        <text
                          x={(node.width || 0) / 2}
                          y={(node.height || 0) / 2 + 1}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="fill-slate-100 text-xs font-semibold tracking-wide"
                        >
                          {node.labels?.[0]?.text || node.id}
                        </text>
                      </g>
                    ))}
                  </g>
                </svg>
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}

