# FlowNetwork Mini Affiliate Dashboard – Specifications

## 🎯 Objectif
Créer un mini dashboard affilié pour afficher les statistiques des sous-affiliés via FlowNetwork API (`sub1`).

## 👤 Utilisateur
- Sous-affilié
- Possède un email, mot de passe, et un `sub_id`

## 📊 Données à afficher
- Clics
- Conversions
- Earnings (gains affilié)

## 📅 Filtres période
- Today (J+0)
- Yesterday (J-1)
- This week (Lundi -> Aujourd’hui)

## 🔄 Rafraîchissement
- Toutes les heures
- Cache DB = éviter surcharge API

## 🌐 API FlowNetwork
Endpoint principal :
``GET https://api.affise.com/3.0/stats/getbydate?filter[sub1]=SUB_ID&date_from=YYYY-MM-DD&date_to=YYYY-MM-DD``

Données utilisées :
- `traffic.raw`
- `actions.total.count`
- `actions.total.earning`

## 🛠 Tech
### Backend
- Node.js + Express
- JWT Auth
- Axios (API request)

### Frontend
- Next.js
- TailwindCSS
- Chart.js

### Database
Tables :
- `users(id, email, password, sub_id)`
- `stats_cache(id, sub_id, period, clicks, conversions, earnings, updated_at)`

## 🔐 Sécurité
- Jamais exposer la clé API FlowNetwork au frontend
- JWT pour sessions
- Input validation

## ✅ Fonctionnalités
- Login
- Dashboard affilié
- Stats affichées instantanément
- Filtres période
- Graphique (7 derniers jours ou selon filtre)
- Cache auto 1h

## 📦 Livraison
- Code + installation sur hébergement client
- Accès dashboard
- Mini guide utilisateur