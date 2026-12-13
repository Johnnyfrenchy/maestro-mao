// Petit bus d'événements typé, sans dépendance.
export class Emitter<T> {
  private listeners = new Set<(v: T) => void>();
  on(fn: (v: T) => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit(v: T) {
    this.listeners.forEach((fn) => fn(v));
  }
}
