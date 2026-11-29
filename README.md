# Le Cadran — suivi de forme, nutrition et musculation

Application mobile-first (PWA) pour suivre une perte de poids et mesurer ses progrès en salle. Construite avec React, TypeScript, Vite et Tailwind CSS.

## Fonctionnalités

- **Tableau de bord quotidien** : poids du jour, moyenne mobile, progression vers l'objectif, calories et macronutriments saisis, hydratation, pas et notes de bien-être.
- **Nutrition** : journal des repas, portions, calories, protéines, glucides et lipides, avec aliments personnalisés.
- **Séances en salle** : journal libre par date, exercices sur machines ou avec haltères, séries, charges, répétitions et comparaison avec la dernière séance.
- **Cardio** : enregistrement de la durée et de la distance (tapis, vélo, elliptique, rameur, escaliers ou activité personnalisée).
- **Progrès** : historique du poids, moyenne, tour de taille, volume d'entraînement, meilleures charges notées par exercice et séances récentes.
- **Conseils** : aide à l'utilisation du journal et repères pour interpréter les tendances.
- **Réglages** : profil, rappels, export/import JSON et installation de l'application.

Le journal ne force pas de programme PPL ou de routine à domicile : tu peux enregistrer le programme que tu suis réellement avec ton coach ou dans ta salle.

## Développement local

```bash
npm install
npm run dev
```

Vérifier la compilation :

```bash
npm run build
```

## Déploiement sur Vercel

Importer ce dépôt GitHub dans Vercel. Utiliser le preset **Vite**, la commande de build `npm run build` et le dossier de sortie `dist`. La racine du projet est la racine du dépôt.

## Installation sur téléphone

L'application est installable comme une PWA :

- **Android / Chrome** : utiliser la bannière d'installation ou le menu du navigateur.
- **iPhone / Safari** : Partager → « Sur l'écran d'accueil » → Ajouter.

## Données et sauvegardes

Les données sont stockées localement dans le navigateur de l'appareil, sans compte et sans serveur. Elles ne se synchronisent pas automatiquement entre téléphones. Pour éviter de perdre l'historique, ouvrir **Réglages → Sauvegarde → Exporter (.json)** régulièrement. Le fichier peut être réimporté sur un autre appareil.

Les mises à jour du code ne modifient pas le format des anciennes pesées, repas et séances. Le journal de salle utilise un champ de données séparé afin de préserver l'historique précédent.

## Structure du projet

```
src/
  components/   interface, graphiques, cadran, minuteur, PWA
  hooks/        installation et rappels
  lib/          stockage local, calculs, aliments, programme, rappels
  pages/        tableau de bord, nutrition, séance, progrès, conseils, réglages
  app.tsx
  main.tsx
  styles.css
public/         icônes, manifeste et service worker
```

Les informations de dépense calorique issues d'une séance ne sont pas présentées comme une mesure exacte : la charge soulevée ou le temps de cardio servent avant tout à comparer les entraînements.
