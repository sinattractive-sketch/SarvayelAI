const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const workflow = fs.readFileSync(
  path.join(root, '.github', 'workflows', 'ci.yml'),
  'utf8',
);
const packageJson = JSON.parse(
  fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
);

describe('Android-only product policy', () => {
  it('keeps CI release automation on Android and never provisions Apple runners', () => {
    expect(workflow).toContain('build-android:');
    expect(workflow).not.toMatch(
      /build-ios:|runs-on:\s*macos-[\w.-]+|xcodebuild|iphoneos|iphonesimulator/,
    );
  });

  it('does not expose iOS build or clean commands', () => {
    for (const script of Object.keys(packageJson.scripts)) {
      expect(script).not.toMatch(/^ios(?::|$)/);
      expect(script).not.toBe('clean:ios');
    }
    expect(packageJson.scripts.clean).toBe('yarn clean:android');
  });
});
