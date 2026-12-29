import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container navbar__inner">
        <a class="navbar__brand" routerLink="/vehicles" (click)="closeMenu()">
          <span class="navbar__logo" aria-hidden="true">🚗</span>
          <span class="navbar__title">
            Fleet<strong>Auto</strong>
          </span>
        </a>

        <button
          type="button"
          class="navbar__toggle"
          (click)="toggleMenu()"
          [attr.aria-expanded]="menuOpen()"
          aria-label="Ouvrir le menu de navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav class="navbar__nav" [class.navbar__nav--open]="menuOpen()">
          <a
            routerLink="/dashboard"
            routerLinkActive="active"
            class="navbar__link"
            (click)="closeMenu()"
          >
            Tableau de bord
          </a>
          <a
            routerLink="/vehicles"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            class="navbar__link"
            (click)="closeMenu()"
          >
            Flotte
          </a>
          <a
            routerLink="/vehicles/new"
            routerLinkActive="active"
            class="btn btn--primary btn--sm navbar__cta"
            (click)="closeMenu()"
          >
            + Ajouter un véhicule
          </a>
        </nav>
      </div>
    </header>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 100;
      background: #0f172a;
      color: #f8fafc;
      border-bottom: 1px solid rgba(148, 163, 184, 0.15);
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.12);
    }

    .navbar__inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 68px;
      gap: 1rem;
    }

    .navbar__brand {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      color: #ffffff;
      text-decoration: none;
      font-size: 1.35rem;
      letter-spacing: -0.02em;
    }

    .navbar__logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: linear-gradient(135deg, #2563eb, #0ea5e9);
      font-size: 1.2rem;
    }

    .navbar__title strong {
      color: #38bdf8;
    }

    .navbar__nav {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .navbar__link {
      color: #cbd5e1;
      text-decoration: none;
      padding: 0.5rem 0.9rem;
      border-radius: 8px;
      font-weight: 500;
      transition: background 0.18s ease, color 0.18s ease;
    }

    .navbar__link:hover {
      color: #ffffff;
      background: rgba(255, 255, 255, 0.08);
    }

    .navbar__link.active {
      color: #ffffff;
      background: rgba(56, 189, 248, 0.18);
    }

    .navbar__cta {
      margin-left: 0.5rem;
    }

    .navbar__toggle {
      display: none;
      flex-direction: column;
      gap: 5px;
      background: transparent;
      border: 1px solid rgba(148, 163, 184, 0.35);
      border-radius: 8px;
      padding: 0.5rem;
      cursor: pointer;
    }

    .navbar__toggle span {
      display: block;
      width: 22px;
      height: 2px;
      background: #f8fafc;
      border-radius: 2px;
    }

    @media (max-width: 768px) {
      .navbar__toggle {
        display: flex;
      }

      .navbar__nav {
        display: none;
        position: absolute;
        top: 68px;
        left: 0;
        right: 0;
        flex-direction: column;
        align-items: stretch;
        background: #0f172a;
        padding: 1rem 1.25rem 1.25rem;
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
      }

      .navbar__nav--open {
        display: flex;
      }

      .navbar__cta {
        margin-left: 0;
        margin-top: 0.5rem;
        text-align: center;
      }
    }
  `]
})
export class NavbarComponent {
  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
