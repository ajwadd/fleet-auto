# FleetAuto — Application de gestion d'une flotte automobile

Application Web Single Page Application (SPA) développée avec **Angular 17** (composants Standalone, Signals, RxJS, Reactive Forms, Lazy Loading) et **JSON Server 0.17.4** pour la gestion d'une flotte de véhicules de location.

## Fonctionnalités

- **Consultation & Fiche détaillée** : affichage des véhicules sous forme de cartes (marque, modèle, catégorie, année, immatriculation, kilométrage, tarif journalier en MAD, disponibilité) et page dédiée aux détails.
- **Recherche dynamique, filtres, tri et pagination serveur** :
  - Recherche en temps réel par marque, modèle ou immatriculation (`debounceTime(300)`, `distinctUntilChanged()`, `switchMap()`).
  - Filtres combinés par catégorie (`Citadine`, `Berline`, `SUV`, `Utilitaire`, `Luxe`) et par disponibilité (`Disponible` / `Loué`).
  - Tri par tarif journalier ou année (ordre croissant / décroissant).
  - Pagination côté serveur exploitant `_page`, `_limit` et l'en-tête `X-Total-Count`.
  - Réinitialisation rapide des filtres.
- **Gestion CRUD complète** :
  - Ajout et modification via un formulaire réactif partagé avec validations (`Validators`, année 2000–2027, tarif > 0, kilométrage ≥ 0, format d'immatriculation).
  - Suppression avec fenêtre de confirmation.
  - Changement rapide de disponibilité **Louer / Rendre** via `PATCH /vehicles/:id`.
  - Notifications de succès et d'erreur.
- **Simulateur de coût de location** : calcul réactif avec **Angular Signals** (`signal()` et `computed()`).
- **Tableau de bord** : indicateurs clés calculés avec `signal()` / `computed()` (total, disponibles, loués, tarif journalier moyen, revenu journalier potentiel des véhicules loués, répartition par catégorie).
- **Optimisation & Responsive** : Lazy Loading des routes via `loadComponent()` et design adaptatif Desktop / Tablette / Mobile.

## Architecture du projet

```text
src/
├── environments/
│   ├── environment.ts
│   └── environment.development.ts
└── app/
    ├── core/
    │   ├── models/vehicle.model.ts
    │   └── services/
    │       ├── vehicle.service.ts
    │       └── notification.service.ts
    ├── shared/components/
    │   ├── navbar/
    │   ├── loader/
    │   ├── pagination/
    │   └── toast/
    ├── features/
    │   ├── dashboard/
    │   └── vehicles/
    │       ├── pages/
    │       │   ├── vehicle-list/
    │       │   ├── vehicle-detail/
    │       │   └── vehicle-form/
    │       └── components/
    │           └── vehicle-card/
    ├── app.config.ts
    ├── app.routes.ts
    └── app.component.ts
```

## Prérequis

- **Node.js** 18+
- **npm** 9+

## Installation et démarrage

1. Installer les dépendances :

```bash
npm install
```

2. Démarrer l'API REST locale (**JSON Server 0.17.4** sur `http://localhost:3000`) dans un premier terminal :

```bash
npm run api
```

3. Démarrer l'application Angular (`http://localhost:4200`) dans un second terminal :

```bash
npm start
```

## Build de production

```bash
npm run build
```

Les fichiers compilés sont générés dans le dossier `dist/fleet-auto/`.
