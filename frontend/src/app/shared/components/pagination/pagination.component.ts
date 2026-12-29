import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  standalone: true,
  template: `
    @if (totalPages > 1) {
      <nav class="pagination" aria-label="Pagination des véhicules">
        <div class="pagination__info">
          Page <strong>{{ currentPage }}</strong> sur <strong>{{ totalPages }}</strong>
          <span class="pagination__count">({{ totalItems }} résultat{{ totalItems > 1 ? 's' : '' }})</span>
        </div>

        <div class="pagination__controls">
          <button
            type="button"
            class="pagination__btn"
            [disabled]="currentPage <= 1"
            (click)="goToPage(currentPage - 1)"
          >
            ← Précédent
          </button>

          @for (page of pages; track page) {
            <button
              type="button"
              class="pagination__btn pagination__btn--num"
              [class.pagination__btn--active]="page === currentPage"
              (click)="goToPage(page)"
            >
              {{ page }}
            </button>
          }

          <button
            type="button"
            class="pagination__btn"
            [disabled]="currentPage >= totalPages"
            (click)="goToPage(currentPage + 1)"
          >
            Suivant →
          </button>
        </div>
      </nav>
    }
  `,
  styles: [`
    .pagination {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-top: 2rem;
      padding-top: 1.25rem;
      border-top: 1px solid #e2e8f0;
    }

    .pagination__info {
      color: #475569;
      font-size: 0.92rem;
    }

    .pagination__count {
      margin-left: 0.35rem;
      color: #64748b;
    }

    .pagination__controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.4rem;
    }

    .pagination__btn {
      padding: 0.5rem 0.9rem;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      background: #ffffff;
      color: #1e293b;
      font-weight: 500;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .pagination__btn:hover:not(:disabled) {
      border-color: #2563eb;
      color: #2563eb;
      background: #eff6ff;
    }

    .pagination__btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .pagination__btn--num {
      min-width: 38px;
      padding: 0.5rem 0.65rem;
    }

    .pagination__btn--active {
      background: #2563eb;
      border-color: #2563eb;
      color: #ffffff;
    }

    .pagination__btn--active:hover:not(:disabled) {
      background: #1d4ed8;
      color: #ffffff;
    }
  `]
})
export class PaginationComponent {
  @Input() currentPage = 1;
  @Input() pageSize = 6;
  @Input() totalItems = 0;

  @Output() pageChange = new EventEmitter<number>();

  get totalPages(): number {
    return Math.ceil(this.totalItems / this.pageSize);
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index + 1);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }
}
