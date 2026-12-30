import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiomApiClient } from '../../api/client';
import { __clearOverlaysForTests, dismissTopOverlay } from '../../navigation/overlayStack';
import { CitizenApp } from '../CitizenApp';
import { MAX_COMPLAINT_CHARS, validateComplaintText } from '../types';

const prefStore = new Map<string, string>();
vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: vi.fn(async ({ key }: { key: string }) => ({ value: prefStore.get(key) ?? null })),
    set: vi.fn(async ({ key, value }: { key: string; value: string }) => {
      prefStore.set(key, value);
    }),
    remove: vi.fn(async ({ key }: { key: string }) => {
      prefStore.delete(key);
    }),
  },
}));

describe('M3.1 CitizenApp', () => {
  const client = new AxiomApiClient({ baseUrl: 'http://127.0.0.1:5050', devMode: true });

  beforeEach(() => {
    prefStore.clear();
    __clearOverlaysForTests();
    vi.restoreAllMocks();
  });

  it('validates empty, whitespace-only, and backend MAX_COMPLAINT_CHARS=2000 text', () => {
    expect(MAX_COMPLAINT_CHARS).toBe(2000);
    expect(validateComplaintText('')).toBe('empty');
    expect(validateComplaintText('   \n\t  ')).toBe('empty');
    expect(validateComplaintText('a'.repeat(2000))).toBe('ok');
    expect(validateComplaintText('a'.repeat(2001))).toBe('too_long');
  });

  it('shows honest empty state when zero saved tickets exist (no synthetic data)', async () => {
    render(
      <CitizenApp
        client={client}
        connected
        storageMode="android-keystore"
        savedTicketIds={[]}
      />
    );
    expect(await screen.findByText('No complaints saved yet')).toBeInTheDocument();
    expect(screen.queryByText('GRV-00804')).not.toBeInTheDocument();
  });

  it('persists interface language independently from complaint language across restarts', async () => {
    const { unmount } = render(
      <CitizenApp
        client={client}
        connected
        storageMode="android-keystore"
        savedTicketIds={[]}
      />
    );

    fireEvent.click(within(screen.getByRole('navigation')).getByRole('button', { name: 'More' }));
    fireEvent.click(screen.getByRole('radio', { name: 'मराठी' }));
    await waitFor(() => expect(prefStore.get('axiom_interface_language')).toBe('mr'));
    expect(within(screen.getByRole('navigation')).getByRole('button', { name: 'मुख्यपृष्ठ' })).toBeInTheDocument();

    unmount();

    // Simulated restart: interface language restores to Marathi
    render(
      <CitizenApp
        client={client}
        connected
        storageMode="android-keystore"
        savedTicketIds={[]}
      />
    );
    const navAfter = await waitFor(() => screen.getByRole('navigation'));
    expect(await within(navAfter).findByRole('button', { name: 'मुख्यपृष्ठ' })).toBeInTheDocument();

    // Complaint language stays independent (switch to Hindi complaint while UI stays Marathi)
    fireEvent.click(within(navAfter).getByRole('button', { name: 'नवीन तक्रार' }));
    const hiRadio = screen.getByRole('radio', { name: 'हिन्दी' });
    fireEvent.click(hiRadio);
    expect(hiRadio).toHaveAttribute('aria-checked', 'true');
    // App UI chrome remains Marathi
    expect(within(screen.getByRole('navigation')).getByRole('button', { name: 'मुख्यपृष्ठ' })).toBeInTheDocument();
  });

  it('preserves typed complaint across Voice/Text switching and tab navigation, and blocks submit until M3.3', () => {
    const fetchSpy = vi.spyOn(client, 'submitGrievanceSafe');
    render(
      <CitizenApp
        client={client}
        connected
        storageMode="memory-only"
        savedTicketIds={[]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Type your complaint' }));
    const continueBtn = screen.getByRole('button', { name: 'Continue' });
    expect(continueBtn).toBeDisabled();

    const textarea = screen.getByLabelText('Describe your complaint');
    fireEvent.change(textarea, { target: { value: '   ' } });
    expect(continueBtn).toBeDisabled();

    fireEvent.change(textarea, { target: { value: 'पाणी पुरवठा दोन दिवसांपासून बंद आहे.' } });
    fireEvent.change(screen.getByLabelText(/Area or landmark/i), {
      target: { value: 'Station Road' },
    });
    expect(continueBtn).toBeEnabled();

    // Switch Voice -> Text preserves input
    fireEvent.click(screen.getByRole('tab', { name: 'Voice' }));
    expect(screen.getByText(/Voice recording is coming in M3.2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Text' }));
    expect(screen.getByLabelText('Describe your complaint')).toHaveValue(
      'पाणी पुरवठा दोन दिवसांपासून बंद आहे.'
    );

    // Switch tab Home -> New Complaint preserves input
    const nav = within(screen.getByRole('navigation'));
    fireEvent.click(nav.getByRole('button', { name: 'Home' }));
    fireEvent.click(nav.getByRole('button', { name: 'New Complaint' }));
    expect(screen.getByLabelText('Describe your complaint')).toHaveValue(
      'पाणी पुरवठा दोन दिवसांपासून बंद आहे.'
    );
    expect(screen.getByLabelText(/Area or landmark/i)).toHaveValue('Station Road');

    // Continue validates only — zero POST /api/grievances calls in M3.1!
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByText(/Draft validated/i)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('guards unsent draft on Android Back and allows keeping draft safely', async () => {
    render(
      <CitizenApp
        client={client}
        connected
        storageMode="memory-only"
        savedTicketIds={[]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Type your complaint' }));
    fireEvent.change(screen.getByLabelText('Describe your complaint'), {
      target: { value: 'Street light issue' },
    });

    // Simulate Android Back button on Compose tab
    let handled = false;
    act(() => {
      handled = dismissTopOverlay();
    });
    expect(handled).toBe(true);
    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText('Unsent complaint draft')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Keep draft & go back' }));
    expect(screen.getByRole('button', { name: 'Type your complaint' })).toBeInTheDocument();

    // Re-enter compose and confirm text is still preserved
    fireEvent.click(screen.getByRole('button', { name: 'Type your complaint' }));
    expect(screen.getByLabelText('Describe your complaint')).toHaveValue('Street light issue');
  });

  it('shows honest offline banner and memory-only storage warning', () => {
    render(
      <CitizenApp
        client={client}
        connected={false}
        storageMode="memory-only"
        savedTicketIds={[]}
      />
    );
    expect(screen.getByText('You are offline')).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole('navigation')).getByRole('button', { name: 'More' }));
    expect(screen.getByText('Temporary memory mode')).toBeInTheDocument();
  });
});
