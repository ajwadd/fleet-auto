import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { ToastComponent } from './shared/components/toast/toast.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, ToastComponent],
  template: `
    <div class="app-shell">
      <app-navbar />
      <app-toast />
      <main class="app-main">
        <router-outlet />
      </main>
      <footer class="app-footer">
        <div class="container">
          FleetAuto — Application de gestion de flotte automobile (Angular + JSON Server)
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .app-shell {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .app-main {
      flex: 1;
      padding: 2rem 0 3rem;
    }

    .app-footer {
      background: #ffffff;
      border-top: 1px solid #e2e8f0;
      padding: 1.1rem 0;
      color: #64748b;
      font-size: 0.86rem;
      text-align: center;
    }
  `]
})
export class AppComponent {}
