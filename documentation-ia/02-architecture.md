# 02 — Architecture

## Vue d'ensemble

Monorepo **npm workspaces**, TypeScript partout.

```
/
├── apps/
│   ├── api/                 API REST Express 5 + Prisma 7 (PostgreSQL)
│   └── web/                 Site React 19 + Vite (client + admin)
├── packages/
│   └── shared/              Schémas Zod + types communs (API ⇄ front)
├── documentation-ia/        Cette documentation
├── docker-compose.yml       PostgreSQL local (dev uniquement)
├── eslint.config.js         Lint commun à tout le repo
├── tsconfig.base.json       Options TypeScript strictes communes
└── package.json             Scripts globaux (dev, build, check...)
```

## Versions principales

Node ≥ 24 · TypeScript 6.0 · Express 5 · Prisma 7 (adaptateur `@prisma/adapter-pg`) · Zod 4 · React 19 · React Router 8 · TanStack Query 5 · Tailwind CSS 4 · Vite 8 · Vitest 5.

## `packages/shared`

Exporté en **TypeScript source** (`exports: ./src/index.ts`) : pas d'étape de build. Vite le compile côté front, `tsx` en dev et `tsup` (bundle) en production côté API.

Contient uniquement ce qui est **partagé** : schémas Zod des entrées/sorties de l'API et types dérivés (`z.infer`). Jamais de code spécifique au serveur ou au navigateur.

- `api/errors.ts` — `ERROR_CODES`, `apiErrorSchema`, `ApiErrorBody` (format unique des erreurs)
- `api/health.ts` — `healthResponseSchema`

## `apps/api`

```
apps/api/
├── prisma/schema.prisma        Modèles de la base (ajoutés étape par étape)
├── prisma.config.ts            Config Prisma 7 (chemin du schéma, URL)
├── src/
│   ├── server.ts               Démarrage HTTP + arrêt propre (SIGTERM/SIGINT)
│   ├── app.ts                  createApp(deps) : middlewares dans l'ordre + routes
│   ├── routes.ts               Monte chaque module sous /api
│   ├── config/
│   │   ├── env.ts              Variables d'environnement validées par Zod
│   │   └── load-dotenv.ts      Lecture du .env en dev (natif Node, sans dotenv)
│   ├── lib/                    Briques techniques partagées
│   │   ├── prisma.ts           Client Prisma unique + isDatabaseUp()
│   │   ├── logger.ts           Logger pino (pretty en dev, JSON en prod)
│   │   └── http-error.ts       HttpError(code, message, details?)
│   ├── middlewares/            not-found, error-handler, rate-limit
│   ├── modules/<domaine>/      Une feature = un dossier (routes, service, schémas)
│   └── generated/prisma/       Client Prisma généré (ignoré par git)
└── tsup.config.ts              Build production → dist/server.js
```

### Ordre des middlewares (`app.ts`)

1. `trust proxy` (vraie IP derrière l'hébergeur)
2. `helmet` (en-têtes de sécurité) → `cors` (liste blanche) → rate limit global sur `/api`
3. `compression` → `express.json({ limit: '100kb' })`
4. `pino-http` (logs courts : méthode, URL, statut)
5. Routes `/api/*`
6. `notFound` → `errorHandler` (toujours en dernier)

### Organisation d'un module métier

```
src/modules/cars/
├── cars.routes.ts     Router Express : lit la requête, appelle le service, répond
├── cars.service.ts    Logique métier + accès Prisma (aucune notion HTTP)
└── cars.test.ts       Tests
```

Les schémas Zod d'entrée/sortie vont dans `packages/shared` s'ils sont utiles au front.

### Gestion des erreurs

- Dans le code : `throw new HttpError('NOT_FOUND', 'Véhicule introuvable')`.
- Express 5 transmet automatiquement les erreurs des handlers `async`.
- `errorHandler` convertit tout en `{ error: { code, message, details? } }` ; une `ZodError` devient `VALIDATION_ERROR` ; une erreur inconnue devient `INTERNAL_ERROR` (détail uniquement dans les logs).

### Injection de dépendances

`createApp(deps)` reçoit ses dépendances externes (ex. `checkDatabase`). Les tests construisent l'app avec des fausses dépendances, sans base de données.

## `apps/web`

```
apps/web/src/
├── main.tsx                 Point d'entrée
├── styles.css               Tailwind
├── app/
│   ├── App.tsx              Providers (TanStack Query, Router)
│   └── router.tsx           Routes, pages chargées en lazy
├── components/              Composants UI réutilisables (layout/, ui/...)
├── features/<domaine>/      Composants + hooks d'une fonctionnalité
├── pages/                   Une page = une route
└── lib/api-client.ts        apiRequest() : seul accès à l'API
```

- Alias d'import `@/` → `apps/web/src/`.
- En dev, Vite **proxifie `/api` vers `http://localhost:3000`** : le front appelle toujours `/api/...` (même origine, cookies simples).
- `apiRequest(path, { schema })` valide **chaque réponse** avec Zod et lève une `ApiError(status, code, message)`.

## Flux d'une requête

```
Navigateur ─fetch /api/x─▶ (proxy Vite en dev) ─▶ Express
  helmet → cors → rate limit → json → logs → router du module
    → service → Prisma → PostgreSQL
  ◀─ JSON validé par Zod côté front (schéma de packages/shared)
```
