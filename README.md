# CamDesign

Outil de conception de systèmes de vision industrielle : caméras Cognex, objectifs, bagues C-Mount, champs de vue et résolution µm/px.

## Fonctionnalités

- Catalogue des caméras Cognex (specs issues des datasheets publiques)
- Création de caméras et objectifs personnalisés (sauvegardés dans le navigateur)
- Calculs optiques bidirectionnels (WD, focale, FOV, µm/px)
- Schéma optique interactif

## Développement local

```powershell
cd c:\Developpement\CamDesign
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000). Voir [DEVELOPMENT.md](./DEVELOPMENT.md) pour la procédure de vérification du serveur.

## Déploiement gratuit (Vercel)

1. Pousser ce dépôt sur GitHub
2. Importer le projet sur [vercel.com](https://vercel.com)
3. Framework : **Next.js** (détection automatique)
4. Aucune variable d'environnement requise

## Sécurité

- **Aucune clé API** n'est utilisée par cette application
- Les équipements personnalisés sont stockés en **localStorage** (côté navigateur uniquement)
- Ne commitez jamais de fichiers `.env`, clés privées ou tokens

## Données Cognex

Les spécifications caméra/objectif sont des **données techniques publiques** compilées manuellement à partir des documentations Cognex. Cognex® est une marque de Cognex Corporation. Ce projet n'est pas affilié à Cognex.

## Licence

Code source du projet : usage personnel / interne. Vérifiez les conditions d'utilisation des données Cognex pour un usage commercial.
