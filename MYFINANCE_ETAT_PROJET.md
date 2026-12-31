# MYFINANCE — État actuel du projet

Date : 31 décembre 2026  
Branche Git actuelle : `module-canaux`  
Dernier commit Canaux : `2b9f7a8 feat: add channels module`

## 1. Objet du document

Ce document décrit l’état réel du projet MYFINANCE au 31 décembre 2026.

Il résume :

- l’architecture actuelle ;
- les fonctionnalités déjà développées ;
- les problèmes rencontrés et les solutions appliquées ;
- l’état de la base de données ;
- le module Canaux ;
- les validations effectuées ;
- les limites actuelles ;
- les tâches restantes pour une version finale.

Ce document n’est pas encore un cahier des charges complet. Les règles métier financières finales, les écrans définitifs, les rapports, les permissions détaillées et les objectifs de production doivent encore être spécifiés.

## 2. Architecture actuelle

Le projet est séparé en deux applications :

- `Frontend/` : React 19 + Vite + React Router + Axios.
- `backend/` : Laravel + Sanctum + MySQL/MariaDB.

Technologies principales :

- React 19
- React Router
- Axios
- Vite
- Tailwind CSS / DaisyUI
- Laravel
- Sanctum
- MySQL / MariaDB via XAMPP
- PHPUnit
- SQLite en mémoire pour les tests

## 3. Fonctionnalités déjà développées

### 3.1. Authentification

Fonctionnalités disponibles :

- inscription ;
- connexion par adresse e-mail ;
- connexion par téléphone ;
- mot de passe oublié ;
- réinitialisation du mot de passe ;
- jeton Sanctum ;
- récupération du profil `/api/me` ;
- déconnexion ;
- maintien de la session par jeton ;
- protection des routes frontend ;
- protection des routes API par `auth:sanctum`.

La connexion accepte aussi un téléphone. Le téléphone est normalisé côté backend.

### 3.2. Inscription

Le formulaire d’inscription contient :

- prénom ;
- nom ;
- adresse e-mail ;
- téléphone ;
- mot de passe ;
- confirmation du mot de passe.

Améliorations réalisées :

- le champ téléphone conserve le focus pendant la saisie ;
- le préfixe `+237` est ajouté automatiquement ;
- `612345678` devient `+237612345678` ;
- `6 12 34 56 78` devient `+237612345678` ;
- `237612345678` devient `+237612345678` ;
- `+237612345678` reste accepté ;
- les espaces, tirets, points et parenthèses sont supprimés avant normalisation.

### 3.3. Rôles

Deux rôles sont définis :

- `utilisateur`
- `administrateur`

Le rôle `utilisateur` est affecté lors de l’inscription normale.

### 3.4. Compte administrateur

Un compte administrateur Trevor existe dans la base actuelle :

- prénom : Trevor
- nom : Trevor
- e-mail : `trevor@gmail.com`
- téléphone : `+237681079235`
- rôle : `administrateur`
- statut : `actif`

Le mot de passe administrateur n’est pas écrit dans ce document pour des raisons de sécurité.

### 3.5. Tableau de bord

Le tableau de bord actuel est minimal :

- affiche le prénom et le nom ;
- affiche le rôle ;
- permet la déconnexion ;
- contient un lien vers `/canaux`.

Ce tableau de bord n’est pas encore le tableau de bord financier final.

### 3.6. Module Canaux

La branche `module-canaux` contient le module Canaux complet au niveau backend et frontend.

Types de canaux disponibles :

- `especes`
- `mtn_momo`
- `orange_money`
- `banque`

Fonctionnalités :

- créer un canal ;
- lister les canaux ;
- modifier un canal ;
- activer un canal ;
- désactiver un canal ;
- définir un solde initial ;
- afficher le solde du canal ;
- afficher le solde global consolidé ;
- conserver les canaux désactivés dans le solde global ;
- empêcher deux canaux du même utilisateur d’avoir le même nom ;
- permettre le même nom à deux utilisateurs différents ;
- empêcher un utilisateur de voir ou modifier les canaux d’un autre utilisateur ;
- retourner 404 lorsqu’un canal appartient à un autre utilisateur.

Règle du solde :

- le solde initial est positif ou nul ;
- le solde actuel est, pour l'instant, égal au solde initial ;
- les transactions viendront enrichir ce solde plus tard ;
- la somme globale inclut les canaux actifs et désactivés.

### 3.7. API Canaux

Routes protégées par `auth:sanctum` :

- `GET /api/channels`
- `POST /api/channels`
- `GET /api/channels/{id}`
- `PUT /api/channels/{id}`
- `PATCH /api/channels/{id}/status`

La liste retourne :

- `data` : liste des canaux ;
- `meta.global_balance` : solde global.

Chaque canal retourne :

- `id`
- `type`
- `label`
- `initial_balance`
- `balance`
- `is_active`

### 3.8. Écran React « Mes canaux »

Route protégée :

- `/canaux`

Éléments disponibles :

- lien depuis le tableau de bord ;
- solde global en haut ;
- carte par canal ;
- nom du canal ;
- type ;
- solde ;
- statut actif/désactivé ;
- bouton Modifier ;
- bouton Activer/Désactiver ;
- confirmation avant désactivation ;
- formulaire de création ;
- formulaire de modification ;
- état chargement ;
- état erreur ;
- état liste vide ;
- état liste remplie ;
- erreurs 422 sous les champs ;
- formatage des montants avec `Intl.NumberFormat('fr-FR')` ;
- affichage FCFA ;
- composants déclarés hors de la page pour conserver le focus.

## 4. Base de données actuelle

La base `myfinance` a été recréée après une corruption InnoDB.

La reconstruction a supprimé toutes les anciennes données utilisateur.

Tables principales :

- `users`
- `roles`
- `channels`
- `password_reset_tokens`
- `sessions`
- `cache`
- `cache_locks`
- `jobs`
- `job_batches`
- `failed_jobs`
- `personal_access_tokens`
- `migrations`

Rôles présents :

- `1` : `utilisateur`
- `2` : `administrateur`

Utilisateur actuel :

- 1 utilisateur ;
- 1 administrateur Trevor.

La base contient actuellement aucun canal, sauf si des canaux ont été ajoutés depuis la dernière vérification.

## 5. Problèmes rencontrés et solutions

### 5.1. Base `myfinance` inexistante

Erreur :

```text
SQLSTATE[HY000] [1049] Unknown database 'myfinance'
```

Solution :

- création de la base `myfinance` ;
- collation `utf8mb4_unicode_ci` ;
- exécution des migrations.

### 5.2. Rôle utilisateur absent

Erreur :

```text
No query results for model [App\Models\Role]
```

Cause :

- la table `roles` existait mais était vide ;
- l’inscription cherchait le rôle `utilisateur`.

Solution :

- exécution du seeder ;
- création des rôles `utilisateur` et `administrateur`.

### 5.3. Perte de focus du téléphone

Cause :

- `TextField` était déclaré à l’intérieur de `RegisterPage` ;
- chaque frappe recréait le composant ;
- l’input était supprimé puis recréé ;
- le focus disparaissait.

Solution :

- extraction de `TextField` hors de `RegisterPage`.

### 5.4. Obligation de saisir `+237`

Solution :

- normalisation automatique du téléphone côté backend ;
- ajout automatique de `+237`.

### 5.5. Erreurs techniques visibles

Exemples supprimés de l’interface :

- `SQLSTATE`
- `QueryException`
- `No query results`
- détails d’exception PHP
- messages internes serveur.

Solution :

- gestionnaire d’exceptions API ;
- erreurs 404 remplacées par un message français ;
- erreurs 500 remplacées par un message français ;
- erreurs de validation conservées ;
- messages d’erreur d’inscription traduits.

### 5.6. Corruption InnoDB

MySQL avait présenté :

- pages InnoDB avec numéro de séquence dans le futur ;
- tables `users` et `roles` indiquées comme inexistantes dans le moteur ;
- `CHECK TABLE` en échec ;
- démarrage MySQL irrégulier.

Solution :

- arrêt de MySQL ;
- suppression du dossier physique `C:\xampp\mysql\data\myfinance` ;
- redémarrage MySQL ;
- création d’une nouvelle base `myfinance` ;
- exécution des migrations ;
- recréation des rôles ;
- recréation du compte Trevor.

Cette reconstruction a supprimé toutes les anciennes données.

### 5.7. Tests Canaux : rôle utilisateur dupliqué

Lors des premiers tests Canaux, la factory utilisateur créait un nouveau rôle `utilisateur` pour chaque utilisateur.

Résultat :

- unicité `roles.nom` violée ;
- plusieurs utilisateurs dans un même test provoquaient une erreur.

Solution :

- `UserFactory` utilise maintenant `Role::firstOrCreate(['nom' => 'utilisateur'])`.

### 5.8. Valeur `is_active` après création

Le modèle utilisait la valeur par défaut MySQL, mais le modèle Eloquent retournait `is_active` à faux après création.

Solution :

- ajout de `$attributes['is_active'] = true` au modèle `Channel`.

## 6. Git

Branche actuelle :

```text
module-canaux
```

Dernier commit :

```text
2b9f7a8 feat: add channels module
```

Commit précédent :

```text
a21c8b6 authentification
```

Le travail Canaux est enregistré dans Git.

Le dépôt racine contient :

- `Frontend/`
- `backend/`
- `.gitignore`
- `MYFINANCE_ETAT_PROJET.md`

Le worktree était propre après le commit du module Canaux.

Avant une livraison finale :

- vérifier que toutes les modifications sont commitées ;
- vérifier les fichiers suivis ;
- ne jamais versionner `.env` ;
- conserver `.env.example` ;
- vérifier qu’aucun mot de passe, clé ou secret n’est versionné ;
- créer une sauvegarde de la base ;
- décider si la branche `module-canaux` doit être fusionnée dans `main`.

## 7. Validations effectuées

### 7.1. Backend

Suite complète Laravel :

- 22 tests réussis ;
- 50 assertions réussies.

Tests Canaux :

- 10 tests réussis ;
- 25 assertions réussies.

Cas testés :

- sans jeton → 401 ;
- création valide → 201 ;
- type inconnu → 422 ;
- nom déjà utilisé par le même utilisateur → 422 ;
- même nom chez un autre utilisateur → 201 ;
- solde négatif → 422 ;
- canal d’un autre utilisateur → 404 ;
- désactivation → 200, `is_active=false` ;
- liste → solde global égal à la somme ;
- modification → 200 ;
- nom du canal actuel autorisé lors de la modification.

Migration Canaux :

- `migrate` réussi ;
- `rollback --step=1` réussi ;
- `migrate` réussi après rollback.

Routes Canaux :

- 5 routes protégées présentes.

### 7.2. Frontend

Validation réussie :

- `npm run build` réussi ;
- `npm run lint` réussi sans avertissement.

### 7.3. Vérifications non effectuées

Les points suivants n’ont pas encore été vérifiés sur un appareil réel :

- affichage sur téléphone ;
- affichage sur PC ;
- utilisation tactile ;
- rejeu Postman avec jeton ;
- en-tête `Accept: application/json` dans Postman ;
- comportement visuel de la maquette réelle ;
- test navigateur complet de création/modification/désactivation.

## 8. Position actuelle par rapport à la version finale

MYFINANCE est actuellement un MVP d’authentification avec un module Canaux fonctionnel.

Le projet est suffisamment avancé pour :

- créer un compte ;
- se connecter ;
- récupérer son profil ;
- réinitialiser son mot de passe ;
- utiliser un compte administrateur ;
- créer des canaux ;
- modifier des canaux ;
- activer/désactiver des canaux ;
- suivre un solde initial par canal ;
- suivre un solde global ;
- isoler les canaux entre utilisateurs.

Le projet n’est pas encore une application financière complète.

Le cœur financier reste à développer :

- catégories ;
- transactions ;
- revenus ;
- dépenses ;
- transferts internes ;
- frais de transfert ;
- comptes financiers ;
- budgets ;
- objectifs ;
- épargne ;
- encaissements ;
- historique ;
- rapports ;
- graphiques ;
- export PDF/Excel ;
- notifications ;
- administration complète ;
- gestion des utilisateurs ;
- activation/suspension des comptes ;
- permissions détaillées ;
- audit ;
- sauvegarde/restauration ;
- déploiement production ;
- HTTPS ;
- monitoring ;
- journalisation ;
- tests E2E ;
- tests frontend ;
- documentation utilisateur ;
- politique de confidentialité ;
- conditions d’utilisation.

## 9. Module suivant

Le guide prévoit :

1. catégories ;
2. transactions ;
3. transferts.

Avant les transactions, les catégories doivent être définies afin de classer les revenus et dépenses.

Les transferts internes devront respecter la règle :

- un transfert ne compte ni comme revenu ni comme dépense ;
- les frais du transfert sont une dépense.

## 10. Priorités recommandées

1. décider si `module-canaux` est fusionné dans `main` ;
2. vérifier l’écran `/canaux` sur téléphone et PC ;
3. rejouer les appels API dans Postman ;
4. définir précisément le modèle financier final ;
5. écrire un cahier des charges fonctionnel ;
6. définir les catégories ;
7. créer le module Catégories ;
8. créer le module Transactions ;
9. créer les transferts internes ;
10. enrichir le solde des canaux avec les transactions ;
11. créer les rapports ;
12. créer l’interface d’administration ;
13. ajouter les tests E2E ;
14. préparer la sauvegarde ;
15. préparer le déploiement production.

## 11. Conclusion

MYFINANCE possède maintenant :

- une authentification stable ;
- une base reconstruite ;
- des rôles ;
- un compte administrateur ;
- un module Canaux backend ;
- un écran React Mes canaux ;
- des tests automatisés ;
- une branche Git dédiée ;
- un commit Git du module Canaux.

Le projet est proche d’un MVP d’authentification + gestion des canaux, mais reste loin d’une application financière complète.

La prochaine étape majeure est la définition précise du produit final puis le développement des catégories, transactions, transferts et rapports.
