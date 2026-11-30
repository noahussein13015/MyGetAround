# 03 — Conventions (obligatoires)

Objectif : un code **propre, lisible, simple, maintenable, sécurisé et optimisé**. En cas de doute, choisir la solution la plus simple.

## Code

- **TypeScript strict** (voir `tsconfig.base.json`) ; pas de `any`, pas de `!` non justifié.
- **Une responsabilité par fichier**, fonctions courtes, noms explicites (en anglais pour le code).
- **Commentaires et textes visibles en français.** Commenter le _pourquoi_, pas le _quoi_.
- `import type` pour les types (règle ESLint).
- Pas de code mort, pas de fonctionnalité « au cas où » : on ajoute quand on en a besoin.
- Fichiers en `kebab-case.ts` ; composants React en `PascalCase.tsx` ; un composant exporté par fichier.
- Pas de logique métier dans les routes : route → service → Prisma.
- Avant de finir une tâche : `npm run check` doit passer (format, lint, typecheck, tests).

## Sécurité

- **Toute entrée est validée par Zod** (body, query, params) avant usage.
- **Toute variable d'environnement** passe par `config/env.ts` (jamais `process.env` ailleurs).
- **Jamais de secret** dans le code ou dans git ; `.env` est ignoré, `.env.example` documente.
- Mots de passe : hash bcrypt/argon2, jamais renvoyés par l'API.
- Auth : JWT court + refresh token en **cookie `httpOnly`, `Secure`, `SameSite`** ; jamais de token dans `localStorage`.
- **Contrôle d'accès côté serveur** systématique (rôle + propriété de la ressource : un client ne voit que ses réservations).
- Erreurs : message générique côté client pour les 500, détail uniquement dans les logs.
- Logs : jamais de mot de passe, token, cookie ou en-tête d'autorisation.
- Rate limit global + limites plus strictes sur les routes sensibles (login, inscription, paiement).
- Paiement : le **webhook Stripe signé** est la seule source de vérité pour confirmer un paiement.
- Uploads : vérifier type MIME et taille, stocker hors du serveur (Cloudinary/S3).
- Requêtes SQL : uniquement via Prisma (requêtes paramétrées). `$queryRaw` avec template tag seulement, jamais `$queryRawUnsafe` avec des données utilisateur.
- Dépendances : `npm audit` à 0 vulnérabilité ; les scripts d'installation sont autorisés un par un (`allowScripts` dans `package.json`).

## Performance

- Front : pages en **lazy loading**, cache TanStack Query (`staleTime`), images optimisées (formats modernes, tailles adaptées, `loading="lazy"`).
- API : `compression`, corps JSON limité à 100 kB, **sélectionner uniquement les champs utiles** dans Prisma (`select`), pagination sur les listes, index sur les colonnes filtrées.
- Pas de requête N+1 : utiliser `include`/`select` ou une requête groupée.

## Base de données

- Toute modification du schéma passe par une **migration** (`npm run db:migrate -w @mygetaround/api`), jamais `db push` sur une base partagée.
- Montants en **centimes (entiers)**, jamais en `Float`.
- Dates en UTC (`DateTime`), conversion vers l'heure locale uniquement à l'affichage.

## Tests

- Vitest + Supertest pour l'API ; tester les règles métier et les cas de sécurité (accès refusé, entrée invalide).
- Utiliser l'injection de dépendances de `createApp(deps)` pour tester sans infrastructure quand c'est possible.

## Git

- Commits petits et explicites (en français), une fonctionnalité par branche quand c'est possible.
