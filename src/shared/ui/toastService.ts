/**
 * @fileoverview Event-driven toast notification manager and subscription service.
 */

export type ToastKind = 'success' | 'error' | 'info';

export interface ToastItem {
  readonly id: string;
  readonly kind: ToastKind;
  readonly title: string;
  readonly detail?: string;
}

let toastItems: ToastItem[] = [];
const listeners = new Set<(items: readonly ToastItem[]) => void>();

function notify() {
  const snapshot = [...toastItems];
  for (const listener of listeners) {
    listener(snapshot);
  }
}

export function subscribeToasts(
  listener: (items: readonly ToastItem[]) => void
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getToastSnapshot(): readonly ToastItem[] {
  return toastItems;
}

export const toast = {
  show(item: Omit<ToastItem, 'id'>): string {
    const id = crypto.randomUUID();
    const next: ToastItem = { ...item, id };
    toastItems = [...toastItems, next];
    notify();

    // Auto-dismiss at 4s for success/info; errors persist until closed
    if (item.kind !== 'error') {
      window.setTimeout(() => {
        toast.dismiss(id);
      }, 4000);
    }
    return id;
  },

  success(title: string, detail?: string): string {
    return this.show({ kind: 'success', title, detail });
  },

  error(title: string, detail?: string): string {
    return this.show({ kind: 'error', title, detail });
  },

  info(title: string, detail?: string): string {
    return this.show({ kind: 'info', title, detail });
  },

  dismiss(id: string): void {
    toastItems = toastItems.filter((t) => t.id !== id);
    notify();
  },
};
