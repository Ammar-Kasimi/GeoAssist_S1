# GeoAssist — Interventions Techniques de Proximité

Application web full-stack (MERN) permettant aux **clients** de gérer leurs sites géolocalisés et de signaler des pannes, et aux **techniciens** de rechercher, prendre en charge et suivre les interventions à proximité jusqu'à leur clôture.

---

## 1. Architecture de l'application

Le projet suit une architecture modulaire en couches respectant les principes **SRP** et **DRY** :

```text
GeoAssist_S1/
├── backend/                  # API REST Node.js / Express 5 / Mongoose 9
│   └── src/
│       ├── config/           # Connexion MongoDB & configuration Swagger
│       ├── models/           # Schémas Mongoose, GeoJSON Point & index
│       ├── Repositories/     # Accès base de données & pipelines d'agrégation
│       ├── services/         # Règles métier, transitions de statut & vérifications
│       ├── controllers/      # Gestion des requêtes/réponses HTTP
│       ├── routes/           # Définition des routes REST & middlewares
│       ├── middlewares/      # JWT (auth), RBAC (role), Joi (validation), erreurs
│       ├── validations/      # Schémas de validation Joi
│       ├── scripts/seed.js   # Script d'initialisation de la base
│       └── tests/            # Tests unitaires (Mocha + Chai)
├── frontend/                 # SPA React 19 / Vite 8 / Tailwind CSS v4 / Leaflet
│   └── src/
│       ├── services/         # Instance Axios + intercepteurs JWT / 401
│       ├── context/          # AuthContext (session JWT via GET /api/auth/me)
│       ├── components/       # Layout, Navbar, ProtectedRoute, StatusBadge, LocationPickerMap
│       ├── pages/            # Login, Espace Client, Espace Technicien, Détail partagé
│       └── utils/            # Extraction erreurs API, libellés statuts, icônes Leaflet
├── docs/                     # Diagrammes UML (class-diagram.drawio, use-case-diagram.drawio)
└── docker-compose.yml        # Orchestration MongoDB 7 + Backend + Frontend
```

---

## 2. Installation, Configuration et Démarrage

### Option A — Avec Docker Compose (recommandé)

```bash
docker compose up --build
```

Dans un second terminal, initialiser la base de données (seed + index `2dsphere`) :

```bash
docker compose exec backend npm run seed
```

- **Frontend :** `http://localhost:5173`
- **Backend API :** `http://localhost:5000/api`
- **Swagger UI :** `http://localhost:5000/api-docs`
- **Health check :** `http://localhost:5000/api/health`

### Option B — En local (sans Docker)

1. Copier les fichiers d'environnement :
   ```bash
   cp backend/.env.example backend/.env
   cp frontend/.env.example frontend/.env
   ```
2. Installer les dépendances et lancer le backend :
   ```bash
   cd backend
   npm install
   npm run seed
   npm run dev
   ```
3. Installer les dépendances et lancer le frontend :
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

### Variables d'environnement

- **`backend/.env`** : `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`
- **`frontend/.env`** : `VITE_API_URL` (`http://localhost:5000/api`)

### Comptes de démonstration (`npm run seed`)

Mot de passe commun : **`Password123!`**

| Rôle | Email | État initial |
| --- | --- | --- |
| Client | `client1@geoassist.ma` | 4 sites, plusieurs interventions |
| Client | `client2@geoassist.ma` | 2 sites, données isolées |
| Technicien | `tech1@geoassist.ma` | Indisponible, libre (aucune mission active) |
| Technicien | `tech2@geoassist.ma` | Indisponible, 1 mission `en_cours` |

---

## 3. Exécution des tests unitaires

Les tests unitaires (Mocha + Chai) vérifient les règles métier de `InterventionService` (`buildClaimUpdate`, `checkTechnicienEligibility` paramétré, et `validateStatusTransition`).

Avec Docker :
```bash
docker compose exec backend npm test
```

En local (dans `backend/`) :
```bash
npm test
npm run test:coverage
```

---

## 4. Modèles de données (Mongoose)

1. **`User`** : `nom`, `email` (unique, normalisé), `motDePasse` (haché bcrypt), `role` (`client` | `technicien`), `disponibilite` (défaut `false`), `localisation` (GeoJSON Point), `dateMiseAJourPosition`.
2. **`Secteur`** : `code` (unique, normalisé), `libelle`, `actif` (booléen).
3. **`Site`** : `nom`, `adresse`, `client` (ref `User`), `secteur` (ref `Secteur`), `localisation` (GeoJSON Point).
4. **`Intervention`** : `titre`, `description`, `client` (ref `User`), `site` (ref `Site`), `secteur` (ref `Secteur`), `technicien` (ref `User`, nullable), `localisation` (copie GeoJSON Point du site), `statut` (`a_prendre_en_charge` → `affectee` → `en_cours` → `terminee`), `dateCreation`, `dateCloture`, `historique` (`[{ statut, acteur, date }]`), `notes` (`[{ texte, auteur, date }]`).

---

## 5. Endpoints principaux de l'API

Authentification par en-tête `Authorization: Bearer <token>`.

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Authentification et retour `{ token, user }` |
| `GET` | `/api/auth/me` | Authentifié | Profil de l'utilisateur courant |
| `GET` | `/api/secteurs` | Client | Liste des secteurs (`?actif=true\|false`) |
| `GET` | `/api/sites` | Client | Sites du client connecté |
| `POST` | `/api/sites` | Client | Création d'un site (secteur actif + GeoJSON) |
| `PATCH` | `/api/sites/:id` | Client propriétaire | Modification (`409` si secteur/position figés après 1er signalement) |
| `PATCH` | `/api/techniciens/me/disponibilite` | Technicien | Mise à jour de la disponibilité |
| `PATCH` | `/api/techniciens/me/position` | Technicien | Enregistrement du point GeoJSON + horodatage |
| `GET` | `/api/interventions` | Authentifié | Liste filtrable (`?statut=&secteur=`) selon le rôle |
| `POST` | `/api/interventions` | Client | Signalement d'une panne (`201`) |
| `GET` | `/api/interventions/proches` | Technicien éligible | Jusqu'à 5 demandes ouvertes dans `?rayon=0.1..50` km |
| `GET` | `/api/interventions/:id` | Participant | Détail complet, historique et notes |
| `PATCH` | `/api/interventions/:id/prise-en-charge` | Technicien éligible | Prise en charge atomique avec vérification du rayon (`409` conflit) |
| `PATCH` | `/api/interventions/:id/statut` | Technicien affecté | Transition `affectee -> en_cours -> terminee` (`409` si invalide) |
| `POST` | `/api/interventions/:id/notes` | Participant | Ajout d'une note 1–1000 car. (`201`, `409` si clôturée) |
| `GET` | `/api/statistiques/secteurs` | Client | Indicateurs par secteur (`?dateDebut=&dateFin=`) |

---

## 6. Données GeoJSON et Index Géospatiaux

Toutes les positions (sites, techniciens, interventions) sont enregistrées au format **GeoJSON `Point`** :

```json
{
  "type": "Point",
  "coordinates": [-7.5898, 33.5731]
}
```

- L'ordre strict est **`[longitude, latitude]`** (avec validation des bornes : longitude `[-180, 180]`, latitude `[-90, 90]`). Côté frontend, Leaflet utilisant `[latitude, longitude]`, la conversion est assurée à chaque échange API ↔ carte.
- **Index `2dsphere`** obligatoire sur `Intervention.localisation` (`InterventionSchema.index({ localisation: '2dsphere' })`) permettant l'exécution directe de `$geoNear` sur la collection `interventions` (chaque intervention copie la position du site à la création).
- **Index unique partiel** sur `Intervention.technicien` filtré sur `{ statut: { $in: ['affectee', 'en_cours'] } }` garantissant au niveau base de données qu'un technicien ne peut jamais détenir plus d'une mission active en cas de requêtes concurrentes.

---

## 7. Explication des deux agrégations MongoDB

### A. Recherche de proximité (`GET /api/interventions/proches`)
1. **`$geoNear`** (1re étape obligatoire) : calcule la distance sphérique (`spherical: true`) depuis la dernière position du technicien, applique `maxDistance: rayonKm * 1000` et filtre uniquement `statut: 'a_prendre_en_charge'`.
2. **`$limit: 5`** : conserve au maximum les 5 demandes les plus proches (déjà triées par distance croissante).
3. **`$lookup` + `$unwind`** : joint les informations minimales de `sites` et `secteurs`.
4. **`$project`** : retourne une projection limitée (`_id`, `titre`, `localisation`, `site.nom`, `secteur`, et `distanceKm` convertie en kilomètres via `$divide` par `1000` et `$round`).

### B. Statistiques par secteur (`GET /api/statistiques/secteurs`)
1. **`$match`** : isole les interventions du client connecté et applique la période facultative (`dateCreation` entre `dateDebut` et `dateFin`).
2. **`$group`** : regroupe par `secteur`, compte `totalInterventions`, compte `interventionsTerminees` (`$cond`) et calcule `delaiMoyenMinutes` via `$avg` sur `(dateCloture - dateCreation) / 60000` uniquement pour les interventions clôturées (`null` sinon, ignoré par `$avg`).
3. **`$lookup` + `$unwind`** : récupère les détails du secteur (y compris les secteurs désactivés ayant des interventions sur la période).
4. **`$project` + `$sort`** : arrondit `delaiMoyenMinutes` à 2 décimales (ou renvoie `null` si aucune clôture) et trie par libellé.

---

## 8. Dépendances externes principales

### Backend
- **`express`** : serveur HTTP et routage API REST.
- **`mongoose`** : ODM MongoDB (schémas, validations, index `2dsphere`, agrégations).
- **`jsonwebtoken`** : génération et vérification des tokens JWT.
- **`bcryptjs`** : hachage sécurisé des mots de passe.
- **`joi`** : validation des données entrantes (corps et paramètres).
- **`swagger-ui-express`** : interface interactive de documentation OpenAPI (`/api-docs`).
- **`cors`** & **`dotenv`** : configuration CORS et variables d'environnement.
- **`mocha`**, **`chai`**, **`supertest`**, **`c8`** : tests unitaires et couverture de code.

### Frontend
- **`react`** & **`react-dom`** : bibliothèque d'interface utilisateur.
- **`react-router-dom`** : routage SPA, routes imbriquées (`Outlet`) et protection par rôle.
- **`axios`** : client HTTP avec intercepteurs JWT et gestion globale des `401`.
- **`react-hook-form`** : gestion et validation des formulaires côté client.
- **`leaflet`** & **`react-leaflet`** : cartographie interactive, marqueurs et cercle de rayon.
- **`tailwindcss`** & **`@tailwindcss/vite`** : stylisation responsive.
- **`vite`** : serveur de développement et build frontend.
