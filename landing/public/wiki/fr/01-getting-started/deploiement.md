---
title: "Deploiement"
updatedAt: "16 mars 2026"
description: "Workflow de publication et bonnes pratiques de mise en production."
---

## Pipeline de livraison

Le projet peut etre deploye sur une plateforme type Vercel avec preview par branche.

### Etapes recommandees

1. Verifier les variables d'environnement.
2. Lancer le build local (`npm run build`).
3. Valider les pages legales et la page wiki.

## Verification avant production

Controle les liens, les ancres de sommaire, et la coherence des traductions FR/EN.

### Checklist rapide

- Le menu de gauche ouvre les categories attendues.
- Le contenu central affiche les titres et paragraphes.
- Le panneau de droite suit les titres H2/H3.
