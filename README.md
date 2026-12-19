# Fixa - Le bon pro au bon moment 🇹🇳

Plateforme web de mise en relation de services locaux et de prise de rendez-vous en Tunisie (+216).
Conçue fidèlement selon le modèle de domaine UML, le backlog Scrum et les maquettes d'IHM du tableau blanc.

Démo en ligne : https://yassinebouazizi-dev.github.io/fixa-web/


---

## 🚀 Démarrage Rapide

Dans le dossier `fixa-web` :

```bash
# 1. Installer les dépendances
npm install

# 2. Lancer l'application complète (Backend API + Frontend)
npm start
```

* **Frontend** : [http://localhost:5173](http://localhost:5173)
* **Backend API REST** : [http://localhost:5000](http://localhost:5000)

---

## 📱 Correspondance avec les Maquettes du Tableau

| Maquette Tableau | Écran dans l'Application Web | Description |
|---|---|---|
| **Splash** | **Page d'Accueil / Vitrine** | Logo typographique *Fixa*, slogan *« Le bon pro au bon moment »*, barre de recherche par service & région tunisienne, filtres de métiers, cartes de prestataires. |
| **Auth** | **Modal Connexion** | En-tête *« Bon retour ! Connectez-vous »*, champ Téléphone (`+216 000000`) ou Email, mot de passe avec œil, lien *« Mot de passe oublié ? »*. |
| **Inscript** | **Modal Inscription** | Sélecteur de profil à onglets : **Profil Client** ou **Profil Fournisseur** avec domaines et zones. |
| **Profil** | **Page Mon Profil** | Badge circulaire avec initiales (**RS**), nom (**Rayen Sbai**), téléphone (**+216...**), section *Mon compte*, langue (*fr*), thème (*sombre/clair*) et case à cocher *Rappel de rdv*. |
| **Notif** | **Mes Rendez-vous & Alertes** | Bannière *« Notification aujourd'hui - 3 rdv cette semaine »*, liste des rendez-vous avec statuts et boutons d'action. |
| **ChatBot** | **FixaBot (US12)** | Assistant interactif en bas à droite orientant le client vers le professionnel adéquat avec bouton direct *Réserver*. |

---

## 🏛️ Modèle de Données & Diagramme de Classes (UML)

1. **`Utilisateur`** (Classe mère) : `id`, `nom`, `email`, `telephone`, `role`, `motDePasse`.
   * **`Client`** (Hérite d'Utilisateur) : `adresse`, `ville`, méthodes `prendreRendezVous()`, `annulerRendezVous()`.
   * **`Fournisseur`** (Hérite d'Utilisateur) : `domaine`, `zone`, `statutInscription`, méthodes `demandeInscri()`, `gererService()`.
   * **`Administrateur`** (Hérite d'Utilisateur) : méthodes `validerInscri()`, `refuserInscri()`.
2. **`Service`** : `id`, `fournisseurId`, `titre`, `description`, `tarif` (en Dinars Tunisiens), `categorie`, `zone`.
3. **`RendezVous`** (Table d'association Client ↔ Fournisseur) : `id`, `date`, `heure`, `statut`, méthodes `confirmer()`, `annuler()`, `modifier()`.
4. **`Avis`** (Feedback client) : `id`, `note` (1-5 étoiles), `commentaire`, `date`.
5. **`Abonnement`** : `id`, `dateDebut`, `dateFin`, `statut`, méthode `renouveler()`.
6. **`Paiement`** : `id`, `montant`, `moyenPaiement` (Flouci, Konnect), `statut`.

---

## 📋 Couverture du Backlog Agile (User Stories)

* **US1** : Authentification Admin pour accéder au backoffice.
* **US2 & US3** : Admin gère les comptes, les rôles, les services et valide/refuse les demandes d'inscription.
* **US4** : Le visiteur peut consulter le catalogue sans être connecté.
* **US5** : Le fournisseur s'inscrit pour exposer ses services.
* **US6** : Le fournisseur gère ses services (ajout, modification, suppression).
* **US7** : Le fournisseur gère ses rendez-vous (confirmer, modifier, terminer).
* **US8** : Le client s'authentifie avec son numéro `+216` ou email.
* **US9** : Le client recherche et filtre les services par métier et gouvernorat.
* **US10** : Le client ajoute un Feedback (Avis avec note et commentaire).
* **US11** : Le client suit l'état d'avancement de son rendez-vous.
* **US12** : Le client est orienté intelligemment par le ChatBot FixaBot.

---

## 👥 Comptes de Démonstration Intégrés

Vous pouvez tester l'application directement avec la barre de sélection rapide en haut de la page :
* **Client** : Rayen Sbai (`rayen.sbai@gmail.com` / `client123` ou `+216 98 456 789`)
* **Fournisseur** : Karim Ben Salem (`karim.plomberie@gmail.com` / `pro123`)
* **Admin** : Amine Bouazizi (`admin@fixa.tn` / `admin123`)
