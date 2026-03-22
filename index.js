// index.js
// Entry point for programmatic usage.
// Most users will use the CLI: npx create-olang-chatbot my-chatbot

'use strict';

const path = require('path');
const fs   = require('fs-extra');

/**
 * Programmatic API — use in your own scripts.
 *
 * const { createChatbot } = require('create-olang-chatbot');
 * await createChatbot({ name: 'my-chatbot', backend: 'python' });
 */
async function createChatbot({ name = 'my-chatbot', backend = 'python' } = {}) {
  const { execSync } = require('child_process');
  const targetDir    = path.resolve(process.cwd(), name);
  const templateDir  = path.join(__dirname, 'template');

  if (fs.existsSync(targetDir)) {
    throw new Error(`Directory "${name}" already exists.`);
  }

  fs.mkdirSync(targetDir, { recursive: true });

  // Copy template
  const dirs = ['kernel', 'ui', 'docs'];
  for (const dir of dirs) {
    const src = path.join(templateDir, dir);
    if (fs.existsSync(src)) fs.copySync(src, path.join(targetDir, dir));
  }

  // Copy correct api backend
  const apiSrc = backend === 'node'
    ? path.join(templateDir, 'api-node')
    : path.join(templateDir, 'api');
  if (fs.existsSync(apiSrc)) {
    fs.copySync(apiSrc, path.join(targetDir, 'api'));
  }

  // Copy root files
  for (const f of ['olang-chatbot.config.yml', 'README.md', '.gitignore']) {
    const src = path.join(templateDir, f);
    if (fs.existsSync(src)) fs.copySync(src, path.join(targetDir, f));
  }

  // .env
  const envSrc = path.join(templateDir, '.env.example');
  if (fs.existsSync(envSrc)) fs.copySync(envSrc, path.join(targetDir, '.env'));

  // package.json
  const pkg = {
    name,
    version: '1.0.0',
    description: 'O-Lang governed RAG chatbot',
    scripts: {
      start:          'concurrently --names "docs,kernel,api" --prefix-colors "blue,green,yellow" "npm run start:docs" "npm run start:kernel" "npm run start:api"',
      'start:docs':   'pip install olang-semantic-doc-search --quiet && olang-semantic-doc-search',
      'start:kernel': 'cd kernel && npm install --silent && node kernel-server.js',
      'start:api':    backend === 'node'
        ? 'cd api && npm install --silent && node api.js'
        : 'pip install fastapi uvicorn httpx python-dotenv --quiet && python api/api.py',
      ingest:         'node scripts/ingest.js',
      health:         'node -e "require(\'http\').get(\'http://localhost:3000/health\', r => { let d=\'\'; r.on(\'data\',c=>d+=c); r.on(\'end\',()=>console.log(JSON.parse(d))); })"',
      stop:           'npx kill-port 3000 4000 8080',
    },
    dependencies: { concurrently: '^8.2.0' },
    engines: { node: '>=18.0.0' },
  };

  fs.writeJsonSync(path.join(targetDir, 'package.json'), pkg, { spaces: 2 });

  // ingest script
  fs.mkdirSync(path.join(targetDir, 'scripts'), { recursive: true });
  fs.copySync(
    path.join(__dirname, 'template', 'scripts', 'ingest.js'),
    path.join(targetDir, 'scripts', 'ingest.js')
  );

  // Install
  execSync('npm install --silent', { cwd: targetDir, stdio: 'pipe' });

  return { targetDir, name, backend };
}

module.exports = { createChatbot };