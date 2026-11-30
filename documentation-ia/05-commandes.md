# 05 — Commandes

Toutes les commandes se lancent **depuis la racine** du repo.

## Première installation

```bash
npm install                                   # installe tout + génère le client Prisma
cp apps/api/.env.example apps/api/.env        # puis adapter si besoin
npm run db:up                                 # PostgreSQL local (Docker Desktop doit être lancé)
npm run db:migrate -w @mygetaround/api        # applique les migrations
```

## Au quotidien

| Commande                                 | Effet                                                              |
| ---------------------------------------- | ------------------------------------------------------------------ |
| `npm run dev`                            | API (http://localhost:3000) + site (http://localhost:5173)         |
| `npm run check`                          | Format + lint + typecheck + tests : **à lancer avant de finir**    |
| `npm run format`                         | Formate tout avec Prettier                                         |
| `npm run lint:fix`                       | Corrige ce qui peut l'être automatiquement                         |
| `npm test`                               | Tests                                                              |
| `npm run build`                          | Build de production (API → `apps/api/dist`, web → `apps/web/dist`) |
| `npm run db:up` / `npm run db:down`      | Démarre / arrête PostgreSQL                                        |
| `npm run db:migrate -w @mygetaround/api` | Crée et applique une migration après modification du schéma        |
| `npm run db:studio -w @mygetaround/api`  | Interface web pour explorer la base                                |

## Vérifier que tout fonctionne

- http://localhost:5173 affiche « Serveur connecté » quand l'API et la base répondent.
- `GET http://localhost:3000/api/health` → `200 {"status":"ok","database":"up"}` (ou `503 degraded` si la base est arrêtée).

## Pièges connus

- **Windows** : si `npm run dev` échoue avec « Found another Vite dev process » ou un port occupé, un ancien serveur tourne encore. Le fermer (ou tuer le process sur le port 3000/5173).
- Après modification de `prisma/schema.prisma` : `npm run db:migrate -w @mygetaround/api` (régénère aussi le client).
