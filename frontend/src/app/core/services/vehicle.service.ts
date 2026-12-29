import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  PaginatedResponse,
  Vehicle,
  VehiclePayload,
  VehicleQueryParams
} from '../models/vehicle.model';

@Injectable({
  providedIn: 'root'
})
export class VehicleService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/vehicles`;

  getVehicles(query: VehicleQueryParams = {}): Observable<PaginatedResponse<Vehicle>> {
    let params = new HttpParams();

    if (query.q && query.q.trim()) {
      params = params.set('q', query.q.trim());
    }
    if (query.category) {
      params = params.set('category', query.category);
    }
    if (query.available === 'true' || query.available === 'false') {
      params = params.set('available', query.available);
    }
    if (query._sort) {
      params = params.set('_sort', query._sort);
      params = params.set('_order', query._order ?? 'asc');
    }
    if (query._page !== undefined) {
      params = params.set('_page', String(query._page));
    }
    if (query._limit !== undefined) {
      params = params.set('_limit', String(query._limit));
    }

    return this.http
      .get<Vehicle[]>(this.apiUrl, { params, observe: 'response' })
      .pipe(
        map((response) => {
          const data = response.body ?? [];
          const totalHeader = response.headers.get('X-Total-Count');
          const total = totalHeader !== null ? Number(totalHeader) : data.length;
          return { data, total };
        })
      );
  }

  getAllVehicles(): Observable<Vehicle[]> {
    return this.http.get<Vehicle[]>(this.apiUrl);
  }

  getVehicleById(id: number): Observable<Vehicle> {
    return this.http.get<Vehicle>(`${this.apiUrl}/${id}`);
  }

  createVehicle(payload: VehiclePayload): Observable<Vehicle> {
    return this.http.post<Vehicle>(this.apiUrl, payload);
  }

  updateVehicle(id: number, payload: VehiclePayload): Observable<Vehicle> {
    return this.http.put<Vehicle>(`${this.apiUrl}/${id}`, { ...payload, id });
  }

  toggleAvailability(id: number, available: boolean): Observable<Vehicle> {
    return this.http.patch<Vehicle>(`${this.apiUrl}/${id}`, { available });
  }

  deleteVehicle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
