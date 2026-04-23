# Road to Lille-Hardelot

> Plateforme de préparation cyclisme — PWA multi-pages, 100 % côté client, déployable sur Netlify.

---

## Table des matières

1. [Vue d'ensemble](#1-vue-densemble)
2. [Architecture du projet](#2-architecture-du-projet)
3. [Pages et fonctionnalités](#3-pages-et-fonctionnalités)
4. [Modules JavaScript](#4-modules-javascript)
5. [Stockage des données](#5-stockage-des-données)
6. [PWA & Service Worker](#6-pwa--service-worker)
7. [Déploiement (Netlify)](#7-déploiement-netlify)
8. [Backend optionnel (Supabase)](#8-backend-optionnel-supabase)
9. [Styles](#9-styles)
10. [Profil cible & logique d'entraînement](#10-profil-cible--logique-dentraînement)

---

## 1. Vue d'ensemble

**Road to Lille-Hardelot** est une suite de 6 mini-applications web conçues pour accompagner un cycliste débutant dans sa préparation à la cyclosportive Lille-Hardelot. L'application fonctionne entièrement dans le navigateur (pas de serveur requis), peut être installée comme une app mobile (PWA) et fonctionne hors-ligne grâce au Service Worker.

**Profil utilisateur embarqué :**

| Paramètre  | Valeur       |
|------------|--------------|
| Âge        | 28 ans       |
| Poids      | 76 kg        |
| Taille     | 1 m 77       |
| Matériel   | Cyclocross   |
| Budget     | 500 EUR      |
| Disponibilité | 1 h/jour  |

---

## 2. Architecture du projet

```
MD/
├── index.html              # Tableau de bord / page d'accueil
├── plan-annuel.html        # Plan de progression sur 12 mois
├── session-du-jour.html    # Générateur de séance + journal
├── nutrition.html          # Guide nutritionnel + calculatrice
├── offbike.html            # Renforcement & récupération
├── ia-assistant.html       # Prompt IA personnalisé
├── bonnes-pratiques.html   # Rituels, décisions, astuces
│
├── app-nav.js              # Navigation commune (rendu de la barre de nav)
├── app.js                  # Point d'entrée / commentaires d'architecture
├── session-gen.js          # Algorithme de génération de séance + UI
├── session-log.js          # Journal de séances (LocalStorage)
├── fuel.js                 # Calculatrice de ravitaillement
├── ia-prompt.js            # Copie et enrichissement du prompt IA
├── db.js                   # Connexion Supabase (optionnelle)
│
├── styles.css              # Feuille de styles globale
├── manifest.json           # Manifeste PWA
├── sw.js                   # Service Worker (cache offline)
├── netlify.toml            # Configuration de déploiement Netlify
├── supabase-setup.sql      # Script SQL pour le backend optionnel
├── generate-icons.html     # Utilitaire de génération des icônes PWA
├── icon-192.png            # Icône PWA 192×192
└── icon-512.png            # Icône PWA 512×512
```

### Principe de chargement

Chaque page HTML est autonome. Elle charge uniquement les scripts dont elle a besoin :

```
Toutes les pages  →  app-nav.js  (navigation)
session-du-jour   →  session-log.js + session-gen.js
nutrition         →  fuel.js
ia-assistant      →  ia-prompt.js
```

---

## 3. Pages et fonctionnalités

### `index.html` — Tableau de bord

Page d'accueil. Présente :
- Le profil utilisateur (âge, poids, taille, matériel…)
- Les 6 liens vers les applications
- Le **cap stratégique** : 80 % endurance, 2 blocs renforcement/semaine, cycles 3+1
- Le **budget équipement** suggéré (capteur cardio, pneus, cuissard, éclairage, home trainer, kit entretien)

---

### `plan-annuel.html` — Plan de progression 12 mois

Affiche un plan cyclique en **4 phases** :

| Phase | Durée | Objectif principal |
|-------|-------|--------------------|
| 1 — Base aérobie | 12 semaines | Sorties faciles vraiment faciles, RPE 2-4, volume croissant |
| 2 — Tempo et force | 12 semaines | Tenir une allure soutenue, 1 séance tempo + 1 séance force/semaine |
| 3 — Spécifique cyclosportive | 12 semaines | Sorties 3-5 h, nutrition en conditions réelles, faux-plat |
| 4 — Affûtage | 6 semaines | Volume –20 à –40 %, intensité maintenue sur blocs courts |

Affiche aussi :
- La **semaine type débutant** (Lundi → Dimanche)
- Les **repères kilométriques** : ce que tu dois savoir faire 6 mois, 3 mois, 1 mois et 1 semaine avant l'épreuve

---

### `session-du-jour.html` — Générateur de séance

Formulaire interactif avec **5 paramètres** :

| Paramètre | Options |
|-----------|---------|
| Jour | Lundi → Dimanche (présélectionné sur le jour courant) |
| Temps disponible | 30 / 45 / 60 / 90 / 150 / 240 min |
| Fatigue ressentie | Faible / Moyenne / Élevée |
| État des jambes | Fraîches / Normales / Lourdes |
| Terrain / conditions | Route / Mixte-vent / Home trainer |
| Priorité | Endurance / Tempo / Récupération / Force-vélocité |

→ Génère une **séance structurée** : titre, objectif, blocs minutés en RPE, conseils nutrition, points de vigilance.

Après la séance, un widget de **journalisation** permet de noter :
- Satisfaction (1 à 5 étoiles)
- Effort perçu RPE (1 à 10)
- Métriques optionnelles (distance km, calories, FC moy/min/max, vitesse moy/max)
- Note libre (200 caractères)

Le bas de la page affiche l'**historique** des séances enregistrées avec statistiques agrégées (nb de séances, note moyenne, durée moyenne, RPE moyen).

---

### `nutrition.html` — Guide nutritionnel

Repères pratiques en **4 moments** :

| Moment | Repères clés |
|--------|-------------|
| Au quotidien | 120-150 g protéines/jour, 3-6 g glucides/kg/jour |
| Avant séance | 30-90 g glucides si séance longue ou intense, 500 ml d'eau |
| Pendant | < 1 h : eau ; 1-2 h 30 : 30-45 g/h ; > 2 h 30 : 50-70 g/h |
| Après | 20-35 g protéines dans les 2 h, recharge glucidique si besoin |

**Calculatrice de ravitaillement** (`fuel.js`) :
- Curseur de 30 à 360 min (pas de 15 min)
- Calcule automatiquement glucides cibles (g) et liquides indicatifs (L)

Logique de calcul :

| Durée | Glucides/h | Liquides/h |
|-------|-----------|------------|
| ≤ 60 min | 0 g | 0,5 bouteille |
| 61-150 min | 40 g | 0,5 bouteille |
| > 150 min | 60 g | 0,75 bouteille |

---

### `offbike.html` — Hors-vélo

Deux programmes de **renforcement hebdomadaire** (2 × 20-40 min) :

**Renforcement 1** (début de semaine, 30-40 min)
- Squat goblet 3×8-10
- Fentes arrière 3×8 par jambe
- Soulevé de terre jambes tendues 3×10
- Gainage planche 3×30-45 s

**Renforcement 2** (après jour facile, 20-30 min)
- Hip thrust 3×10
- Step-up 3×8 par jambe
- Row élastique 3×12
- Dead bug + side plank 3 séries

Plus des conseils sur la **mobilité** (chevilles, hanches, extension thoracique) et le **sommeil** (7 h 30 à 9 h, heure stable, réduction de charge si sommeil dégradé).

---

### `ia-assistant.html` — Assistant IA

Contient un **prompt pré-rempli** prêt à copier dans ChatGPT, Claude, etc. Le prompt inclut :
- Profil complet (âge, poids, niveau, matériel, objectif)
- Instruction de structure de réponse (objectif, échauffement, bloc principal, retour au calme, nutrition, conseils, adaptations)

**Enrichissement contextuel :** un champ de texte permet d'ajouter les variables du jour (sommeil, fatigue, temps, terrain). Le bouton « Ajouter le contexte » injecte ces informations à la fin du prompt avant de le copier.

**Flux d'utilisation :**
1. Ouvrir la page
2. (Optionnel) saisir le contexte du jour et cliquer « Ajouter le contexte »
3. Cliquer « Copier le prompt »
4. Coller dans l'assistant IA et poser la question

---

### `bonnes-pratiques.html` — Guide décisionnel

**Rituels avant/après séance :**
- Avant : check rapide du vélo, fixer l'objectif, partir 10-15 min plus facile que prévu, prendre ravitaillement au-delà de 75-90 min
- Après : retour au calme, noter durée/RPE/jambes, recharge, entretien de la transmission si sortie humide

**Décision à la volée (7 étapes) :**
1. Évaluer sommeil, fatigue, envie, douleurs
2. Regarder le temps réel disponible
3. Choisir un seul objectif
4. Si fatigue haute → enlever l'intensité, pas le vélo
5. Si météo mauvaise → home trainer, renforcement ou mobilité
6. Pas deux grosses séances consécutives
7. Une séance sautée ne se rattrape pas

**Astuces Lille-Hardelot :**
- En course : partir conservateur, manger avant la faim, gérer le moral
- Jours précédents : réduire l'intensité 5-7 jours avant, augmenter légèrement les glucides, tester tout le matériel

---

## 4. Modules JavaScript

### `app-nav.js`

Injecte dynamiquement la barre de navigation dans le `<nav class="app-nav">` de chaque page. Détecte la page courante via `window.location.pathname` et applique la classe `active` sur le lien correspondant.

```js
// Liste des applications de navigation
const apps = [
  { id: 'dashboard', icon: '🏠', label: 'Accueil',          path: 'index.html' },
  { id: 'plan',      icon: '📅', label: 'Plan annuel',       path: 'plan-annuel.html' },
  { id: 'session',   icon: '🚴', label: 'Séance du jour',    path: 'session-du-jour.html' },
  { id: 'nutrition', icon: '🥗', label: 'Nutrition',         path: 'nutrition.html' },
  { id: 'offbike',   icon: '💪', label: 'Hors-vélo',         path: 'offbike.html' },
  { id: 'ia',        icon: '🤖', label: 'IA assistant',      path: 'ia-assistant.html' },
  { id: 'practices', icon: '✅', label: 'Bonnes pratiques',  path: 'bonnes-pratiques.html' }
];
```

---

### `session-gen.js`

Algorithme de sélection de séance basé sur les paramètres du formulaire.

**Arbre de décision :**

```
fatigue élevée OU jambes lourdes?  →  Récupération active
focus = récupération OU jour = Lundi?  →  Base facile
(Samedi OU Dimanche) ET durée ≥ 120 min?  →  Sortie longue structurée
focus = tempo?  →  Tempo contrôlé (3×8 min RPE 6)
focus = force?  →  Force / vélocité (6×3 min à basse cadence)
sinon  →  Endurance avec variations (4×4 min RPE 5)
```

Les durées des blocs sont calculées dynamiquement en fonction du temps total disponible (`duration`).

Gère aussi :
- Les **segmented controls** (boutons de sélection multiple accessibles)
- Les **boutons RPE** (1 à 10)
- Le **collapse/expand** de la section métriques
- La soumission du formulaire et le rendu de la sortie

---

### `session-log.js`

Journal de séances stocké en **LocalStorage** (clé : `rdlh-sessions`).

| Fonction | Rôle |
|----------|------|
| `getSessions()` | Lit le tableau depuis LocalStorage |
| `saveSession(entry)` | Ajoute une entrée en tête, limite à 200 entrées |
| `deleteSession(id)` | Supprime une entrée par son id (timestamp) |
| `renderHistory()` | Affiche les séances et les statistiques agrégées |

Chaque entrée de journal contient :

```js
{
  id: Date.now(),      // identifiant unique
  date,                // ISO string
  day,                 // nom du jour
  type,                // titre de la séance
  duration,            // en minutes
  focus,               // 'endurance' | 'tempo' | 'recovery' | 'strength'
  fatigue,             // 'low' | 'medium' | 'high'
  legs,                // 'fresh' | 'normal' | 'heavy'
  terrain,             // 'road' | 'mixed' | 'indoor'
  rating,              // 1-5 étoiles
  rpe_felt,            // 1-10
  distance,            // km (optionnel)
  calories,            // kcal (optionnel)
  hr_avg,              // bpm (optionnel)
  hr_min,              // bpm (optionnel)
  hr_max,              // bpm (optionnel)
  speed_avg,           // km/h (optionnel)
  speed_max,           // km/h (optionnel)
  note                 // texte libre (optionnel)
}
```

---

### `fuel.js`

Calculatrice de ravitaillement liée au curseur `#fuel-duration` de la page Nutrition. Écoute l'événement `input` et recalcule en temps réel les glucides et liquides.

---

### `ia-prompt.js`

Gère deux boutons sur la page IA Assistant :
- **Copier le prompt** : copie le contenu du `<textarea>` dans le presse-papiers via l'API `navigator.clipboard`
- **Ajouter le contexte** : concatène le texte saisi dans `#prompt-context` au prompt principal sous la forme `\n\nContexte du jour: [texte]. Adapte la séance en conséquence.`

---

### `db.js`

Module de connexion **Supabase** optionnel. Exposé via `window.DB`.

| Méthode | Description |
|---------|-------------|
| `DB.isConfigured()` | Retourne `true` si l'URL Supabase a été configurée |
| `DB.saveSession(entry)` | Insère une séance dans la table `sessions` |
| `DB.getSessions(limit)` | Récupère les dernières séances (défaut : 30) |
| `DB.saveProfile(profile)` | Upsert du profil utilisateur (id fixe = 1) |
| `DB.getProfile()` | Récupère le profil utilisateur |

Le client Supabase est chargé de manière lazy via CDN (`@supabase/supabase-js@2`).

> **Note :** la clé dans `db.js` est une clé `sb_publishable` (côté client). Ne jamais y mettre une clé secrète de service.

---

## 5. Stockage des données

| Lieu | Ce qui y est stocké | Persistance |
|------|---------------------|-------------|
| `localStorage` (`rdlh-sessions`) | Historique des séances (200 max) | Locale, navigateur |
| Supabase (optionnel) | Séances + profil | Cloud, persistant |

Par défaut, **tout fonctionne sans compte** grâce au LocalStorage. Supabase est une couche optionnelle pour synchroniser entre appareils.

---

## 6. PWA & Service Worker

### `manifest.json`

```json
{
  "name": "Road to Lille-Hardelot",
  "short_name": "Road L-H",
  "display": "standalone",
  "theme_color": "#d95d39",
  "background_color": "#f4efe7",
  "lang": "fr"
}
```

L'application peut être installée sur iOS et Android comme une app native (icônes 192×192 et 512×512).

### `sw.js` — Service Worker

Stratégie **Cache First** :
1. À l'installation : mise en cache de toutes les assets listées dans `ASSETS` (HTML, CSS, JS, icônes)
2. À l'activation : nettoyage des caches périmés (versions précédentes)
3. Aux requêtes GET : retourne le cache si disponible, sinon va chercher sur le réseau

Le cache est versionné (`road-to-lh-v1`). Pour forcer une mise à jour, incrémenter la version dans `sw.js`.

---

## 7. Déploiement (Netlify)

Le fichier `netlify.toml` configure :

| Règle | Détail |
|-------|--------|
| `publish = "."` | Tout le dossier racine est publié |
| `styles.css` | Cache d'1 an immuable (`max-age=31536000, immutable`) |
| `sw.js` | **Jamais mis en cache** (`no-cache, no-store`) — essentiel pour les mises à jour PWA |
| Toutes les routes | En-têtes de sécurité : `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` |

**Déployer sur Netlify :**
1. Pousser le dossier sur GitHub
2. Connecter le dépôt sur [netlify.com](https://netlify.com)
3. Build command : *(laisser vide)*
4. Publish directory : `.`

---

## 8. Backend optionnel (Supabase)

### Configuration (5 min)

1. Créer un compte sur [supabase.com](https://supabase.com)
2. Créer un projet (région Europe recommandée)
3. Dans **Project Settings → API** → copier l'URL et la clé `anon`
4. Dans `db.js`, remplacer les deux valeurs :
   ```js
   const DB_CONFIG = {
     url: 'https://VOTRE_PROJET.supabase.co',
     key: 'votre_cle_anon_publique'
   };
   ```
5. Dans l'éditeur SQL Supabase, exécuter `supabase-setup.sql`

### Tables créées

**`profiles`** (1 seule ligne, id = 1)

| Colonne | Type | Description |
|---------|------|-------------|
| id | INTEGER | Toujours 1 |
| age | INTEGER | Âge |
| weight_kg | NUMERIC | Poids en kg |
| height_cm | NUMERIC | Taille en cm |
| goal | TEXT | Objectif |
| updated_at | TIMESTAMPTZ | Dernière mise à jour |

**`sessions`**

| Colonne | Type | Description |
|---------|------|-------------|
| id | UUID | Identifiant unique |
| date | DATE | Date de la séance |
| type | TEXT | Type ('Endurance', 'Tempo', etc.) |
| duration | INTEGER | Durée en minutes |
| rpe | INTEGER (1-10) | Effort perçu |
| notes | TEXT | Notes libres |
| created_at | TIMESTAMPTZ | Date de création |

La Row Level Security est activée avec des politiques permissives (usage personnel mono-utilisateur).

---

## 9. Styles

`styles.css` est la seule feuille de styles. Elle utilise des **variables CSS** pour la cohérence visuelle :

```css
--color-primary: #d95d39;     /* Orange brûlé — couleur principale */
--color-bg: #f4efe7;          /* Blanc cassé chaud */
--font-display: 'Fraunces';   /* Titres serif */
--font-body: 'Manrope';       /* Corps de texte sans-serif */
```

Les polices sont chargées depuis Google Fonts avec `preconnect` pour minimiser la latence.

---

## 10. Profil cible & logique d'entraînement

L'application est opinionée : toute la logique de génération de séances est calibrée pour un cycliste **débutant, 76 kg, vélo cyclocross, 1 h/jour en semaine**.

### Règle des 80/20

80 % du volume à faible intensité (RPE 2-4), 20 % à intensité contrôlée. L'algorithme protège activement cette règle en prioritisant la récupération lorsque la fatigue est élevée.

### Échelle RPE utilisée

| RPE | Ressenti | Usage |
|-----|----------|-------|
| 1-2 | Très facile | Récupération active |
| 3-4 | Facile, conversation possible | Endurance de base |
| 5-6 | Soutenu | Tempo, force |
| 7-8 | Difficile | Blocs intensifs |
| 9-10 | Maximal | Rarement recommandé |

### Cycles d'entraînement

Structure recommandée : **3 semaines de charge + 1 semaine allégée**. Jamais deux séances intenses consécutives. La sortie longue du week-end est la séance prioritaire de la semaine.
