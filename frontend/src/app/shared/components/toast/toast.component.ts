import { Component, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div class="toast-container" aria-live="polite" aria-atomic="true">
      @for (item of notificationService.notifications(); track item.id) {
        <div class="toast" [class]="'toast toast--' + item.type" role="alert">
          <span class="toast__message">{{ item.message }}</span>
          <button
            type="button"
            class="toast__close"
            (click)="notificationService.dismiss(item.id)"
            aria-label="Fermer la notification"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 84px;
      right: 1.25rem;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      max-width: 380px;
      width: calc(100% - 2.5rem);
    }

    .toast {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      border-radius: 10px;
      color: #ffffff;
      font-size: 0.92rem;
      font-weight: 500;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.2);
      animation: slideIn 0.2s ease-out;
    }

    .toast--success {
      background: #059669;
    }

    .toast--error {
      background: #dc2626;
    }

    .toast--info {
      background: #2563eb;
    }

    .toast__close {
      background: transparent;
      border: none;
      color: inherit;
      cursor: pointer;
      font-size: 1rem;
      line-height: 1;
      opacity: 0.85;
    }

    .toast__close:hover {
      opacity: 1;
    }

    @keyframes slideIn {
      from {
        opacity: 0;
        transform: translateX(20px);
      }
      to {
        opacity: 1;
        transform: translateX(0);
      }
    }
  `]
})
export class ToastComponent {
  readonly notificationService = inject(NotificationService);
}
