# 02 — Architecture

## Vue d'ensemble

Deux projets dans le même dépôt, reliés par les **npm workspaces** (un seul `npm install`, une seule commande `npm run dev` pour tout lancer). TypeScript partout.

```
/
├── backend/                 API REST : Express 5 + Prisma 7 (PostgreSQL)
├── frontend/                Site React 19 + Vite (espace client + espace admin)
├── documentation-ia/        Cette documentation
├── docker-compose.yml       PostgreSQL local (développement uniquement)
├── eslint.config.js         Lint commun aux deux projets
├── tsconfig.base.json       Options TypeScript strictes communes
└── package.json             Scripts globaux (dev, build, check, db:...)
```

## Versions principales

Node ≥ 24 · TypeScript 6.0 · Express 5 · Prisma 7 (adaptateur `@prisma/adapter-pg`) · Zod 4 · React 19 · React Router 8 · TanStack Query 5 · Tailwind CSS 4 · Vite 8 · Vitest 5.

## `backend/` — architecture MVC classique

```
backend/
├── prisma/schema.prisma        Modèles de la base (ajoutés étape par étape)
├── prisma.config.ts            Config Prisma (chemin du schéma, URL de la base)
├── src/
│   ├── server.ts               Démarre le serveur HTTP + arrêt propre
│   ├── app.ts                  Application Express : middlewares, routes, erreurs
│   ├── config/
│   │   ├── env.ts              Variables d'environnement validées par Zod
│   │   └── database.ts         Client Prisma unique + isDatabaseUp()
│   ├── routes/                 URL → controller
│   │   ├── index.ts            Regroupe toutes les routes sous /api
│   │   └── healthRoutes.ts
│   ├── controllers/            Lit la requête, appelle le service, renvoie la réponse
│   │   └── healthController.ts
│   ├── services/               Logique métier + accès à la base (créé à l'étape 2)
│   ├── middlewares/            errorHandler, notFound, rateLimiter (+ auth plus tard)
│   ├── utils/                  logger, HttpError
│   └── generated/prisma/       Client Prisma généré (ignoré par git)
├── tests/                      Tests Vitest + Supertest
└── tsup.config.ts              Build de production → dist/server.js
```

### Le chemin d'une requête

```
routes/carRoutes.ts         router.get('/:id', getCar)
  → controllers/carController.ts   valide l'entrée (Zod), appelle le service, res.json(...)
    → services/carService.ts       règles métier + Prisma (aucune notion de req/res)
      → PostgreSQL
```

Pour ajouter une fonctionnalité (ex. véhicules) : créer `carRoutes.ts`, `carController.ts`, `carService.ts`, puis brancher la route dans `routes/index.ts`.

### Ordre des middlewares (`app.ts`)

1. `trust proxy` (vraie IP derrière l'hébergeur)
2. `helmet` (en-têtes de sécurité) → `cors` (liste blanche) → `rateLimiter` sur `/api`
3. `compression` → `express.json({ limit: '100kb' })`
4. `httpLogger` (logs courts : méthode, URL, statut)
5. Routes `/api/*`
6. `notFound` → `errorHandler` (toujours en dernier)

### Gestion des erreurs

- Dans le code : `throw new HttpError('NOT_FOUND', 'Véhicule introuvable')`.
- Express 5 transmet automatiquement les erreurs des fonctions `async`.
- `errorHandler` convertit tout en `{ error: { code, message, details? } }` ; une `ZodError` devient `VALIDATION_ERROR` ; une erreur inconnue devient `INTERNAL_ERROR` (détail uniquement dans les logs).

### Tests sans base de données

Les tests importent `app` et remplacent `config/database.ts` par une fausse version avec `vi.mock` : ils tournent sans PostgreSQL.

## `frontend/` — structure React classique

```
frontend/src/
├── main.tsx              Point d'entrée : TanStack Query + Router
├── App.tsx               Liste des pages (routes)
├── index.css             Tailwind
├── pages/                Une page = une route (HomePage, NotFoundPage...)
├── components/           Composants réutilisables (Layout, ApiStatus...)
├── services/api.ts       Toutes les fonctions d'appel à l'API
└── types/api.ts          Types des réponses de l'API
```

- Imports relatifs (`../components/Layout`), un composant par fichier, `export default`.
- En dev, Vite **redirige `/api` vers `http://localhost:3000`** : le front appelle toujours `/api/...` (même origine, cookies simples).
- `services/api.ts` contient une fonction par route (`getHealth()`, plus tard `getCars()`...) qui lève une `ApiError(status, code, message)` en cas d'erreur.
- Les types de `types/api.ts` doivent correspondre aux réponses du backend : les mettre à jour en même temps que le controller.

## Flux complet

```
Navigateur ─fetch /api/x─▶ (proxy Vite en dev) ─▶ Express
  helmet → cors → rate limit → json → logs → route → controller
    → service → Prisma → PostgreSQL
  ◀─ JSON
```
