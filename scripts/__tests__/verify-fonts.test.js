const {execSync} = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const SCRIPT_PATH = path.join(__dirname, '..', 'verify-fonts.js');
const ROOT = path.join(__dirname, '..', '..');

function runWithOverrides(remove = []) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'verify-fonts-test-'));
  try {
    fs.cpSync(ROOT, tmp, {recursive: true, filter: src => !src.includes('node_modules') && !src.includes('.git')});
    for (const rel of remove) {
      const file = path.join(tmp, rel);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    try {
      const output = execSync(`node "${path.join(tmp, 'scripts', 'verify-fonts.js')}" 2>&1`, {encoding: 'utf8', timeout: 10000});
      return {exitCode: 0, output};
    } catch (e) {
      return {exitCode: e.status, output: (e.stdout || '') + (e.stderr || '')};
    }
  } finally {
    fs.rmSync(tmp, {recursive: true, force: true});
  }
}

describe('verify-fonts.js', () => {
  it('passes when Parastoo is bundled and configured', () => {
    const result = runWithOverrides();
    expect(result.exitCode).toBe(0);
    expect(result.output).toContain('Parastoo is bundled');
  });

  it('fails when the Android Parastoo asset is missing', () => {
    const result = runWithOverrides(['android/app/src/main/assets/fonts/Parastoo_2.ttf']);
    expect(result.exitCode).not.toBe(0);
    expect(result.output).toContain('Parastoo_2.ttf');
  });
});
