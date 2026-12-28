import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicPlayerDir = path.resolve(__dirname, '../buzzer-server/public-player');
const inputCss = path.join(publicPlayerDir, 'player.css');
const outputCss = path.join(publicPlayerDir, 'player.built.css');

const result = await build({
  configFile: false,
  root: publicPlayerDir,
  publicDir: false,
  logLevel: 'silent',
  plugins: [tailwindcss()],
  build: {
    write: false,
    cssMinify: true,
    rollupOptions: {
      input: inputCss,
    },
  },
});

const outputs = Array.isArray(result) ? result : [result];
const cssAsset = outputs
  .flatMap((o) => ('output' in o ? o.output : []))
  .find((item) => item.type === 'asset' && item.fileName.endsWith('.css'));

if (!cssAsset || cssAsset.type !== 'asset') {
  throw new Error('Failed to generate buzzer player CSS asset.');
}

const css = typeof cssAsset.source === 'string'
  ? cssAsset.source
  : Buffer.from(cssAsset.source).toString('utf8');

fs.writeFileSync(outputCss, css, 'utf8');
console.log(`Built ${path.relative(process.cwd(), outputCss)} (${Buffer.byteLength(css, 'utf8')} bytes)`);
