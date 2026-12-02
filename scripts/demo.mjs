import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { appendFile, readFile, writeFile } from 'node:fs/promises';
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
const output = resolve(values.output);
const variants = [values.case === 'same' ? 'fixed' : 'baseline',
  values.case === 'unavailable' ? 'unavailable' : 'fixed'];
const servers = [];
try {
  for (const variant of variants) servers.push(await serve(dist, variant));
  const [before, after] = servers.map(server => 'http://127.0.0.1:' + server.address().port);
  const child = spawn(process.execPath, [
    join(root, 'node_modules/bug-to-test-cli/bin/bug-to-test.mjs'), 'verify',
    '--test', join(root, 'test/jump.spec.ts'), '--before', before, '--after', after,
    '--out-dir', output
  ], { stdio: 'inherit' });
  const [code] = await once(child, 'exit');
  process.exitCode = code ?? 2;
  const json = join(output, 'report.json');
  let report;
  try {
    report = JSON.parse(await readFile(json, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (report) {
    const rerun = 'npm run demo -- --case ' + values.case + ' --output another-proof';
    const source = await readFile(join(dist, 'game.js'));
    const sourceSha256 = createHash('sha256').update(source).digest('hex');
    report.demo = { beforeVariant: variants[0], afterVariant: variants[1], sourceSha256, rerun };
    await writeFile(json, JSON.stringify(report, null, 2) + '\n');
    await appendFile(join(output, 'report.md'), '\n## Reproduce this demo\n\n'
      + 'Fixture cases: `' + variants[0] + '` → `' + variants[1] + '`\n\n'
      + 'Game source SHA-256: `' + sourceSha256 + '`\n\n'
      + 'From the repository after installing dependencies and Chromium:\n\n    ' + rerun + '\n');
  }
} finally {
  await Promise.all(servers.map(server => new Promise((res, rej) => server.close(error => error ? rej(error) : res()))));
}
