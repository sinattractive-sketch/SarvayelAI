import {dispatchAutomationDeepLink} from '../deepLink';
import type {DeepLinkParams} from '../../services/DeepLinkService';

const makeParams = (url: string): DeepLinkParams => ({
  url,
  scheme: 'sarvayel',
  host: 'e2e',
});

describe('offline benchmark automation deep link', () => {
  it('routes a benchmark deep link without starting automatically', async () => {
    const navigate = jest.fn();
    const handled = await dispatchAutomationDeepLink(
      makeParams('sarvayel://e2e/benchmark'),
      {navigate},
    );
    expect(handled).toBe(true);
    expect(navigate).toHaveBeenCalledWith('BenchmarkRunner', {autostart: false});
  });

  it('supports explicit benchmark autostart', async () => {
    const navigate = jest.fn();
    const handled = await dispatchAutomationDeepLink(
      makeParams('sarvayel://e2e/benchmark?autostart=1'),
      {navigate},
    );
    expect(handled).toBe(true);
    expect(navigate).toHaveBeenCalledWith('BenchmarkRunner', {autostart: true});
  });

  it('ignores all non-benchmark automation links', async () => {
    const handled = await dispatchAutomationDeepLink(
      makeParams('sarvayel://chat?palId=local'),
    );
    expect(handled).toBe(false);
  });
});
