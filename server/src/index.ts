import express from 'express';
import cors from 'cors';


const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.get('/api/graph', (_req, res) => {
  res.json({
    id: 'root',
    layoutOptions: { 'elk.algorithm': 'layered', 'elk.direction': 'RIGHT' },
    children: [
      { id: 'n1', width: 120, height: 50, labels: [{ text: 'Start Node' }] },
      { id: 'n2', width: 120, height: 50, labels: [{ text: 'Process A' }] },
      { id: 'n3', width: 120, height: 50, labels: [{ text: 'End Node' }] },
    ],
    edges: [
      { id: 'e1', sources: ['n1'], targets: ['n2'] },
      { id: 'e2', sources: ['n2'], targets: ['n3'] },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
