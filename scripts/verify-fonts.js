#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const FONT = 'Parastoo_2.ttf';
const REQUIRED = [
  path.join(ROOT, 'src', 'assets', 'fonts', FONT),
  path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'fonts', FONT),
];
const FONT_DIRS = [
  path.join(ROOT, 'src', 'assets', 'fonts'),
  path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'fonts'),
];
const SOURCES = [
  path.join(ROOT, 'src', 'utils', 'theme.ts'),
  path.join(ROOT, 'src', 'theme', 'tokens', 'typography.ts'),
];

const missing = REQUIRED.filter(file => !fs.existsSync(file));
const extraFonts = FONT_DIRS.flatMap(dir => {
  if (!fs.existsSync(dir)) return [dir];
  return fs.readdirSync(dir).filter(name => name.toLowerCase().endsWith('.ttf') && name !== FONT);
});
const unconfigured = SOURCES.filter(file => {
  if (!fs.existsSync(file)) return true;
  return !fs.readFileSync(file, 'utf8').includes('Parastoo_2');
});

if (missing.length || unconfigured.length || extraFonts.length) {
  console.error('verify-fonts: FAIL');
  for (const file of missing) console.error('  missing: ' + path.relative(ROOT, file));
  for (const file of unconfigured) console.error('  Parastoo not configured in: ' + path.relative(ROOT, file));
  for (const file of extraFonts) console.error('  unexpected font asset: ' + file);
  process.exit(1);
}

console.log('verify-fonts: OK — Parastoo is bundled and configured for Android.');
