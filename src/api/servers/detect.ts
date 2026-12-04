import type {ServerType} from '../../utils/serverTypes';
import type {RemoteModelInfo} from '../../utils/types';

/**
 * Server identification is metadata-only in Sarvayel.
 *
 * Remote model servers are disabled, so this helper must never probe a
 * user-supplied URL. It can still identify a server from metadata already
 * received by an internal caller without issuing network traffic.
 */
export function detectServerType(
  _serverUrl: string,
  models: RemoteModelInfo[],
  headers: Record<string, string>,
): ServerType | undefined {
  const serverHeader = headers.server || headers.Server || '';
  if (serverHeader === 'llama.cpp') {
    return 'llama.cpp';
  }

  if (models.some(m => m.owned_by === 'organization_owner')) {
    return 'LM Studio';
  }

  return undefined;
}
