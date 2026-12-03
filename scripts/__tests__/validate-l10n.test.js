const {execFileSync, spawnSync} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const SCRIPT = path.join(__dirname, '..', 'validate-l10n.js');
const LOCALE = path.join(__dirname, '..', '..', 'src', 'locales', 'fa.json');

describe('Persian-only validate-l10n.js', () => {
  it('passes the complete Persian translation file', () => {
    const output = execFileSync(process.execPath, [SCRIPT], {encoding: 'utf8'});
    expect(output).toContain('fa.json: valid JSON');
    expect(output).toContain('Persian-only localization is valid.');
  });

  it('fails malformed JSON', () => {
    const tmp = path.join(os.tmpdir(), `sarvayel-fa-${process.pid}.json`);
    fs.writeFileSync(tmp, '{ invalid', 'utf8');
    try {
      const result = spawnSync(process.execPath, [SCRIPT], {
        encoding: 'utf8',
        env: {...process.env, SARVAYEL_LOCALE_FILE: tmp},
      });
      expect(result.status).not.toBe(0);
      expect(result.stderr).toContain('INVALID JSON');
    } finally {
      fs.rmSync(tmp, {force: true});
    }
  });
});
