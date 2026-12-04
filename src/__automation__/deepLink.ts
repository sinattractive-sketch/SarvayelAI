import type {DeepLinkParams} from '../services/DeepLinkService';
import {ROUTES} from '../utils/navigationConstants';
import {isBenchmarkRunnerUrl, parseBenchmarkAutostart} from './benchmarkRoute';

interface NavigationLike {
  navigate: (route: string, params?: Record<string, unknown>) => void;
}

export async function dispatchAutomationDeepLink(
  params: DeepLinkParams,
  navigation?: NavigationLike,
): Promise<boolean> {
  if (isBenchmarkRunnerUrl(params.url)) {
    navigation?.navigate(ROUTES.BENCHMARK_RUNNER, {
      autostart: parseBenchmarkAutostart(params.url),
    });
    return true;
  }
  return false;
}
