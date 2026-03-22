// api.js — Express backend for doc search + health checks
require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'olang-api-node', version: '1.0.0' });
});

app.post('/ingest', (req, res) => {
  const { doc_root = './docs' } = req.body;
  // Placeholder: integrate with vector search
  res.json({
    success: true,
    message: `Ingested documents from ${doc_root}`,
    count: 0
  });
});

app.post('/search', (req, res) => {
  const { query, limit = 5 } = req.body;
  // Placeholder: simulated results
  res.json({
    results: Array(limit).fill(null).map((_, i) => ({
      text: `Result ${i+1} for: ${query}`,
      score: 0.95 - (i * 0.05)
    }))
  });
});

const PORT = process.env.API_PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ O-Lang API (Node) → http://localhost:${PORT}`);
});