#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const FA_PATH =
  process.env.SARVAYEL_LOCALE_FILE ||
  path.join(__dirname, '../src/locales/fa.json');

function visit(value, keyPath = '') {
  let errors = 0;
  if (typeof value === 'string') {
    const opens = (value.match(/\{\{/g) || []).length;
    const closes = (value.match(/\}\}/g) || []).length;
    const placeholders = (value.match(/\{\{\w+\}\}/g) || []).length;
    if (opens !== closes || opens !== placeholders) {
      console.error(`fa.json: malformed placeholder at "${keyPath}"`);
      errors++;
    }
  } else if (value && typeof value === 'object' && !Array.isArray(value)) {
    for (const [key, child] of Object.entries(value)) {
      errors += visit(child, keyPath ? `${keyPath}.${key}` : key);
    }
  }
  return errors;
}

let data;
try {
  data = JSON.parse(fs.readFileSync(FA_PATH, 'utf8'));
  console.log('fa.json: valid JSON');
} catch (error) {
  console.error('fa.json: INVALID JSON:', error.message);
  process.exit(1);
}

const errors = visit(data);
if (errors) {
  console.error(`\nPersian localization validation failed with ${errors} error(s)`);
  process.exit(1);
}
console.log('\nPersian-only localization is valid.');
