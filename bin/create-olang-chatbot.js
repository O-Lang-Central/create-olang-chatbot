#!/usr/bin/env node
// bin/create-olang-chatbot.js
// O-Lang Chatbot scaffolding CLI
//
// Usage:
//   npx create-olang-chatbot my-chatbot
//   npx create-olang-chatbot my-chatbot --node   ← Node.js backend
//   npx create-olang-chatbot my-chatbot --python ← Python backend (default)

'use strict';

const fs      = require('fs-extra');
const path    = require('path');
const { execSync } = require('child_process');

// ── Colours (no external dep version) ────────────────────────────────────────
const c = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  green:  '\x1b[32m',
  blue:   '\x1b[34m',
  cyan:   '\x1b[36m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
  gray:   '\x1b[90m',
};

const log = {
  info:    (m) => console.log(`${c.blue}ℹ${c.reset}  ${m}`),
  success: (m) => console.log(`${c.green}✅${c.reset} ${m}`),
  warn:    (m) => console.log(`${c.yellow}⚠️${c.reset}  ${m}`),
  error:   (m) => console.log(`${c.red}❌${c.reset} ${m}`),
  step:    (m) => console.log(`${c.cyan}→${c.reset}  ${m}`),
  dim:     (m) => console.log(`${c.gray}   ${m}${c.reset}`),
};

// ── Parse args ────────────────────────────────────────────────────────────────
const args       = process.argv.slice(2);
const projectName = args.find(a => !a.startsWith('--')) || 'my-chatbot';
const useNode     = args.includes('--node');
const backend     = useNode ? 'node' : 'python';

// ── Paths ─────────────────────────────────────────────────────────────────────
const targetDir  = path.resolve(process.cwd(), projectName);
const templateDir = path.join(__dirname, '..', 'template');

// ── Banner ────────────────────────────────────────────────────────────────────
console.log(`
${c.bold}${c.blue}
   ██████╗       ██╗      █████╗ ███╗   ██╗ ██████╗
  ██╔═══██╗      ██║     ██╔══██╗████╗  ██║██╔════╝
  ██║   ██║█████╗██║     ███████║██╔██╗ ██║██║  ███╗
  ██║   ██║╚════╝██║     ██╔══██║██║╚██╗██║██║   ██║
  ╚██████╔╝      ███████╗██║  ██║██║ ╚████║╚██████╔╝
   ╚═════╝       ╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝
${c.reset}${c.gray}  Governed · Auditable · Grounded${c.reset}
`);

console.log(`${c.bold}Creating O-Lang chatbot:${c.reset} ${c.cyan}${projectName}${c.reset}`);
console.log(`${c.gray}Backend: ${backend} | O-Lang kernel: Node.js${c.reset}\n`);

// ── Check prerequisites ───────────────────────────────────────────────────────
function checkPrerequisites() {
  log.step('Checking prerequisites...');

  // Node.js
  try {
    const nodeVersion = execSync('node --version', { stdio: 'pipe' }).toString().trim();
    const major = parseInt(nodeVersion.replace('v', '').split('.')[0]);
    if (major < 18) {
      log.error(`Node.js 18+ required. Found: ${nodeVersion}`);
      process.exit(1);
    }
    log.dim(`Node.js ${nodeVersion} ✓`);
  } catch {
    log.error('Node.js not found. Install from https://nodejs.org');
    process.exit(1);
  }

  // Python
  try {
    const pyVersion = execSync('python --version 2>&1 || python3 --version 2>&1', {
      stdio: 'pipe', shell: true
    }).toString().trim();
    log.dim(`${pyVersion} ✓`);
  } catch {
    log.warn('Python not found. Required for doc-search and api.');
    log.warn('Install from https://python.org');
  }

  log.success('Prerequisites OK\n');
}

// ── Create project ────────────────────────────────────────────────────────────
function createProject() {
  log.step(`Creating project in ${c.cyan}${targetDir}${c.reset}...`);

  if (fs.existsSync(targetDir)) {
    log.error(`Directory "${projectName}" already exists.`);
    log.dim('Choose a different name or delete the existing directory.');
    process.exit(1);
  }

  fs.mkdirSync(targetDir, { recursive: true });
  log.success(`Directory created\n`);
}

// ── Copy template ─────────────────────────────────────────────────────────────
function copyTemplate() {
  log.step('Copying template files...');

  // Copy common files
  const commonDirs = ['kernel', 'ui', 'docs'];
  for (const dir of commonDirs) {
    const src  = path.join(templateDir, dir);
    const dest = path.join(targetDir, dir);
    if (fs.existsSync(src)) {
      fs.copySync(src, dest);
      log.dim(`${dir}/ copied`);
    }
  }

  // Copy backend-specific api folder
  const apiSrc = useNode
    ? path.join(templateDir, 'api-node')
    : path.join(templateDir, 'api');
  const apiDest = path.join(targetDir, 'api');
  if (fs.existsSync(apiSrc)) {
    fs.copySync(apiSrc, apiDest);
    log.dim(`api/ copied (${backend})`);
  }

  // Copy root files
  const rootFiles = [
    'olang-chatbot.config.yml',
    'README.md',
    '.gitignore',
  ];
  for (const file of rootFiles) {
    const src  = path.join(templateDir, file);
    const dest = path.join(targetDir, file);
    if (fs.existsSync(src)) {
      fs.copySync(src, dest);
      log.dim(`${file} copied`);
    }
  }

  // Copy .env.example as .env
  const envSrc  = path.join(templateDir, '.env.example');
  const envDest = path.join(targetDir, '.env');
  if (fs.existsSync(envSrc)) {
    fs.copySync(envSrc, envDest);
    log.dim('.env created from template');
  }

  log.success('Template files copied\n');
}

// ── Write root package.json ───────────────────────────────────────────────────
function writePackageJson() {
  log.step('Writing package.json...');

  const apiCommand = useNode
    ? 'cd api && npm install --silent && node api.js'
    : 'pip install fastapi uvicorn httpx python-dotenv --quiet && python api/api.py';

  const pkg = {
    name:        projectName,
    version:     '1.0.0',
    description: 'O-Lang governed RAG chatbot',
    scripts: {
      start:      'concurrently --names "docs,kernel,api" --prefix-colors "blue,green,yellow" "npm run start:docs" "npm run start:kernel" "npm run start:api"',
      'start:docs':   'pip install olang-semantic-doc-search --quiet && olang-semantic-doc-search',
      'start:kernel': 'cd kernel && npm install --silent && node kernel-server.js',
      'start:api':    apiCommand,
      ingest:     'node scripts/ingest.js',
    },
    dependencies: {
      concurrently: '^8.2.0',
    },
  };

  fs.writeJsonSync(
    path.join(targetDir, 'package.json'),
    pkg,
    { spaces: 2 }
  );

  log.success('package.json written\n');
}

// ── Write ingest script ───────────────────────────────────────────────────────
function writeIngestScript() {
  log.step('Writing ingest script...');

  fs.mkdirSync(path.join(targetDir, 'scripts'), { recursive: true });

  const script = `#!/usr/bin/env node
// scripts/ingest.js
// Manually trigger document ingestion.
// Run: npm run ingest

const http = require('http');

const data = JSON.stringify({ doc_root: './docs' });

const options = {
  hostname: 'localhost',
  port:     3000,
  path:     '/ingest',
  method:   'POST',
  headers:  {
    'Content-Type':   'application/json',
    'Content-Length': Buffer.byteLength(data),
  },
};

console.log('Ingesting documents from ./docs...');

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    try {
      const result = JSON.parse(body);
      if (result.success) {
        console.log('✅', result.message);
      } else {
        console.log('⚠️', result.error || 'Unknown error');
      }
    } catch {
      console.log('Response:', body);
    }
  });
});

req.on('error', (e) => {
  console.error('❌ Could not reach API:', e.message);
  console.error('   Make sure the chatbot is running: npm start');
});

req.write(data);
req.end();
`;

  fs.writeFileSync(
    path.join(targetDir, 'scripts', 'ingest.js'),
    script,
    'utf8'
  );

  log.success('Ingest script written\n');
}

// ── Install root dependencies ─────────────────────────────────────────────────
function installDependencies() {
  log.step('Installing dependencies...');

  try {
    execSync('npm install --silent', {
      cwd:   targetDir,
      stdio: 'pipe',
    });
    log.success('Dependencies installed\n');
  } catch (err) {
    log.warn('npm install failed — run it manually inside the project folder');
  }
}

// ── Print success message ─────────────────────────────────────────────────────
function printSuccess() {
  console.log(`
${c.green}${c.bold}✅ Your O-Lang chatbot is ready!${c.reset}

${c.bold}Next steps:${c.reset}

  ${c.cyan}1.${c.reset} Add your API key:
     ${c.gray}cd ${projectName}${c.reset}
     ${c.gray}# Edit .env and set GROQ_API_KEY=your_key${c.reset}

  ${c.cyan}2.${c.reset} Add your documents:
     ${c.gray}cp your-docs/*.txt ${projectName}/docs/${c.reset}

  ${c.cyan}3.${c.reset} Start the chatbot:
     ${c.gray}cd ${projectName} && npm start${c.reset}

  ${c.cyan}4.${c.reset} Open in browser:
     ${c.gray}http://localhost:3000${c.reset}

${c.bold}Embed on any website:${c.reset}
  ${c.gray}<script src="http://localhost:3000/embed.js"
          data-name="My Assistant"
          data-color="#003366">
  </script>${c.reset}

${c.bold}Re-index documents:${c.reset}
  ${c.gray}npm run ingest${c.reset}

${c.gray}────────────────────────────────────────────${c.reset}
${c.gray}Docs:    https://olang.cloud/docs${c.reset}
${c.gray}Issues:  https://github.com/o-lang${c.reset}
${c.gray}Email:   info@olang.cloud${c.reset}
`);
}

// ── Run ───────────────────────────────────────────────────────────────────────
async function main() {
  checkPrerequisites();
  createProject();
  copyTemplate();
  writePackageJson();
  writeIngestScript();
  installDependencies();
  printSuccess();
}

main().catch(err => {
  log.error(`Unexpected error: ${err.message}`);
  process.exit(1);
});