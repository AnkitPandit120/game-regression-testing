import { cp, mkdir, copyFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
export async function build() {
  const dist = join(root, 'dist');
  await cp(join(root, 'demo'), dist, { recursive: true });
  await mkdir(join(dist, 'vendor'), { recursive: true });
  await copyFile(join(root, 'node_modules/phaser/dist/phaser.js'), join(dist, 'vendor/phaser.js'));
  await copyFile(join(root, 'node_modules/phaser/LICENSE.md'), join(dist, 'vendor/PHASER-LICENSE.md'));
  await writeFile(join(dist, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://ankitpandit120.github.io/game-regression-testing/sitemap.xml\n');
  await writeFile(join(dist, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://ankitpandit120.github.io/game-regression-testing/</loc></url></urlset>\n');
  await writeFile(join(dist, 'llms.txt'), [
    '# Game Regression Testing',
    '',
    '> An open-source Agent Skill for reproducing game bugs and verifying fixes with repeatable gameplay inputs and before-and-after reports.',
    '',
    '- [Skill and source](https://github.com/AnkitPandit120/game-regression-testing)',
    '- [Install through Skills.sh](https://skills.sh/ankitpandit120/game-regression-testing/game-regression-testing)',
    '- [Playable Phaser demo](https://ankitpandit120.github.io/game-regression-testing/)',
    '- [Verified demo and downloadable evidence](https://github.com/AnkitPandit120/game-regression-testing/releases/tag/v0.1.0)',
    '- [Walkthrough on DEV](https://dev.to/techsfc/playtest-a-phaser-regression-with-the-same-inputs-on-two-builds-3i6m)',
    '',
    'Runtime coverage: Phaser and Chromium. Native engines can use a project-specific test harness.',
    ''
  ].join('\n'));
  return dist;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await build();
