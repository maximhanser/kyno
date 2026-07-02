# Kyno - Moteur d'Onboarding Bancaire et Compliance

Kyno est une application web B2B conçue pour centraliser, structurer et contrôler la cohérence des dossiers clients pour l'onboarding bancaire et la compliance.

## 🎯 Vue d'ensemble

Kyno simplifie la gestion des dossiers clients en automatisant :
- **Collecte structurée** : Formulaires adaptés au type de client (particulier/entreprise)
- **Téléversement de documents** : Gestion centralisée des pièces justificatives
- **Contrôle de cohérence** : Détection automatique des champs manquants et incohérences
- **Suivi du statut** : Brouillon → Incomplet → À revoir → Prêt

## 🚀 Démarrage

### Prérequis
- Node.js 18+
- npm ou yarn

### Installation

```bash
cd kyno
npm install
```

### Développement

```bash
npm run dev
```

L'application est accessible sur `http://localhost:3000`

### Build pour la production

```bash
npm run build
npm run start
```

## 📋 Fonctionnalités

### Dashboard
- Vue d'ensemble des dossiers
- Filtrage par statut
- Statistiques rapides

### Création de dossier
- Sélection du type de client (particulier ou entreprise)
- Initialisation automatique des champs requis
- Validation en temps réel

### Gestion des informations
- Formulaires adaptés par type de client
- Champs obligatoires et optionnels
- Validation des données (email, téléphone, dates, etc.)

### Téléversement de documents
- Support PDF, Word, Images
- Organisation par dossier
- Historique des uploads

### Résumé et Validation
- Barre de complétude
- Détection des problèmes (erreurs, avertissements)
- Statut global du dossier

## 📊 Architecture

### Base de données
- SQLite (intégré, fichier `kyno.db`)
- Tables : clients, dossiers, client_data, documents, inconsistencies

### Frontend
- Next.js 16 (React)
- Tailwind CSS
- Composants réutilisables

### Backend
- API REST avec Next.js App Router
- Gestion des fichiers avec fs
- Validation métier

## 🏗️ Structure du projet

```
kyno/
├── app/
│   ├── page.tsx              # Page d'accueil
│   ├── layout.tsx            # Layout global
│   ├── dashboard/            # Dashboard
│   ├── dossier/
│   │   ├── create/          # Création de dossier
│   │   └── [id]/            # Détail du dossier
│   └── api/
│       ├── dossiers/        # API dossiers
│       └── documents/       # API documents
├── components/              # Composants React
├── lib/
│   ├── db.ts               # Initialisation DB
│   └── dossier-service.ts  # Logique métier
├── public/
│   └── uploads/            # Fichiers téléversés
└── kyno.db                 # Base de données SQLite
```

## 📝 Schémas de données

### Dossiers
Statuts possibles :
- `draft` : Brouillon
- `incomplete` : Incomplet
- `to_review` : À revoir (données invalides)
- `ready` : Prêt

### Types de clients
- `individual` : Particulier (10 champs)
- `company` : Entreprise (10 champs)

### Inconsistencies
Types :
- `missing_field` : Champ obligatoire manquant
- `invalid_value` : Format invalide
- `data_conflict` : Incohérence détectée

## 🔍 Validation et Contrôle

Kyno effectue automatiquement :
- Vérification des champs obligatoires
- Validation des formats (email, téléphone, dates)
- Contrôles de cohérence simples (SIRET/SIREN pour entreprises)
- Calcul du taux de complétude

## 📄 Pages principales

| URL | Description |
|-----|-------------|
| `/` | Page d'accueil |
| `/dashboard` | Tableau de bord des dossiers |
| `/dossier/create` | Créer un nouveau dossier |
| `/dossier/[id]` | Détail d'un dossier |

## ⚙️ Configuration

Aucune configuration supplémentaire requise pour le MVP.

La base de données est créée automatiquement au premier démarrage.

## 🛠️ Développement

### Variables d'environnement
Aucune variable requise pour le développement local.

### Linting
```bash
npm run lint
```

## 📦 Dépendances principales

- `next` : Framework React
- `react` : Bibliothèque UI
- `tailwindcss` : Style CSS
- `better-sqlite3` : Base de données
- `uuid` : Génération d'identifiants

## 📋 Limitations MVP

Kyno MVP n'inclut pas :
- Authentification/autorisation
- Chiffrement des données
- Audit trail complet
- Intégrations externes (API bancaires, etc.)
- Machine Learning pour détection AML
- Support multi-utilisateurs avec permissions
- Workflow d'approbation

## 🚀 Prochaines étapes possibles

1. Authentification utilisateur
2. Permissions et rôles (admin, compliance officer, etc.)
3. Intégrations API (vérification SIRET, recherche SIREN)
4. Workflow d'approbation
5. Export PDF/Excel
6. Notifications par email
7. Dashboard analytique
8. Historique et versioning des dossiers

## 📝 License

Propriétaire - À définir

## 👥 Support

Pour les questions ou problèmes, consultez la documentation ou contactez l'équipe Kyno.
