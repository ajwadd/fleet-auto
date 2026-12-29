import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Vehicle } from '../../../../core/models/vehicle.model';

@Component({
  selector: 'app-vehicle-card',
  standalone: true,
  imports: [RouterLink, DecimalPipe],
  template: `
    <article class="card">
      <div class="card__media">
        <img
          [src]="vehicle.image"
          [alt]="vehicle.brand + ' ' + vehicle.model"
          loading="lazy"
          (error)="onImageError($event)"
        />
        <span class="badge card__category">{{ vehicle.category }}</span>
        <span
          class="badge card__status"
          [class.badge--success]="vehicle.available"
          [class.badge--danger]="!vehicle.available"
        >
          {{ vehicle.available ? 'Disponible' : 'Loué' }}
        </span>
      </div>

      <div class="card__body">
        <div class="card__header">
          <h3 class="card__title">
            <a [routerLink]="['/vehicles', vehicle.id]">
              {{ vehicle.brand }} {{ vehicle.model }}
            </a>
          </h3>
          <span class="card__year">{{ vehicle.year }}</span>
        </div>

        <div class="card__specs">
          <div class="card__spec">
            <span class="card__spec-label">Immatriculation</span>
            <span class="card__spec-value card__plate">{{ vehicle.plateNumber }}</span>
          </div>
          <div class="card__spec">
            <span class="card__spec-label">Kilométrage</span>
            <span class="card__spec-value">{{ vehicle.mileage | number:'1.0-0' }} km</span>
          </div>
        </div>

        <div class="card__price-row">
          <div class="card__price">
            <strong>{{ vehicle.pricePerDay | number:'1.0-0' }} MAD</strong>
            <span>/ jour</span>
          </div>
          <button
            type="button"
            class="btn btn--sm"
            [class.btn--outline-warning]="vehicle.available"
            [class.btn--outline-success]="!vehicle.available"
            [disabled]="busy"
            (click)="toggleAvailability.emit(vehicle)"
          >
            {{ vehicle.available ? 'Louer' : 'Rendre' }}
          </button>
        </div>

        <div class="card__actions">
          <a [routerLink]="['/vehicles', vehicle.id]" class="btn btn--primary btn--sm">
            Détails
          </a>
          <a [routerLink]="['/vehicles', vehicle.id, 'edit']" class="btn btn--secondary btn--sm">
            Modifier
          </a>
          <button
            type="button"
            class="btn btn--danger-ghost btn--sm"
            [disabled]="busy"
            (click)="deleteRequest.emit(vehicle)"
          >
            Supprimer
          </button>
        </div>
      </div>
    </article>
  `,
  styles: [`
    .card {
      display: flex;
      flex-direction: column;
      background: #ffffff;
      border-radius: 14px;
      border: 1px solid #e2e8f0;
      overflow: hidden;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .card:hover {
      transform: translateY(-3px);
      box-shadow: 0 12px 24px rgba(15, 23, 42, 0.09);
    }

    .card__media {
      position: relative;
      height: 195px;
      background: #e2e8f0;
      overflow: hidden;
    }

    .card__media img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .card__category {
      position: absolute;
      top: 12px;
      left: 12px;
      background: rgba(15, 23, 42, 0.82);
      color: #f8fafc;
      backdrop-filter: blur(4px);
    }

    .card__status {
      position: absolute;
      top: 12px;
      right: 12px;
    }

    .card__body {
      padding: 1.15rem;
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
      flex: 1;
    }

    .card__header {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 0.5rem;
    }

    .card__title {
      margin: 0;
      font-size: 1.12rem;
      font-weight: 700;
      color: #0f172a;
    }

    .card__title a {
      color: inherit;
      text-decoration: none;
    }

    .card__title a:hover {
      color: #2563eb;
    }

    .card__year {
      font-size: 0.85rem;
      font-weight: 600;
      color: #64748b;
      background: #f1f5f9;
      padding: 0.2rem 0.55rem;
      border-radius: 6px;
    }

    .card__specs {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.65rem;
      padding: 0.7rem;
      background: #f8fafc;
      border-radius: 10px;
    }

    .card__spec {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
    }

    .card__spec-label {
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #64748b;
    }

    .card__spec-value {
      font-size: 0.9rem;
      font-weight: 600;
      color: #1e293b;
    }

    .card__plate {
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    }

    .card__price-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding-top: 0.25rem;
    }

    .card__price strong {
      font-size: 1.25rem;
      color: #2563eb;
    }

    .card__price span {
      font-size: 0.85rem;
      color: #64748b;
      margin-left: 0.2rem;
    }

    .card__actions {
      display: grid;
      grid-template-columns: 1fr 1fr auto;
      gap: 0.5rem;
      margin-top: auto;
      padding-top: 0.75rem;
      border-top: 1px solid #f1f5f9;
    }
  `]
})
export class VehicleCardComponent {
  @Input({ required: true }) vehicle!: Vehicle;
  @Input() busy = false;

  @Output() toggleAvailability = new EventEmitter<Vehicle>();
  @Output() deleteRequest = new EventEmitter<Vehicle>();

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
