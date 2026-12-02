import { execFile } from 'node:child_process';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';

const execute = promisify(execFile);
for (const [scenario, expectedCode, verdict] of [
  ['regression', 0, 'Regression verified'],
  ['same', 1, 'Regression not verified'],
  ['unavailable', 2, 'Unable to verify'],
]) {
  test('reports ' + scenario, { timeout: 45000 }, async () => {
    const temp = await mkdtemp(join(tmpdir(), 'game-regression-test-'));
    try {
      const output = join(temp, 'proof');
      let code = 0;
      try {
        await execute(process.execPath, ['scripts/demo.mjs', '--case', scenario, '--output', output]);
      } catch (error) {
        code = error.code;
      }
      assert.equal(code, expectedCode);
      const report = JSON.parse(await readFile(join(output, 'report.json'), 'utf8'));
      assert.equal(report.verdict, verdict);
      assert.match(report.demo.sourceSha256, /^[a-f0-9]{64}$/);
      assert.ok(report.demo.rerun.includes('--case ' + scenario));
      assert.match(report.testSha256, /^[a-f0-9]{64}$/);
      if (scenario === 'regression') {
        assert.equal(JSON.parse(report.runs.before.detail).actualAcceptedJumps, 2);
        assert.equal(JSON.parse(report.runs.after.detail).actualAcceptedJumps, 1);
        for (const side of ['before', 'after']) assert.ok((await stat(join(output, side + '.png'))).size > 1000);
      }
    } finally {
      await rm(temp, { recursive: true, force: true });
    }
  });
}
