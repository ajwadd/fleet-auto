import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  BehaviorSubject,
  Subject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  of,
  startWith,
  switchMap,
  tap
} from 'rxjs';
import {
  VEHICLE_CATEGORIES,
  Vehicle,
  VehicleCategory,
  VehicleQueryParams
} from '../../../../core/models/vehicle.model';
import { VehicleService } from '../../../../core/services/vehicle.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { VehicleCardComponent } from '../../components/vehicle-card/vehicle-card.component';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

interface FilterState {
  category: VehicleCategory | '';
  available: 'true' | 'false' | '';
  sort: 'pricePerDay' | 'year' | '';
  order: 'asc' | 'desc';
  page: number;
}

const DEFAULT_FILTERS: FilterState = {
  category: '',
  available: '',
  sort: '',
  order: 'asc',
  page: 1
};

@Component({
  selector: 'app-vehicle-list',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    VehicleCardComponent,
    LoaderComponent,
    PaginationComponent
  ],
  template: `
    <section class="page container">
      <div class="page__header">
        <div>
          <h1 class="page__title">Catalogue de la flotte</h1>
          <p class="page__subtitle">
            Consultez, recherchez, filtrez et gérez l'ensemble des véhicules de l'agence.
          </p>
        </div>
        <a routerLink="/vehicles/new" class="btn btn--primary">
          + Nouveau véhicule
        </a>
      </div>

      <div class="filters-panel">
        <div class="filters-grid">
          <div class="field field--search">
            <label for="search-input">Recherche dynamique</label>
            <input
              id="search-input"
              type="search"
              class="input"
              placeholder="Marque, modèle ou immatriculation..."
              [ngModel]="searchQuery()"
              (ngModelChange)="onSearchChange($event)"
            />
          </div>

          <div class="field">
            <label for="category-select">Catégorie</label>
            <select
              id="category-select"
              class="input"
              [ngModel]="categoryFilter()"
              (ngModelChange)="onCategoryChange($event)"
            >
              <option value="">Toutes les catégories</option>
              @for (category of categories; track category) {
                <option [value]="category">{{ category }}</option>
              }
            </select>
          </div>

          <div class="field">
            <label for="availability-select">Disponibilité</label>
            <select
              id="availability-select"
              class="input"
              [ngModel]="availabilityFilter()"
              (ngModelChange)="onAvailabilityChange($event)"
            >
              <option value="">Tous les statuts</option>
              <option value="true">Disponible</option>
              <option value="false">Loué</option>
            </select>
          </div>

          <div class="field">
            <label for="sort-select">Trier par</label>
            <select
              id="sort-select"
              class="input"
              [ngModel]="sortField()"
              (ngModelChange)="onSortChange($event)"
            >
              <option value="">Par défaut</option>
              <option value="pricePerDay">Tarif journalier</option>
              <option value="year">Année</option>
            </select>
          </div>

          <div class="field">
            <label for="order-select">Ordre</label>
            <select
              id="order-select"
              class="input"
              [disabled]="!sortField()"
              [ngModel]="sortOrder()"
              (ngModelChange)="onOrderChange($event)"
            >
              <option value="asc">Croissant (↑)</option>
              <option value="desc">Décroissant (↓)</option>
            </select>
          </div>
        </div>

        <div class="filters-footer">
          <span class="filters-count">
            {{ totalItems() }} véhicule{{ totalItems() > 1 ? 's' : '' }} trouvé{{ totalItems() > 1 ? 's' : '' }}
          </span>
          <button
            type="button"
            class="btn btn--secondary btn--sm"
            (click)="resetFilters()"
          >
            Réinitialiser les filtres
          </button>
        </div>
      </div>

      @if (loading()) {
        <app-loader message="Chargement des véhicules..." />
      } @else if (errorMessage()) {
        <div class="state-box state-box--error">
          <h3>Impossible de charger les véhicules</h3>
          <p>{{ errorMessage() }}</p>
          <button type="button" class="btn btn--primary btn--sm" (click)="reload()">
            Réessayer
          </button>
        </div>
      } @else if (vehicles().length === 0) {
        <div class="state-box">
          <h3>Aucun véhicule trouvé</h3>
          <p>Aucun résultat ne correspond à vos critères actuels.</p>
          <button type="button" class="btn btn--secondary btn--sm" (click)="resetFilters()">
            Réinitialiser la recherche
          </button>
        </div>
      } @else {
        <div class="vehicle-grid">
          @for (vehicle of vehicles(); track vehicle.id) {
            <app-vehicle-card
              [vehicle]="vehicle"
              [busy]="busyVehicleId() === vehicle.id"
              (toggleAvailability)="onToggleAvailability($event)"
              (deleteRequest)="confirmDelete($event)"
            />
          }
        </div>

        <app-pagination
          [currentPage]="currentPage()"
          [pageSize]="pageSize"
          [totalItems]="totalItems()"
          (pageChange)="onPageChange($event)"
        />
      }
    </section>

    @if (vehicleToDelete(); as target) {
      <div class="modal-backdrop" (click)="cancelDelete()">
        <div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
          <h3 class="modal__title">Confirmer la suppression</h3>
          <p class="modal__text">
            Êtes-vous sûr de vouloir supprimer
            <strong>{{ target.brand }} {{ target.model }}</strong>
            ({{ target.plateNumber }}) ? Cette action est irréversible.
          </p>
          <div class="modal__actions">
            <button type="button" class="btn btn--secondary" (click)="cancelDelete()">
              Annuler
            </button>
            <button
              type="button"
              class="btn btn--danger"
              [disabled]="busyVehicleId() === target.id"
              (click)="executeDelete(target)"
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .filters-panel {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 1.25rem;
      margin-bottom: 1.75rem;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.03);
    }

    .filters-grid {
      display: grid;
      grid-template-columns: 2fr repeat(4, 1fr);
      gap: 0.9rem;
    }

    .filters-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1rem;
      padding-top: 0.9rem;
      border-top: 1px solid #f1f5f9;
    }

    .filters-count {
      font-size: 0.9rem;
      font-weight: 600;
      color: #475569;
    }

    .vehicle-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.35rem;
    }

    @media (max-width: 1024px) {
      .filters-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .field--search {
        grid-column: 1 / -1;
      }

      .vehicle-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 640px) {
      .filters-grid {
        grid-template-columns: 1fr;
      }

      .vehicle-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class VehicleListComponent implements OnInit {
  private readonly vehicleService = inject(VehicleService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = VEHICLE_CATEGORIES;
  readonly pageSize = 6;

  readonly vehicles = signal<Vehicle[]>([]);
  readonly totalItems = signal(0);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);
  readonly busyVehicleId = signal<number | null>(null);
  readonly vehicleToDelete = signal<Vehicle | null>(null);

  readonly searchQuery = signal('');
  readonly categoryFilter = signal<VehicleCategory | ''>('');
  readonly availabilityFilter = signal<'true' | 'false' | ''>('');
  readonly sortField = signal<'pricePerDay' | 'year' | ''>('');
  readonly sortOrder = signal<'asc' | 'desc'>('asc');
  readonly currentPage = signal(1);

  private readonly search$ = new BehaviorSubject<string>('');
  private readonly filters$ = new BehaviorSubject<FilterState>(DEFAULT_FILTERS);
  private readonly refresh$ = new Subject<void>();

  ngOnInit(): void {
    const debouncedSearch$ = this.search$.pipe(
      debounceTime(300),
      distinctUntilChanged()
    );

    combineLatest([
      debouncedSearch$,
      this.filters$,
      this.refresh$.pipe(startWith(undefined))
    ])
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap(([q, filters]) => {
          const query: VehicleQueryParams = {
            q,
            category: filters.category,
            available: filters.available,
            _sort: filters.sort,
            _order: filters.order,
            _page: filters.page,
            _limit: this.pageSize
          };

          return this.vehicleService.getVehicles(query).pipe(
            catchError(() => {
              this.errorMessage.set(
                'Vérifiez que JSON Server est bien démarré sur http://localhost:3000.'
              );
              return of(null);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((result) => {
        this.loading.set(false);
        if (result) {
          this.vehicles.set(result.data);
          this.totalItems.set(result.total);
        }
      });
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    this.currentPage.set(1);
    this.filters$.next({ ...this.filters$.value, page: 1 });
    this.search$.next(value);
  }

  onCategoryChange(value: VehicleCategory | ''): void {
    this.categoryFilter.set(value);
    this.updateFilters({ category: value, page: 1 });
  }

  onAvailabilityChange(value: 'true' | 'false' | ''): void {
    this.availabilityFilter.set(value);
    this.updateFilters({ available: value, page: 1 });
  }

  onSortChange(value: 'pricePerDay' | 'year' | ''): void {
    this.sortField.set(value);
    this.updateFilters({ sort: value, page: 1 });
  }

  onOrderChange(value: 'asc' | 'desc'): void {
    this.sortOrder.set(value);
    this.updateFilters({ order: value, page: 1 });
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    this.updateFilters({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  resetFilters(): void {
    this.searchQuery.set('');
    this.categoryFilter.set('');
    this.availabilityFilter.set('');
    this.sortField.set('');
    this.sortOrder.set('asc');
    this.currentPage.set(1);
    this.search$.next('');
    this.filters$.next(DEFAULT_FILTERS);
  }

  reload(): void {
    this.refresh$.next();
  }

  onToggleAvailability(vehicle: Vehicle): void {
    const nextAvailability = !vehicle.available;
    this.busyVehicleId.set(vehicle.id);

    this.vehicleService
      .toggleAvailability(vehicle.id, nextAvailability)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.busyVehicleId.set(null);
          this.notificationService.success(
            updated.available
              ? `${updated.brand} ${updated.model} marqué comme disponible.`
              : `${updated.brand} ${updated.model} marqué comme loué.`
          );
          this.reload();
        },
        error: () => {
          this.busyVehicleId.set(null);
          this.notificationService.error(
            'Erreur lors de la mise à jour de la disponibilité.'
          );
        }
      });
  }

  confirmDelete(vehicle: Vehicle): void {
    this.vehicleToDelete.set(vehicle);
  }

  cancelDelete(): void {
    this.vehicleToDelete.set(null);
  }

  executeDelete(vehicle: Vehicle): void {
    this.busyVehicleId.set(vehicle.id);
    this.vehicleService
      .deleteVehicle(vehicle.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busyVehicleId.set(null);
          this.vehicleToDelete.set(null);
          this.notificationService.success(
            `${vehicle.brand} ${vehicle.model} a été supprimé.`
          );
          const remainingOnPage = this.vehicles().length - 1;
          if (remainingOnPage === 0 && this.currentPage() > 1) {
            this.onPageChange(this.currentPage() - 1);
          } else {
            this.reload();
          }
        },
        error: () => {
          this.busyVehicleId.set(null);
          this.notificationService.error(
            'Erreur lors de la suppression du véhicule.'
          );
        }
      });
  }

  private updateFilters(partial: Partial<FilterState>): void {
    const next = { ...this.filters$.value, ...partial };
    this.currentPage.set(next.page);
    this.filters$.next(next);
  }
}
