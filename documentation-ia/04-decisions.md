# 04 — Journal des décisions

Format : date — décision — raison. Les plus récentes en bas.

- **2026-11-30 — Repartir de zéro.** L'ancien dossier `backend/` (commit `ee25b93`) est abandonné au profit d'un monorepo propre.
- **2026-11-30 — Web mobile-first, puis PWA, puis Expo si besoin.** Couvre tout le besoin sans les contraintes des stores ; l'API reste unique.
- **2026-11-30 — npm workspaces.** Un seul `npm install` et une seule commande `npm run dev` pour les deux projets, sans outil supplémentaire.
- **2026-11-30 — Express 5.** Gère nativement les erreurs des handlers `async` (plus besoin de wrapper).
- **2026-11-30 — Prisma 7 + `@prisma/adapter-pg`.** Nouveau générateur `prisma-client` (code généré dans `src/generated/prisma`, ignoré par git, régénéré au `npm install`).
- **2026-11-30 — TypeScript 6.0 (et non 7).** `typescript-eslint` ne supporte pas encore TS 7.
- **2026-11-30 — `.env` lu avec `process.loadEnvFile` (natif Node).** Une dépendance en moins (pas de `dotenv`).
- **2026-11-30 — Override `effect@^3.22.5`.** Corrige une faille ReDoS (GHSA-7589-6fvf-x4pw) dans une dépendance du CLI Prisma, sans rétrograder Prisma. À retirer quand Prisma embarquera une version corrigée.
- **2026-11-30 — Scripts d'installation npm autorisés explicitement** (`allowScripts` : prisma, @prisma/engines, esbuild). npm 11 les bloque par défaut ; on n'autorise que des paquets de confiance.
- **2026-11-30 — Proxy Vite `/api` en dev.** Le front et l'API partagent la même origine : cookies d'auth simples et pas de CORS en dev.
- **2026-11-30 — Logs HTTP réduits** (méthode, URL, statut). Lisibles et sans risque de fuite d'en-têtes sensibles.
- **2026-11-30 — Architecture simplifiée : `backend/` + `frontend/`.** Remplace `apps/api`, `apps/web` et `packages/shared`, jugés trop complexes à lire. Backend en MVC classique (`routes/`, `controllers/`, `services/`, `middlewares/`, `utils/`, `config/`), frontend en structure React standard (`pages/`, `components/`, `services/`, `types/`).
- **2026-11-30 — Plus de package partagé.** Les types des réponses sont redéclarés dans `frontend/src/types/api.ts` (simple, au prix d'une petite duplication à garder synchronisée). Le front ne revalide plus les réponses avec Zod : l'API est à nous, TypeScript suffit. Zod reste utilisé côté backend pour valider toutes les entrées.
- **2026-11-30 — Tests avec `vi.mock` au lieu de l'injection de dépendances.** `app.ts` exporte directement l'application ; les tests remplacent `config/database.ts`. Code plus direct à lire.
- **2026-11-30 — Routes React déclaratives (`<Routes>`), sans lazy loading pour l'instant.** Le site ne compte que deux pages ; on ajoutera `React.lazy` quand les pages admin alourdiront le bundle.
