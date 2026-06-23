# Développement CamDesign

## Vérification du serveur avant de terminer une tâche

À la fin de chaque tâche qui modifie le code ou la configuration, **vérifier que le serveur de développement fonctionne** avant de conclure.

### Procédure

1. S'assurer que `npm run dev` tourne (ou le démarrer si nécessaire).
2. Vérifier que [http://localhost:3000](http://localhost:3000) répond avec un **HTTP 200**.
3. En cas d'erreur **500** ou de module introuvable (`Cannot find module './xxx.js'`) :
   - Arrêter les instances `npm run dev` en cours.
   - Supprimer le dossier `.next`.
   - Relancer `npm run dev`.
   - Revérifier le HTTP 200.

### À éviter

Ne pas lancer `npm run build` pendant que `npm run dev` est actif : cela corrompt souvent le cache `.next` et provoque des erreurs 500.

### Commandes utiles

```powershell
cd c:\Developpement\CamDesign
npm run dev
```

```powershell
# En cas de cache corrompu
Remove-Item -Recurse -Force .next
npm run dev
```

```powershell
# Vérification rapide
Invoke-WebRequest -Uri "http://localhost:3000" -UseBasicParsing
```
