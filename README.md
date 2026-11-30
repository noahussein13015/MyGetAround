# MyGetAround — Location de voitures pour Centre Auto Provence

Plateforme de location de véhicules utilisable depuis un téléphone : le client choisit une voiture, ses dates, un rendez-vous de retrait et de restitution, réserve et paie en ligne. Le propriétaire dispose d'un compte **admin** pour gérer la flotte, les fiches véhicules et les réservations.

Un véhicule réservé n'est plus disponible pour les autres clients sur la période concernée, et ce jusqu'à sa restitution validée par l'admin.

## Démarrage rapide

Prérequis : Node.js 24+, Docker Desktop.

```bash
npm install
cp apps/api/.env.example apps/api/.env
npm run db:up
npm run dev        # API : http://localhost:3000 — Site : http://localhost:5173
```

Toutes les commandes : [documentation-ia/05-commandes.md](documentation-ia/05-commandes.md).
Documentation détaillée (but, architecture, conventions, fonctionnalités) : [documentation-ia/](documentation-ia/README.md).

---

## 1. Stratégie : web d'abord, mobile ensuite

1. **Site web responsive, conçu mobile-first**. Il couvre tout le besoin (réserver, payer, suivre ses locations) sans passer par l'App Store ni le Play Store.
2. **PWA** : le site devient installable sur l'écran d'accueil, avec une icône et des notifications push. Le rendu se rapproche d'une app native.
3. **App native avec React Native (Expo)**, seulement si le besoin apparaît. Elle réutilise la même API, les mêmes types TypeScript et les mêmes schémas de validation. Le backend ne change pas.

---

## 2. Stack technique

| Couche                              | Choix                                                                              | Pourquoi                                                                   |
| ----------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Backend API                         | Node.js + **Express** + TypeScript                                                 | Simple, très répandu, suffisant pour le projet                             |
| Base de données                     | **PostgreSQL** + **Prisma**                                                        | Relationnel (réservations, dates), contraintes anti-double-réservation     |
| Validation                          | **Zod** (partagé front/back)                                                       | Mêmes règles des deux côtés                                                |
| Auth                                | JWT (access + refresh en cookie httpOnly) + bcrypt, rôles `USER` / `ADMIN`         | Simple et sécurisé                                                         |
| Frontend                            | **React + Vite + React Router** + TanStack Query + Tailwind CSS                    | Rapide, mobile-first, facile à transformer en PWA                          |
| Paiement                            | **Stripe** (Checkout + webhooks)                                                   | Carte bancaire, Apple Pay / Google Pay, empreinte bancaire pour la caution |
| Fichiers (photos véhicules, permis) | Cloudinary ou stockage compatible S3                                               | Stockage et redimensionnement d'images                                     |
| Emails                              | Resend ou Brevo                                                                    | Confirmations, rappels                                                     |
| Déploiement                         | Front : Vercel / Netlify — API : Render / Railway / Fly.io — BDD : Neon / Supabase | Offres gratuites pour démarrer                                             |

> Alternatives à Express si besoin plus tard : Fastify (plus rapide, validation intégrée), NestJS (plus structuré), Hono (léger).

### Structure du dépôt (monorepo)

```
/apps/api          API Express + Prisma
/apps/web          Site React (espace client + espace admin)
/apps/mobile       (plus tard) App Expo
/packages/shared   Types et schémas Zod communs
```

---

## 3. Règle clé : la disponibilité des véhicules

La disponibilité **n'est pas** un simple champ « indisponible » sur la voiture. Elle est **calculée à partir des réservations sur une période** :

- une voiture louée du 10 au 15 reste réservable par un autre client du 20 au 25 ;
- elle est indisponible pour tout le monde sur une période qui chevauche une réservation active ;
- elle reste bloquée **jusqu'à la restitution validée par l'admin**, même si le retour est en retard ;
- `Car.status` ne sert qu'à l'état administratif : `ACTIVE`, `MAINTENANCE`, `RETIRED`.

**Anti-double-réservation :**

- création de la réservation dans une transaction ;
- contrainte d'exclusion PostgreSQL sur la plage de dates (`EXCLUDE USING gist`) : la base refuse deux réservations qui se chevauchent pour la même voiture ;
- une réservation `PENDING_PAYMENT` bloque le créneau ~15 minutes, puis expire si le paiement n'est pas fait.

---

## 4. Modèle de données (V1)

- **User** : id, email, password, firstName, lastName, phone, role, permis (numéro, date d'obtention, photo), createdAt
- **Car** : id, brand, model, year, plate (immatriculation), fuelType, gearbox, seats, mileage, pricePerDay, depositAmount, description, status, photos[]
- **Booking** : id, userId, carId, startAt, endAt, pickupSlot, returnSlot, totalPrice, depositAmount, status (`PENDING_PAYMENT`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`), createdAt
- **Payment** : id, bookingId, stripeSessionId, amount, type (`RENTAL`, `DEPOSIT`), status
- **Inspection** (état des lieux) : bookingId, type (`PICKUP` / `RETURN`), mileage, fuelLevel, photos[], notes
- **OpeningHours** : horaires d'ouverture de l'agence, pour proposer les créneaux de rendez-vous

### Cycle de vie d'une réservation

```
PENDING_PAYMENT ──paiement OK──▶ CONFIRMED ──départ validé──▶ IN_PROGRESS ──restitution validée──▶ COMPLETED
       │                             │
       └──expiration (15 min)──▶ CANCELLED ◀──annulation──┘
```

---

## 5. Fonctionnalités

### Client

- Inscription / connexion, profil, upload du permis de conduire
- Catalogue avec filtres (dates, carburant, boîte de vitesses, prix), fiche véhicule avec photos
- Choix des dates → affichage des seules voitures disponibles → choix du créneau de retrait et de restitution (selon les horaires de l'agence)
- Récapitulatif du prix → paiement Stripe → email de confirmation
- « Mes réservations » : à venir, en cours, passées ; annulation selon les conditions

### Admin (propriétaire)

- Tableau de bord : départs et retours du jour, chiffre d'affaires du mois, taux d'occupation
- Gestion des véhicules : création, modification des fiches, photos, prix, mise en maintenance
- Planning / calendrier de la flotte
- Gestion des réservations : valider le départ (état des lieux), valider la restitution (libère la voiture), annuler / rembourser
- Gestion des clients, des horaires d'ouverture et des tarifs

---

## 6. Idées pour après la V1

- Caution par **empreinte bancaire** Stripe (capture manuelle) plutôt qu'un débit
- Contrat de location PDF généré automatiquement + signature électronique
- État des lieux avec photos prises depuis le téléphone (admin)
- Rappels SMS / email la veille du retrait et du retour
- Tarifs dégressifs (semaine, mois), codes promo, options (siège bébé, conducteur additionnel, kilométrage illimité)
- Avis clients, notifications push (PWA)
- Multilingue FR / EN
- RGPD : mentions légales, CGV, suppression de compte

---

## 7. Feuille de route

### Étape 1 — Setup

- [x] Monorepo (`apps/api`, `apps/web`, `packages/shared`)
- [x] API Express + TypeScript, Prisma + PostgreSQL
- [x] Front React + Vite + Tailwind
- [x] ESLint / Prettier, `.env.example`

### Étape 2 — Authentification

- [ ] Inscription / connexion (bcrypt + JWT)
- [ ] Refresh token en cookie httpOnly
- [ ] Middlewares `auth` et `admin`
- [ ] Création du compte admin (seed)

### Étape 3 — Véhicules

- [ ] CRUD véhicules (admin)
- [ ] Upload des photos
- [ ] Catalogue public + fiche véhicule + filtres

### Étape 4 — Réservations

- [ ] Calcul de disponibilité sur une période
- [ ] Contrainte anti-chevauchement en base
- [ ] Horaires d'ouverture et créneaux de rendez-vous
- [ ] Création de réservation + expiration des `PENDING_PAYMENT`
- [ ] Page « Mes réservations »

### Étape 5 — Paiement

- [ ] Stripe Checkout
- [ ] Webhook qui confirme la réservation
- [ ] Annulation / remboursement

### Étape 6 — Espace admin

- [ ] Tableau de bord
- [ ] Planning de la flotte
- [ ] Validation du départ et de la restitution (état des lieux)

### Étape 7 — Emails, mobile, PWA

- [ ] Emails de confirmation et de rappel
- [ ] Finitions mobile-first
- [ ] Manifest + service worker (PWA installable)

### Étape 8 — Mise en production

- [ ] Tests (API + parcours de réservation)
- [ ] Déploiement front, API, base de données
- [ ] Nom de domaine, HTTPS, mentions légales / CGV

### Étape 9 — Plus tard

- [ ] App mobile Expo
- [ ] Idées de la section 6
