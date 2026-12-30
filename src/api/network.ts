import { Network } from '@capacitor/network';

export interface NetworkState {
  connected: boolean;
  connectionType: string;
}

export async function getCurrentNetworkState(): Promise<NetworkState> {
  try {
    const status = await Network.getStatus();
    return {
      connected: status.connected,
      connectionType: status.connectionType,
    };
  } catch {
    return {
      connected: typeof navigator !== 'undefined' ? navigator.onLine : true,
      connectionType: 'unknown',
    };
  }
}

export function subscribeNetworkState(listener: (state: NetworkState) => void): () => void {
  let removed = false;
  let handle: { remove: () => Promise<void> } | null = null;

  void Network.addListener('networkStatusChange', (status) => {
    if (!removed) {
      listener({
        connected: status.connected,
        connectionType: status.connectionType,
      });
    }
  })
    .then((h) => {
      if (removed) {
        void h.remove();
      } else {
        handle = h;
      }
    })
    .catch(() => {
      // Fallback handled by window online/offline events below
    });

  const onOnline = () => listener({ connected: true, connectionType: 'browser' });
  const onOffline = () => listener({ connected: false, connectionType: 'none' });

  if (typeof window !== 'undefined') {
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
  }

  return () => {
    removed = true;
    if (handle) void handle.remove();
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    }
  };
}
