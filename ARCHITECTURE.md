# 🏗️ Architecture - Kyno

## Vue d'ensemble du système

```
┌─────────────────────────────────────────────────────────────────┐
│                         Kyno Application                         │
└─────────────────────────────────────────────────────────────────┘
                                ▲
                                │ HTTP/REST
                    ┌───────────┴───────────┐
                    ▼                       ▼
         ┌──────────────────┐   ┌──────────────────┐
         │   React App      │   │   API Routes     │
         │  (Components)    │   │  (Next.js)       │
         └──────────────────┘   └──────────────────┘
                                       ▲
                                       │ SQL
                                       ▼
                        ┌──────────────────────────┐
                        │   SQLite Database        │
                        │   (kyno.db)              │
                        └──────────────────────────┘
                                       ▲
                                       │ File System
                                       ▼
                        ┌──────────────────────────┐
                        │   Upload Storage         │
                        │   (/public/uploads)      │
                        └──────────────────────────┘
```

## Stack technique

### Frontend
- **Framework** : Next.js 16 (React 19)
- **Styling** : Tailwind CSS
- **Language** : TypeScript
- **State Management** : React Hooks (useState, useEffect)

### Backend
- **Runtime** : Node.js (Next.js Server)
- **API** : REST avec Next.js App Router
- **Database** : SQLite 3 (better-sqlite3)
- **File Storage** : File System (local)

### Deployment Ready
- Production build : `npm run build`
- Vercel ready (déploiement facile)
- Standalone executable possible

## Architecture des dossiers

```
kyno/
│
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Layout racine (métadonnées)
│   ├── page.tsx                  # Page d'accueil
│   ├── globals.css               # Styles globaux
│   ├── dashboard/                # Pages de gestion
│   │   └── page.tsx              # Dashboard des dossiers
│   ├── dossier/                  # Gestion des dossiers
│   │   ├── create/
│   │   │   └── page.tsx          # Création dossier
│   │   └── [id]/
│   │       └── page.tsx          # Détail dossier
│   └── api/                      # Routes API
│       ├── health/route.ts       # Health check
│       ├── dossiers/
│       │   ├── route.ts          # GET/POST dossiers
│       │   └── [id]/route.ts     # GET/PATCH dossier
│       └── documents/
│           └── [id]/route.ts     # POST/GET documents
│
├── components/                   # Composants React réutilisables
│   ├── ui.tsx                    # Composants primitifs
│   ├── dossier-list.tsx          # Liste des dossiers
│   ├── create-dossier-form.tsx   # Formulaire création
│   ├── dossier-form-fields.tsx   # Formulaire données client
│   ├── document-upload.tsx       # Upload documents
│   └── dossier-summary.tsx       # Résumé et validation
│
├── lib/                          # Logique métier
│   ├── db.ts                     # Initialisation BD
│   └── dossier-service.ts        # Services dossier
│
├── public/                       # Assets statiques
│   ├── uploads/                  # Fichiers utilisateur
│   ├── favicon.ico
│   ├── next.svg
│   └── vercel.svg
│
├── .next/                        # Build output (generated)
├── node_modules/                 # Dépendances (generated)
│
├── kyno.db                       # SQLite Database (generated)
├── package.json                  # Dépendances npm
├── tsconfig.json                 # Config TypeScript
├── tailwind.config.ts            # Config Tailwind
├── next.config.ts                # Config Next.js
├── README.md                     # Documentation
├── QUICKSTART.md                 # Guide rapide
└── ARCHITECTURE.md               # Ce fichier
```

## Flux de données

### Création d'un dossier
```
User clicks "Create" 
    ↓
CreateDossierForm component
    ↓ (POST)
/api/dossiers
    ↓
dossier-service.createDossier()
    ↓
INSERT into DB (clients, dossiers, client_data)
    ↓
Response with dossier ID
    ↓
Redirect to /dossier/[id]
```

### Remplissage des données
```
User enters data in form
    ↓
DossierFormFields component
    ↓ (PATCH)
/api/dossiers/[id]
    ↓
dossier-service.updateClientData()
    ↓
UPDATE client_data in DB
    ↓
validateDossier()
    ↓
UPDATE dossiers (completeness, status)
    ↓
Response with updated data
```

### Téléversement de document
```
User selects file
    ↓
DocumentUpload component
    ↓ (POST multipart/form-data)
/api/documents/[id]
    ↓
Save file to /public/uploads/[dossierId]/
    ↓
dossier-service.addDocument()
    ↓
INSERT into documents table
    ↓
Response with document info
```

### Affichage du résumé
```
User views "Summary" tab
    ↓
DossierSummary component
    ↓ (GET)
/api/dossiers/[id]
    ↓
getDossierSummary()
    ↓
Fetch dossier, clientData, documents, inconsistencies
    ↓
Calculate stats and status
    ↓
Response with full summary
    ↓
Display with status badge and issues list
```

## Modèle de données

### Dossiers
```sql
CREATE TABLE dossiers (
  id TEXT PRIMARY KEY,
  clientId TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT,  -- draft | incomplete | to_review | ready
  clientType TEXT,  -- individual | company
  completeness INTEGER,  -- 0-100 %
  createdAt DATETIME,
  updatedAt DATETIME,
  FOREIGN KEY (clientId) REFERENCES clients(id)
);
```

### Client Data
```sql
CREATE TABLE client_data (
  id TEXT PRIMARY KEY,
  dossierId TEXT NOT NULL,
  fieldName TEXT NOT NULL,
  fieldValue TEXT,
  dataType TEXT,  -- text | date | number | boolean
  isRequired INTEGER,
  isValid INTEGER,
  validationError TEXT,
  FOREIGN KEY (dossierId) REFERENCES dossiers(id)
);
```

### Documents
```sql
CREATE TABLE documents (
  id TEXT PRIMARY KEY,
  dossierId TEXT NOT NULL,
  fileName TEXT NOT NULL,
  filePath TEXT NOT NULL,  -- /uploads/[dossierId]/[uuid]_[name]
  fileSize INTEGER,
  fileType TEXT,
  uploadedAt DATETIME,
  FOREIGN KEY (dossierId) REFERENCES dossiers(id)
);
```

### Inconsistencies
```sql
CREATE TABLE inconsistencies (
  id TEXT PRIMARY KEY,
  dossierId TEXT NOT NULL,
  type TEXT,  -- missing_field | invalid_value | data_conflict
  severity TEXT,  -- info | warning | error
  message TEXT NOT NULL,
  fieldName TEXT,
  createdAt DATETIME,
  FOREIGN KEY (dossierId) REFERENCES dossiers(id)
);
```

## Validation et Contrôle

### Validations automatiques
1. **Champs obligatoires** : Détection des champs manquants
2. **Format email** : Regex validation
3. **Format téléphone** : Regex validation
4. **Format date** : ISO 8601 validation
5. **SIRET/SIREN** : Vérification du format (digits)

### Calcul du statut
```
if completeness == 0
  → draft
else if completeness < 100 or errorCount > 0
  → incomplete
else if warningCount > 0
  → to_review
else
  → ready
```

### Incohérences détectées
- Champs obligatoires non remplis
- Valeurs invalides (format incorrect)
- Conflits de données simples (email invalide, etc.)

## Sécurité (MVP)

⚠️ **À implémenter avant production**
- [ ] Authentification utilisateur
- [ ] Autorisation par rôle
- [ ] Validation CSRF
- [ ] Limitation de taille de fichier
- [ ] Scanning antivirus des uploads
- [ ] Chiffrement des données sensibles
- [ ] Rate limiting
- [ ] Logs d'audit

## Performance

### Optimisations actuelles
- Indexes DB sur foreign keys et status
- Stateless API (scalable)
- Client-side pagination prête

### Améliorations possibles
- Pagination des dossiers
- Lazy loading des documents
- Caching des résultats
- Compression des fichiers
- CDN pour les uploads

## Extensibilité

### Facile d'ajouter
1. **Nouveaux champs** : Modifier `FIELD_SCHEMAS` dans `dossier-service.ts`
2. **Nouvelles validations** : Ajouter dans `validateField()` et `checkDataConflicts()`
3. **Nouveaux statuts** : Ajouter à l'enum et la logique correspondante
4. **Nouvelles pages** : Créer dans `app/`

### Points d'extension
- API routes (ajouter endpoints facilement)
- Composants (système de composants réutilisables)
- Services (logique métier centralisée)
- DB (ajouter tables/colonnes)

## Déploiement

### Sur Vercel (recommandé)
```bash
npm run build
vercel deploy
```

### Sur serveur personnalisé
```bash
npm run build
npm run start
```

### Variables d'environnement (futurs)
- Database path (si DB distant)
- Upload directory path
- API base URL
- Auth tokens

## Monitoring

À ajouter :
- Logs centralisés
- Error tracking (Sentry)
- Analytics (plausible)
- Performance monitoring
- Uptime monitoring

## Maintenance

### Sauvegarde DB
```bash
# SQLite
cp kyno.db kyno.db.backup
```

### Nettoyage uploads
```bash
# Supprimer les uploads des dossiers supprimés
rm -rf public/uploads/[deleted-dossierId]
```

### Mise à jour dépendances
```bash
npm update
npm audit fix
```
