import { useEffect, useState } from 'react';
import ELK, { ElkNode, ElkExtendedEdge } from 'elkjs/lib/elk.bundled.js';

const elk = new ELK();

export default function App() {
  const [layout, setLayout] = useState<ElkNode | null>(null);

  useEffect(() => {
    async function fetchAndLayoutGraph() {
      const response = await fetch('/api/graph');
      const rawGraph: ElkNode = await response.json();
      
      // Calculate X/Y coordinates for nodes and edges
      const computedGraph = await elk.layout(rawGraph);
      setLayout(computedGraph);
    }

    fetchAndLayoutGraph();
  }, []);

  if (!layout) return <div className="p-8 text-slate-600">Calculating graph layout...</div>;

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-800">ELK.js + React + Node Graph</h1>
      
      <div className="overflow-auto rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <svg width={layout.width || 600} height={layout.height || 300}>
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
                stroke="#94a3b8"
                strokeWidth={2}
              />
            );
          })}

          {/* Render Nodes */}
          {layout.children?.map((node) => (
            <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
              <rect
                width={node.width}
                height={node.height}
                rx={8}
                className="fill-indigo-600 shadow"
              />
              <text
                x={(node.width || 0) / 2}
                y={(node.height || 0) / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-white text-sm font-medium"
              >
                {node.labels?.[0]?.text || node.id}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
