export type VehicleCategory =
  | 'Citadine'
  | 'Berline'
  | 'SUV'
  | 'Utilitaire'
  | 'Luxe';

export const VEHICLE_CATEGORIES: readonly VehicleCategory[] = [
  'Citadine',
  'Berline',
  'SUV',
  'Utilitaire',
  'Luxe'
] as const;

export interface Vehicle {
  id: number;
  brand: string;
  model: string;
  category: VehicleCategory;
  year: number;
  plateNumber: string;
  pricePerDay: number;
  mileage: number;
  available: boolean;
  image: string;
}

export type VehiclePayload = Omit<Vehicle, 'id'>;

export interface VehicleQueryParams {
  q?: string;
  category?: VehicleCategory | '';
  available?: 'true' | 'false' | '';
  _sort?: 'pricePerDay' | 'year' | '';
  _order?: 'asc' | 'desc';
  _page?: number;
  _limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
}
