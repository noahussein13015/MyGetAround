# 01 — Setup du projet

## Objectif

Poser des fondations propres, sécurisées et testées sur lesquelles toutes les fonctionnalités viendront se brancher.

## Ce qui a été fait

- Monorepo npm workspaces : `apps/api`, `apps/web`, `packages/shared`.
- Outillage commun : TypeScript strict, ESLint (typescript-eslint strict + react-hooks), Prettier, EditorConfig, `.gitattributes` (fins de ligne LF).
- PostgreSQL local via `docker-compose.yml` (port lié à `127.0.0.1` uniquement).
- **API** Express 5 :
  - variables d'environnement validées par Zod au démarrage (l'API refuse de démarrer si invalides) ;
  - sécurité : `helmet`, CORS en liste blanche, rate limit global (300 req / 15 min / IP), corps JSON limité à 100 kB, `trust proxy` configurable ;
  - format d'erreur unique `{ error: { code, message, details? } }` ;
  - logs pino (lisibles en dev, JSON en prod), sans en-têtes sensibles ;
  - arrêt propre sur SIGTERM/SIGINT ;
  - route de santé `GET /api/health`.
- **Prisma 7** configuré (schéma vide, les modèles arrivent à l'étape 2+).
- **Front** React 19 + Vite + Tailwind 4 + React Router (pages en lazy) + TanStack Query ; client API qui valide les réponses avec Zod ; mise en page mobile-first ; indicateur « Serveur connecté ».

## Fichiers clés

- `apps/api/src/app.ts` — assemblage des middlewares
- `apps/api/src/config/env.ts` — variables d'environnement
- `apps/api/src/middlewares/error-handler.ts` — format des erreurs
- `apps/api/src/modules/health/health.routes.ts`
- `apps/web/src/lib/api-client.ts` — accès à l'API
- `apps/web/src/app/router.tsx` — routes
- `packages/shared/src/api/*` — contrats partagés

## Routes API

| Méthode | Chemin        | Accès  | Sortie                                                                  |
| ------- | ------------- | ------ | ----------------------------------------------------------------------- |
| GET     | `/api/health` | Public | `200 { status: 'ok', database: 'up', uptimeSeconds }` ou `503 degraded` |

## Tests

`apps/api/src/app.test.ts` (6 tests) : santé OK / base KO, en-têtes de sécurité, `x-powered-by` masqué, 404 au format standard, JSON invalide → 400, CORS limité aux origines configurées.

## Vérifié

- `npm run check` : format, lint, typecheck, tests OK.
- `npm run build` : build API (`dist/server.js`) et web OK ; `npm audit` : 0 vulnérabilité.
- API lancée en dev et en prod : `/api/health` répond, proxy Vite `/api` fonctionnel.
- **Non vérifié** : connexion réelle à PostgreSQL (Docker Desktop n'était pas lancé). À tester avec `npm run db:up`.

## Limites / à faire ensuite

- Pas encore de modèles Prisma ni de migration (étape 2).
- En-têtes de sécurité du **front** (CSP, HSTS...) à configurer chez l'hébergeur au déploiement (étape 8).
- Le chunk `HomePage` embarque Zod (~27 kB gzip) ; acceptable car Zod servira aux formulaires.
