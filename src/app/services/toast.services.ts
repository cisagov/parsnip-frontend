import { Injectable, signal } from '@angular/core';
import { ToastMessage, ToastType } from '../models/toast.model';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private nextId = 1;

  // Internal list of toasts
  private _toasts = signal<ToastMessage[]>([]);
  // Readonly view for components
  readonly toasts = this._toasts.asReadonly();

  // Generic show
  show(type: ToastType, message: string, duration = 4000): void {
    const id = this.nextId++;
    const toast: ToastMessage = { id, type, message, duration };

    this._toasts.update((current) => [...current, toast]);

    if (duration && duration > 0) {
      window.setTimeout(() => {
        this.dismiss(id);
      }, duration);
    }
  }

  success(message: string, duration?: number): void {
    this.show('success', message, duration);
  }

  error(message: string, duration?: number): void {
    this.show('error', message, duration ?? 6000);
  }

  warning(message: string, duration?: number): void {
    this.show('warning', message, duration ?? 5000);
  }

  info(message: string, duration?: number): void {
    this.show('info', message, duration ?? 4000);
  }

  dismiss(id: number): void {
    this._toasts.update((current) => current.filter((t) => t.id !== id));
  }

  clearAll(): void {
    this._toasts.set([]);
  }
}
