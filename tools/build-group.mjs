// What Cloudflare runs for every branch (npm run build:group). One branch holds a site of its own, the sunrise film
// in world/. Every other branch, main included, builds exactly what it did before.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const FILM = 'claude/project-thread-ggdvvr', root = fileURLToPath(new URL('..', import.meta.url));
const run = (...a) => { const r = spawnSync(a[0], a.slice(1), { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' }); if (r.status) process.exit(r.status); };
if (process.env.CF_PAGES_BRANCH === FILM) {
  run('npm', 'ci', '--prefix', 'world', '--no-audit', '--no-fund');
  run('npm', 'run', 'build', '--prefix', 'world', '--', '--outDir', '../dist-group', '--emptyOutDir');
} else run('npx', 'vite', 'build', '--mode', 'group');
