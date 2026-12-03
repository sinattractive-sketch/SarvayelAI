const fs = require('fs');
const path = require('path');
const {extractRegistryLanguages} = require('../lib/registry-languages');

const INDEX_PATH = path.join(__dirname, '..', '..', 'src', 'locales', 'index.ts');

describe('Persian-only locale registry', () => {
  it('extracts exactly fa from the application registry', () => {
    const source = fs.readFileSync(INDEX_PATH, 'utf8');
    expect(extractRegistryLanguages(source)).toEqual(['fa']);
  });

  it('rejects an absent or malformed registry', () => {
    expect(extractRegistryLanguages('export const locale = {};')).toBeNull();
    expect(extractRegistryLanguages('')).toBeNull();
  });
});
