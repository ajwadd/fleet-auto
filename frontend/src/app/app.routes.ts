import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'vehicles',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    title: 'Tableau de bord — FleetAuto',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      )
  },
  {
    path: 'vehicles',
    title: 'Flotte — FleetAuto',
    loadComponent: () =>
      import('./features/vehicles/pages/vehicle-list/vehicle-list.component').then(
        (m) => m.VehicleListComponent
      )
  },
  {
    path: 'vehicles/new',
    title: 'Ajouter un véhicule — FleetAuto',
    loadComponent: () =>
      import('./features/vehicles/pages/vehicle-form/vehicle-form.component').then(
        (m) => m.VehicleFormComponent
      )
  },
  {
    path: 'vehicles/:id/edit',
    title: 'Modifier un véhicule — FleetAuto',
    loadComponent: () =>
      import('./features/vehicles/pages/vehicle-form/vehicle-form.component').then(
        (m) => m.VehicleFormComponent
      )
  },
  {
    path: 'vehicles/:id',
    title: 'Détail du véhicule — FleetAuto',
    loadComponent: () =>
      import('./features/vehicles/pages/vehicle-detail/vehicle-detail.component').then(
        (m) => m.VehicleDetailComponent
      )
  },
  {
    path: '**',
    redirectTo: 'vehicles'
  }
];
