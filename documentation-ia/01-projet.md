# 01 — Le projet

## But

Plateforme de **location de voitures** pour la société **Centre Auto Provence**.
Un client doit pouvoir, **depuis son téléphone** :

1. parcourir les véhicules et voir ceux qui sont disponibles sur ses dates ;
2. choisir un **rendez-vous** de retrait et de restitution (selon les horaires de l'agence) ;
3. réserver et **payer en ligne**.

Le propriétaire dispose d'un **compte admin** pour gérer la flotte (fiches véhicules, photos, prix, maintenance), les réservations, les départs et les restitutions.

## Utilisateurs

| Rôle     | Qui                      | Peut                                                         |
| -------- | ------------------------ | ------------------------------------------------------------ |
| Visiteur | Non connecté             | Voir le catalogue et les disponibilités                      |
| `USER`   | Client inscrit           | Réserver, payer, voir / annuler ses réservations, son profil |
| `ADMIN`  | Propriétaire de l'agence | Tout gérer : véhicules, réservations, clients, horaires      |

## Règles métier essentielles

- **Disponibilité calculée sur une période** à partir des réservations, jamais via un simple drapeau « indisponible ». Une voiture louée du 10 au 15 reste réservable du 20 au 25.
- Une voiture reste bloquée **jusqu'à la restitution validée par l'admin**, même en cas de retard.
- **Aucune double réservation** possible : garantie par une contrainte PostgreSQL (`EXCLUDE USING gist`) en plus des vérifications applicatives.
- Une réservation non payée (`PENDING_PAYMENT`) bloque le créneau ~15 minutes puis expire.
- `Car.status` = état administratif uniquement : `ACTIVE`, `MAINTENANCE`, `RETIRED`.

### Cycle de vie d'une réservation

```
PENDING_PAYMENT ──paiement OK──▶ CONFIRMED ──départ validé──▶ IN_PROGRESS ──restitution validée──▶ COMPLETED
       │                             │
       └──expiration (15 min)──▶ CANCELLED ◀──annulation──┘
```

## Stratégie produit

Site web **mobile-first** → **PWA** installable → app **Expo** (React Native) seulement si besoin. L'API reste la même pour tous les clients.
