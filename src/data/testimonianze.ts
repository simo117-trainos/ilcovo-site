/**
 * Testimonianze video della home. Le citazioni sono estratti fedeli di quanto detto nei video
 * (trascrizione completa nella versione precedente della home).
 */
export interface Testimonianza {
  nome: string;
  video: string;
  poster: string;
  citazione: string;
}

export const TESTIMONIANZE: Testimonianza[] = [
  {
    nome: 'Eleonora',
    video: '/assets/video/testimonials/testimonianza-1.mp4',
    poster: '/assets/images/testimonials/testimonianza-1-poster.jpg',
    citazione: 'Da marzo ad oggi ho perso 15 chili. Ora mi sento decisamente meglio con me stessa.',
  },
  {
    nome: 'Simone',
    video: '/assets/video/testimonials/testimonianza-2.mp4',
    poster: '/assets/images/testimonials/testimonianza-2-poster.jpg',
    citazione: 'Quando ho iniziato ero molto “secco”, adesso ho un fisico atletico. E ho più energia anche nella vita di tutti i giorni.',
  },
  {
    nome: 'Lorella',
    video: '/assets/video/testimonials/testimonianza-3.mp4',
    poster: '/assets/images/testimonials/testimonianza-3-poster.jpg',
    citazione: 'È un anno e mezzo che mi alleno. L’allenamento è sempre diverso, ed è per questo che mi piace molto.',
  },
];
