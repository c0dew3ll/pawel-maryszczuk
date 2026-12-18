#!/usr/bin/env node
import { cpSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'public');
const target = process.argv[2];

if (!target) {
  console.error('Użycie: node scripts/sync-pages.mjs <katalog-lokalnego-klonu-c0dew3ll.github.io>');
  process.exit(1);
}

const targetDir = resolve(target);
if (!existsSync(join(targetDir, '.git'))) {
  console.error('Cel musi być klonem repozytorium c0dew3ll.github.io');
  process.exit(1);
}

const remote = execFileSync('git', ['-C', targetDir, 'remote', 'get-url', 'origin'], { encoding: 'utf8' }).trim();
if (!remote.includes('c0dew3ll.github.io')) {
  console.error('To repozytorium nie wygląda na c0dew3ll.github.io: ' + remote);
  process.exit(1);
}

for (const entry of readdirSync(targetDir)) {
  if (entry === '.git' || entry === '.gitignore') continue;
  rmSync(join(targetDir, entry), { recursive: true, force: true });
}
cpSync(source, targetDir, { recursive: true });
console.log('Zsynchronizowano public/ → ' + targetDir);
console.log('Dalej: git -C "' + targetDir + '" add -A && git -C "' + targetDir + '" commit -m "..." && git -C "' + targetDir + '" push origin master');
