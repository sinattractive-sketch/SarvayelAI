const fs = require('fs');
const path = require('path');
const {extractRegistryLanguages} = require('../lib/registry-languages');

const ROOT = path.join(__dirname, '..', '..');
const INDEX_PATH = path.join(ROOT, 'src', 'locales', 'index.ts');
const SETTINGS_PATH = path.join(ROOT, 'src', 'screens', 'SettingsScreen', 'SettingsScreen.tsx');

describe('Persian-only application language policy', () => {
  it('wires Persian and no other application locale', () => {
    const registry = extractRegistryLanguages(fs.readFileSync(INDEX_PATH, 'utf8'));
    expect(registry).toEqual(['fa']);
  });

  it('does not expose a language selector in Settings', () => {
    const settings = fs.readFileSync(SETTINGS_PATH, 'utf8');
    expect(settings).not.toContain('LanguageSelector');
  });
});
