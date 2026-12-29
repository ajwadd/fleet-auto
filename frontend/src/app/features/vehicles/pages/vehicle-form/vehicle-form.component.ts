import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  VEHICLE_CATEGORIES,
  VehiclePayload
} from '../../../../core/models/vehicle.model';
import { VehicleService } from '../../../../core/services/vehicle.service';
import { NotificationService } from '../../../../core/services/notification.service';
import { LoaderComponent } from '../../../../shared/components/loader/loader.component';

const PLATE_PATTERN = /^[A-Z0-9]{1,6}-[A-Z0-9]{1,3}-[A-Z0-9]{1,4}$/i;
const IMAGE_URL_PATTERN = /^https?:\/\/.+/i;

@Component({
  selector: 'app-vehicle-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LoaderComponent],
  template: `
    <section class="page container">
      <div class="page__header">
        <div>
          <a routerLink="/vehicles" class="back-link">← Retour à la flotte</a>
          <h1 class="page__title">
            {{ isEditMode() ? 'Modifier le véhicule' : 'Ajouter un véhicule' }}
          </h1>
          <p class="page__subtitle">
            {{
              isEditMode()
                ? 'Mettez à jour les informations du véhicule sélectionné.'
                : 'Renseignez les caractéristiques du nouveau véhicule à ajouter à la flotte.'
            }}
          </p>
        </div>
      </div>

      @if (loading()) {
        <app-loader message="Chargement des données du véhicule..." />
      } @else {
        <form class="form-card" [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
          <div class="form-grid">
            <div class="field">
              <label for="brand">Marque *</label>
              <input
                id="brand"
                type="text"
                class="input"
                placeholder="Ex: Dacia, Renault, Mercedes-Benz"
                formControlName="brand"
                [class.input--invalid]="isInvalid('brand')"
              />
              @if (isInvalid('brand')) {
                <small class="field__error">La marque est obligatoire.</small>
              }
            </div>

            <div class="field">
              <label for="model">Modèle *</label>
              <input
                id="model"
                type="text"
                class="input"
                placeholder="Ex: Duster, Clio 5, Classe E"
                formControlName="model"
                [class.input--invalid]="isInvalid('model')"
              />
              @if (isInvalid('model')) {
                <small class="field__error">Le modèle est obligatoire.</small>
              }
            </div>

            <div class="field">
              <label for="category">Catégorie *</label>
              <select
                id="category"
                class="input"
                formControlName="category"
                [class.input--invalid]="isInvalid('category')"
              >
                <option value="" disabled>Sélectionner une catégorie</option>
                @for (cat of categories; track cat) {
                  <option [value]="cat">{{ cat }}</option>
                }
              </select>
              @if (isInvalid('category')) {
                <small class="field__error">Veuillez choisir une catégorie.</small>
              }
            </div>

            <div class="field">
              <label for="year">Année (2000 – 2027) *</label>
              <input
                id="year"
                type="number"
                class="input"
                placeholder="2024"
                formControlName="year"
                [class.input--invalid]="isInvalid('year')"
              />
              @if (isInvalid('year')) {
                <small class="field__error">
                  L'année doit être comprise entre 2000 et 2027.
                </small>
              }
            </div>

            <div class="field">
              <label for="plateNumber">Immatriculation *</label>
              <input
                id="plateNumber"
                type="text"
                class="input"
                placeholder="Ex: 45821-A-26 ou AB-123-CD"
                formControlName="plateNumber"
                [class.input--invalid]="isInvalid('plateNumber')"
              />
              @if (isInvalid('plateNumber')) {
                <small class="field__error">
                  Format invalide (ex: 45821-A-26 ou AB-123-CD).
                </small>
              }
            </div>

            <div class="field">
              <label for="pricePerDay">Tarif journalier (MAD) *</label>
              <input
                id="pricePerDay"
                type="number"
                class="input"
                placeholder="420"
                formControlName="pricePerDay"
                [class.input--invalid]="isInvalid('pricePerDay')"
              />
              @if (isInvalid('pricePerDay')) {
                <small class="field__error">
                  Le tarif journalier doit être strictement supérieur à 0.
                </small>
              }
            </div>

            <div class="field">
              <label for="mileage">Kilométrage (km) *</label>
              <input
                id="mileage"
                type="number"
                class="input"
                placeholder="25000"
                formControlName="mileage"
                [class.input--invalid]="isInvalid('mileage')"
              />
              @if (isInvalid('mileage')) {
                <small class="field__error">
                  Le kilométrage doit être supérieur ou égal à 0.
                </small>
              }
            </div>

            <div class="field field--checkbox">
              <label class="checkbox-label">
                <input type="checkbox" formControlName="available" />
                <span>Véhicule disponible à la location</span>
              </label>
            </div>

            <div class="field field--full">
              <label for="image">URL de l'image *</label>
              <input
                id="image"
                type="url"
                class="input"
                placeholder="https://images.unsplash.com/..."
                formControlName="image"
                [class.input--invalid]="isInvalid('image')"
              />
              @if (isInvalid('image')) {
                <small class="field__error">
                  Veuillez fournir une URL d'image valide (http:// ou https://).
                </small>
              }
            </div>
          </div>

          @if (form.get('image')?.valid && form.get('image')?.value) {
            <div class="image-preview">
              <span class="image-preview__label">Aperçu de l'image</span>
              <img [src]="form.get('image')?.value" alt="Aperçu du véhicule" />
            </div>
          }

          <div class="form-actions">
            <a routerLink="/vehicles" class="btn btn--secondary">Annuler</a>
            <button
              type="submit"
              class="btn btn--primary"
              [disabled]="submitting()"
            >
              {{
                submitting()
                  ? 'Enregistrement...'
                  : isEditMode()
                    ? 'Enregistrer les modifications'
                    : 'Ajouter le véhicule'
              }}
            </button>
          </div>
        </form>
      }
    </section>
  `,
  styles: [`
    .back-link {
      display: inline-block;
      margin-bottom: 0.5rem;
      color: #2563eb;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.92rem;
    }

    .back-link:hover {
      text-decoration: underline;
    }

    .form-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 1.75rem;
      max-width: 860px;
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.04);
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.15rem;
    }

    .field--full {
      grid-column: 1 / -1;
    }

    .field--checkbox {
      display: flex;
      align-items: flex-end;
      padding-bottom: 0.55rem;
    }

    .checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      font-weight: 600;
      color: #1e293b;
      cursor: pointer;
    }

    .checkbox-label input {
      width: 18px;
      height: 18px;
      accent-color: #2563eb;
    }

    .field__error {
      display: block;
      margin-top: 0.3rem;
      color: #dc2626;
      font-size: 0.82rem;
      font-weight: 500;
    }

    .image-preview {
      margin-top: 1.25rem;
      padding: 1rem;
      background: #f8fafc;
      border: 1px dashed #cbd5e1;
      border-radius: 12px;
    }

    .image-preview__label {
      display: block;
      font-size: 0.8rem;
      font-weight: 600;
      color: #64748b;
      margin-bottom: 0.65rem;
    }

    .image-preview img {
      max-height: 220px;
      width: 100%;
      object-fit: cover;
      border-radius: 10px;
      display: block;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      margin-top: 1.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid #f1f5f9;
    }

    @media (max-width: 640px) {
      .form-card {
        padding: 1.25rem;
      }

      .form-grid {
        grid-template-columns: 1fr;
      }

      .form-actions {
        flex-direction: column-reverse;
      }
    }
  `]
})
export class VehicleFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly vehicleService = inject(VehicleService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly categories = VEHICLE_CATEGORIES;
  readonly isEditMode = signal(false);
  readonly loading = signal(false);
  readonly submitting = signal(false);

  private vehicleId: number | null = null;

  readonly form: FormGroup = this.fb.group({
    brand: ['', [Validators.required, Validators.minLength(2)]],
    model: ['', [Validators.required, Validators.minLength(1)]],
    category: ['', [Validators.required]],
    year: [
      new Date().getFullYear(),
      [Validators.required, Validators.min(2000), Validators.max(2027)]
    ],
    plateNumber: ['', [Validators.required, Validators.pattern(PLATE_PATTERN)]],
    pricePerDay: [null, [Validators.required, Validators.min(1)]],
    mileage: [0, [Validators.required, Validators.min(0)]],
    available: [true],
    image: ['', [Validators.required, Validators.pattern(IMAGE_URL_PATTERN)]]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.vehicleId = Number(idParam);
      this.isEditMode.set(true);
      this.loadVehicle(this.vehicleId);
    }
  }

  isInvalid(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notificationService.error(
        'Veuillez corriger les erreurs dans le formulaire.'
      );
      return;
    }

    const raw = this.form.getRawValue();
    const payload: VehiclePayload = {
      brand: String(raw.brand).trim(),
      model: String(raw.model).trim(),
      category: raw.category,
      year: Number(raw.year),
      plateNumber: String(raw.plateNumber).trim().toUpperCase(),
      pricePerDay: Number(raw.pricePerDay),
      mileage: Number(raw.mileage),
      available: Boolean(raw.available),
      image: String(raw.image).trim()
    };

    this.submitting.set(true);

    const request$ =
      this.isEditMode() && this.vehicleId !== null
        ? this.vehicleService.updateVehicle(this.vehicleId, payload)
        : this.vehicleService.createVehicle(payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (saved) => {
        this.submitting.set(false);
        this.notificationService.success(
          this.isEditMode()
            ? `${saved.brand} ${saved.model} a été mis à jour.`
            : `${saved.brand} ${saved.model} a été ajouté à la flotte.`
        );
        this.router.navigate(['/vehicles', saved.id]);
      },
      error: () => {
        this.submitting.set(false);
        this.notificationService.error(
          'Une erreur est survenue lors de l\'enregistrement.'
        );
      }
    });
  }

  private loadVehicle(id: number): void {
    this.loading.set(true);
    this.vehicleService
      .getVehicleById(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (vehicle) => {
          this.loading.set(false);
          this.form.patchValue({
            brand: vehicle.brand,
            model: vehicle.model,
            category: vehicle.category,
            year: vehicle.year,
            plateNumber: vehicle.plateNumber,
            pricePerDay: vehicle.pricePerDay,
            mileage: vehicle.mileage,
            available: vehicle.available,
            image: vehicle.image
          });
        },
        error: () => {
          this.loading.set(false);
          this.notificationService.error(
            'Impossible de charger le véhicule à modifier.'
          );
          this.router.navigate(['/vehicles']);
        }
      });
  }
}
