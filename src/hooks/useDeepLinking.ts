import {useEffect, useCallback} from 'react';
import {Linking, Alert} from 'react-native';
import {useNavigation} from '@react-navigation/native';

import {deepLinkService, DeepLinkParams} from '../services/DeepLinkService';
import {isHubLink, parseHubRunURL} from '../services/hubRunLink';
import {chatSessionStore, palStore, deepLinkStore, uiStore} from '../store';
import {ROUTES} from '../utils/navigationConstants';
import {isBenchmarkRunnerUrl, parseBenchmarkAutostart} from '../__automation__/benchmarkRoute';

export const useDeepLinking = () => {
  const navigation = useNavigation();

  const handleChatDeepLink = useCallback(
    async (palId: string, palName?: string, message?: string) => {
      try {
        const pal = palStore.pals.find(item => item.id === palId);
        if (!pal) {
          Alert.alert(
            'گفت‌وگو پیدا نشد',
            `شخصیت «${palName || palId}» روی این دستگاه موجود نیست.`,
            [{text: 'باشه'}],
          );
          return;
        }
        if (message) deepLinkStore.setPendingMessage(message);
        await chatSessionStore.setActivePal(pal.id);
        (navigation as any).navigate(ROUTES.CHAT);
      } catch (error) {
        console.error('Error handling local chat deep link:', error);
      }
    },
    [navigation],
  );

  // Hugging Face hub/run links are part of the temporary model downloader.
  const handleHubRunLink = useCallback((url: string) => {
    const request = parseHubRunURL(url);
    if (!request) {
      Alert.alert(
        uiStore.l10n.models.hubRun.invalidLinkTitle,
        uiStore.l10n.models.hubRun.invalidLinkMessage,
        [{text: uiStore.l10n.common.ok}],
      );
      return;
    }
    deepLinkStore.setPendingHubRun(request);
  }, []);

  const handleDeepLink = useCallback(
    async (params: DeepLinkParams) => {
      if (__E2E__) {
        const {dispatchAutomationDeepLink} = require('../__automation__');
        if (await dispatchAutomationDeepLink(params, navigation)) return;
      }
      if (params.host === 'chat' && params.queryParams?.palId) {
        await handleChatDeepLink(
          params.queryParams.palId,
          params.queryParams.palName,
          params.queryParams.message,
        );
      }
      if (isHubLink(params.url)) handleHubRunLink(params.url);
    },
    [handleChatDeepLink, handleHubRunLink, navigation],
  );

  useEffect(() => {
    deepLinkService.initialize();
    const removeListener = deepLinkService.addListener(handleDeepLink);
    return () => {
      removeListener();
      deepLinkService.cleanup();
    };
  }, [handleDeepLink]);

  // Android production delivery for the Hugging Face model-download route.
  useEffect(() => {
    Linking.getInitialURL()
      .then(url => {
        if (url && isHubLink(url)) handleHubRunLink(url);
      })
      .catch(() => {});
    let sub: {remove: () => void} | null = null;
    try {
      sub = Linking.addEventListener('url', ({url}) => {
        if (url && isHubLink(url)) handleHubRunLink(url);
      });
    } catch {
      sub = null;
    }
    return () => sub?.remove();
  }, [handleHubRunLink]);

  // Test-only local benchmark launch; no production network/deep-link service.
  useEffect(() => {
    if (!__E2E__) return;
    const routeBenchmark = (url: string | null | undefined) => {
      if (isBenchmarkRunnerUrl(url)) {
        (navigation as any).navigate(ROUTES.BENCHMARK_RUNNER, {
          autostart: parseBenchmarkAutostart(url),
        });
      }
    };
    Linking.getInitialURL().then(routeBenchmark).catch(() => {});
    const sub = Linking.addEventListener('url', ({url}) => routeBenchmark(url));
    return () => sub.remove();
  }, [navigation]);
};

export const useHubRunSheet = () => ({
  pendingHubRun: deepLinkStore.pendingHubRun,
  clearPendingHubRun: () => deepLinkStore.clearPendingHubRun(),
});

export const usePendingMessage = () => ({
  pendingMessage: deepLinkStore.pendingMessage,
  clearPendingMessage: () => deepLinkStore.clearPendingMessage(),
});
