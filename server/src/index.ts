import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

interface UserNode {
  id: string;
  label: string;
}

interface UserEdge {
  id: string;
  source: string;
  target: string;
}

app.post('/api/graph', (req, res) => {
  const { nodes, edges, direction = 'RIGHT', algorithm = 'layered' } = req.body as {
    nodes: UserNode[];
    edges: UserEdge[];
    direction?: string;
    algorithm?: string;
  };

  if (!nodes || !Array.isArray(nodes)) {
    return res.status(400).json({ error: 'Invalid nodes array' });
  }

  // Format user data into ELK.js JSON structure
  const elkGraph = {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': algorithm,
      'elk.direction': direction,
      'elk.spacing.nodeNode': '40',
      'elk.layered.spacing.nodeNodeBetweenLayers': '80',
    },
    children: nodes.map((node) => ({
      id: node.id,
      // Dynamic width based on label length so text never overflows
      width: Math.max(140, node.label.length * 10 + 40),
      height: 54,
      labels: [{ text: node.label }],
    })),
    edges: (edges || []).map((edge) => ({
      id: edge.id,
      sources: [edge.source],
      targets: [edge.target],
    })),
  };

  res.json(elkGraph);
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
