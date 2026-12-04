/**
 * Generic connectivity probes are disabled in Sarvayel.
 *
 * Network access is reserved for the Hugging Face model search/download flow.
 * Callers must handle the result of the actual Hugging Face request instead
 * of probing an unrelated third-party host.
 */
export const checkConnectivity = async (_timeoutMs = 5000): Promise<boolean> =>
  false;

/**
 * Returns true if the host is a local/LAN address.
 */
export function isLocalHost(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return (
      host === 'localhost' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\\.(1[6-9]|2\\d|3[01])\\./.test(host)
    );
  } catch {
    return false;
  }
}
