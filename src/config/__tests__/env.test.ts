import { describe, expect, it } from 'vitest';
import { getOriginNamespace, normalizeBaseUrl, validateEndpointUrl } from '../env';

describe('env endpoint security', () => {
  it('normalizes trailing slashes and rejects embedded credentials', () => {
    expect(normalizeBaseUrl('http://127.0.0.1:5050///')).toBe('http://127.0.0.1:5050');
    expect(() => normalizeBaseUrl('https://user:pass@example.com')).toThrow(/credentials/i);
  });

  it('allows loopback and emulator HTTP only in dev builds', () => {
    expect(validateEndpointUrl('http://127.0.0.1:5050', true)).toBe('http://127.0.0.1:5050');
    expect(validateEndpointUrl('http://10.0.2.2:5050', true)).toBe('http://10.0.2.2:5050');
    expect(() => validateEndpointUrl('http://192.168.1.99:5050', true)).toThrow(/restricted/i);
  });

  it('rejects HTTP and empty endpoints in release builds', () => {
    expect(() => validateEndpointUrl('', false)).toThrow(/HTTPS/i);
    expect(() => validateEndpointUrl('http://127.0.0.1:5050', false)).toThrow(/HTTPS/i);
  });

  it('produces isolated namespaces per origin', () => {
    expect(getOriginNamespace('http://127.0.0.1:5050')).not.toBe(
      getOriginNamespace('http://10.0.2.2:5050')
    );
  });
});
