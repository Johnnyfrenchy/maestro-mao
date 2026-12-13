// Enregistrement de fichiers : dans le logiciel, va dans Documents/Maestro ; dans un navigateur, téléchargement.
const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

export async function saveFile(name: string, bytes: Uint8Array, mime = 'application/octet-stream'): Promise<string> {
  if (isTauri) {
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<string>('save_to_documents', { name, bytes: Array.from(bytes) });
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bytes as BlobPart], { type: mime }));
  a.download = name;
  a.click();
  return name;
}

export async function openSavedFolder() {
  if (!isTauri) return;
  const { invoke } = await import('@tauri-apps/api/core');
  await invoke('open_documents_folder');
}
