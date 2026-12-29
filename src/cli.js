#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { render } from './site.js';

const files = process.argv.slice(2);
if (!files.length) {
  console.error('Use: node src/cli.js examples/bakery.json');
  process.exit(2);
}
for (const file of files) {
  try {
    const folder = join('dist', basename(file, '.json'));
    const html = render(JSON.parse(readFileSync(file, 'utf8')));
    mkdirSync(folder, { recursive: true });
    writeFileSync(join(folder, 'index.html'), html);
    console.log(`${join(folder, 'index.html')}  ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
  } catch (error) {
    console.error(`${file}: ${error.message}`);
    process.exitCode = 1;
  }
}
