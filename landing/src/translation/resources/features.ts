export const featuresTranslations = {
    fr: {
        sectionAria: 'Fonctionnalités du produit',
        headline: {
            line1: 'Explorez nos puissantes',
            accent: 'fonctionnalités',
        },
        cta: 'Download Splinter3D for free',
        gridLabel: "Passez d'une fonctionnalité à l'autre",
        showcaseFeatures: {
            split: {
                showcaseTitle: 'Découpe Intelligente de Modèles Grand Format',
                showcaseDescription:
                    "Optimisez vos gros modèles 3D complexes pour l'impression sur n'importe quelle machine. Notre algorithme avancé analyse la géométrie de votre modèle et adapte automatiquement la découpe aux dimensions de votre plateau, en détectant les zones critiques pour préserver l'esthétique et la solidité. Chaque segment est pivoté pour minimiser les overhangs, réduisant drastiquement les supports nécessaires et le temps d'impression.",
            },
            assembly: {
                showcaseTitle: 'Système de Connecteurs Automatisés',
                showcaseDescription:
                    "Pour qu'un objet découpé soit utile, il doit être facile à réassembler. Splinter3D intègre des fixations mécaniques directement dans la structure des pièces. Choisissez parmi différentes formes de connecteurs, carrés pour la rigidité, ronds pour la facilité, et laissez le logiciel calculer l'emplacement optimal des tenons et mortaises pour garantir un alignement millimétré. La gestion automatique des tolérances assure un emboîtement parfait sans ponçage.",
            },
            optimize: {
                showcaseTitle: 'Optimisation Matière et Éco-conception',
                showcaseDescription:
                    "Splinter3D intègre une dimension éco-conception pour réduire l'empreinte environnementale de vos projets. En découpant le modèle aux bons endroits, le logiciel transforme les angles complexes en surfaces planes faciles à imprimer, économisant jusqu'à 30% de filament gaspillé en supports. L'algorithme de nesting optimise la disposition des pièces pour en imprimer un maximum en une seule fois, réduisant la consommation électrique liée à la chauffe du plateau.",
            },
            guide: {
                showcaseTitle: "Assistance à l'Assemblage Post-Impression",
                showcaseDescription:
                    "Une fois les dizaines de pièces imprimées, le projet peut ressembler à un puzzle complexe. Splinter3D simplifie cette étape : numérotation par extrusion gravée discrètement sur les faces internes des pièces, génération automatique d'un manuel d'assemblage PDF avec vues éclatées et captures d'écran de chaque étape, et une interface de visualisation 3D interactive pour simuler l'assemblage à l'écran avant même de lancer l'impression.",
            },
        },
        gridFeatures: {
            split: {
                title: 'Découpe Automatique',
                description:
                    'Détection et fractionnement intelligent de vos modèles selon le volume de votre imprimante.',
            },
            assembly: {
                title: 'Assemblage Intelligent',
                description:
                    'Connecteurs de précision auto-générés pour un montage parfait et robuste.',
            },
            optimize: {
                title: 'Optimisation Avancée',
                description:
                    'Rotation automatique des pièces pour minimiser les supports et économiser du matériau.',
            },
            guide: {
                title: 'Guide de Montage',
                description: "Manuel d'assemblage PDF généré automatiquement avec instructions visuelles.",
            },
        },
    },
    en: {
        sectionAria: 'Product features',
        headline: {
            line1: 'Explore our powerful',
            accent: 'features',
        },
        cta: 'Download Splinter3D for free',
        gridLabel: 'Switch between features',
        showcaseFeatures: {
            split: {
                showcaseTitle: 'Intelligent Large-Format Model Splitting',
                showcaseDescription:
                    "Optimize your complex large 3D models for printing on any machine. Our advanced algorithm analyzes your model's geometry and automatically adapts the split to your build plate dimensions, detecting critical zones to preserve aesthetics and structural integrity. Each segment is rotated to minimize overhangs, drastically reducing required supports and print time.",
            },
            assembly: {
                showcaseTitle: 'Automated Connector System',
                showcaseDescription:
                    'For a split object to be useful, it must be easy to reassemble. Splinter3D integrates mechanical fixings directly into the part structure. Choose from different connector shapes, squares for rigidity, rounds for ease, and let the software calculate optimal tenon and mortise placement for millimeter-precise alignment. Automatic tolerance management ensures perfect fitting without sanding.',
            },
            optimize: {
                showcaseTitle: 'Material Optimization & Eco-Design',
                showcaseDescription:
                    "Splinter3D integrates eco-design principles to reduce your projects' environmental footprint. By splitting the model at the right places, the software transforms complex angles into easy-to-print flat surfaces, saving up to 30% of filament wasted on supports. The nesting algorithm optimizes part layout to print a maximum in a single run, reducing electricity consumption from bed heating.",
            },
            guide: {
                showcaseTitle: 'Post-Print Assembly Assistance',
                showcaseDescription:
                    'Once dozens of pieces are printed, the project can look like a complex puzzle. Splinter3D simplifies this step: extrusion numbering discreetly engraved on internal faces, automatic generation of a PDF assembly manual with exploded views and step-by-step screenshots, plus an interactive 3D visualization interface to simulate assembly on screen before even starting the print.',
            },
        },
        gridFeatures: {
            split: {
                title: 'Automatic Splitting',
                description:
                    'Smart model detection and splitting based on your printer build volume.',
            },
            assembly: {
                title: 'Smart Assembly',
                description:
                    'Auto-generated precision connectors for perfect and robust final assembly.',
            },
            optimize: {
                title: 'Advanced Optimization',
                description:
                    'Automatic part rotation to reduce supports and save material.',
            },
            guide: {
                title: 'Assembly Guide',
                description:
                    'Automatically generated PDF guide with visual assembly instructions.',
            },
        },
    },
} as const;
