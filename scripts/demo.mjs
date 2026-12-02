import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath } from 'node:url';
import { build } from './build.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const routes = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/game.js': ['game.js', 'application/javascript; charset=utf-8'],
  '/vendor/phaser.js': ['vendor/phaser.js', 'application/javascript; charset=utf-8'],
};

async function serve(dist, variant) {
  const server = createServer(async (request, response) => {
    const route = routes[new URL(request.url, 'http://127.0.0.1').pathname];
    if (!route) {
      response.writeHead(404).end();
      return;
    }
    if (variant === 'unavailable' && route[0] === 'index.html') {
      response.writeHead(503).end();
      return;
    }
    try {
      const [file, type] = route;
      let contents = await readFile(join(dist, file));
      if (file === 'index.html') contents = contents.toString().replace('data-build="fixed"', 'data-build="' + variant + '"');
      response.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(contents);
    } catch {
      response.writeHead(500).end();
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server;
}

const { values } = parseArgs({ options: {
  output: { type: 'string', default: 'proof' },
  case: { type: 'string', default: 'regression' },
} });
if (!['regression', 'same', 'unavailable'].includes(values.case)) throw new Error('Unknown demo case.');
const dist = await build();
const servers = [];
try {
  servers.push(await serve(dist, values.case === 'same' ? 'fixed' : 'baseline'));
  servers.push(await serve(dist, values.case === 'unavailable' ? 'unavailable' : 'fixed'));
  const [before, after] = servers.map(server => 'http://127.0.0.1:' + server.address().port);
  const child = spawn(process.execPath, [
    join(root, 'node_modules/bug-to-test-cli/bin/bug-to-test.mjs'), 'verify',
    '--test', join(root, 'test/jump.spec.ts'), '--before', before, '--after', after,
    '--out-dir', resolve(values.output)
  ], { stdio: 'inherit' });
  const [code] = await once(child, 'exit');
  process.exitCode = code ?? 2;
} finally {
  await Promise.all(servers.map(server => new Promise((res, rej) => server.close(error => error ? rej(error) : res()))));
}
