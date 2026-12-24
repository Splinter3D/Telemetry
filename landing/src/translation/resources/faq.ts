export const faqTranslations = {
    fr: {
        sectionAria: 'Foire aux questions',
        headline: {
            title: 'FAQ',
            subtitle: 'Tout ce que vous devez savoir sur Splinter3D, nos algorithmes et nos licences d’utilisation.',
        },
        items: [
            {
                question: 'Puis-je vendre les impressions 3D issues des pièces découpées avec Splinter3D ?',
                answer:
                    "Oui. Vous pouvez vendre vos impressions, que la découpe soit manuelle ou automatique, sans abonnement ni redevance. Le logiciel est gratuit et distribué sous licence MIT. Vérifiez simplement que la licence du modèle 3D d'origine autorise la vente si vous n'en êtes pas l'auteur.",
            },
            {
                question: 'Mes modèles 3D m’appartiennent-ils toujours ?',
                answer:
                    "Oui, absolument. Le modèle 3D d'origine et les pièces découpées avec Splinter3D restent les vôtres. Splinter3D ne revendique aucun droit sur vos créations.",
            },
            {
                question: 'Comment Splinter3D découpe-t-il les modèles volumineux ?',
                answer:
                    "Splinter3D analyse la géométrie tridimensionnelle de votre pièce et la découpe selon les dimensions maximales du plateau de votre imprimante 3D. Les découpes sont calculées pour minimiser la visibilité des joints d'assemblage, préserver la rigidité mécanique et réduire au maximum le besoin en supports d'impression.",
            },
            {
                question: 'Quels formats de fichiers 3D sont pris en charge ?',
                answer:
                    'Splinter3D prend en charge les formats standards de fabrication additive, notamment STL, OBJ, 3MF ainsi que les fichiers STEP pour les conceptions CAO mécaniques.',
            },
            {
                question: 'Comment fonctionnent les connecteurs d’assemblage ?',
                answer:
                    'Lors du découpage, Splinter3D génère automatiquement des connecteurs mâles/femelles (tenons/mortaises, queues d’aronde, goupilles) sur les faces de coupe. Vous pouvez ajuster précisément les tolérances et le jeu d’emboîtement selon la calibration de votre imprimante 3D.',
            },
            {
                question: 'Est-ce compatible avec mon slicer (Cura, Bambu Studio, PrusaSlicer...) ?',
                answer:
                    'Oui, à 100%. Splinter3D exporte des pièces indépendantes prêtes à trancher aux formats STL ou 3MF. Vous pouvez les importer directement dans n’importe quel trancheur (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura, Simplify3D, etc.).',
            },
            {
                question: 'Mes fichiers 3D restent-ils confidentiels et traités localement ?',
                answer:
                    'Oui. Le calcul géométrique de découpe s’exécute entièrement en local sur votre ordinateur. Aucun fichier de votre disque dur n’est envoyé vers des serveurs distants sans votre accord, garantissant une confidentialité totale.',
            },
        ],
    },
    en: {
        sectionAria: 'Frequently Asked Questions',
        headline: {
            title: 'FAQ',
            subtitle: 'Everything you need to know about Splinter3D, our core algorithms, and licensing terms.',
        },
        items: [
            {
                question: 'Can I sell 3D prints made from parts cut with Splinter3D?',
                answer:
                    "Yes. You can sell your prints, whether the cutting was manual or automated, with no subscription or royalty. The software is free and distributed under the MIT license. Just check that the original 3D model's license allows selling if you are not its author.",
            },
            {
                question: 'Do I retain full ownership of my 3D models?',
                answer:
                    "Yes, completely. Your original 3D model and the parts cut with Splinter3D remain yours. Splinter3D claims no rights over your creations.",
            },
            {
                question: 'How does Splinter3D split large 3D models?',
                answer:
                    'Splinter3D analyzes your model geometry and splits it to fit within your 3D printer build volume. Cuts are optimized to minimize seam visibility, ensure structural mechanical rigidity, and minimize print support requirements.',
            },
            {
                question: 'Which 3D file formats are supported?',
                answer:
                    'Splinter3D supports standard additive manufacturing formats including STL, OBJ, 3MF, as well as mechanical CAD STEP files.',
            },
            {
                question: 'How do assembly connectors work?',
                answer:
                    'During slicing, Splinter3D automatically places matching male/female connectors (pins, dovetails, mortises) on cut faces. You can fine-tune tolerances and clearances to match your 3D printer calibration.',
            },
            {
                question: 'Is it compatible with my slicer (Cura, Bambu Studio, PrusaSlicer...)?',
                answer:
                    'Yes, 100%. Splinter3D exports individual ready-to-slice STL or 3MF parts. You can import them directly into any slicer (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura, Simplify3D, etc.).',
            },
            {
                question: 'Are my 3D models kept private and processed locally?',
                answer:
                    'Yes. All geometric slicing computations run strictly locally on your computer. None of your 3D models are uploaded to remote servers without your explicit permission, ensuring total confidentiality.',
            },
        ],
    },
} as const;
