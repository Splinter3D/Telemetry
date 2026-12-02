---
title: "Guide des composants"
updatedAt: "16 mars 2026"
description: "Comment structurer des pages wiki propres et lisibles."
---

#
![](https://media1.tenor.com/m/x8v1oNUOmg4AAAAd/rickroll-roll.gif)

# Guide des composants et de la résilience UI

Bienvenue dans l'enfer du scroll. Cette page est volontairement longue, répétitive et remplie de texte généré automatiquement pour tester les limites de l'intégration CSS et du parsing Markdown.

## Typographie et blocs de texte massifs

### Le test du paragraphe infini
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam in dui mauris. Vivamus hendrerit arcu sed erat molestie vehicula. Sed auctor neque eu tellus rhoncus ut eleifend nibh porttitor. Ut in nulla enim. Phasellus molestie magna non est bibendum non venenatis nisl tempor. Suspendisse dictum feugiat nisl ut dapibus. Mauris iaculis porttitor posuere. Praesent id metus massa, ut blandit odio. Proin quis tortor orci. Etiam at risus et justo dignissim congue. Donec congue lacinia dui, a porttitor lectus condimentum laoreet. Nunc eu ullamcorper orci. Quisque eget odio ac lectus vestibulum faucibus eget in metus. In pellentesque faucibus vestibulum. Nulla at nulla justo, eget luctus tortor. Nulla facilisi. Duis aliquet egestas purus in blandit. Curabitur vulputate, ligula lacinia scelerisque tempor, lacus lacus ornare ante, ac egestas est urna sit amet arcu. Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Sed molestie augue sit amet leo consequat posuere. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia Curae; Proin vel ante a orci tempus eleifend ut et magna. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus luctus urna sed urna ultricies ac tempor dui sagittis. In condimentum facilisis porta. Sed nec diam eu diam mattis viverra. Nulla fringilla, orci ac euismod semper, magna diam porttitor mauris, quis sollicitudin sapien justo in libero. Vestibulum mollis mauris enim. Morbi euismod magna ac lorem rutrum elementum. Donec viverra auctor lobortis. Pellentesque eu est a nulla placerat dignissim. Morbi a enim in magna semper bibendum. Etiam scelerisque, nunc ac egestas consequat, odio nibh euismod nulla, eget auctor orci nibh vel nisi. Aliquam erat volutpat. Mauris vel neque sit amet nunc gravida congue sed sit amet purus.

### Répétition pour l'espacement (Margin/Padding)
Pellentesque habitant morbi tristique senectus et netus et malesuada fames ac turpis egestas. Proin pharetra nonummy pede. Mauris et orci. Aenean nec lorem. In porttitor. Donec laoreet nonummy augue.

Suspendisse dui purus, scelerisque at, vulputate vitae, pretium mattis, nunc. Mauris eget neque at sem venenatis eleifend. Ut nonummy.

Fusce aliquet pede non pede. Suspendisse dapibus lorem pellentesque magna. Integer nulla. Donec blandit feugiat ligula. Donec hendrerit, felis et imperdiet euismod, purus ipsum pretium metus, in lacinia nulla nisl eget sapien.

### Citations imbriquées
> Ceci est une citation de premier niveau. Elle sert à tester la bordure gauche.
> > Ceci est une citation de deuxième niveau. Attention aux marges internes.
> > > Et voici le troisième niveau, juste pour être sûr que le CSS ne casse pas.
> > > Ut nonummy. Fusce aliquet pede non pede. Suspendisse dapibus lorem pellentesque magna.

## Listes et énumérations complexes

### Listes à puces interminables
* Élément de test numéro 1 avec beaucoup de texte pour forcer le retour à la ligne automatique sur les petits écrans. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
* Élément de test numéro 2
* Élément de test numéro 3
* Élément de test numéro 4
* Élément de test numéro 5
* Élément de test numéro 6
* Élément de test numéro 7
* Élément de test numéro 8
* Élément de test numéro 9
* Élément de test numéro 10
* Élément de test numéro 11
* Élément de test numéro 12
* Élément de test numéro 13
* Élément de test numéro 14
* Élément de test numéro 15

### Listes numérotées et imbrication profonde
1. Première étape du déploiement
2. Deuxième étape
    1. Sous-étape A
    2. Sous-étape B
        * Action requise 1
        * Action requise 2
            * Vérification de sécurité alpha
            * Vérification de sécurité beta
                * Point de contrôle critique
3. Troisième étape
4. Quatrième étape

## Tableaux de données géants

### Test de débordement horizontal (Overflow-x)
Ce tableau possède beaucoup de colonnes pour forcer un scroll horizontal si l'écran est trop petit.

| ID | Nom de la variable | Type | Valeur par défaut | Description longue et détaillée | Statut | Auteur | Date de création |
| :--- | :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| 001 | `USER_AUTH_TOKEN_LIMIT` | Integer | `3600` | Définit la durée maximale en secondes avant l'expiration du token. | Actif | Jean-Michel | 12/04/2024 |
| 002 | `MAX_UPLOAD_SIZE_MB` | Integer | `50` | Limite de poids pour les avatars et les pièces jointes des tickets. | Actif | Sarah | 15/05/2024 |
| 003 | `ENABLE_BETA_FEATURES` | Boolean | `false` | Active le menu caché pour les testeurs internes uniquement. | Inactif | Admin | 01/01/2025 |
| 004 | `API_RATE_LIMIT_IP` | Integer | `1000` | Nombre de requêtes max par heure et par IP. | Actif | Jean-Michel | 12/04/2024 |
| 005 | `SMTP_REPLY_TO_ADDR` | String | `no-reply@test.com` | Adresse de retour pour les emails automatiques. | Actif | Sarah | 15/05/2024 |
| 006 | `DEFAULT_THEME_COLOR` | String | `#1a1a1a` | Couleur de base si l'utilisateur n'a pas de préférences. | Actif | Admin | 01/01/2025 |
| 007 | `CACHE_TTL_SECONDS` | Integer | `86400` | Temps de vie du cache Redis pour la page d'accueil. | Actif | Jean-Michel | 12/04/2024 |
| 008 | `ALLOW_ANONYMOUS_LOG` | Boolean | `true` | Autorise la lecture du wiki sans être connecté. | Actif | Sarah | 15/05/2024 |
| 009 | `MAINTENANCE_MODE` | Boolean | `false` | Coupe l'accès au site et affiche la page 503. | Inactif | Admin | 01/01/2025 |
| 010 | `MAX_RETRY_ATTEMPTS` | Integer | `3` | Nombre d'essais pour le webhook de paiement. | Actif | System | 16/03/2026 |

## Blocs de code monolithiques

### Fichier de configuration JSON (Test de coloration syntaxique)
```json
{
  "name": "super-wiki-project",
  "version": "1.0.0",
  "description": "Un projet pour tester le markdown",
  "main": "index.js",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "lint": "eslint src --ext ts,tsx --report-unused-disable-directives --max-warnings 0",
    "preview": "vite preview",
    "test:unit": "vitest run",
    "test:e2e": "cypress run",
    "deploy:prod": "npm run build && aws s3 sync dist/ s3://my-bucket",
    "clean": "rm -rf node_modules dist"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.14.2",
    "i18next": "^23.4.1",
    "react-i18next": "^13.0.2",
    "marked": "^5.1.1",
    "gray-matter": "^4.0.3",
    "dompurify": "^3.0.5"
  },
  "devDependencies": {
    "@types/react": "^18.2.15",
    "@types/react-dom": "^18.2.7",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "@vitejs/plugin-react": "^4.0.3",
    "eslint": "^8.45.0",
    "eslint-plugin-react-hooks": "^4.6.0",
    "eslint-plugin-react-refresh": "^0.4.3",
    "tailwindcss": "^3.3.3",
    "@tailwindcss/typography": "^0.5.9",
    "typescript": "^5.0.2",
    "vite": "^4.4.5"
  }
}