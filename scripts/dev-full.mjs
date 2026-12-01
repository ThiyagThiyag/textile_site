import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

let shuttingDown = false;
const children = [];

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exit(exitCode);
}

function launchNode(label, entryPath, cwd) {
  const child = spawn(process.execPath, [entryPath], {
    cwd,
    stdio: 'inherit',
  });

  child.on('exit', (code) => {
    if (!shuttingDown) {
      if (code && code !== 0) {
        console.error(`[${label}] exited with code ${code}`);
      }
      shutdown(code || 0);
    }
  });

  children.push(child);
  return child;
}

console.log('Starting Maison Valençon Backend (Express + MongoDB) & Frontend (Vite)...');

launchNode('API', path.join(rootDir, 'server', 'src', 'server.js'), path.join(rootDir, 'server'));
launchNode('WEB', path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js'), rootDir);

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
