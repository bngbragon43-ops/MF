# MYFINANCE - État du projet et travail effectué

Date du document : 31 décembre 2026

## 1. Objectif de ce document

Ce document résume tout le travail effectué avec le projet MYFINANCE pendant cette session, les problèmes rencontrés, les décisions prises, l'état actuel du projet, et notre position par rapport à une version finale.

Il ne remplace pas une spécification fonctionnelle complète. La version finale de MYFINANCE n'a pas encore été définie dans un document détaillé contenant tous les écrans, règles métier, rapports, rôles, permissions et objectifs financiers.

## 2. Architecture actuelle

Le projet est séparé en deux parties :

- `Frontend/` : application React + Vite.
- `backend/` : API Laravel.

Technologies principales :

- React 19
- React Router
- Axios
- Vite
- Tailwind CSS / DaisyUI
- Laravel
- Sanctum pour l'authentification par jeton
- MySQL / MariaDB via XAMPP

## 3. Travail effectué

### 3.1. Base de données `myfinance`

Au début, Laravel retournait l'erreur :

```text
SQLSTATE[HY000] [1049] Unknown database 'myfinance'
```

La base `myfinance` n'existait pas.

Actions effectuées :

- Création de la base `myfinance`.
- Collation utilisée : `utf8mb4_unicode_ci`.
- Exécution des migrations Laravel.
- Création des tables principales :
  - `users`
  - `roles`
  - `password_reset_tokens`
  - `sessions`
  - `cache`
  - `cache_locks`
  - `jobs`
  - `job_batches`
  - `failed_jobs`
  - `personal_access_tokens`
  - `migrations`

Plus tard, MySQL a présenté une corruption InnoDB :

- erreurs de pages InnoDB avec un numéro de séquence dans le futur ;
- tables `users` et `roles` indiquées comme inexistantes dans le moteur ;
- `CHECK TABLE` indiquait une opération échouée ;
- MySQL ne démarrait pas correctement au premier redémarrage.

Pour récupérer une base propre, la base `myfinance` a été recréée entièrement :

- arrêt du processus MySQL concerné ;
- suppression du dossier physique `C:\xampp\mysql\data\myfinance` ;
- redémarrage de MySQL ;
- création d'une nouvelle base `myfinance` ;
- exécution des migrations ;
- recréation des rôles ;
- recréation du compte administrateur Trevor.

Cette reconstruction a supprimé toutes les anciennes données de la base `myfinance`. Avant la reconstruction finale, la base contenait zéro utilisateur, mais la corruption rendait les tables inutilisables. La décision de recréer la base était donc la solution la plus sûre pour repartir sur une structure cohérente.

### 3.2. Rôles utilisateur et administrateur

La table `roles` existait mais était vide. L'inscription retournait :

```text
No query results for model [App\Models\Role]
```

Cause :

- `AuthController` cherchait le rôle `utilisateur`.
- Le rôle n'existait pas dans la table.

Action :

- exécution du seeder `DatabaseSeeder` ;
- création du rôle `utilisateur` ;
- création du rôle `administrateur`.

Après la reconstruction finale de la base, les rôles ont été recréés avec les identifiants :

- `1` : `utilisateur`
- `2` : `administrateur`

### 3.3. Champ téléphone de l'inscription

Le champ téléphone perdait le focus après chaque chiffre.

Cause :

- `TextField` était déclaré à l'intérieur de `RegisterPage`.
- À chaque frappe, `RegisterPage` se rendait à nouveau.
- React considérait `TextField` comme un nouveau composant.
- L'input était supprimé puis recréé, donc le focus disparaissait.

Solution :

- extraction de `TextField` hors de `RegisterPage` ;
- maintien d'une identité stable pour le composant ;
- conservation du focus pendant la saisie.

Le champ téléphone utilise maintenant :

- `type="tel"`
- `inputMode="tel"`
- placeholder `6XXXXXXXX`
- texte d'aide : `Le préfixe +237 est ajouté automatiquement.`

### 3.4. Préfixe camerounais `+237`

Avant, l'utilisateur devait saisir `+237` lui-même.

Comportement ajouté :

- `612345678` devient `+237612345678`.
- `6 12 34 56 78` devient `+237612345678`.
- `237612345678` devient `+237612345678`.
- `+237612345678` reste accepté.
- les espaces, tirets, points et parenthèses sont supprimés avant la normalisation.

Le backend valide ensuite le format final :

```text
+2376XXXXXXXX
```

Le format contient `+237`, puis `6`, puis 8 chiffres.

### 3.5. Messages d'erreur utilisateur

Les erreurs techniques étaient parfois visibles dans l'interface.

Exemples techniques qui pouvaient apparaître :

- `SQLSTATE`
- `QueryException`
- `No query results`
- détails d'une exception PHP
- messages internes du serveur

Actions effectuées :

- ajout d'un gestionnaire d'exceptions API dans `bootstrap/app.php` ;
- erreurs 404 API remplacées par :
  - `La ressource demandée est introuvable.`
- erreurs 500 API remplacées par :
  - `Une erreur est survenue. Veuillez réessayer dans un instant.`
- exceptions de validation conservées pour afficher les erreurs de champ ;
- erreurs d'authentification/autorisation conservées ;
- erreurs de validation d'inscription traduites en français ;
- erreurs génériques d'inscription remplacées par un message compréhensible ;
- erreurs génériques de mot de passe oublié remplacées par un message compréhensible ;
- erreurs de réinitialisation rendues plus simples.

Exemples de messages français ajoutés :

- `Le prénom est obligatoire.`
- `L’adresse e-mail est obligatoire.`
- `Saisissez une adresse e-mail valide.`
- `Cette adresse e-mail est déjà utilisée.`
- `Le numéro de téléphone est obligatoire.`
- `Saisissez un numéro local commençant par 6 et contenant 9 chiffres.`
- `Ce numéro de téléphone est déjà utilisé.`
- `La confirmation du mot de passe ne correspond pas.`
- `Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.`
- `Saisissez votre téléphone ou adresse e-mail.`
- `Inscription impossible pour le moment. Veuillez réessayer.`

### 3.6. Compte administrateur Trevor

Compte créé après la reconstruction finale :

- prénom : Trevor
- nom : Trevor
- e-mail : `trevor@gmail.com`
- téléphone : `+237681079235`
- rôle : `administrateur`
- statut : `actif`
- e-mail vérifié : `false`
- mot de passe : valeur fournie par l'utilisateur, non reproduite dans ce document pour sécurité

Vérifications effectuées :

- le compte existe ;
- le mot de passe fourni est valide ;
- le rôle est `administrateur` ;
- le téléphone est enregistré avec `+237` ;
- la base contient un seul utilisateur ;
- cet utilisateur est administrateur.

### 3.7. Validation effectuée

Validation frontend :

- `npm run build` réussi.
- le frontend React/Vite compile correctement.

Validation backend :

- syntaxe PHP vérifiée pour `bootstrap/app.php`.
- syntaxe PHP vérifiée pour `AuthController`.
- routes API chargées correctement.
- migrations exécutées.
- tests d'authentification Laravel : 10 tests réussis, 23 assertions.

Tests d'authentification couvrant notamment :

- inscription ;
- préfixe `+237` automatique ;
- e-mail déjà utilisé ;
- mot de passe incorrect ;
- compte suspendu ;
- limitation des tentatives de connexion ;
- accès `/me` sans jeton ;
- connexion avec téléphone ;
- mot de passe oublié ;
- réinitialisation du mot de passe.

Validation finale de la base :

- migrations marquées comme exécutées ;
- rôles `utilisateur` et `administrateur` présents ;
- compte Trevor présent ;
- rôle Trevor = `administrateur` ;
- mot de passe Trevor valide.

## 4. État actuel du projet

### 4.1. Ce qui fonctionne actuellement

- création de la base `myfinance` ;
- migrations Laravel ;
- inscription utilisateur ;
- connexion e-mail ou téléphone ;
- préfixe `+237` automatique ;
- mot de passe oublié ;
- réinitialisation du mot de passe ;
- jetons Sanctum ;
- accès `/me` ;
- déconnexion ;
- rôle utilisateur ;
- rôle administrateur ;
- compte administrateur Trevor ;
- tableau de bord basique ;
- affichage du prénom, nom et rôle ;
- erreurs utilisateur plus compréhensibles.

### 4.2. Écrans frontend actuellement présents

- connexion ;
- inscription ;
- mot de passe oublié ;
- nouveau mot de passe ;
- tableau de bord basique.

### 4.3. API backend actuellement présente

- `POST /api/register`
- `POST /api/login`
- `POST /api/forgot-password`
- `POST /api/reset-password`
- `GET /api/me`
- `POST /api/logout`

### 4.4. Tableau de bord actuel

Le tableau de bord actuel est seulement une page de démonstration/prototype :

- affiche le prénom et le nom ;
- affiche le rôle ;
- permet la déconnexion ;
- ne contient pas encore les fonctions financières réelles.

## 5. Notre position par rapport au projet final

À ce stade, MYFINANCE est un MVP d'authentification et de gestion de compte, pas encore une application financière complète.

La base actuelle est saine après reconstruction, mais elle ne contient encore que le compte administrateur Trevor. Les anciennes données utilisateur ont été supprimées lors de la reconstruction finale.

Nous avons terminé une bonne partie du socle technique nécessaire :

- frontend React ;
- API Laravel ;
- authentification ;
- rôles de base ;
- gestion des utilisateurs ;
- base MySQL ;
- erreurs plus compréhensibles ;
- téléphone camerounais normalisé.

Mais le cœur métier financier n'a pas encore été développé dans les fichiers observés.

### 5.1. Ce qui manque pour une version finale

Les éléments suivants doivent être définis et développés selon les besoins réels de MYFINANCE :

- définition détaillée du projet final ;
- modèle financier complet ;
- revenus ;
- dépenses ;
- catégories ;
- budgets ;
- objectifs ;
- épargne ;
- comptes financiers ;
- transactions ;
- soldes ;
- encaissements ;
- rapports ;
- graphiques ;
- historique ;
- export PDF/Excel ;
- notifications ;
- administration complète ;
- gestion des utilisateurs par l'administrateur ;
- activation/suspension des comptes ;
- permissions détaillées ;
- gestion des rôles ;
- sécurité avancée ;
- validation métier ;
- tests E2E ;
- tests frontend ;
- tests API complets ;
- sauvegarde automatique ;
- restauration ;
- environnement de production ;
- déploiement ;
- configuration HTTPS ;
- variables d'environnement de production ;
- stratégie de mot de passe ;
- politique de confidentialité ;
- conditions d'utilisation ;
- suivi des erreurs ;
- journalisation ;
- documentation utilisateur.

### 5.2. Position honnête

Le projet est actuellement à un stade de prototype/MVP d'authentification.

Il est suffisamment avancé pour :

- créer un compte ;
- se connecter ;
- récupérer son profil ;
- gérer le mot de passe ;
- utiliser un compte administrateur ;
- afficher un tableau de bord minimal.

Il n'est pas encore suffisamment avancé pour être présenté comme une application financière complète, car les fonctionnalités financières principales ne sont pas présentes dans le code actuel observé.

## 6. Risques et points d'attention

### 6.1. Base de données

- MySQL avait présenté une corruption InnoDB.
- La base finale a été recréée.
- Les anciennes données ont été supprimées.
- Une sauvegarde régulière doit être mise en place.
- Une copie de secours doit être conservée avant toute modification importante.

### 6.2. Git

Au moment de la vérification, `git status` indiquait :

```text
?? Frontend/
?? backend/
```

Cela signifie que les dossiers `Frontend/` et `backend/` étaient non suivis par Git dans le dépôt racine observé.

Avant une livraison finale :

- vérifier les fichiers suivis ;
- ajouter les bons fichiers au dépôt ;
- ajouter les secrets dans `.gitignore` ;
- ne jamais versionner `.env` ;
- créer un commit initial propre ;
- vérifier qu'il n'y a pas de mot de passe ou clé privée dans les fichiers versionnés.

### 6.3. Secrets

- le mot de passe administrateur n'est pas écrit dans ce document ;
- `.env` contient des paramètres locaux sensibles ;
- `.env` ne doit jamais être envoyé dans un dépôt public ;
- les mots de passe de production doivent être différents des mots de passe locaux.

### 6.4. Administration

Le compte Trevor est administrateur dans la base, mais aucune interface d'administration complète n'existe encore.

Le rôle `administrateur` est enregistré dans la base, mais l'application ne possède pas encore toutes les protections et écrans nécessaires pour gérer les utilisateurs, les comptes, les permissions et les données financières.

## 7. Priorités recommandées

Pour avancer vers une version finale, l'ordre recommandé est :

1. définir précisément les fonctionnalités financières finales ;
2. écrire un cahier des charges / spécification fonctionnelle ;
3. définir le modèle de données financier ;
4. créer les migrations pour les transactions, comptes, catégories, budgets, etc. ;
5. créer les API Laravel correspondantes ;
6. créer les écrans React correspondants ;
7. ajouter les règles de permission administrateur/utilisateur ;
8. créer une interface d'administration ;
9. ajouter les rapports et graphiques ;
10. ajouter les tests frontend/API/E2E ;
11. sécuriser les variables d'environnement ;
12. sauvegarder la base ;
13. préparer le déploiement ;
14. effectuer une validation utilisateur finale.

## 8. Conclusion

La session a permis de résoudre plusieurs problèmes importants :

- base `myfinance` inexistante ;
- rôle utilisateur absent ;
- perte de focus du téléphone ;
- obligation de saisir `+237` ;
- erreurs techniques visibles ;
- corruption MySQL ;
- création du compte administrateur Trevor.

La base a été reconstruite proprement, les migrations sont exécutées, les rôles sont présents et Trevor est administrateur.

Le projet est maintenant sur une base technique d'authentification stable, mais il reste encore une étape majeure : définir et développer le cœur financier de MYFINANCE.

Sans définition précise du produit final, il n'est pas possible d'affirmer que le projet est proche de sa version finale. À ce stade, nous sommes proches d'un MVP d'authentification, mais loin d'une application financière complète.
