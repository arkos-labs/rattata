export type ProjectCategory =
  | 'Tout'
  | 'Rénovation Globale'
  | 'Gros Œuvre'
  | 'Intérieurs'
  | 'Plans 3D';

export type ProjectNature =
  | 'Rénovation globale / Ruine'
  | 'Gros œuvre'
  | 'Intérieur & Cuisine'
  | 'Plans 3D / Permis';

export interface NavItem {
  label: string;
  href: string;
}

export interface SavoirFaireItem {
  id: string;
  number: string;
  title: string;
  description: string;
  details: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  location: string;
  category: Exclude<ProjectCategory, 'Tout'>;
  nature: ProjectNature;
  year: string;
  surface: string;
  aspect: 'landscape' | 'portrait';
  coverImage: string;
  coverAlt: string;
  gallery: {
    url: string;
    alt: string;
    caption: string;
  }[];
  summary: string;
  editorialNote: string;
  trades: string[];
}

export interface MethodStep {
  number: string;
  title: string;
  subtitle: string;
  description: string;
}

export const ARCHITECTURAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const siteData = {
  brand: {
    name: 'RIEGER FILS',
    shortName: 'Rieger Fils',
    tagline: 'Maison de rénovation, Cahors',
    territory: 'Cahors • Vallée du Lot & Quercy (46)',
    city: 'Cahors, Lot (46)',
    phone: '[TÉLÉPHONE]',
    email: '[EMAIL]',
    siret: '[SIRET / DÉCENNALE]',
  },

  navigation: {
    links: [
      { label: 'Savoir-faire', href: '/savoir-faire' },
      { label: 'Réalisations', href: '/realisations' },
      { label: 'Conception 3D', href: '/conception-3d' },
      { label: 'Contact', href: '/contact' },
    ] as NavItem[],
    ctaLabel: 'Prendre rendez-vous',
    ctaHref: '/contact',
  },

  hero: {
    eyebrow: 'Cahors, Lot',
    titleBeforeItalic: 'Bâtir, ',
    titleItalic: 'restaurer',
    titleAfterItalic: '.',
    titleSecondLine: 'Une seule main.',
    subtitle:
      "Rénovation, maçonnerie, plans 3D et permis de construire, du premier trait à la remise des clés.",
    primaryCta: 'Nous contacter',
    primaryCtaHref: '/contact',
    secondaryCta: 'Voir les réalisations',
    secondaryCtaHref: '/realisations',
    imageAlt:
      'Vue 3D d’un intérieur rénové par Rieger Fils : mur en pierre, parquet en chêne et salon, Cahors',
  },

  savoirFaire: {
    eyebrow: 'SAVOIR-FAIRE',
    heading: 'Trois métiers, une même main.',
    intro:
      "Du relevé du lieu au réglage d'une porte, le même artisan conçoit et exécute.",
    items: [
      {
        id: 'conception-3d-item',
        number: '01',
        title: 'Conception 3D & permis',
        description:
          "Vues 3D, plans techniques et dossiers de permis de construire.",
        details: [
          'Rendus 3D photoréalistes & études de lumière',
          'Plans techniques pour particuliers & architectes',
          'Dossiers complets de permis de construire & DP',
        ],
      },
      {
        id: 'gros-oeuvre-item',
        number: '02',
        title: 'Gros œuvre',
        description:
          'Pierre, béton, reprise en sous-œuvre. Le bâti ancien remis debout.',
        details: [
          'Reprise en sous-œuvre & stabilisation de ruines',
          'Maçonnerie de pierre calcaire du Quercy & béton',
          'Ouvertures structurelles, planchers & extensions',
        ],
      },
      {
        id: 'second-oeuvre-item',
        number: '03',
        title: 'Second œuvre & finitions',
        description:
          'Plâtrerie, menuiserie, cuisines et pièces de vie, jusqu’au dernier détail.',
        details: [
          'Plâtrerie fine, enduits minéraux & peintures mates',
          'Menuiserie sur-mesure, cuisines & suites privées',
          'Réseaux électriques, plomberie & revêtements nobles',
        ],
      },
    ] as SavoirFaireItem[],
    studio3D: {
      eyebrow: 'Conception',
      title: "Plans 3D photoréalistes pour particuliers & cabinets d'architectes.",
      description:
        "Nous dessinons ce que nous savons construire. Modélisations 3D, plans et pièces graphiques des permis de construire, pour les particuliers comme pour les cabinets d'architecture.",
      highlights: [
        { label: 'Collaboration', value: "Particuliers & Cabinets d'architectes" },
        { label: 'Livrables', value: 'Vues 3D, coupes, façades, insertion paysagère' },
        { label: 'Urbanisme', value: 'Constitution & suivi complet des dossiers PC' },
      ],
      linkLabel: 'Explorer les études 3D',
    },
  },

  renaissance: {
    eyebrow: 'Avant, après',
    title: "Renaissance d'une ",
    titleItalic: 'Ruine',
    subtitle:
      "Une ruine en pierre du Lot, relevée puis habitée de nouveau. Conception, gros œuvre et finitions ont été menés par la même équipe.",
    beforeLabel: "AVANT — RUINE D'ORIGINE",
    afterLabel: 'APRÈS — DEMEURE CONTEMPORAINE',
    sliderHint: 'Glisser pour révéler la métamorphose',
    // PHOTO À REMPLACER : Photographie authentique « Avant » de la ruine d'origine restaurée par Rieger Fils.
    beforeImageUrl:
      'https://images.unsplash.com/photo-1693321462181-8a4422d2cf42?auto=format&fit=crop&w=2000&q=85',
    beforeImageAlt:
      "État d'origine d'une ruine en pierre calcaire avant réhabilitation globale par Rieger Fils",
    // PHOTO À REMPLACER : Photographie authentique « Après » de la même demeure achevée par Rieger Fils (même angle si possible).
    afterImageUrl:
      'https://images.unsplash.com/photo-1776657215949-1b7fce8cd351?auto=format&fit=crop&w=2000&q=85',
    afterImageAlt:
      'Demeure contemporaine en pierre et béton achevée après réhabilitation intégrale par Rieger Fils',
    captionTitle: 'Corps de métier exécutés de ses propres mains',
    captionNote:
      'Un chantier mené sans dilution de responsabilité : chaque jonction entre pierre historique et volume contemporain porte la même signature.',
    trades: [
      'Relevé, conception 3D & permis de construire',
      'Terrassement, fondations & reprise en sous-œuvre',
      'Maçonnerie pierre sèche & béton architectonique',
      'Charpente, toiture & isolation haute performance',
      'Plâtrerie fine & enduits à la chaux',
      'Électricité architecturale & plomberie dissimulée',
      'Menuiseries sur-mesure, escalier & cuisine',
      'Revêtements pierre naturelle, chêne massif & finitions',
    ],
  },

  realisations: {
    eyebrow: 'RÉALISATIONS',
    heading: 'Réalisations',
    categories: [
      'Tout',
      'Rénovation Globale',
      'Gros Œuvre',
      'Intérieurs',
      'Plans 3D',
    ] as ProjectCategory[],
    projects: [
      {
        id: 'domaine-de-la-combe',
        title: 'Domaine de la Combe',
        location: 'Saint-Cirq-Lapopie (46)',
        category: 'Rénovation Globale',
        nature: 'Rénovation globale / Ruine',
        year: '2025',
        surface: '240 m²',
        aspect: 'landscape',
        // PHOTO À REMPLACER : Photo principale d'une rénovation globale / grange quercynoise Rieger Fils.
        coverImage:
          'https://images.unsplash.com/photo-1776657215949-1b7fce8cd351?auto=format&fit=crop&w=1600&q=85',
        coverAlt: 'Réhabilitation globale en pierre et béton contemporain à Saint-Cirq-Lapopie',
        gallery: [
          {
            // PHOTO À REMPLACER : Vue extérieure principale du Domaine de la Combe.
            url: 'https://images.unsplash.com/photo-1776657215949-1b7fce8cd351?auto=format&fit=crop&w=1800&q=85',
            alt: 'Façade contemporaine et pierre restaurée',
            caption: 'Dialogue sobre entre maçonnerie minérale et volumes ouverts sur le causse.',
          },
          {
            // PHOTO À REMPLACER : Seconde vue architecturale du projet.
            url: 'https://images.unsplash.com/photo-1774516534068-77422d9226e6?auto=format&fit=crop&w=1800&q=85',
            alt: 'Volume lumineux en pierre et béton',
            caption: 'Cadrage de la lumière naturelle et traitement minimaliste des ouvertures.',
          },
          {
            // PHOTO À REMPLACER : Photographie d'archives avant travaux.
            url: 'https://images.unsplash.com/photo-1693321462181-8a4422d2cf42?auto=format&fit=crop&w=1800&q=85',
            alt: 'Bâti en pierre avant intervention',
            caption: 'État initial du bâti ancien avant reprise structurelle complète.',
          },
        ],
        summary:
          "Réhabilitation intégrale d'une ancienne dépendance en pierre du Quercy transformée en résidence contemporaine lumineuse.",
        editorialNote:
          "De la modélisation 3D initiale jusqu'aux menuiseries intérieures affleurantes, le projet préserve l'épaisseur historique des murs tout en ouvrant la maison vers la vallée.",
        trades: [
          'Plans 3D & Permis de construire',
          'Reprise structurelle & maçonnerie pierre',
          'Second œuvre intégral & plâtrerie fine',
          'Menuiserie, cuisine & revêtements nobles',
        ],
      },
      {
        id: 'cuisine-monolithe-cahors',
        title: 'Cuisine & Pièce de Vie Monolithe',
        location: 'Cahors (46)',
        category: 'Intérieurs',
        nature: 'Intérieur & Cuisine',
        year: '2025',
        surface: '115 m²',
        aspect: 'portrait',
        // PHOTO À REMPLACER : Photographie d'une cuisine sur-mesure en bois clair et pierre signée Rieger Fils.
        coverImage:
          'https://images.unsplash.com/photo-1765371515325-b6611765dfad?auto=format&fit=crop&w=1400&q=85',
        coverAlt: 'Cuisine architecturale sur-mesure en bois naturel et pierre veinée à Cahors',
        gallery: [
          {
            // PHOTO À REMPLACER : Vue d'ensemble de la cuisine sur-mesure.
            url: 'https://images.unsplash.com/photo-1765371515325-b6611765dfad?auto=format&fit=crop&w=1800&q=85',
            alt: 'Cuisine en chêne et pierre naturelle',
            caption: 'Menuiserie sans poignée, crédence minérale continue et alignements au millimètre.',
          },
          {
            // PHOTO À REMPLACER : Détail îlot / plan de travail pierre et bois.
            url: 'https://images.unsplash.com/photo-1783125126954-d9075ecff5ff?auto=format&fit=crop&w=1800&q=85',
            alt: 'Détail plan de travail pierre et boiseries',
            caption: 'Équilibre silencieux entre chaleur du bois et rigueur de la pierre.',
          },
          {
            // PHOTO À REMPLACER : Perspective de la pièce de vie rénovée.
            url: 'https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=1800&q=85',
            alt: 'Perspective salon et cuisine minimaliste',
            caption: 'Réseaux intégrés, éclairages rasants et finition mate veloutée.',
          },
        ],
        summary:
          "Création intégrale d'un espace de vie et d'une cuisine sur-mesure au sein d'une demeure cadurcienne.",
        editorialNote:
          "Chaque réseau technique — plomberie, ventilation, éclairage architectural — s'efface totalement derrière des façades bois d'une sobriété absolue.",
        trades: [
          'Plâtrerie fine & doublages acoustiques',
          'Menuiserie & cuisine sur-mesure',
          'Électricité & plomberie encastrée',
          'Sols bois massif & peintures minérales',
        ],
      },
      {
        id: 'bastide-pierre-beton',
        title: 'Bastide Pierre & Béton Brut',
        location: "Puy-l'Évêque (46)",
        category: 'Gros Œuvre',
        nature: 'Gros œuvre',
        year: '2024',
        surface: '190 m²',
        aspect: 'portrait',
        // PHOTO À REMPLACER : Photo gros œuvre / extension béton brut & pierre Rieger Fils.
        coverImage:
          'https://images.unsplash.com/photo-1783315943625-6c00dc4b265b?auto=format&fit=crop&w=1400&q=85',
        coverAlt: "Ouvrage de gros œuvre en béton architectonique et pierre à Puy-l'Évêque",
        gallery: [
          {
            // PHOTO À REMPLACER : Volume en béton brut et pierre.
            url: 'https://images.unsplash.com/photo-1783315943625-6c00dc4b265b?auto=format&fit=crop&w=1800&q=85',
            alt: 'Façade contemporaine en béton et pierre',
            caption: 'Rigueur géométrique du gros œuvre et netteté des arêtes.',
          },
          {
            // PHOTO À REMPLACER : Détail d'appareil de pierre calcaire.
            url: 'https://images.unsplash.com/photo-1780922704421-463083e9b1cf?auto=format&fit=crop&w=1800&q=85',
            alt: 'Détail de maçonnerie en pierre naturelle',
            caption: 'Reprise traditionnelle à la chaux et sélection locale des moellons.',
          },
          {
            // PHOTO À REMPLACER : Vue architecturale des volumes extérieurs.
            url: 'https://images.unsplash.com/photo-1779466287668-5171ba83bb23?auto=format&fit=crop&w=1800&q=85',
            alt: 'Architecture minérale sous lumière rasante',
            caption: 'Jeu de pleins et de vides sculpté par la lumière du Lot.',
          },
        ],
        summary:
          "Reprise en sous-œuvre, maçonnerie de pierre et extension architecturale en béton banché surplombant la vallée du Lot.",
        editorialNote:
          'Un travail de structure pensé dès le gros œuvre comme une matière finie : coffrages soignés, reprises de baies millimétrées et ancrage sur le rocher.',
        trades: [
          'Fondations spéciales & soutènements',
          'Béton architectonique & dalles structurelles',
          'Taille, reprise & jointoiement pierre du Lot',
          'Création de grandes ouvertures porteuses',
        ],
      },
      {
        id: 'etude-3d-villa-causse',
        title: 'Étude 3D & Permis — Villa sur le Causse',
        location: 'Prayssac (46)',
        category: 'Plans 3D',
        nature: 'Plans 3D / Permis',
        year: '2025',
        surface: '280 m²',
        aspect: 'landscape',
        // PHOTO À REMPLACER : Plan technique / rendu 3D photoréaliste conçu par Rieger Fils.
        coverImage:
          'https://images.unsplash.com/photo-1721244653727-02424b850233?auto=format&fit=crop&w=1600&q=85',
        coverAlt: "Plans d'architecture et étude de permis de construire à Prayssac",
        gallery: [
          {
            // PHOTO À REMPLACER : Plan architectural détaillé et pièces graphiques.
            url: 'https://images.unsplash.com/photo-1721244653727-02424b850233?auto=format&fit=crop&w=1800&q=85',
            alt: "Plan architectural d'exécution",
            caption: "Plans cotés d'exécution et calepinages élaborés en amont du chantier.",
          },
          {
            // PHOTO À REMPLACER : Rendu 3D / perspective d'étude de volume.
            url: 'https://images.unsplash.com/photo-1770200574989-a4cca2c70c00?auto=format&fit=crop&w=1800&q=85',
            alt: 'Esquisse et modélisation architecturale',
            caption: "Conception 3D et étude d'ensoleillement pour validation avant dépôt.",
          },
          {
            // PHOTO À REMPLACER : Insertion paysagère 3D du projet.
            url: 'https://images.unsplash.com/photo-1795257834381-cd7ec320fe39?auto=format&fit=crop&w=1800&q=85',
            alt: 'Volume minimaliste en pierre et béton',
            caption: 'Insertion paysagère et validation matérielle en partenariat avec un architecte.',
          },
        ],
        summary:
          "Modélisation 3D complète, rendus photoréalistes et dossier de permis de construire pour une villa contemporaine sur les hauteurs de Prayssac.",
        editorialNote:
          "Réalisée en dialogue étroit avec un cabinet d'architectes, cette étude permet au maître d'ouvrage de ressentir chaque proportion et chaque matière avant le premier coup de pioche.",
        trades: [
          'Modélisation 3D photoréaliste extérieure & intérieure',
          'Plans de masse, coupes & élévations',
          'Notice architecturale & insertion paysagère',
          'Instruction complète du permis de construire',
        ],
      },
      {
        id: 'suite-minerale-luzech',
        title: 'Suite Minérale & Bain Privatif',
        location: 'Luzech (46)',
        category: 'Intérieurs',
        nature: 'Intérieur & Cuisine',
        year: '2024',
        surface: '65 m²',
        aspect: 'landscape',
        // PHOTO À REMPLACER : Photographie d'une suite ou salle d'eau minérale réalisée par Rieger Fils.
        coverImage:
          'https://images.unsplash.com/photo-1793891465775-d5a2601d99f3?auto=format&fit=crop&w=1600&q=85',
        coverAlt: "Intérieur minimaliste en pierre calcaire et matières naturelles à Luzech",
        gallery: [
          {
            // PHOTO À REMPLACER : Vue principale de la suite parentale.
            url: 'https://images.unsplash.com/photo-1793891465775-d5a2601d99f3?auto=format&fit=crop&w=1800&q=85',
            alt: 'Espace de repos épuré en tons minéraux',
            caption: 'Atmosphère silencieuse, enduits minéraux teintés dans la masse et boiseries claires.',
          },
          {
            // PHOTO À REMPLACER : Vue de la salle d'eau / revêtements nobles.
            url: 'https://images.unsplash.com/photo-1721902025553-db9a5b7169a2?auto=format&fit=crop&w=1800&q=85',
            alt: 'Détail intérieur pierre, bois et lumière naturelle',
            caption: 'Calepinage pierre grand format et robinetterie encastrée sans raccord apparent.',
          },
        ],
        summary:
          "Aménagement complet d'une suite parentale et de sa salle d'eau privative aux lignes monacales.",
        editorialNote:
          "Aucun superflu : seule la justesse des alignements entre la pierre adoucie, les menuiseries sur-mesure et les gorges lumineuses compose l'espace.",
        trades: [
          'Cloisonnement acoustique & plâtrerie fine',
          'Plomberie encastrée & étanchéité minérale',
          'Pose de pierre naturelle & parquet chêne',
          'Menuiserie dressing & éclairage indirect',
        ],
      },
      {
        id: 'maison-maitre-quercy',
        title: 'Maison de Maître du Quercy',
        location: 'Montcuq-en-Quercy-Blanc (46)',
        category: 'Rénovation Globale',
        nature: 'Rénovation globale / Ruine',
        year: '2024',
        surface: '310 m²',
        aspect: 'portrait',
        // PHOTO À REMPLACER : Photographie d'une demeure en pierre rénovée dans le Quercy Blanc.
        coverImage:
          'https://images.unsplash.com/photo-1774516534068-77422d9226e6?auto=format&fit=crop&w=1400&q=85',
        coverAlt: 'Rénovation globale de maison de maître à Montcuq-en-Quercy-Blanc',
        gallery: [
          {
            // PHOTO À REMPLACER : Vue architecturale principale de la maison de maître.
            url: 'https://images.unsplash.com/photo-1774516534068-77422d9226e6?auto=format&fit=crop&w=1800&q=85',
            alt: 'Façade épurée baignée de lumière',
            caption: 'Restauration respectueuse de la pierre blanche du Quercy et écriture contemporaine.',
          },
        ],
        summary:
          "Réhabilitation globale tous corps d'état d'une demeure de caractère, orchestrée sans intermédiaires de l'esquisse à la réception.",
        editorialNote:
          'Reprise des façades, refonte complète des distributions intérieures, confort thermique invisible et finitions haute précision sur trois niveaux.',
        trades: [
          'Conception 3D & dossier administratif',
          'Maçonnerie générale & pierres de taille',
          'Second œuvre intégral TCE',
          'Cuisines, bains & menuiseries sur-mesure',
        ],
      },
    ] as ProjectItem[],
  },

  method: {
    eyebrow: 'LA MÉTHODE',
    heading: 'Quatre étapes.',
    steps: [
      {
        number: '01',
        title: 'La visite',
        subtitle: 'Nous lisons le lieu, la lumière, vos usages.',
        description:
          "Analyse sensible de la lumière, des structures existantes et de vos usages afin d'établir un diagnostic précis dès la première rencontre.",
      },
      {
        number: '02',
        title: 'Le dessin',
        subtitle: 'Vues 3D, plans et dossier d’urbanisme.',
        description:
          "Modélisation fidèle des volumes et des matières, accompagnée du montage complet de votre dossier d'urbanisme sans friction.",
      },
      {
        number: '03',
        title: 'Le chantier',
        subtitle: 'Un seul interlocuteur du gros œuvre aux finitions.',
        description:
          "Du gros œuvre aux finitions, un interlocuteur unique qui tient l'ouvrage, les délais et la cohérence architecturale du premier au dernier jour.",
      },
      {
        number: '04',
        title: 'Les clés',
        subtitle: 'Réception du chantier, remise des clés.',
        description:
          'Vérification minutieuse de chaque détail, mise en main des équipements et livraison d’un lieu prêt à être habité sereinement.',
      },
    ] as MethodStep[],
  },

  esprit: {
    eyebrow: "L'ESPRIT RIEGER FILS",
    heading: 'Le geste.',
    // PHOTO À REMPLACER : Photographie verticale éditoriale (détail de pierre taillée, outil d'artisan, ou main sur plan d'architecte).
    imageUrl:
      'https://images.unsplash.com/photo-1780922704421-463083e9b1cf?auto=format&fit=crop&w=1400&q=85',
    imageAlt: "Détail de pierre naturelle et d'appareillage artisanal — Rieger Fils, Cahors",
    imageCaption: 'Matière brute, trait juste — Quercy & Vallée du Lot.',
    paragraphs: [
      "Un linteau repris dans l'axe d'une façade ancienne. Un enduit qui prend la lumière du soir. Un raccord de menuiserie que l'on ne remarque pas.",
      "Dessiner le volume puis le construire : rien ne se perd entre l'intention et le chantier.",
      "À Cahors, dans la vallée du Lot et en Quercy, pour des propriétaires et des architectes.",
    ],
    signature: 'Rieger Fils',
    signatureRole: 'Tous corps d’état & conception 3D, Cahors',
  },

  contact: {
    eyebrow: 'CONTACT & DEMANDE DE PROJET',
    heading: 'Nous écrire.',
    intro:
      "Chaque projet commence par une visite. Décrivez-nous votre bien ou votre besoin en plans 3D et permis de construire.",
    territoryNote: 'Interventions à Cahors, Vallée du Lot, Quercy et Sud-Ouest (46).',
    steps: [
      { title: 'Premier échange', text: 'Nous vous rappelons sous 48 h ouvrées pour comprendre votre projet.' },
      { title: 'Visite sur place', text: 'Relevé du bien, contraintes techniques, vos envies et votre calendrier.' },
      { title: 'Étude & devis détaillé', text: 'Plans, vues 3D si besoin et chiffrage poste par poste, sans engagement.' },
    ],
    projectNatures: [
      'Rénovation globale / Ruine',
      'Gros œuvre',
      'Intérieur & Cuisine',
      'Plans 3D / Permis',
    ] as ProjectNature[],
    submitLabel: 'Transmettre la demande',
    confirmationTitle: 'Votre demande a bien été transmise.',
    confirmationBody:
      'Merci. Nous vous répondrons personnellement.',
    resetLabel: 'Nouvelle demande',
  },

  /**
   * Informations légales de l'entreprise.
   * Tout ce qui est entre crochets [ … ] est À REMPLACER par les vraies informations
   * (extrait Kbis / avis de situation INSEE, attestation d'assurance décennale).
   */
  legal: {
    companyName: 'Rieger Fils',
    legalForm: '[FORME JURIDIQUE : EI, EURL, SARL… et capital social le cas échéant]',
    address: '[ADRESSE DU SIÈGE], 46000 Cahors, France',
    siret: '[N° SIRET]',
    registration: '[RCS Cahors ou Répertoire des Métiers du Lot, n° …]',
    vat: '[N° TVA intracommunautaire, ou « TVA non applicable, art. 293 B du CGI »]',
    publicationDirector: '[NOM DU GÉRANT], gérant',
    insurance: {
      insurer: '[NOM DE L’ASSUREUR]',
      contract: '[N° DE CONTRAT]',
      coverage: 'France métropolitaine',
    },
    host: {
      name: 'Vercel Inc.',
      address: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
      site: 'https://vercel.com',
    },
    /** Date de dernière mise à jour des pages légales */
    updatedAt: 'décembre 2026',
  },
};

