# 🚀 Kyno - Quick Start

## Installation rapide

```bash
cd kyno
npm install
npm run dev
```

Puis ouvrez http://localhost:3000

## 📋 Workflow typique

### 1. Page d'accueil
- Accédez à la page d'accueil à l'adresse `http://localhost:3000`
- Cliquez sur "Créer un dossier" ou "Accéder au dashboard"

### 2. Créer un dossier
- Allez sur `/dossier/create`
- Sélectionnez le type de client (Particulier ou Entreprise)
- Cliquez sur "Créer le dossier"

### 3. Remplir les informations
- L'onglet "Informations du client" affiche les champs à compléter
- Remplissez les champs obligatoires (marqués avec *)
- Cliquez sur "Enregistrer les informations"

### 4. Téléverser des documents
- Allez dans l'onglet "Documents"
- Glissez-déposez ou cliquez pour uploader des fichiers
- Formats acceptés : PDF, Word, Images

### 5. Consulter le résumé
- Allez dans l'onglet "Résumé"
- Voyez le taux de complétude et les problèmes à résoudre
- Le statut du dossier se met à jour automatiquement

## 🔄 Statuts du dossier

| Statut | Signification |
|--------|---------------|
| 🔵 Brouillon | Aucun champ complété |
| 🟡 Incomplet | Champs manquants ou invalides |
| 🟠 À revoir | Données invalides détectées |
| 🟢 Prêt | Tous les champs valides |

## 🧪 API Endpoints

### Créer un dossier
```bash
curl -X POST http://localhost:3001/api/dossiers \
  -H "Content-Type: application/json" \
  -d '{"clientType":"individual"}'
```

### Lister les dossiers
```bash
curl http://localhost:3001/api/dossiers
```

### Récupérer les détails d'un dossier
```bash
curl http://localhost:3001/api/dossiers/{dossierId}
```

### Mettre à jour un dossier
```bash
curl -X PATCH http://localhost:3001/api/dossiers/{dossierId} \
  -H "Content-Type: application/json" \
  -d '{"data":{"firstName":"Jean","lastName":"Dupont"}}'
```

### Téléverser un document
```bash
curl -X POST http://localhost:3001/api/documents/{dossierId} \
  -F "file=@/chemin/vers/fichier.pdf"
```

## 📊 Base de données

La base de données SQLite est créée automatiquement au premier lancement.

Fichier : `kyno.db`

### Tables principales
- `clients` : Informations des clients
- `dossiers` : Dossiers d'onboarding
- `client_data` : Données structurées du client
- `documents` : Fichiers téléversés
- `inconsistencies` : Problèmes détectés

## 🐛 Dépannage

### Port 3000 occupé ?
L'application utilisera automatiquement le port suivant (3001, 3002, etc.)

### Base de données corrompue ?
Supprimez le fichier `kyno.db` et relancez l'application.

### Construire pour la production
```bash
npm run build
npm run start
```

## 📝 Données de test

Après la création d'un dossier, les champs suivants sont présents :

### Pour un particulier
- Prénom, Nom, Email, Téléphone
- Date de naissance, Nationalité
- Adresse
- Type et numéro de pièce d'identité
- Date d'expiration

### Pour une entreprise
- Raison sociale, SIRET, SIREN
- Email, Téléphone
- Forme juridique, Adresse du siège
- Date de création
- Nom et email du représentant

## 💡 Prochaines étapes

1. Personnaliser les champs selon vos besoins
2. Ajouter de nouvelles validations
3. Intégrer avec vos systèmes bancaires
4. Ajouter l'authentification utilisateur
5. Mettre en place un workflow d'approbation
