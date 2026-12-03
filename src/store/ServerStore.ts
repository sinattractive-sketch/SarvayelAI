import {makeAutoObservable, observable, runInAction} from 'mobx';
import * as Keychain from 'react-native-keychain';

import {
  ListDerivedCaps,
  RemoteModelCaps,
  RemoteModelInfo,
  ServerConfig,
} from '../utils/types';
import {ReasoningCapability} from '../utils/reasoningCapability';
import {deriveListCapsMap} from '../api/servers';

const KEYCHAIN_SERVICE_PREFIX = 'pocketpal-server-';

/**
 * The fields a `RemoteModelCaps` entry answers with — everything except the
 * provenance it carries. A probe that resolves none of them said nothing.
 */
/**
 * Shared by every path that invalidates per-model state, so a new map cannot
 * be added to one and forgotten in the other.
 */
function dropServerEntries<T>(
  map: Record<string, T>,
  serverId: string,
): Record<string, T> {
  const prefix = `${serverId}/`;
  return Object.fromEntries(
    Object.entries(map).filter(([k]) => !k.startsWith(prefix)),
  );
}


class ServerStore {
  servers: ServerConfig[] = [];
  // Remote reasoning capability keyed by full model id (`${serverId}/${remoteModelId}`).
  // Remote Models are rebuilt each launch and not persisted, so their capability
  // lives here and persists with the store.
  remoteReasoning: Record<string, ReasoningCapability> = {};
  // Server-reported capabilities keyed by the same full model id. /props
  // answers per model on a multi-model server, so caps cannot live per server.
  remoteCaps: Record<string, RemoteModelCaps> = {};
  serverModels: Map<string, RemoteModelInfo[]> = observable.map();
  userSelectedModels: Array<{serverId: string; remoteModelId: string}> = [];
  isLoading = false;
  error: string | null = null;
  privacyNoticeAcknowledged = false;
  appActive = true;

  constructor() {
    makeAutoObservable(this, {
      serverModels: observable,
    });

  }

  /** Remote model servers are disabled in Sarvayel's offline build. */
  async afterHydration(): Promise<void> {
    this.servers = [];
    this.serverModels.clear();
    this.remoteReasoning = {};
    this.remoteCaps = {};
    this.userSelectedModels = [];
  }

  // Actions
  addServer(_config: Omit<ServerConfig, 'id'>): string {
    throw new Error('Remote servers are disabled in Sarvayel.');
  }

  updateServer(_id: string, _updates: Partial<ServerConfig>): boolean {
    return false;
  }

  removeServer(id: string): void {
    this.servers = this.servers.filter(s => s.id !== id);
    this.dropList(id);
    // Remove all user-selected models for this server
    this.userSelectedModels = this.userSelectedModels.filter(
      m => m.serverId !== id,
    );
    this.remoteReasoning = dropServerEntries(this.remoteReasoning, id);
    this.remoteCaps = dropServerEntries(this.remoteCaps, id);
    // Clean up API key from keychain
    this.removeApiKey(id);
  }

  /** The list and the record of the read that produced it go together. */
  private dropList(id: string): void {
    this.serverModels.delete(id);
    delete this.listReads[id];
  }

  addUserSelectedModel(serverId: string, remoteModelId: string): void {
    const exists = this.userSelectedModels.some(
      m => m.serverId === serverId && m.remoteModelId === remoteModelId,
    );
    if (!exists) {
      this.userSelectedModels.push({serverId, remoteModelId});
    }
  }

  removeUserSelectedModel(serverId: string, remoteModelId: string): void {
    this.userSelectedModels = this.userSelectedModels.filter(
      m => !(m.serverId === serverId && m.remoteModelId === remoteModelId),
    );
  }

  /**
   * Learn-from-stream writer for a remote model. Flips axis-1 to learned 'yes'
   * the first time the model actually emits reasoning. Idempotent and monotonic:
   * a no-op once axis-1 is already 'yes', and never overrides a user declaration.
   */
  recordRemoteReasoningObserved(modelId: string): void {
    const existing = this.remoteReasoning[modelId];
    if (existing?.source === 'user' || existing?.isReasoning === 'yes') {
      return;
    }
    this.remoteReasoning[modelId] = {
      isReasoning: 'yes',
      source: 'learned',
      supportsEffort: existing?.supportsEffort ?? false,
      effortValues: existing?.effortValues ?? [],
      effortSource: existing?.effortSource ?? 'none',
    };
  }

  /** Manual model-card override for a remote model. Top of precedence. */
  setRemoteReasoningOverride(modelId: string, cap: ReasoningCapability): void {
    this.remoteReasoning[modelId] = cap;
  }

  removeServerIfOrphaned(serverId: string): void {
    const hasModels = this.userSelectedModels.some(
      m => m.serverId === serverId,
    );
    if (!hasModels) {
      this.removeServer(serverId);
    }
  }

  /**
   * What the fetched model lists say about each model, keyed by full model id.
   * A computed with no writer and no persistence: `serverModels` is already
   * replaced by every fetch, dropped when a server url or type changes and
   * dropped with the server, so these cannot outlive the url they came from.
   */
  get listCaps(): Record<string, ListDerivedCaps> {
    return deriveListCapsMap(this.servers, this.serverModels);
  }

  getModelsNotYetAdded(serverId: string): RemoteModelInfo[] {
    const allModels = this.serverModels.get(serverId) || [];
    return allModels.filter(
      m =>
        !this.userSelectedModels.some(
          sel => sel.serverId === serverId && sel.remoteModelId === m.id,
        ),
    );
  }

  getUserSelectedModelsForServer(
    serverId: string,
  ): Array<{serverId: string; remoteModelId: string}> {
    return this.userSelectedModels.filter(m => m.serverId === serverId);
  }

  // API key management (Keychain)
  async setApiKey(serverId: string, apiKey: string): Promise<void> {
    try {
      await Keychain.setGenericPassword('apiKey', apiKey, {
        service: `${KEYCHAIN_SERVICE_PREFIX}${serverId}`,
      });
    } catch (error) {
      console.error('Failed to save API key:', error);
    }
  }

  async getApiKey(serverId: string): Promise<string | undefined> {
    try {
      const credentials = await Keychain.getGenericPassword({
        service: `${KEYCHAIN_SERVICE_PREFIX}${serverId}`,
      });
      if (credentials) {
        return credentials.password;
      }
      return undefined;
    } catch (error) {
      console.error('Failed to load API key:', error);
      return undefined;
    }
  }

  async removeApiKey(serverId: string): Promise<void> {
    try {
      await Keychain.resetGenericPassword({
        service: `${KEYCHAIN_SERVICE_PREFIX}${serverId}`,
      });
    } catch (error) {
      console.error('Failed to remove API key:', error);
    }
  }

  /**
   * The only writer of `serverModels` and `listReads`. A response from a url
   * the server has since left, or one overtaken by a later-started read,
   * writes nothing: a late older answer must not settle against newer state.
   */
  async fetchModelsForServer(
    _serverId: string,
  ): Promise<{ok: boolean; error?: string}> {
    return {ok: false, error: 'Remote servers are disabled in Sarvayel.'};
  }


  async fetchRemoteModelCaps(
    _serverId: string,
    _remoteModelId: string,
    _resolvedApiKey?: string,
  ): Promise<void> {
    // Remote capability discovery is disabled in Sarvayel.
  }


  async fetchAllRemoteModels(): Promise<void> {
    if (this.servers.length === 0) {
      return;
    }

    await Promise.all(
      this.servers.map(server => this.fetchModelsForServer(server.id)),
    );
  }

  async testServerConnection(
    _serverId: string,
  ): Promise<{ok: boolean; modelCount: number; error?: string}> {
    return {ok: false, modelCount: 0, error: 'Remote servers are disabled in Sarvayel.'};
  }

  acknowledgePrivacyNotice(): void {
    this.privacyNoticeAcknowledged = true;
  }

}

export const serverStore = new ServerStore();
