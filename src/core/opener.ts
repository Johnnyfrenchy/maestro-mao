// Ouverture de liens externes : navigateur par défaut dans le logiciel, nouvel onglet sinon.
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export async function openExternal(url: string): Promise<void> {
  if (isTauri) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      await invoke('open_url', { url });
      return;
    } catch {
      /* repli ci-dessous */
    }
  }
  window.open(url, '_blank', 'noopener');
}
