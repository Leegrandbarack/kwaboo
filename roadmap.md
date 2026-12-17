# Feuille de route — Kwabo natif

Plan : `.lovable/plan/transformer-kwabo-en-application-native-2026-12-17.md`

## Fait
- Application mobile `expo/` : onboarding, Accueil, Apprendre (36 leçons), leçon Alphabet avec tous les types d'exercices, reprise des erreurs, difficulté adaptée, révision espacée, entraînement, Traduction, Profil.
- Progression enregistrée sur le téléphone, avec les mêmes clés et la même forme que le site.
- Modules de compte installés dans `expo/` (le client de connexion est généré au prochain message).

## À faire (dans cet ordre)
1. Comptes sur mobile : écrans connexion / inscription (e-mail, Google par page sécurisée), session en stockage sécurisé — attend le client généré `expo/integrations/supabase/client.ts`.
2. Tables Lovable Cloud (profiles, user_progress, lesson_completions, review_items, user_achievements, user_inventory) avec accès limité à chaque utilisateur.
3. Opérations `src/routes/api/public/` + client mobile généré (skills expo-backend-api puis supabase-auth-expo) ; import unique de la progression locale à la première connexion, sans double XP.
4. Brancher le site sur les mêmes données (sans changer son apparence).
5. Onglet Parler avec AYI sur mobile (service serveur commun, clé IA côté serveur).
6. Boutique, succès, classement sur mobile ; suppression de compte dans l'app (exigence des boutiques).
7. Icône de l'application Kwabo (remplacer l'icône provisoire) ; vérification sur un vrai téléphone.
