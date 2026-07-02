# Kyno - Documentation Complète

## 📚 Ressources principales

### Démarrage
1. **[QUICKSTART.md](./QUICKSTART.md)** - Guide de démarrage rapide
   - Installation et lancement
   - Workflow typique
   - Endpoints API basiques

2. **[README.md](./README.md)** - Documentation complète
   - Vue d'ensemble du projet
   - Fonctionnalités détaillées
   - Configuration et dépannage

3. **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Architecture technique
   - Stack technique
   - Structure du projet
   - Modèle de données
   - Flux de données

## 🎯 Fonctionnalités MVP

### ✅ Implémenté
- [x] Dashboard des dossiers
- [x] Création de dossiers (particulier/entreprise)
- [x] Collecte de données structurées
- [x] Téléversement de documents
- [x] Validation automatique des données
- [x] Détection d'incohérences simples
- [x] Résumé avec statut global (Brouillon, Incomplet, À revoir, Prêt)
- [x] Base de données SQLite intégrée
- [x] API REST complète

### ⏭️ Prochaines étapes possibles
- [ ] Authentification utilisateur
- [ ] Permissions et rôles multi-utilisateurs
- [ ] Workflow d'approbation
- [ ] Intégrations API (SIRET, SIREN)
- [ ] Export PDF/Excel
- [ ] Notifications email
- [ ] Dashboard analytique
- [ ] Support du versioning

## 🏃 Quick Links

### Pour développer
```bash
cd /Users/maximhanser/new/kyno
npm run dev          # Port 3000 (ou 3001 si occupé)
npm run build        # Build production
npm run lint         # Vérifier le code
npm run start        # Lancer production
```

### Pages principales
- **Home** : http://localhost:3000
- **Dashboard** : http://localhost:3000/dashboard
- **Create** : http://localhost:3000/dossier/create
- **Detail** : http://localhost:3000/dossier/[id]

### API Endpoints
- **GET** `/api/dossiers` - Lister les dossiers
- **POST** `/api/dossiers` - Créer un dossier
- **GET** `/api/dossiers/[id]` - Détail d'un dossier
- **PATCH** `/api/dossiers/[id]` - Mettre à jour un dossier
- **GET** `/api/documents/[id]` - Lister les documents
- **POST** `/api/documents/[id]` - Upload un document

## 📊 Structure du projet

```
/Users/maximhanser/new/kyno/
├── app/                  # Pages et API
├── components/           # Composants React
├── lib/                  # Logique métier
├── public/               # Assets statiques
├── kyno.db              # Base de données
├── package.json         # Dépendances
├── tsconfig.json        # Config TypeScript
├── tailwind.config.ts   # Config Tailwind
├── next.config.ts       # Config Next.js
├── README.md            # Documentation
├── QUICKSTART.md        # Guide rapide
└── ARCHITECTURE.md      # Architecture technique
```

## 🔑 Clés du projet

### Technologies principales
- **Frontend** : Next.js 16, React 19, TypeScript, Tailwind CSS
- **Backend** : Node.js, Next.js API Routes
- **Database** : SQLite 3 (better-sqlite3)
- **Storage** : File System local

### Design patterns
- Component-based architecture
- Service layer pour la logique métier
- RESTful API
- Client-side state management avec React Hooks

### Sécurité MVP
⚠️ À renforcer avant production :
- Ajouter authentification
- Valider les uploads
- Chiffrer les données sensibles
- Ajouter rate limiting
- Implémenter l'audit trail

## 📋 Statuts des dossiers

| Statut | Condition | Couleur |
|--------|-----------|--------|
| Brouillon | 0% complétude | Gris |
| Incomplet | < 100% ou erreurs | Jaune |
| À revoir | Données invalides | Orange |
| Prêt | 100% valide | Vert |

## 🗂️ Types de clients

### Particulier (10 champs)
- Prénom, Nom, Email, Téléphone
- Date de naissance, Nationalité
- Adresse
- Type de pièce d'identité, Numéro, Date d'expiration

### Entreprise (10 champs)
- Raison sociale, SIRET, SIREN
- Email, Téléphone
- Forme juridique, Adresse
- Date de création
- Nom et email du représentant

## 🚀 Déploiement

### Vercel (recommandé)
```bash
vercel deploy
```

### Serveur personnel
```bash
npm run build
npm run start
```

### Docker (futur)
Prévoir un Dockerfile pour conteneurisation

## 📞 Support

Pour les questions ou bugs, consultez :
- Les issues du repo Git
- La documentation architecture
- Les logs de la console du navigateur
- La base de données (kyno.db)

## 📜 License

À définir selon vos besoins

---

**Version** : 1.0.0 MVP  
**Date** : 2026-07-01  
**Status** : Production-ready for MVP use case
