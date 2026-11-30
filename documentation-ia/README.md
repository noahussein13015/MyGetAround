# Documentation IA — point d'entrée

Ce dossier est la **mémoire du projet** pour les sessions d'IA (et pour les développeurs). À lire en début de session, à mettre à jour en fin de tâche.

## Par où commencer

| Fichier                                  | Contenu                                                         |
| ---------------------------------------- | --------------------------------------------------------------- |
| [01-projet.md](01-projet.md)             | But du projet, utilisateurs, règles métier                      |
| [02-architecture.md](02-architecture.md) | Monorepo, stack, organisation des dossiers, flux d'une requête  |
| [03-conventions.md](03-conventions.md)   | Règles de code, sécurité, performance, tests (**obligatoires**) |
| [04-decisions.md](04-decisions.md)       | Journal des choix techniques et de leur raison                  |
| [05-commandes.md](05-commandes.md)       | Installer, lancer, tester, migrer la base                       |
| [fonctionnalites/](fonctionnalites/)     | Une fiche par fonctionnalité livrée                             |

La feuille de route (étapes et cases à cocher) est dans le [README](../README.md) à la racine.

## État actuel

- **Étape 1 — Setup : terminée** → [fonctionnalites/01-setup.md](fonctionnalites/01-setup.md)
- Architecture simplifiée (`backend/` MVC + `frontend/`) → [02-architecture.md](02-architecture.md)
- Prochaine étape : **Étape 2 — Authentification**

## Règle de mise à jour (à respecter à chaque fonctionnalité)

1. Créer ou compléter la fiche `fonctionnalites/NN-nom.md` (modèle ci-dessous).
2. Mettre à jour `02-architecture.md` si un dossier, un module ou une dépendance apparaît.
3. Ajouter une entrée dans `04-decisions.md` pour tout choix non évident.
4. Mettre à jour la section « État actuel » ci-dessus et cocher la roadmap du README racine.

### Modèle de fiche fonctionnalité

```md
# NN — Nom de la fonctionnalité

## Objectif

## Ce qui a été fait

## Fichiers clés

## Routes API (méthode, chemin, accès, entrée, sortie)

## Règles métier et sécurité

## Tests

## Limites connues / à faire ensuite
```
