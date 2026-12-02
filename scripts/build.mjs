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
  return dist;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await build();
