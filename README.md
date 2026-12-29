# FleetAuto — Application de gestion d'une flotte automobile

Application Web full-stack avec séparation stricte entre le **Frontend (Angular 17)** et le **Backend (Laravel 11 REST API)**.

## Architecture du dépôt

```text
fleet-auto/
├── frontend/          # Application SPA Angular 17 (Standalone, Signals, RxJS, Reactive Forms)
├── backend/           # API REST Laravel 11 + Sanctum (CRUD, validations, sécurité)
├── docker-compose.yml # Orchestration Frontend + Backend + MySQL
└── README.md
```

## Fonctionnalités Frontend (`frontend/`)

- **Consultation & Fiche détaillée** : cartes véhicules (marque, modèle, catégorie, année, immatriculation, kilométrage, tarif journalier en MAD, disponibilité) et page détaillée.
- **Recherche dynamique, filtres, tri et pagination serveur** : `debounceTime(300)`, `distinctUntilChanged()`, `switchMap()`, filtres catégorie/disponibilité, tri par tarif ou année, pagination `_page` / `_limit` + `X-Total-Count`.
- **Gestion CRUD complète** : création, modification (formulaire réactif partagé avec validations), suppression avec confirmation, changement rapide **Louer / Rendre** (`PATCH`), notifications toast.
- **Simulateur de coût de location & Tableau de bord** : calculs réactifs via Angular Signals (`signal()` et `computed()`).
- **Optimisation** : Lazy Loading des routes (`loadComponent()`) et design responsive.

## Démarrage rapide

### 1. Frontend seul (mode Angular + JSON Server)

```bash
cd frontend
npm install
npm run api     # API locale sur http://localhost:3000
npm start       # Application Angular sur http://localhost:4200
```

### 2. Stack complète avec Docker (Frontend + Backend Laravel + MySQL)

1. Créez votre fichier local `backend/.env` à partir de `backend/.env.example` et renseignez vos variables d'environnement localement (ne jamais versionner `.env`).
2. Lancez les services :

```bash
docker compose up --build
```

## Build de production Frontend

```bash
cd frontend
npm run build
```

## Sécurité

- Aucune clé, aucun token ni mot de passe n'est stocké dans le dépôt ou dans la documentation.
- Les fichiers `.env`, `*.key` et `*.pem` sont exclus par `.gitignore`.
