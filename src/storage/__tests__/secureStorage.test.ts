import { beforeEach, describe, expect, it } from 'vitest';
import {
  __resetStorageForTests,
  clearOfficerSession,
  getOfficerSession,
  getTicketToken,
  initSecureStorage,
  listPendingSubmissions,
  purgeOriginState,
  savePendingSubmission,
  saveTicketToken,
  setOfficerSession,
} from '../secureStorage';

describe('secureStorage', () => {
  beforeEach(() => {
    __resetStorageForTests();
    localStorage.clear();
  });

  it('keeps sensitive data out of localStorage and uses memory-only outside native Keystore', async () => {
    const info = await initSecureStorage();
    expect(info.mode).toBe('memory-only');

    await saveTicketToken('http://127.0.0.1:5050', 'GRV-00801', 'secret-ticket-tok');
    expect(await getTicketToken('http://127.0.0.1:5050', 'GRV-00801')).toBe('secret-ticket-tok');
    expect(localStorage.length).toBe(0);
  });

  it('isolates ticket tokens and pending submissions per server origin', async () => {
    await saveTicketToken('http://127.0.0.1:5050', 'GRV-00801', 'tok-usb');
    await saveTicketToken('http://10.0.2.2:5050', 'GRV-00801', 'tok-emu');

    expect(await getTicketToken('http://127.0.0.1:5050', 'GRV-00801')).toBe('tok-usb');
    expect(await getTicketToken('http://10.0.2.2:5050', 'GRV-00801')).toBe('tok-emu');

    await savePendingSubmission('http://127.0.0.1:5050', {
      idempotencyKey: 'idem-1',
      recoveryNonce: 'nonce-1',
      payload: { raw_text: 'test', normalized_english: 'test' },
      createdAt: new Date().toISOString(),
      status: 'PENDING_SEND',
    });
    expect(await listPendingSubmissions('http://10.0.2.2:5050')).toHaveLength(0);

    await purgeOriginState('http://127.0.0.1:5050');
    expect(await getTicketToken('http://127.0.0.1:5050', 'GRV-00801')).toBeNull();
    expect(await getTicketToken('http://10.0.2.2:5050', 'GRV-00801')).toBe('tok-emu');
  });

  it('keeps officer credentials session-scoped and clears on logout', () => {
    setOfficerSession({ officerId: 'officer_alpha', officerToken: 'tok-secret' });
    expect(getOfficerSession()?.officerId).toBe('officer_alpha');
    clearOfficerSession();
    expect(getOfficerSession()).toBeNull();
  });

  it('coalesces concurrent initSecureStorage() calls to a single shared promise', async () => {
    const [a, b, c] = await Promise.all([
      initSecureStorage(),
      initSecureStorage(),
      initSecureStorage(),
    ]);
    expect(a).toEqual(b);
    expect(b).toEqual(c);
  });
});
