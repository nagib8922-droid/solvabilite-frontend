# Solvabilité Frontend

Interface client moderne pour l'analyse de solvabilité - Feature 13.

## 🚀 Stack Technologique

- **Framework**: React 18 + TypeScript
- **Build**: Vite
- **Routing**: React Router v6
- **State Management**: React Query (TanStack Query)
- **Styling**: Tailwind CSS
- **Forms**: React Hook Form + Zod
- **Upload**: React Dropzone
- **HTTP**: Axios
- **Icons**: Lucide React
- **Animations**: Framer Motion

## 📋 Prérequis

- Node.js 18+ 
- npm ou yarn
- Backend API running sur http://localhost:8081

## 🛠️ Installation

```bash
# Installer les dépendances
npm install

# Copier le fichier .env
cp .env.example .env

# Lancer le serveur de développement
npm run dev
```

L'application sera accessible sur http://localhost:5173

## 🏗️ Structure du Projet

```
src/
├── components/       # Composants réutilisables
│   ├── ui/          # Design system components
│   ├── upload/      # Composants d'upload
│   └── results/     # Composants de résultats
├── pages/           # Pages de l'application
│   ├── HomePage.tsx         # US 13.1 - Landing page
│   ├── UploadPage.tsx       # US 13.2 - Upload interface
│   ├── ProgressPage.tsx     # US 13.3 - Progression
│   └── ResultPage.tsx       # US 13.4 - Résultats
├── services/        # Services API
│   └── api.ts       # Client API Axios
├── types/           # Types TypeScript
│   └── index.ts     # Définitions de types
└── App.tsx          # Point d'entrée principal
```

## 🎯 Fonctionnalités Implémentées

### ✅ US 13.1 - Page d'accueil
- Hero section avec message clair
- Explication du processus en 3 étapes
- Liste des documents requis
- Design responsive
- Call-to-action évident

### ✅ US 13.2 - Interface d'upload
- Drag & drop de fichiers
- Support multi-fichiers (max 10)
- Preview des fichiers
- Sélection du type de document
- Validation client (format, taille)
- Upload avec progression
- Gestion des erreurs

### ✅ US 13.3 - Écran de progression
- Stepper visuel des étapes
- Polling du statut (toutes les 2 secondes)
- Animation de chargement
- Redirection automatique vers résultats
- Affichage de l'ID du dossier

### ✅ US 13.4 - Résultats détaillés
- Résultat principal (Approuvé/Refusé)
- Jauge du taux d'endettement
- Détail revenus et charges
- Recommandations (si refusé)
- Actions : nouvelle analyse, télécharger, partager

## 🔌 Intégration Backend

Le frontend communique avec l'API backend via Axios :

```
VITE_API_URL=http://localhost:8081

Endpoints utilisés:
POST   /cases                           # Créer un dossier
POST   /cases/{id}/presign              # Obtenir URL de téléversement
POST   /cases/{id}/documents/notify     # Notifier upload
GET    /cases/{id}/status               # Récupérer le statut
GET    /cases/{id}/result               # Récupérer les résultats
```

## 🚦 Workflow Utilisateur

1. **Page d'accueil** → Découverte du service
2. **Upload** → Ajout des documents (drag & drop)
3. **Progression** → Attente de l'analyse (polling)
4. **Résultats** → Consultation du score et recommandations
