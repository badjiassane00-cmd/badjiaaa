# Yonou Yallah – Mise en place json-server

## Ce qui a été modifié

| Fichier | Modification |
|---|---|
| `db.json` | ✅ Nouveau — base de données json-server |
| `yonouYallah.js` | ✅ `chargerComptes()` lit depuis `http://localhost:3000/comptes` |
| `inscription.js` | ✅ Lors de l'inscription → POST vers `http://localhost:3000/comptes` |
| `demarrer.sh` | ✅ Nouveau — script pour lancer json-server facilement |

## Comment démarrer

### 1. Installer json-server (une seule fois)
```bash
npm install -g json-server
```

### 2. Lancer le serveur
```bash

json-server --watch db.json --port 3000


./demarrer.sh
```

### 3. Ouvrir l'application
Ouvre `index.html` avec **Live Server** (extension VS Code) ou tout autre serveur local.  
> ⚠️ Ne pas ouvrir directement le fichier HTML (protocole `file://`) car les requêtes fetch seront bloquées.

## Comment ça marche

```
Utilisateur remplit le formulaire
         │
         ▼
inscription.js vérifie si l'email existe déjà
  → GET  http://localhost:3000/comptes?email=xxx
         │
         ▼
Si l'email est libre → envoie les données
  → POST http://localhost:3000/comptes
    { "email": "...", "mot_de_passe": "..." }
         │
         ▼
json-server écrit automatiquement dans db.json ✅
```

## Voir les données enregistrées

Ouvre simplement `db.json` — tu y trouveras tous les comptes :

```json
{
  "comptes": [
    {
      "id": 1,
      "email": "badjiassane00@gmail.com",
      "mot_de_passe": "narutobadji"
    },
    {
      "id": 2,
      "email": "nouveau@exemple.com",
      "mot_de_passe": "monMotDePasse"
    }
  ]
}
```

Tu peux aussi consulter l'API dans le navigateur :  
👉 http://localhost:3000/comptes
