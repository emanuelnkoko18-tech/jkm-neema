export interface Review {
  name: string;
  rating: number;
  text: string;
}

export const reviews: Review[] = [
  {
    name: 'Sarah',
    rating: 5,
    text: 'Accueil chaleureux, professionnalisme irréprochable et résultat magnifique. Je recommande sans hésiter.',
  },
  {
    name: 'Jessica',
    rating: 5,
    text: 'Très douce, très à l’écoute et un travail impeccable. Je reviendrai avec plaisir.',
  },
  {
    name: 'Mélanie',
    rating: 5,
    text: 'Une vraie passionnée. Mes cheveux n’ont jamais été aussi beaux.',
  },
];