# 🚀 Guide de Démarrage Rapide - Solvabilité Frontend

## Installation et Lancement

### 1. Backend (dans un terminal)
```bash
cd solvabilite-mvp
make run
# OU
mvn -q -DskipTests -f api/pom.xml spring-boot:run -Dspring-boot.run.profiles=dev
```

Le backend sera accessible sur **http://localhost:8081**

### 2. Frontend (dans un autre terminal)
```bash
cd solvabilite-frontend
npm install
npm run dev
```

Le frontend sera accessible sur **http://localhost:5173**

## ✅ Test E2E Complet

1. Ouvrir http://localhost:5173
2. Cliquer sur "Commencer l'analyse"
3. Drag & drop un PDF (ou cliquer pour parcourir)
4. Sélectionner le type de document
5. Cliquer sur "Analyser mes documents"
6. Attendre l'analyse (polling automatique)
7. Voir les résultats avec le score de solvabilité

## 📁 Structure Créée

```
solvabilite-frontend/
├── src/
│   ├── components/
│   │   └── ui/
│   │       ├── Button.tsx          # Bouton réutilisable
│   │       ├── Card.tsx             # Carte réutilisable
│   │       └── Stepper.tsx          # Stepper de progression
│   ├── pages/
│   │   ├── HomePage.tsx             # ✅ US 13.1 - Landing
│   │   ├── UploadPage.tsx           # ✅ US 13.2 - Upload
│   │   ├── ProgressPage.tsx         # ✅ US 13.3 - Progression
│   │   └── ResultPage.tsx           # ✅ US 13.4 - Résultats
│   ├── services/
│   │   └── api.ts                   # Client API Axios
│   ├── types/
│   │   └── index.ts                 # Types TypeScript
│   ├── App.tsx                      # Router principal
│   └── index.css                    # Tailwind CSS
├── .env                             # Configuration
├── tailwind.config.js               # Config Tailwind
├── package.json                     # Dépendances
└── README.md                        # Documentation
```

## 🎨 Pages Implémentées

### 1. HomePage (/)
- Hero section avec CTA
- Processus en 3 étapes
- Documents requis
- Indicateurs de confiance

### 2. UploadPage (/upload)
- Drag & drop de fichiers
- Preview des fichiers
- Sélection du type de document
- Validation instantanée
- Upload avec progression

### 3. ProgressPage (/progress/:caseId)
- Stepper visuel
- Polling du statut toutes les 2s
- Animation de chargement
- Redirection automatique vers résultats

### 4. ResultPage (/result/:caseId)
- Badge Approuvé/Refusé
- Jauge du taux d'endettement
- Détail revenus et charges
- Recommandations personnalisées

## 🔧 Configuration CORS Backend

Pour que le frontend fonctionne, vérifier dans `api/src/main/resources/application.yaml` :

```yaml
cors:
  allowed-origins: "*"  # ou http://localhost:5173
  
security:
  dev-mode: true  # Désactive l'auth en dev
```

## 📦 Packages Installés

- react + react-dom
- react-router-dom (routing)
- @tanstack/react-query (state management)
- axios (HTTP client)
- react-dropzone (drag & drop)
- react-hook-form + zod (forms)
- tailwindcss (styling)
- lucide-react (icons)
- framer-motion (animations)

## ⚡ Prochaines Étapes

### Complétez les US restantes :

**US 13.5 - Historique** (4 jours)
- Page de liste des dossiers
- Filtres et recherche
- Pagination

**US 13.6 - Authentification** (5 jours)
- Login/Register
- JWT tokens
- Profil utilisateur

### Optimisations :

- [ ] WebSocket pour updates temps réel (remplacer polling)
- [ ] Lazy loading des routes
- [ ] Optimisation bundle size
- [ ] Tests E2E avec Cypress
- [ ] PWA (Service Worker)
- [ ] i18n (FR/EN)

## 🐛 Troubleshooting

### Le frontend ne peut pas joindre le backend
- Vérifier que le backend tourne sur http://localhost:8081
- Vérifier CORS activé dans le backend
- Vérifier `.env` : `VITE_API_URL=http://localhost:8081`

### Erreur "CORS policy"
Ajouter dans `api/src/main/resources/application.yaml`:
```yaml
cors:
  allowed-origins: "http://localhost:5173"
```

### Erreur 401 Unauthorized
Vérifier dans le backend :
```yaml
security:
  dev-mode: true
```

## 🎯 Métriques de Succès

- ✅ Page load < 2s
- ✅ Upload progress visible
- ✅ Polling status every 2s
- ✅ Responsive mobile/tablet/desktop
- ✅ Tailwind CSS utilities
- ✅ TypeScript strict mode
- ✅ Clean component architecture

## 📞 Support

Pour toute question, consulter :
- README.md du frontend
- CLAUDE.md du backend
- Feature 13 dans Notion
