export const privacyTranslations = {
    fr: {
        title: 'Politique de Confidentialité',
        lastUpdate: '24 décembre 2026',
        controller: {
            title: '1. Responsable du traitement',
            p1: 'Le site Splinter3D (www.splinter3d.com, ci-après « le Site ») est édité et hébergé par le projet Splinter3D, sans société. Ses membres, Camille Billard, Mathieu Barleon, Raphaël Petrequin, Titouan Pradoura et Attilio Jaeger, sont conjointement responsables du traitement des données décrites ci-dessous. Vous pouvez exercer vos droits auprès de chacun d\'eux, à une adresse commune : contact@splinter3d.com.',
        },
        summary: {
            title: '2. En bref',
            p1: 'Le Site est une vitrine statique : il n\'a ni compte utilisateur, ni formulaire, ni newsletter, ni publicité, ni outil de mesure d\'audience, et ses polices et scripts sont servis depuis notre propre domaine. Il est diffusé par l\'intermédiaire de Cloudflare, qui le protège et traite pour cela votre adresse IP.',
        },
        dataCollected: {
            title: '3. Données traitées',
            serverTitle: 'Lorsque vous consultez le Site',
            cloudflareP1: 'Votre navigateur se connecte à Cloudflare, qui nous transmet votre requête. Cloudflare déchiffre la connexion et traite votre adresse IP, les informations techniques de votre navigateur et la page demandée, pour acheminer la requête et bloquer les attaques et les robots malveillants. Si une page ne se charge pas, votre navigateur peut aussi envoyer à Cloudflare un rapport technique sur l\'erreur réseau.',
            serverP1: 'Notre serveur reçoit ensuite la requête. Il ne conserve dans ses journaux que :',
            serverList: [
                'la date et l\'heure de la requête',
                'la page ou le fichier demandé',
                'le code de réponse, la taille de la réponse et le temps de traitement',
            ],
            serverP2: 'Notre serveur n\'enregistre ni votre adresse IP, ni votre navigateur, ni votre système d\'exploitation, ni la page d\'où vous venez.',
            deviceTitle: 'Sur votre appareil',
            deviceP1: 'Le Site retient votre thème (clair ou sombre) et votre langue dans le stockage local de votre navigateur. Ces préférences restent sur votre appareil et ne nous sont jamais envoyées.',
            emailTitle: 'Lorsque vous nous écrivez',
            emailP1: 'Nous recevons votre adresse e-mail et le contenu de votre message. Rien ne vous oblige à nous écrire ; sans adresse, nous ne pouvons simplement pas vous répondre.',
        },
        purposes: {
            title: '4. Finalités et base légale',
            list: [
                'Acheminement des requêtes et protection contre les attaques par Cloudflare : fournir le Site et assurer sa sécurité — intérêt légitime (article 6.1.f du RGPD)',
                'Journaux du serveur : assurer le fonctionnement et la sécurité du Site et en diagnostiquer les pannes — intérêt légitime (article 6.1.f du RGPD)',
                'E-mails : vous répondre — intérêt légitime (article 6.1.f du RGPD), ou obligation légale (article 6.1.c) lorsque vous exercez vos droits',
                'Préférences de thème et de langue, cookies de sécurité : stockage strictement nécessaire au service que vous demandez, qui ne requiert pas de consentement',
            ],
        },
        retention: {
            title: '5. Durée de conservation',
            list: [
                'Journaux de notre serveur : limités à 30 Mo, les plus anciennes lignes étant effacées au fur et à mesure que de nouvelles arrivent',
                'Données traitées par Cloudflare : selon les durées fixées par Cloudflare (voir sa politique de confidentialité)',
                'E-mails : le temps de traiter votre demande, puis un an au plus après notre dernier échange',
                'Préférences de thème et de langue : jusqu\'à ce que vous effaciez les données du Site dans votre navigateur',
            ],
        },
        sharing: {
            title: '6. Destinataires et transferts hors de l\'Union européenne',
            p1: 'Nous administrons nous-mêmes le serveur du Site et ses journaux ne sont accessibles qu\'à l\'équipe du projet. Deux prestataires interviennent :',
            list: [
                'Cloudflare, Inc. (États-Unis) : diffusion et protection du Site. Elle agit pour notre compte lorsqu\'elle achemine et protège le trafic, et en son nom propre pour certains usages décrits dans sa politique de confidentialité (www.cloudflare.com/privacypolicy)',
                'Infomaniak (Suisse) : messagerie de l\'adresse contact@splinter3d.com',
            ],
            p2: 'Cloudflare peut traiter vos données aux États-Unis. Ce transfert repose sur la décision d\'adéquation de la Commission européenne relative au cadre de protection des données UE–États-Unis (Data Privacy Framework), auquel Cloudflare adhère, et sur des clauses contractuelles types. La Suisse bénéficie également d\'une décision d\'adéquation.',
            p3: 'Nous ne vendons ni ne louons jamais vos données, et n\'en faisons aucun usage publicitaire ni aucune décision automatisée produisant des effets juridiques à votre égard.',
        },
        cookies: {
            title: '7. Cookies',
            p1: 'Nous ne déposons aucun cookie. Pour distinguer les visiteurs des robots, Cloudflare peut déposer des cookies de sécurité strictement nécessaires, qui ne servent ni au suivi publicitaire ni à la mesure d\'audience :',
            list: [
                '__cf_bm : détection des robots, expire après 30 minutes d\'inactivité',
                'cf_clearance : preuve qu\'une vérification de sécurité a été passée, pour ne pas la répéter',
            ],
            p2: 'Les deux préférences décrites plus haut (thème et langue) sont gardées dans le stockage local de votre navigateur. Vous pouvez tout effacer à tout moment depuis les paramètres de celui-ci.',
        },
        telemetry: {
            title: '8. Télémétrie du logiciel',
            p1: 'Le logiciel Splinter3D peut, si vous l\'activez, envoyer des mesures de performance anonymes. Cette fonction, désactivée par défaut, fait l\'objet de sa propre page :',
            link: 'Confidentialité de la télémétrie de performance',
            url: 'https://perf.splinter3d.com/privacy/fr/',
        },
        rights: {
            title: '9. Vos droits',
            p1: 'Conformément au Règlement Général sur la Protection des Données (RGPD) et à la loi Informatique et Libertés, vous disposez d\'un droit d\'accès, de rectification, d\'effacement, de limitation, de portabilité et d\'opposition sur les données vous concernant.',
            p2: 'Pour les exercer, écrivez-nous à contact@splinter3d.com. Nous répondons dans un délai d\'un mois. Les journaux de notre serveur ne contenant pas votre adresse IP, nous ne pouvons pas y retrouver vos visites.',
            p3: 'Vous pouvez également introduire une réclamation auprès de la Commission Nationale de l\'Informatique et des Libertés (CNIL) : www.cnil.fr',
        },
        security: {
            title: '10. Sécurité',
            p1: 'Le Site n\'est accessible qu\'en HTTPS : la connexion est chiffrée (TLS) entre votre navigateur et Cloudflare. Il ne stocke aucune donnée saisie par ses visiteurs, et l\'accès à son serveur nous est réservé.',
        },
        minors: {
            title: '11. Mineurs',
            p1: 'Le Site ne s\'adresse pas spécifiquement aux mineurs et ne leur demande aucune donnée. Seules les données techniques décrites à l\'article 3 sont traitées, comme pour tout visiteur.',
        },
        modifications: {
            title: '12. Modifications',
            p1: 'La présente Politique de confidentialité peut évoluer. La date de dernière mise à jour en haut de cette page fait foi, et toute modification significative sera signalée sur le Site.',
        },
        contactSection: {
            title: '13. Contact',
            p1: 'Pour toute question relative à vos données personnelles : contact@splinter3d.com',
        },
        seeAlso: 'Consultez également nos',
        termsLink: 'Conditions Générales d\'Utilisation',
    },
    en: {
        title: 'Privacy Policy',
        lastUpdate: '24 December 2026',
        controller: {
            title: '1. Data controller',
            p1: 'The Splinter3D website (www.splinter3d.com, hereinafter "the Site") is published and hosted by the Splinter3D project, with no company behind it. Its members, Camille Billard, Mathieu Barleon, Raphaël Petrequin, Titouan Pradoura and Attilio Jaeger, are joint controllers of the data described below. You can exercise your rights with any of them, at one shared address: contact@splinter3d.com.',
        },
        summary: {
            title: '2. In short',
            p1: 'The Site is a static showcase: it has no user accounts, no forms, no newsletter, no ads and no audience measurement, and its fonts and scripts are served from our own domain. It is delivered through Cloudflare, which protects it and processes your IP address to do so.',
        },
        dataCollected: {
            title: '3. Data processed',
            serverTitle: 'When you visit the Site',
            cloudflareP1: 'Your browser connects to Cloudflare, which passes your request on to us. Cloudflare decrypts the connection and processes your IP address, your browser\'s technical details and the page requested, to route the request and block attacks and malicious bots. If a page fails to load, your browser may also send Cloudflare a technical report about the network error.',
            serverP1: 'Our server then receives the request. Its logs only keep:',
            serverList: [
                'the date and time of the request',
                'the page or file requested',
                'the response code, response size and processing time',
            ],
            serverP2: 'Our server does not record your IP address, browser, operating system or the page you came from.',
            deviceTitle: 'On your device',
            deviceP1: 'The Site remembers your theme (light or dark) and language in your browser\'s local storage. These preferences stay on your device and are never sent to us.',
            emailTitle: 'When you write to us',
            emailP1: 'We receive your email address and the content of your message. You are never required to write to us; without an address we simply cannot reply.',
        },
        purposes: {
            title: '4. Purposes and legal basis',
            list: [
                'Request routing and protection against attacks by Cloudflare: providing the Site and keeping it secure — legitimate interest (Article 6.1.f GDPR)',
                'Server logs: keeping the Site running and secure and diagnosing failures — legitimate interest (Article 6.1.f GDPR)',
                'Emails: replying to you — legitimate interest (Article 6.1.f GDPR), or legal obligation (Article 6.1.c) when you exercise your rights',
                'Theme and language preferences, security cookies: storage strictly necessary for the service you ask for, which needs no consent',
            ],
        },
        retention: {
            title: '5. Retention',
            list: [
                'Our server\'s logs: capped at 30 MB, the oldest lines being erased as new ones arrive',
                'Data processed by Cloudflare: for the periods Cloudflare sets (see its privacy policy)',
                'Emails: as long as it takes to handle your request, then one year at most after our last exchange',
                'Theme and language preferences: until you clear the Site\'s data in your browser',
            ],
        },
        sharing: {
            title: '6. Recipients and transfers outside the European Union',
            p1: 'We administer the Site\'s server ourselves, and only the project team can access its logs. Two providers are involved:',
            list: [
                'Cloudflare, Inc. (United States): delivery and protection of the Site. It acts on our behalf when routing and protecting traffic, and in its own name for some uses described in its privacy policy (www.cloudflare.com/privacypolicy)',
                'Infomaniak (Switzerland): mailbox of contact@splinter3d.com',
            ],
            p2: 'Cloudflare may process your data in the United States. This transfer relies on the European Commission\'s adequacy decision for the EU-U.S. Data Privacy Framework, in which Cloudflare participates, and on standard contractual clauses. Switzerland also benefits from an adequacy decision.',
            p3: 'We never sell or rent your data, use it for advertising, or make automated decisions with legal effects on you.',
        },
        cookies: {
            title: '7. Cookies',
            p1: 'We set no cookies. To tell visitors from bots, Cloudflare may set strictly necessary security cookies, used neither for ad tracking nor for audience measurement:',
            list: [
                '__cf_bm: bot detection, expires after 30 minutes of inactivity',
                'cf_clearance: proof that a security check was passed, so that it is not repeated',
            ],
            p2: 'The two preferences described above (theme and language) are kept in your browser\'s local storage. You can clear everything at any time from your browser\'s settings.',
        },
        telemetry: {
            title: '8. Software telemetry',
            p1: 'If you turn it on, the Splinter3D software can send anonymous performance measurements. This feature, off by default, has its own page:',
            link: 'Performance telemetry privacy',
            url: 'https://perf.splinter3d.com/privacy/',
        },
        rights: {
            title: '9. Your rights',
            p1: 'Under the General Data Protection Regulation (GDPR) and the French Data Protection Act, you have the right to access, rectify, erase, restrict, port and object to the processing of your data.',
            p2: 'To exercise them, email us at contact@splinter3d.com. We reply within one month. As our server\'s logs do not contain your IP address, we cannot find your visits in them.',
            p3: 'You can also lodge a complaint with the French Data Protection Authority (CNIL): www.cnil.fr',
        },
        security: {
            title: '10. Security',
            p1: 'The Site is only served over HTTPS: the connection is encrypted (TLS) between your browser and Cloudflare. It stores nothing its visitors type, and access to its server is restricted to us.',
        },
        minors: {
            title: '11. Minors',
            p1: 'The Site is not aimed at minors and asks them for no data. Only the technical data described in section 3 is processed, as for any visitor.',
        },
        modifications: {
            title: '12. Changes',
            p1: 'This Privacy Policy may change. The last updated date at the top of this page prevails, and any significant change will be announced on the Site.',
        },
        contactSection: {
            title: '13. Contact',
            p1: 'For any question about your personal data: contact@splinter3d.com',
        },
        seeAlso: 'See also our',
        termsLink: 'Terms & Conditions',
    },
} as const;
