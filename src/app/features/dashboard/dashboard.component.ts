import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  VEHICLE_CATEGORIES,
  Vehicle,
  VehicleCategory
} from '../../core/models/vehicle.model';
import { VehicleService } from '../../core/services/vehicle.service';
import { LoaderComponent } from '../../shared/components/loader/loader.component';

interface CategoryStat {
  category: VehicleCategory;
  count: number;
  percentage: number;
  availableCount: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DecimalPipe, LoaderComponent],
  template: `
    <section class="page container">
      <div class="page__header">
        <div>
          <h1 class="page__title">Tableau de bord</h1>
          <p class="page__subtitle">
            Vue synthétique en temps réel des indicateurs clés de votre flotte automobile.
          </p>
        </div>
        <div class="header-actions">
          <a routerLink="/vehicles" class="btn btn--secondary">Voir la flotte</a>
          <a routerLink="/vehicles/new" class="btn btn--primary">+ Ajouter un véhicule</a>
        </div>
      </div>

      @if (loading()) {
        <app-loader message="Calcul des indicateurs de la flotte..." />
      } @else if (errorMessage()) {
        <div class="state-box state-box--error">
          <h3>Impossible de charger les statistiques</h3>
          <p>{{ errorMessage() }}</p>
          <button type="button" class="btn btn--primary btn--sm" (click)="loadData()">
            Réessayer
          </button>
        </div>
      } @else {
        <div class="kpi-grid">
          <article class="kpi-card">
            <span class="kpi-card__label">Total des véhicules</span>
            <strong class="kpi-card__value">{{ totalVehicles() }}</strong>
            <span class="kpi-card__meta">Parc automobile complet</span>
          </article>

          <article class="kpi-card kpi-card--success">
            <span class="kpi-card__label">Véhicules disponibles</span>
            <strong class="kpi-card__value">{{ availableVehicles() }}</strong>
            <span class="kpi-card__meta">{{ availabilityRate() | number:'1.0-0' }}% de la flotte</span>
          </article>

          <article class="kpi-card kpi-card--warning">
            <span class="kpi-card__label">Véhicules loués</span>
            <strong class="kpi-card__value">{{ rentedVehicles() }}</strong>
            <span class="kpi-card__meta">Taux d'occupation : {{ occupancyRate() | number:'1.0-0' }}%</span>
          </article>

          <article class="kpi-card kpi-card--info">
            <span class="kpi-card__label">Tarif journalier moyen</span>
            <strong class="kpi-card__value">{{ averagePricePerDay() | number:'1.0-0' }} MAD</strong>
            <span class="kpi-card__meta">Moyenne sur toute la flotte</span>
          </article>

          <article class="kpi-card kpi-card--accent">
            <span class="kpi-card__label">Revenu journalier potentiel (loués)</span>
            <strong class="kpi-card__value">{{ potentialDailyRevenue() | number:'1.0-0' }} MAD</strong>
            <span class="kpi-card__meta">Généré par les {{ rentedVehicles() }} véhicule(s) loué(s)</span>
          </article>
        </div>

        <section class="breakdown-card">
          <div class="breakdown-card__header">
            <h2>Répartition des véhicules par catégorie</h2>
            <span>{{ totalVehicles() }} véhicules au total</span>
          </div>

          <div class="category-list">
            @for (stat of categoryBreakdown(); track stat.category) {
              <div class="category-row">
                <div class="category-row__meta">
                  <strong>{{ stat.category }}</strong>
                  <span>
                    {{ stat.count }} véhicule{{ stat.count > 1 ? 's' : '' }}
                    ({{ stat.availableCount }} dispo.) — {{ stat.percentage | number:'1.0-0' }}%
                  </span>
                </div>
                <div class="progress-track">
                  <div
                    class="progress-fill"
                    [style.width.%]="stat.percentage"
                  ></div>
                </div>
              </div>
            }
          </div>
        </section>
      }
    </section>
  `,
  styles: [`
    .header-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.15rem;
      margin-bottom: 1.75rem;
    }

    .kpi-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-top: 4px solid #2563eb;
      border-radius: 14px;
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
    }

    .kpi-card--success {
      border-top-color: #059669;
    }

    .kpi-card--warning {
      border-top-color: #d97706;
    }

    .kpi-card--info {
      border-top-color: #0284c7;
    }

    .kpi-card--accent {
      border-top-color: #7c3aed;
    }

    .kpi-card__label {
      font-size: 0.82rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #64748b;
    }

    .kpi-card__value {
      font-size: 1.9rem;
      font-weight: 800;
      color: #0f172a;
      line-height: 1.15;
    }

    .kpi-card__meta {
      font-size: 0.85rem;
      color: #64748b;
    }

    .breakdown-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
    }

    .breakdown-card__header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 1.35rem;
    }

    .breakdown-card__header h2 {
      margin: 0;
      font-size: 1.2rem;
      color: #0f172a;
    }

    .breakdown-card__header span {
      font-size: 0.9rem;
      color: #64748b;
      font-weight: 500;
    }

    .category-list {
      display: flex;
      flex-direction: column;
      gap: 1.1rem;
    }

    .category-row__meta {
      display: flex;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-bottom: 0.45rem;
      font-size: 0.92rem;
      color: #334155;
    }

    .progress-track {
      height: 10px;
      background: #e2e8f0;
      border-radius: 999px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #2563eb, #0ea5e9);
      border-radius: 999px;
      transition: width 0.35s ease;
    }
  `]
})
export class DashboardComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly destroyRef = inject(DestroyRef);

  readonly vehicles = signal<Vehicle[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  readonly totalVehicles = computed(() => this.vehicles().length);

  readonly availableVehicles = computed(
    () => this.vehicles().filter((v) => v.available).length
  );

  readonly rentedVehicles = computed(
    () => this.vehicles().filter((v) => !v.available).length
  );

  readonly availabilityRate = computed(() => {
    const total = this.totalVehicles();
    return total > 0 ? (this.availableVehicles() / total) * 100 : 0;
  });

  readonly occupancyRate = computed(() => {
    const total = this.totalVehicles();
    return total > 0 ? (this.rentedVehicles() / total) * 100 : 0;
  });

  readonly averagePricePerDay = computed(() => {
    const list = this.vehicles();
    if (list.length === 0) {
      return 0;
    }
    const sum = list.reduce((acc, v) => acc + v.pricePerDay, 0);
    return sum / list.length;
  });

  readonly potentialDailyRevenue = computed(() =>
    this.vehicles()
      .filter((v) => !v.available)
      .reduce((acc, v) => acc + v.pricePerDay, 0)
  );

  readonly categoryBreakdown = computed<CategoryStat[]>(() => {
    const list = this.vehicles();
    const total = list.length;

    return VEHICLE_CATEGORIES.map((category) => {
      const items = list.filter((v) => v.category === category);
      const count = items.length;
      const availableCount = items.filter((v) => v.available).length;
      return {
        category,
        count,
        availableCount,
        percentage: total > 0 ? (count / total) * 100 : 0
      };
    });
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.vehicleService
      .getAllVehicles()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.vehicles.set(data);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.errorMessage.set(
            'Vérifiez que JSON Server est démarré sur http://localhost:3000.'
          );
        }
      });
  }
}
