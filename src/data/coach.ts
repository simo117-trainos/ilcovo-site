/**
 * Sezione "I tuoi coach" della home: per ora NON pubblicata.
 *
 * Per attivarla servono, per ogni coach:
 *  - una foto verticale (4:5, almeno 800x1000 px) in public/assets/img/coach/,
 *    in WebP (e AVIF se possibile), con liberatoria firmata;
 *  - le certificazioni reali (es. CrossFit Level 1/2, HYROX Coach), da scrivere in `certificazioni`;
 *  - un testo alternativo vero per la foto (`alt`).
 * Poi: compila i campi qui sotto e metti MOSTRA_COACH = true.
 * Il componente (src/components/home/HomeCoach.astro) non mostra nulla finché il flag è false
 * e, anche con il flag attivo, salta i coach senza foto.
 */
export const MOSTRA_COACH = false;

export interface Coach {
  nome: string;
  /** es. "Titolare e head coach" */
  ruolo?: string;
  /** percorso della foto, es. "/assets/img/coach/giovanna.webp" */
  foto?: string;
  alt?: string;
  certificazioni: string[];
}

export const COACH: Coach[] = [
  { nome: 'Simone Miandro', ruolo: 'Titolare', certificazioni: [] },
  { nome: 'Giovanna', certificazioni: [] },
  { nome: 'Daniele', certificazioni: [] },
  // TODO: cognome da confermare con il proprietario: Cuomo o Vacchiero.
  { nome: 'Simone', certificazioni: [] },
];
