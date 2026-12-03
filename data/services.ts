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
  details?: string;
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
    id: 'braids',
    name: 'Braids & Tresses',
    description:
      'Découvrez nos coiffures protectrices réalisées avec précision.',
    hairstyles: [
      {
        id: 'knotless',
        name: 'Knotless',
        image: '/images/knotless-carre.jpg',
        description:
          'Des tresses légères réalisées sans nœud à la racine pour un résultat naturel et confortable.',
        prices: [
          {
            label: 'Carré',
            price: 50,
            image: '/images/knotless-carre.jpg',
          },
          {
            label: 'Mi-dos',
            price: 60,
            image: '/images/knotless-mi-dos.jpg',
          },
          {
            label: 'Bas du dos',
            price: 70,
            image: '/images/knotless-bas-du-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 75,
            image: '/images/knotless-fesses.jpg',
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
  {
    label: 'Mèches incluses',
    price: 10,
    details: 'Xpression 1B · 3 pcs',
  },
],
      },

      {
        id: 'boho-braid',
        name: 'Boho Braid',
        image: '/images/boho-braid-carre-new.jpg',
        description:
          'Des tresses bohèmes agrémentées de mèches bouclées pour un rendu souple et naturel.',
        prices: [
          {
            label: 'Carré',
            price: 55,
            image: '/images/boho-braid-carre-new.jpg',
            
          },
          {
            label: 'Mi-dos',
            price: 65,
            image: '/images/boho-braid-mi-dos.jpg',
          },
          {
            label: 'Bas du dos',
            price: 75,
            image: '/images/boho-braid-bas-du-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 80,
            image: '/images/boho-braid-fesses.jpg',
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
        id: 'boho-twist',
        name: 'Boho Twist',
        image: '/images/boho-twist-carre.jpg',
        description:
          'Des twists bohèmes souples avec des mèches bouclées pour un résultat élégant et naturel.',
        prices: [
          {
            label: 'Carré',
            price: 55,
            image: '/images/boho-twist-carre.jpg',
          },
          {
            label: 'Mi-dos',
            price: 65,
            image: '/images/boho-twist-mi-dos.jpg',
          },
          {
            label: 'Bas du dos',
            price: 75,
            image: '/images/boho-twist-bas-du-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 80,
            image: '/images/boho-twist-fesses.jpg',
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
        id: 'passion-twist',
        name: 'Passion Twist',
        image: '/images/passion-twist-mi-dos.jpg',
        description:
          'Des twists souples et volumineux pour une coiffure protectrice moderne.',
        prices: [
          {
            label: 'Mi-dos',
            price: 50,
            image: '/images/passion-twist-mi-dos.jpg',
          },
          {
            label: 'Bas du dos',
            price: 60,
            image: '/images/passion-twist-bas-du-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 70,
            image: '/images/passion-twist-fesses.jpg',
          },
        ],
        supplements: [
  {
    label: 'Mèches incluses',
    price: 10,
    details: 'Xpression 1B · 3 pcs',
  },
],
      },

      {
        id: 'fulani-braid',
        name: 'Fulani Braid',
        image: '/images/fulani-braid-carre.jpg',
        description:
          'Une coiffure composée de nattes collées et de tresses libres inspirée du style Fulani.',
        prices: [
          {
            label: 'Carré',
            price: 55,
            image: '/images/fulani-braid-carre.jpg',
          },
          {
            label: 'Mi-dos',
            price: 65,
            image: '/images/fulani-braid-mi-dos.jpg',
          },
          {
            label: 'Bas du dos',
            price: 75,
            image: '/images/fulani-braid-bas-du-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 80,
            image: '/images/fulani-braid-fesses.jpg',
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
  {
    label: 'Mèches incluses',
    price: 10,
    details: 'Xpression 1B · 3 pcs',
  },
],
      },

      {
        id: 'fulani-twist',
        name: 'Fulani Twist',
        image: '/images/fulani-twist-carre.jpg',
        description:
          'Une combinaison de nattes collées et de twists pour un résultat original et raffiné.',
        prices: [
          {
            label: 'Carré',
            price: 55,
            image: '/images/fulani-twist-carre.jpg',
          },
          {
            label: 'Mi-dos',
            price: 65,
            image: '/images/fulani-twist-mi-dos.jpg',
          },
          {
            label: 'Bas du dos',
            price: 75,
            image: '/images/fulani-twist-bas-du-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 80,
            image: '/images/fulani-twist-fesses.jpg',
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
  {
    label: 'Mèches incluses',
    price: 10,
    details: 'Xpression 1B · 3 pcs',
  },
],
      },

      {
        id: 'french-curl',
        name: 'French Curl',
        image: '/images/french-curl-carre-new.jpg',
        description:
          'Des tresses terminées par des boucles pour un rendu élégant et féminin.',
        prices: [
          {
            label: 'Carré',
            price: 50,
            image: '/images/french-curl-carre-new.jpg',
          },
          {
            label: 'Mi-dos',
            price: 60,
            image: '/images/french-curls-midos-new.jpg',
          },
          {
            label: 'Bas du dos',
            price: 65,
            image: '/images/french-curl-bas-du-dos.jpg',
          },
          {
            label: 'Fesses',
            price: 70,
            image: '/images/french-curl-fesses.jpg',
          },
        ],
        supplements: [
          {
            label: 'Tresses fines',
            price: 10,
          },
   
        ],
      },

      {
        id: 'nattes-collees',
        name: 'Nattes collées',
        image: '/images/nattes-collees.jpg',
        description:
          'Des nattes collées réalisées avec précision selon le modèle souhaité.',
        prices: [
          {
            label: 'Nattes collées',
            price: 45,
            image: '/images/nattes-collees.jpg',
          },
        ],
        supplements: [
  {
    label: 'Mèches incluses',
    price: 10,
    details: 'Xpression 1B · 3 pcs',
  },
],
      },

      {
        id: 'soft-locks',
        name: 'Soft Locks',
        image: '/images/soft-locks-new.jpg',
        description:
          'Des locks souples et légères pour une coiffure protectrice naturelle.',
        prices: [
          {
            label: 'Pose de Soft Locks',
            price: 60,
            image: '/images/soft-locks-new.jpg',
            
          },
          {
            label: 'Retouche Soft Locks',
            price: 30,
            image: '/images/retouche-soft-locks.jpg',
          },
        ],
      },

      {
        id: 'coiffure-sans-meche',
        name: 'Coiffure sans mèche',
        image: '/images/coiffure-sans-meche.jpg',
        description:
          'Une coiffure réalisée uniquement avec vos cheveux naturels, sans ajout de mèches.',
        prices: [
          {
            label: 'Coiffure sans mèche',
            price: 40,
            image: '/images/coiffure-sans-meche.jpg',
          },
        ],
      },

      {
        id: 'ponytail',
        name: 'PONYTAIL',
        image: '/images/ponytail-simple.jpg',
        description:
          'Choisissez entre le Ponytail simple et les différentes options Demi-tête / Quick Weave.',
        prices: [
          {
            label: 'Ponytail simple',
            price: 40,
            image: '/images/ponytail-simple.jpg',
            details: [
              'Sans aucune raie.',
              'Il faudra vous munir de 2 paquets de tissage.',
              'Tissage naturel ou semi-naturel.',
            ],
          },
          {
            label: 'Demi-tête / Quick Weave classique',
            price: 50,
            image: '/images/demi-tete-classique.jpg',
            details: [
              'Il faudra vous munir de 3 paquets de tissage.',
              'Tissage naturel ou semi-naturel.',
            ],
          },
          {
            label: 'Demi-tête / Quick Weave avec frange',
            price: 55,
            image: '/images/demi-tete-frange.jpg',
            details: [
              'Il faudra vous munir de 3 paquets de tissage.',
              'Tissage naturel ou semi-naturel.',
            ],
          },
        ],
      },
    ],
  },
];