import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    <div class="loader" role="status" aria-live="polite">
      <div class="loader__spinner"></div>
      <p class="loader__text">{{ message }}</p>
    </div>
  `,
  styles: [`
    .loader {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3.5rem 1rem;
      gap: 1rem;
      color: #475569;
    }

    .loader__spinner {
      width: 44px;
      height: 44px;
      border: 4px solid #e2e8f0;
      border-top-color: #2563eb;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .loader__text {
      margin: 0;
      font-weight: 500;
      font-size: 0.95rem;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `]
})
export class LoaderComponent {
  @Input() message = 'Chargement en cours...';
}
