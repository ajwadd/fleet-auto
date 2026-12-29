import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { Vehicle } from '../../../../core/models/vehicle.model';
import { VehicleService } from '../../../../core/services/vehicle.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-vehicle-detail',
  standalone: true,
  imports: [RouterLink, DecimalPipe, LoaderComponent],
  template: `
    <section class="page container">
      <div class="detail-top">
        <a routerLink="/vehicles" class="back-link">← Retour à la flotte</a>
      </div>

      @if (loading()) {
        <app-loader message="Chargement de la fiche véhicule..." />
      } @else if (errorMessage()) {
        <div class="state-box state-box--error">
          <h3>Véhicule introuvable</h3>
          <p>{{ errorMessage() }}</p>
          <a routerLink="/vehicles" class="btn btn--primary btn--sm">
            Retour au catalogue
          </a>
        </div>
      } @else {
        @if (vehicle(); as v) {
        <div class="detail-layout">
          <div class="detail-card">
            <div class="detail-card__media">
              <img
                [src]="v.image"
                [alt]="v.brand + ' ' + v.model"
                (error)="onImageError($event)"
              />
              <span
                class="badge detail-card__status"
                [class.badge--success]="v.available"
                [class.badge--danger]="!v.available"
              >
                {{ v.available ? 'Disponible' : 'Loué' }}
              </span>
            </div>

            <div class="detail-card__content">
              <div class="detail-card__title-row">
                <div>
                  <span class="detail-card__category">{{ v.category }}</span>
                  <h1 class="detail-card__title">{{ v.brand }} {{ v.model }}</h1>
                </div>
                <div class="detail-card__price">
                  <strong>{{ v.pricePerDay | number:'1.0-0' }} MAD</strong>
                  <span>/ jour</span>
                </div>
              </div>

              <div class="specs-grid">
                <div class="spec-tile">
                  <span class="spec-tile__label">Année</span>
                  <strong class="spec-tile__value">{{ v.year }}</strong>
                </div>
                <div class="spec-tile">
                  <span class="spec-tile__label">Immatriculation</span>
                  <strong class="spec-tile__value spec-tile__plate">{{ v.plateNumber }}</strong>
                </div>
                <div class="spec-tile">
                  <span class="spec-tile__label">Kilométrage</span>
                  <strong class="spec-tile__value">{{ v.mileage | number:'1.0-0' }} km</strong>
                </div>
                <div class="spec-tile">
                  <span class="spec-tile__label">Statut</span>
                  <strong class="spec-tile__value">
                    {{ v.available ? 'Prêt à la location' : 'Actuellement loué' }}
                  </strong>
                </div>
              </div>

              <div class="detail-actions">
                <button
                  type="button"
                  class="btn"
                  [class.btn--outline-warning]="v.available"
                  [class.btn--outline-success]="!v.available"
                  [disabled]="busy()"
                  (click)="onToggleAvailability(v)"
                >
                  {{ v.available ? 'Marquer comme loué' : 'Rendre disponible' }}
                </button>
                <a [routerLink]="['/vehicles', v.id, 'edit']" class="btn btn--secondary">
                  Modifier
                </a>
                <button
                  type="button"
                  class="btn btn--danger"
                  [disabled]="busy()"
                  (click)="showDeleteModal.set(true)"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>

          <aside class="simulator-card">
            <h2 class="simulator-card__title">Simulateur de location</h2>
            <p class="simulator-card__subtitle">
              Calculez instantanément le coût estimé pour ce véhicule.
            </p>

            <div class="simulator-controls">
              <label for="rental-days">Nombre de jours</label>
              <div class="stepper">
                <button
                  type="button"
                  class="stepper__btn"
                  [disabled]="days() <= 1"
                  (click)="decrementDays()"
                  aria-label="Diminuer le nombre de jours"
                >
                  −
                </button>
                <input
                  id="rental-days"
                  type="number"
                  min="1"
                  max="365"
                  class="input stepper__input"
                  [value]="days()"
                  (input)="onDaysInput($event)"
                />
                <button
                  type="button"
                  class="stepper__btn"
                  [disabled]="days() >= 365"
                  (click)="incrementDays()"
                  aria-label="Augmenter le nombre de jours"
                >
                  +
                </button>
              </div>
            </div>

            <div class="simulator-breakdown">
              <div class="simulator-row">
                <span>Tarif journalier</span>
                <strong>{{ v.pricePerDay | number:'1.0-0' }} MAD</strong>
              </div>
              <div class="simulator-row">
                <span>Durée sélectionnée</span>
                <strong>{{ days() }} jour{{ days() > 1 ? 's' : '' }}</strong>
              </div>
              <div class="simulator-total">
                <span>Coût total estimé</span>
                <strong>{{ totalCost() | number:'1.0-0' }} MAD</strong>
              </div>
            </div>
          </aside>
        </div>

        @if (showDeleteModal()) {
          <div class="modal-backdrop" (click)="showDeleteModal.set(false)">
            <div class="modal" role="dialog" aria-modal="true" (click)="$event.stopPropagation()">
              <h3 class="modal__title">Confirmer la suppression</h3>
              <p class="modal__text">
                Voulez-vous vraiment supprimer
                <strong>{{ v.brand }} {{ v.model }}</strong> ({{ v.plateNumber }}) ?
              </p>
              <div class="modal__actions">
                <button
                  type="button"
                  class="btn btn--secondary"
                  (click)="showDeleteModal.set(false)"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  class="btn btn--danger"
                  [disabled]="busy()"
                  (click)="onDelete(v)"
                >
                  Supprimer définitivement
                </button>
              </div>
            </div>
          </div>
        }
        }
      }
    </section>
  `,
  styles: [`
    .detail-top {
      margin-bottom: 1.25rem;
    }

    .back-link {
      color: #2563eb;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .back-link:hover {
      text-decoration: underline;
    }

    .detail-layout {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1.5rem;
      align-items: start;
    }

    .detail-card,
    .simulator-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.05);
    }

    .detail-card__media {
      position: relative;
      height: 360px;
      background: #e2e8f0;
    }

    .detail-card__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .detail-card__status {
      position: absolute;
      top: 16px;
      right: 16px;
      font-size: 0.88rem;
      padding: 0.35rem 0.85rem;
    }

    .detail-card__content {
      padding: 1.5rem;
    }

    .detail-card__title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .detail-card__category {
      display: inline-block;
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #2563eb;
      background: #eff6ff;
      padding: 0.25rem 0.65rem;
      border-radius: 999px;
      margin-bottom: 0.45rem;
    }

    .detail-card__title {
      margin: 0;
      font-size: 1.85rem;
      color: #0f172a;
    }

    .detail-card__price strong {
      font-size: 1.75rem;
      color: #2563eb;
    }

    .detail-card__price span {
      color: #64748b;
      margin-left: 0.25rem;
    }

    .specs-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.9rem;
      margin-bottom: 1.5rem;
    }

    .spec-tile {
      background: #f8fafc;
      border: 1px solid #f1f5f9;
      border-radius: 12px;
      padding: 0.9rem 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }

    .spec-tile__label {
      font-size: 0.78rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #64748b;
    }

    .spec-tile__value {
      font-size: 1.02rem;
      color: #0f172a;
    }

    .spec-tile__plate {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .detail-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid #f1f5f9;
    }

    .simulator-card {
      padding: 1.5rem;
      position: sticky;
      top: 88px;
    }

    .simulator-card__title {
      margin: 0 0 0.35rem;
      font-size: 1.25rem;
      color: #0f172a;
    }

    .simulator-card__subtitle {
      margin: 0 0 1.25rem;
      font-size: 0.9rem;
      color: #64748b;
    }

    .simulator-controls {
      margin-bottom: 1.25rem;
    }

    .simulator-controls label {
      display: block;
      font-size: 0.85rem;
      font-weight: 600;
      color: #334155;
      margin-bottom: 0.5rem;
    }

    .stepper {
      display: grid;
      grid-template-columns: 44px 1fr 44px;
      gap: 0.5rem;
    }

    .stepper__btn {
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      background: #f8fafc;
      font-size: 1.25rem;
      font-weight: 700;
      color: #0f172a;
      cursor: pointer;
    }

    .stepper__btn:hover:not(:disabled) {
      background: #eff6ff;
      border-color: #2563eb;
      color: #2563eb;
    }

    .stepper__btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .stepper__input {
      text-align: center;
      font-weight: 700;
      font-size: 1.05rem;
    }

    .simulator-breakdown {
      background: #f8fafc;
      border-radius: 12px;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.7rem;
    }

    .simulator-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.92rem;
      color: #475569;
    }

    .simulator-total {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      padding-top: 0.8rem;
      border-top: 1px solid #e2e8f0;
      font-weight: 600;
      color: #0f172a;
    }

    .simulator-total strong {
      font-size: 1.45rem;
      color: #2563eb;
    }

    @media (max-width: 960px) {
      .detail-layout {
        grid-template-columns: 1fr;
      }

      .simulator-card {
        position: static;
      }
    }

    @media (max-width: 640px) {
      .detail-card__media {
        height: 230px;
      }

      .specs-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class VehicleDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vehicleService = inject(VehicleService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly vehicle = signal<Vehicle | null>(null);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly showDeleteModal = signal(false);

  // Rental simulator signals
  readonly days = signal(1);
  readonly totalCost = computed(() => {
    const current = this.vehicle();
    return current ? this.days() * current.pricePerDay : 0;
  });

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        switchMap((params) => {
          const id = Number(params.get('id'));
          if (!id || Number.isNaN(id)) {
            this.errorMessage.set('Identifiant de véhicule invalide.');
            return of(null);
          }
          this.loading.set(true);
          this.errorMessage.set(null);
          return this.vehicleService.getVehicleById(id).pipe(
            catchError(() => {
              this.errorMessage.set(
                'Ce véhicule n\'existe pas ou le serveur JSON Server est inaccessible.'
              );
              return of(null);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((vehicle) => {
        this.loading.set(false);
        this.vehicle.set(vehicle);
      });
  }

  incrementDays(): void {
    this.days.update((d) => Math.min(365, d + 1));
  }

  decrementDays(): void {
    this.days.update((d) => Math.max(1, d - 1));
  }

  onDaysInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(value)) {
      this.days.set(Math.min(365, Math.max(1, Math.floor(value))));
    }
  }

  onToggleAvailability(vehicle: Vehicle): void {
    this.busy.set(true);
    this.vehicleService
      .toggleAvailability(vehicle.id, !vehicle.available)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.busy.set(false);
          this.vehicle.set(updated);
          this.notificationService.success(
            updated.available
              ? 'Le véhicule est désormais disponible.'
              : 'Le véhicule est désormais marqué comme loué.'
          );
        },
        error: () => {
          this.busy.set(false);
          this.notificationService.error(
            'Impossible de mettre à jour la disponibilité.'
          );
        }
      });
  }

  onDelete(vehicle: Vehicle): void {
    this.busy.set(true);
    this.vehicleService
      .deleteVehicle(vehicle.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.showDeleteModal.set(false);
          this.notificationService.success(
            `${vehicle.brand} ${vehicle.model} a été supprimé.`
          );
          this.router.navigate(['/vehicles']);
        },
        error: () => {
          this.busy.set(false);
          this.notificationService.error(
            'Erreur lors de la suppression du véhicule.'
          );
        }
      });
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src =
      'data:image/svg+xml;utf8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
          <rect width="800" height="450" fill="#e2e8f0"/>
          <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#64748b" font-family="Arial, sans-serif" font-size="24">Image indisponible</text>
        </svg>`
      );
  }
}
