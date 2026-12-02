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
                    "Cela dépend de la méthode de découpe et de votre abonnement :\n\n• Découpe manuelle : Il s'agit d'un outil neutre, aucune restriction commerciale ne s'applique.\n• Découpe automatique : Notre algorithme propriétaire transforme intelligemment votre modèle en pièces prêtes à imprimer. Les fichiers issus de la découpe automatique sont fournis sous licence d'usage personnel gratuit. Pour tout usage commercial (revente d'impressions 3D physiques), un abonnement Pro actif est requis. Cette condition s'applique à tout fichier ayant transité par la découpe automatique, même s'il est retouché manuellement par la suite.",
            },
            {
                question: 'Les algorithmes de découpe sont-ils différents entre l’Édition de base et les offres payantes ?',
                answer:
                    "Non, les algorithmes sont strictement identiques ! L’Édition de base gratuite bénéficie de 100% de la puissance de calcul de Splinter3D (découpe automatique intelligente, connecteurs tenons/mortaises, queues d’aronde, goupilles, tolérances d'assemblage). Les offres payantes n'apportent aucun bridage algorithmique : elles ajoutent le stockage cloud sécurisé (30 Go sur Cloud +, 300 Go sur Pro), l'interface en ligne de commande (CLI) et l'autorisation commerciale de revente d'impressions sur le plan Pro.",
            },
            {
                question: 'Mes modèles 3D m’appartiennent-ils toujours ?',
                answer:
                    "Oui, absolument. Le modèle 3D d'origine vous appartient entièrement. Splinter3D ne revendique aucun droit sur vos créations intellectuelles. Seul le traitement automatique généré par notre algorithme propriétaire de découpe est soumis à nos conditions d'usage (gratuit et libre pour un usage personnel, abonnement Pro requis pour la commercialisation des impressions).",
            },
            {
                question: 'À quoi sert l’accès CLI inclus dans l’abonnement Pro ?',
                answer:
                    "L'accès CLI (Command Line Interface) permet d'exécuter le moteur de découpe de Splinter3D directement en ligne de commande, sans passer par l'interface graphique. Vous pouvez ainsi automatiser vos découpes via des scripts bash ou python, intégrer Splinter3D dans votre pipeline de production ou gérer automatiquement une ferme d'imprimantes 3D.",
            },
            {
                question: 'Quelles sont les différences entre Édition de base, Cloud + et Pro ?',
                answer:
                    "• Édition de base (Gratuit) : Tous les algorithmes de découpe en local, usage personnel, pas de stockage cloud, pas de CLI.\n• Cloud + (3,99 €/mois) : Mêmes algorithmes + 30 Go de stockage cloud sécurisé pour sauvegarder et synchroniser vos projets sur plusieurs machines.\n• Pro (49,99 €/mois) : Mêmes algorithmes + Autorisation légale à la revente des impressions 3D + Accès CLI pour automatiser vos découpes + 300 Go de stockage cloud.",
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
                    "It depends on the cutting method and your subscription tier:\n\n• Manual cutting: This is a neutral tool with no commercial restrictions whatsoever.\n• Automated cutting: Our proprietary algorithm intelligently splits and prepares your models. Files generated by automated cutting are licensed for free personal use. For commercial use (selling physical 3D prints), an active Pro subscription is required. This applies to any file processed through automated cutting, even if edited manually afterwards.",
            },
            {
                question: 'Are the cutting algorithms different between the Base Edition and paid plans?',
                answer:
                    "No, the algorithms are strictly identical! The free Base Edition includes 100% of Splinter3D's computational engine (smart automated cutting, interlocking connectors, dovetails, tolerance control). Paid plans introduce no algorithmic restrictions: they add secure cloud storage (30 GB on Cloud +, 300 GB on Pro), the Command Line Interface (CLI), and the commercial license to sell prints on the Pro plan.",
            },
            {
                question: 'Do I retain full ownership of my 3D models?',
                answer:
                    "Yes, completely. Your original 3D model belongs 100% to you. Splinter3D claims zero ownership over your intellectual property. Only the output produced specifically by our proprietary automated splitting algorithm is subject to license terms (free for personal use, Pro plan required for selling prints).",
            },
            {
                question: 'What is the CLI access included in the Pro subscription?',
                answer:
                    "The CLI (Command Line Interface) allows you to invoke the Splinter3D splitting engine directly from terminal scripts, without opening the graphical UI. This allows you to automate batch cuts via bash/python scripts, connect Splinter3D to third-party tools, or automate a 3D print farm pipeline.",
            },
            {
                question: 'What are the differences between Base Edition, Cloud +, and Pro?',
                answer:
                    "• Base Edition (Free): All cutting algorithms running locally, personal use, no cloud storage, no CLI.\n• Cloud + (€3.99/month): Identical algorithms + 30 GB secure cloud storage to backup and sync projects across multiple machines.\n• Pro (€49.99/month): Identical algorithms + Commercial license authorizing print sales + CLI access for automation + 300 GB secure cloud storage.",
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
