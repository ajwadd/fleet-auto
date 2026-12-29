import { Injectable, signal } from '@angular/core';

export type NotificationType = 'success' | 'error' | 'info';

export interface Notification {
  id: number;
  type: NotificationType;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private nextId = 1;
  private readonly _notifications = signal<Notification[]>([]);
  readonly notifications = this._notifications.asReadonly();

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message);
  }

  info(message: string): void {
    this.show('info', message);
  }

  dismiss(id: number): void {
    this._notifications.update((items) => items.filter((item) => item.id !== id));
  }

  private show(type: NotificationType, message: string): void {
    const id = this.nextId++;
    this._notifications.update((items) => [...items, { id, type, message }]);
    setTimeout(() => this.dismiss(id), 4000);
  }
}
