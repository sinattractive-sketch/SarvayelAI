/**
 * Firebase App Check is intentionally not part of the Sarvayel offline fork.
 * These no-op exports preserve the former import surface for legacy callers
 * without bundling Firebase SDKs or making network requests.
 */
export const initializeAppCheck = async (): Promise<void> => {};

/** No Firebase token is available in the offline build. */
export const getAppCheckToken = async (): Promise<string> => '';
