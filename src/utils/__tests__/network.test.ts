import {checkConnectivity, isLocalHost} from '../network';

describe('network utilities', () => {
  describe('checkConnectivity', () => {
    it('does not probe an unrelated external host', async () => {
      await expect(checkConnectivity()).resolves.toBe(false);
    });

    it('does not probe an unrelated external host with a custom timeout', async () => {
      await expect(checkConnectivity(1000)).resolves.toBe(false);
    });
  });

  describe('isLocalHost', () => {
    it.each([
      'http://localhost:8080',
      'http://127.0.0.1:8080',
      'http://10.0.0.2',
      'http://192.168.1.10',
      'http://172.16.0.1',
    ])('recognizes local host %s', url => {
      expect(isLocalHost(url)).toBe(true);
    });

    it.each(['https://example.com', 'not-a-url'])(
      'rejects non-local host %s',
      url => {
        expect(isLocalHost(url)).toBe(false);
      },
    );
  });
});
