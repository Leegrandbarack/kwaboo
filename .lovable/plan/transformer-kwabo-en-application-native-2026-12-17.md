# Transformer Kwabo en application native

## Objectif

Ajouter une vraie application Kwabo pour Android et iPhone, aux côtés du site actuel. Elle utilisera des écrans natifs, pas une simple page web enfermée dans une application.

Le choix retenu est « le même Kwabo partout » : mêmes comptes, mêmes leçons, même progression et mêmes achats intégrés sur le téléphone et le web.

## Ce qui existe aujourd’hui

- Le projet contient un site TanStack Start complet, mais aucun dossier d’application Expo ou mobile.
- La connexion existe déjà par e-mail et Google.
- La progression, les révisions et la difficulté adaptative sont enregistrées dans le stockage local du navigateur.
- La base Lovable Cloud ne contient actuellement aucune table publique pour les profils ou la progression.
- La conversation avec AYI passe par une fonction réservée au site ; la prononciation utilise la voix française du navigateur comme approximation du fon.

## Étapes de réalisation

### 1. Créer la base native

- Ajouter une application Expo sous `expo/`, compatible Android et iOS, avec navigation native et aperçu rapide.
- Reproduire l’identité de Kwabo : couleurs, typographies, AYI, illustrations, mode sombre, animations mesurées et zones sûres du téléphone.
- Installer la navigation par onglets : Accueil, Apprendre, Traduction, Parler et Profil.
- Garder le résumé de progression au niveau de l’écran Apprendre et le chemin des leçons dans un composant dédié, comme sur le site.

### 2. Installer les comptes mobiles

- Reprendre l’accueil, l’inscription, la connexion et l’onboarding dans des écrans natifs.
- Utiliser les mêmes comptes Lovable Cloud que sur le site, avec session conservée dans le stockage sécurisé du téléphone.
- Conserver un mode sans compte clairement identifié : sa progression reste sur l’appareil jusqu’à une future connexion.
- Pour Google avec les identifiants gérés actuels, utiliser la page de connexion sécurisée dans le navigateur du téléphone avec retour dans Kwabo ; ne pas présenter un faux bouton Google natif.

### 3. Rendre la progression commune

Créer dans Lovable Cloud :

- `profiles` : prénom, avatar, langue, objectif quotidien et réglages ;
- `user_progress` : XP, cœurs, gemmes, série, XP hebdomadaire et cœurs illimités ;
- `lesson_completions` : leçons terminées, XP obtenu et réussite parfaite ;
- `review_items` : force de chaque élément, prochaine révision, erreurs et exercice associé ;
- `user_achievements` : succès débloqués ;
- `user_inventory` : boosters, gels de série et tenues achetés.

Chaque utilisateur pourra lire et modifier uniquement ses propres données. Les opérations sensibles — terminer une leçon, dépenser des gemmes, recharger les cœurs ou enregistrer une révision — seront validées côté serveur afin d’éviter les doubles gains et les incohérences entre appareils.

### 4. Connecter le site et l’application aux mêmes données

- Ajouter des opérations mobiles protégées sous `src/routes/api/public/`, appelées par le client typé généré pour Expo.
- Faire appel aux mêmes règles serveur depuis les fonctions web existantes, sans changer l’apparence du site.
- Lors de la première connexion sur un appareil, importer une seule fois la progression locale existante.
- Si le compte possède déjà une progression Cloud, ne pas additionner deux fois les XP ni écraser cette progression ; fusionner les leçons et révisions selon une règle déterministe.
- Après cette migration, utiliser Cloud comme source commune et conserver seulement un cache local pour l’affichage et le mode sans compte.

### 5. Porter les fonctionnalités sur mobile

- Accueil et statistiques du jour.
- Parcours des 36 leçons, verrouillage et déverrouillage, fiche de leçon active.
- Tous les exercices actuels : choix, traduction, remise en ordre, association, phrase à trous, écoute, écriture et image.
- Reprise des erreurs, difficulté adaptée, entraînement et révision espacée.
- Dictionnaire Fɔngbè–Français avec recherche et écoute.
- Conversation avec AYI, profil, paramètres, succès, boutique, classement et écran sans cœur.
- Le classement utilisera les données réelles du compte ; les rivaux actuellement simulés resteront clairement séparés d’un futur classement communautaire réel.

### 6. Adapter la voix et l’IA

- Utiliser la synthèse vocale native du téléphone avec la même approximation française, clairement indiquée comme telle tant qu’aucune voix fon validée n’est disponible.
- Extraire la logique de conversation d’AYI dans un service serveur commun au site et à l’application.
- Exposer une opération mobile protégée par compte ; la clé IA restera sur le serveur et ne sera jamais intégrée à l’application.

### 7. Vérifier l’ensemble

- Vérifier les types du site et de l’application, puis générer et contrôler le contrat API mobile.
- Tester dans l’aperçu rapide : onboarding, leçon Alphabet complète, erreur reprise, entraînement, traduction, boutique et profil.
- Tester une progression effectuée sur mobile puis retrouvée sur le web avec le même compte, et inversement.
- Vérifier qu’un appel sans connexion est refusé et qu’un utilisateur ne peut pas accéder aux données d’un autre.
- Ajouter des tests pour l’absence de double XP, la dépense de gemmes, la migration locale et les intervalles de révision.
- Re-vérifier que les pages web actuelles restent inchangées visuellement et fonctionnent toujours.
- Faire valider par l’utilisateur la connexion réelle Google et les sessions sur téléphone ; ces points nécessitent ses identifiants et une compilation native.

## Livraison et limites

La première livraison sera utilisable dans l’aperçu rapide de l’application, à côté du site. La publication sur l’App Store et Google Play sera une étape séparée : elle demande des comptes développeurs payants, une compilation installable et des vérifications propres aux boutiques.

Le hors-ligne complet avec file de synchronisation, les notifications et la soumission aux boutiques ne sont pas inclus dans cette première transformation.

## Détails techniques

- Créer l’application avec `artifacts--add_artifact` au format `expo:kwabo`.
- Installer le client API avec le guide `expo-backend-api`, puis la liaison de session avec `supabase-auth-expo`.
- Placer le programme, le dictionnaire, les types d’exercices et les règles pures communes dans un module `packages/shared/`, sans API navigateur, afin que le site et Expo utilisent exactement les mêmes contenus.
- Utiliser Expo Router et des composants React Native pour les écrans, Expo Secure Store pour les sessions et Expo Speech pour la prononciation.
- Refactorer `chat.functions.ts` autour d’un `chat.server.ts` commun, sans modifier le modèle ni les règles pédagogiques d’AYI.
- Exécuter `bun run gen:api`, les vérifications TypeScript web et Expo, puis les tests de synchronisation et de sécurité avant de considérer la transformation terminée.
