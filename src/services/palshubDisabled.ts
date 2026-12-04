/**
 * PalsHub is intentionally unavailable in the offline Sarvayel build.
 * This stub preserves local PalStore type compatibility without networking.
 */
const disabled = async (): Promise<never> => {
  throw new Error('PalsHub is not included in this offline build.');
};

export const palsHubService: any = new Proxy(
  {},
  {
    get: () => disabled,
  },
);
