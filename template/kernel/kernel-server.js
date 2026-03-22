// kernel-server.js
// Minimal O-Lang kernel server for RAG chatbot
// Run with: node kernel-server.js

require('dotenv').config();
const express = require('express');
const { execute, parse } = require('@o-lang/olang');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

// ── Load resolvers (swap these for your use case) ───────────────────────────
const resolvers = {
  // Core resolvers for RAG chatbot
  'memory-sqlite':     require('@o-lang/memory-sqlite'),
  'intent-classifier': require('@o-lang/intent-classifier'),
  'llm-groq':          require('@o-lang/llm-groq'),
  // Add more as needed:
  // 'vector-search': require('@o-lang/vector-search'),
};

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    kernel: 'olang', 
    version: require('./package.json').version,
    resolvers: Object.keys(resolvers)
  });
});

// ── Execute workflow ─────────────────────────────────────────────────────────
app.post('/run', async (req, res) => {
  const { workflow_path, inputs = {}, chain = [], verbose = false } = req.body;
  
  if (!workflow_path) {
    return res.status(400).json({ error: 'workflow_path is required' });
  }

  try {
    // 1. Parse workflow
    const wfPath = path.isAbsolute(workflow_path) 
      ? workflow_path 
      : path.join(__dirname, workflow_path);
    const wf = parse(fs.readFileSync(wfPath, 'utf8'));
    
    // 2. Build resolver chain: use provided list, or default to all loaded
    const resolverChain = chain.length > 0 
      ? chain.map(name => resolvers[name]).filter(Boolean)
      : Object.values(resolvers);
    
    // 3. Execute with governance context
    const result = await execute(wf, inputs, { _chain: resolverChain }, verbose);
    
    res.json({ success: true, result });
  } catch (err) {
    console.error('[O-Lang kernel error]', err.message);
    res.status(500).json({ 
      error: err.message,
      hint: err.message.includes('SAFETY') 
        ? 'Check workflow allowlist and input validation' 
        : 'See kernel logs for details'
    });
  }
});

// ── Start server ─────────────────────────────────────────────────────────────
const PORT = process.env.KERNEL_PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ O-Lang kernel ready → http://localhost:${PORT}`);
  console.log(`   Workflows: ${Object.keys(resolvers).join(', ')}`);
});