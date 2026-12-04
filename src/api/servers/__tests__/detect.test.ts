import {detectServerType} from '../detect';

describe('detectServerType', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('detects llama.cpp from Server header without probing network', () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const result = detectServerType(
      'https://untrusted.example',
      [{id: 'model-1', object: 'model', owned_by: 'system'}],
      {server: 'llama.cpp'},
    );
    expect(result).toBe('llama.cpp');
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('detects LM Studio from owned_by field without probing network', () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const result = detectServerType(
      'https://untrusted.example',
      [{id: 'model-1', object: 'model', owned_by: 'organization_owner'}],
      {},
    );
    expect(result).toBe('LM Studio');
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('does not probe an unknown server URL', () => {
    const fetchSpy = jest.spyOn(global, 'fetch');
    const result = detectServerType(
      'https://untrusted.example',
      [{id: 'model-1', object: 'model', owned_by: 'custom'}],
      {},
    );
    expect(result).toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('prefers llama.cpp header over LM Studio owned_by', () => {
    const result = detectServerType(
      'http://localhost:8080',
      [{id: 'model-1', object: 'model', owned_by: 'organization_owner'}],
      {server: 'llama.cpp'},
    );
    expect(result).toBe('llama.cpp');
  });
});
