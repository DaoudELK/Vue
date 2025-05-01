
# 🎓 Attendo — Gestion des sessions et épreuves

Attendo est une application web développée avec **Vue 3** et **Supabase** pour gérer :

- les **sessions académiques** (juin, janvier, etc.)
- les **Unités d’Enseignement (UE)**
- les **épreuves** associées à chaque UE
- les **locaux** attribués aux épreuves
- les **surveillants** assignés à chaque local

---

## 🚀 Stack technique

- ⚙️ **Vue 3** avec `<script setup>`
- 🌱 **Supabase** (base de données + API REST)
- 📦 Vite.js pour le bundling
- 💅 TailwindCSS (via classes utilitaires)
- 🧠 Composants réutilisables (breadcrumb, tables…)

---

## 📁 Structure du projet

```
📦 attendo
 ┣ 📁 src
 ┃ ┣ 📁 components       → composants partagés (Breadcrumb, Table)
 ┃ ┣ 📁 pages            → vues principales (Sessions, EventList, Rooms…)
 ┃ ┣ 📁 router           → configuration des routes
 ┃ ┣ 📁 service          → appels Supabase (ex: listSessionsService.js)
 ┃ ┗ 📁 lib              → configuration Supabase
```

---

## 🧪 Fonctionnalités

- ✅ **CRUD sessions**
- ✅ **Ajout / suppression d’UE**
- ✅ **Ajout / suppression d’épreuves**
- ✅ **Affectation de locaux**
- ✅ **Surveillants attribués automatiquement (par défaut : ABE)**
- ✅ **Breadcrumb dynamique et intelligent**
- ✅ **Interface responsive & claire**

---

## 🔧 Lancer le projet

```bash
git clone https://github.com/ton-user/attendo.git
cd attendo
npm install
npm run dev
```

---

## 🔐 Configuration Supabase

Crée un fichier `.env.local` :

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxxxxxxxxxxxxxxxxxxxxxxx
```

Tu dois avoir les tables suivantes dans Supabase :

- `session` (`id`, `label`)
- `ue` (`ue`)
- `session_compo` (`id`, `session`, `ue`)
- `event` (`id`, `label`, `session_compo`)
- `room` (`label`, `capacity`)
- `teacher` (`acro`, `names`)
- `examination_room` (`id`, `event`, `room`, `supervisor`)

---

## 🧠 À venir

- [ ] Ajout d’un filtre par session
- [ ] Sélection manuelle du surveillant
- [ ] Gestion des étudiants et répartitions

---

## 👨‍💻 Développé par

**Zakaria Daoud (Daoud)**  
> Étudiant ESI - Web 3  
> Projet Web2 Attendo — 2024/2025
