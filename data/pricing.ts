export interface PriceOption {
  label: string;
  price: number;
  pricePrefix?: string;
  image?: string;
  duration?: string;
  details?: string[];
}

export interface SupplementOption {
  label: string;
  price: number;
}

export interface Hairstyle {
  id: string;
  name: string;
  image: string;
  description: string;
  prices: PriceOption[];
  supplements?: SupplementOption[];
}

export interface ServiceCategory {
  id: string;
  name: string;
  description?: string;
  hairstyles: Hairstyle[];
}

export const serviceCategories: ServiceCategory[] = [
  {
    id: 'classique',
    name: 'Coiffures classiques',
    description:
      'Des prestations classiques réalisées avec soin et précision.',
    hairstyles: [
      {
        id: 'brushing',
        name: 'Brushing',
        image: '/images/services/brushing.jpg',
        description:
          'Un brushing professionnel pour des cheveux souples, lisses et brillants.',
        prices: [
          {
            label: 'Brushing',
            price: 25,
            pricePrefix: 'À partir de',
            image: '/images/services/brushing.jpg',
          },
        ],
      },
      {
        id: 'defrisage',
        name: 'Défrisage',
        image: '/images/services/defrisage.jpg',
        description:
          'Une prestation de défrisage adaptée à la nature et à l’état de vos cheveux.',
        prices: [
          {
            label: 'Défrisage',
            price: 90,
            pricePrefix: 'À partir de',
            image: '/images/services/defrisage.jpg',
          },
        ],
      },
      {
        id: 'coloration',
        name: 'Coloration / Décoloration',
        image: '/images/services/coloration.jpg',
        description:
          'Une coloration ou une décoloration personnalisée selon le résultat souhaité.',
        prices: [
          {
            label: 'Coloration / Décoloration',
            price: 65,
            pricePrefix: 'À partir de',
            image: '/images/services/coloration.jpg',
          },
        ],
      },
      {
        id: 'chignon',
        name: 'Chignon',
        image: '/images/services/chignon.jpg',
        description:
          'Un chignon élégant et soigné pour vos événements ou vos occasions spéciales.',
        prices: [
          {
            label: 'Chignon',
            price: 50,
            image: '/images/services/chignon.jpg',
          },
        ],
      },
    ],
  },

  {
    id: 'coupes',
    name: 'Coupes',
    description:
      'Des coupes adaptées à votre style, à votre visage et à la nature de vos cheveux.',
    hairstyles: [
      {
        id: 'coupe-enfant',
        name: 'Coupe enfant',
        image: '/images/services/coupe-enfant.jpg',
        description:
          'Une coupe adaptée aux enfants, réalisée avec douceur et précision.',
        prices: [
          {
            label: 'Coupe enfant',
            price: 15,
            image: '/images/services/coupe-enfant.jpg',
          },
        ],
      },
      {
        id: 'coupe-pointes',
        name: 'Coupe de pointes',
        image: '/images/services/coupe-pointes.jpg',
        description:
          'Une coupe légère pour retirer les pointes abîmées et rafraîchir la chevelure.',
        prices: [
          {
            label: 'Coupe de pointes',
            price: 15,
            image: '/images/services/coupe-pointes.jpg',
          },
        ],
      },
      {
        id: 'coupe-simple',
        name: 'Coupe simple Homme / Femme',
        image: '/images/services/coupe-simple.jpg',
        description:
          'Une coupe simple adaptée aux hommes et aux femmes.',
        prices: [
          {
            label: 'Coupe simple Homme / Femme',
            price: 20,
            image: '/images/services/coupe-simple.jpg',
          },
        ],
      },
      {
        id: 'coupe-transformation',
        name: 'Coupe transformation',
        image: '/images/services/coupe-transformation.jpg',
        description:
          'Une transformation complète pour changer de style et restructurer votre coupe.',
        prices: [
          {
            label: 'Coupe transformation',
            price: 40,
            image:
              '/images/services/coupe-transformation.jpg',
          },
        ],
      },
    ],
  },

  {
    id: 'afro',
    name: 'Coiffures afro',
    description:
      'Tresses, poses et coiffures protectrices adaptées à vos envies.',
    hairstyles: [
      {
        id: 'retrait-tissage',
        name: 'Retrait de tissage',
        image: '/images/services/retrait-tissage.jpg',
        description:
          'Retrait soigneux de votre tissage afin de protéger vos cheveux naturels.',
        prices: [
          {
            label: 'Retrait de tissage',
            price: 15,
            image: '/images/services/retrait-tissage.jpg',
          },
        ],
      },
      {
        id: 'retrait-tresses',
        name: 'Retrait de tresses',
        image: '/images/services/retrait-tresses.jpg',
        description:
          'Retrait délicat de vos tresses pour limiter la casse et les nœuds.',
        prices: [
          {
            label: 'Retrait de tresses',
            price: 20,
            image: '/images/services/retrait-tresses.jpg',
          },
        ],
      },
      {
        id: 'nattes-perruque',
        name: 'Nattes pour perruque',
        image: '/images/services/nattes-perruque.jpg',
        description:
          'Des nattes plates et régulières pour une pose de perruque confortable.',
        prices: [
          {
            label: 'Nattes pour perruque',
            price: 40,
            image: '/images/services/nattes-perruque.jpg',
          },
        ],
      },
      {
        id: 'extension-tissage',
        name: 'Extension – Tissage',
        image: '/images/services/extension-tissage.jpg',
        description:
          'Une pose de tissage personnalisée selon la longueur et le rendu souhaités.',
        prices: [
          {
            label: 'Extension – Tissage',
            price: 50,
            pricePrefix: 'À partir de',
            image: '/images/services/extension-tissage.jpg',
          },
        ],
      },
      {
        id: 'curly',
        name: 'Curly',
        image: '/images/services/curly.jpg',
        description:
          'Une coiffure bouclée et volumineuse pour un résultat naturel et élégant.',
        prices: [
          {
            label: 'Curly',
            price: 90,
            pricePrefix: 'À partir de',
            image: '/images/services/curly.jpg',
          },
        ],
      },
      {
        id: 'boxer-braids',
        name: 'Boxer Braids',
        image: '/images/services/boxer-braids.jpg',
        description:
          'Des tresses collées structurées pour un résultat moderne et soigné.',
        prices: [
          {
            label: 'Boxer Braids',
            price: 35,
            pricePrefix: 'À partir de',
            image: '/images/services/boxer-braids.jpg',
          },
        ],
      },
      {
        id: 'knotless-braids',
        name: 'Knotless Braids',
        image: '/images/services/knotless-carre.jpg',
        description:
          'Des tresses légères réalisées sans nœud à la racine pour plus de confort.',
        prices: [
          {
            label: 'Carré',
            price: 50,
            image: '/images/services/knotless-carre.jpg',
          },
          {
            label: 'Mi-dos',
            price: 60,
            image: '/images/services/knotless-mi-dos.jpg',
          },
          {
            label: 'Bas du dos',
            price: 70,
            image: '/images/services/knotless-bas-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 75,
            image: '/images/services/knotless-fesses.jpg',
          },
        ],
        supplements: [
          {
            label: 'Longueur sous les fesses',
            price: 10,
          },
          {
            label: 'Tresses fines',
            price: 10,
          },
        ],
      },
      {
        id: 'vanille',
        name: 'Vanille',
        image: '/images/services/vanille.jpg',
        description:
          'Des twists souples et élégants, adaptés à différentes longueurs.',
        prices: [
          {
            label: 'Vanille',
            price: 50,
            pricePrefix: 'À partir de',
            image: '/images/services/vanille.jpg',
          },
        ],
      },
      {
        id: 'nattes-collees',
        name: 'Nattes collées',
        image: '/images/services/nattes-collees.jpg',
        description:
          'Des nattes collées réalisées selon le modèle et la finition souhaités.',
        prices: [
          {
            label: 'Nattes collées',
            price: 50,
            pricePrefix: 'À partir de',
            image: '/images/services/nattes-collees.jpg',
          },
        ],
      },
      {
        id: 'crochet-braids',
        name: 'Crochet Braids',
        image: '/images/services/crochet-braids.jpg',
        description:
          'Une coiffure protectrice légère avec des mèches fixées au crochet.',
        prices: [
          {
            label: 'Crochet Braids',
            price: 75,
            pricePrefix: 'À partir de',
            image: '/images/services/crochet-braids.jpg',
          },
        ],
      },
      {
        id: 'pique-lache',
        name: 'Piqué-Lâché',
        image: '/images/services/pique-lache.jpg',
        description:
          'Une coiffure élégante combinant des mèches attachées et laissées libres.',
        prices: [
          {
            label: 'Piqué-Lâché',
            price: 90,
            pricePrefix: 'À partir de',
            image: '/images/services/pique-lache.jpg',
          },
        ],
      },
      {
        id: 'boho-braids',
        name: 'Boho Braids',
        image: '/images/services/boho-carre.jpg',
        description:
          'Des tresses bohèmes agrémentées de mèches bouclées pour un résultat naturel.',
        prices: [
          {
            label: 'Carré',
            price: 55,
            image: '/images/services/boho-carre.jpg',
          },
          {
            label: 'Mi-dos',
            price: 65,
            image: '/images/services/boho-mi-dos.jpg',
          },
          {
            label: 'Bas du dos',
            price: 75,
            image: '/images/services/boho-bas-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 80,
            image: '/images/services/boho-fesses.jpg',
          },
        ],
        supplements: [
          {
            label: 'Longueur sous les fesses',
            price: 10,
          },
          {
            label: 'Tresses fines',
            price: 10,
          },
        ],
      },
      {
        id: 'ponytail-demi-tete',
        name: 'Ponytail & Demi-tête',
        image: '/images/services/ponytail-simple.jpg',
        description:
          'Sélectionnez le modèle souhaité pour afficher sa photo, son tarif et les éléments à prévoir.',
        prices: [
          {
            label: 'Ponytail simple',
            price: 40,
            image: '/images/services/ponytail-simple.jpg',
            details: [
              'Sans aucune raie.',
              'Il faudra vous munir de 2 paquets de tissage.',
              'Tissage naturel ou semi-naturel.',
            ],
          },
          {
            label: 'Demi-tête classique / Quick Weave',
            price: 50,
            image:
              '/images/services/demi-tete-classique.jpg',
            details: [
              'Il faudra vous munir de 3 paquets de tissage.',
              'Tissage naturel ou semi-naturel.',
            ],
          },
          {
            label: 'Demi-tête avec frange',
            price: 55,
            image: '/images/services/demi-tete-frange.jpg',
            details: [
              'Il faudra vous munir de 3 paquets de tissage.',
              'Tissage naturel ou semi-naturel.',
            ],
          },
        ],
      },
    ],
  },

  {
    id: 'soins',
    name: 'Soins',
    description:
      'Des soins adaptés pour hydrater, renforcer et embellir vos cheveux.',
    hairstyles: [
      {
        id: 'shampoing',
        name: 'Shampoing',
        image: '/images/services/shampoing.jpg',
        description:
          'Un shampoing adapté à la nature de vos cheveux et de votre cuir chevelu.',
        prices: [
          {
            label: 'Shampoing',
            price: 15,
            image: '/images/services/shampoing.jpg',
          },
        ],
      },
      {
        id: 'shampoing-brushing',
        name: 'Shampoing-Brushing',
        image: '/images/services/shampoing-brushing.jpg',
        description:
          'Un shampoing suivi d’un brushing pour des cheveux propres et souples.',
        prices: [
          {
            label: 'Shampoing-Brushing',
            price: 40,
            pricePrefix: 'À partir de',
            image:
              '/images/services/shampoing-brushing.jpg',
          },
        ],
      },
      {
        id: 'silkpress',
        name: 'SilkPress',
        image: '/images/services/silkpress.jpg',
        description:
          'Un lissage temporaire permettant d’obtenir un résultat soyeux sans défrisage.',
        prices: [
          {
            label: 'SilkPress',
            price: 50,
            pricePrefix: 'À partir de',
            image: '/images/services/silkpress.jpg',
          },
        ],
      },
      {
        id: 'soin-keratine',
        name: 'Soin capillaire à la kératine',
        image: '/images/services/soin-keratine.jpg',
        description:
          'Un soin réparateur conçu pour renforcer et lisser la fibre capillaire.',
        prices: [
          {
            label: 'Soin capillaire à la kératine',
            price: 60,
            pricePrefix: 'À partir de',
            image: '/images/services/soin-keratine.jpg',
          },
        ],
      },
      {
        id: 'botox-capillaire',
        name: 'Botox capillaire',
        image: '/images/services/botox-capillaire.jpg',
        description:
          'Un soin profond destiné à nourrir, réparer et redonner de la brillance aux cheveux.',
        prices: [
          {
            label: 'Botox capillaire',
            price: 100,
            pricePrefix: 'À partir de',
            image: '/images/services/botox-capillaire.jpg',
          },
        ],
      },
      {
        id: 'lissage-bresilien',
        name: 'Lissage brésilien',
        image: '/images/services/lissage-bresilien.jpg',
        description:
          'Un soin lissant à la kératine pour réduire les frisottis et faciliter le coiffage.',
        prices: [
          {
            label: 'Lissage brésilien',
            price: 130,
            pricePrefix: 'À partir de',
            image:
              '/images/services/lissage-bresilien.jpg',
          },
        ],
      },
      {
        id: 'lissage-tanin',
        name: 'Lissage au tanin',
        image: '/images/services/lissage-tanin.jpg',
        description:
          'Un lissage à base de tanins pour discipliner les cheveux tout en conservant leur mouvement.',
        prices: [
          {
            label: 'Lissage au tanin',
            price: 150,
            pricePrefix: 'À partir de',
            image: '/images/services/lissage-tanin.jpg',
          },
        ],
      },
      {
        id: 'texture-release',
        name: 'Texture Release',
        image: '/images/services/texture-release.jpg',
        description:
          'Un traitement permettant d’assouplir les cheveux et de faciliter leur entretien.',
        prices: [
          {
            label: 'Texture Release',
            price: 150,
            pricePrefix: 'À partir de',
            image: '/images/services/texture-release.jpg',
          },
        ],
      },
    ],
  },
];