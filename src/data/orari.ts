/**
 * Orari settimanali delle classi: UNICA fonte per la pagina /orari e per il chip
 * "Prossima classe" della home. Se cambiano gli orari si modifica solo questo file
 * (e, se cambiano apertura/chiusura, openingHoursSpecification nel JSON-LD della home).
 * Ogni classe dura 60 minuti. Orari in ora di Roma (Europe/Rome).
 */
export type TipoClasse = 'crossfit' | 'hyrox' | 'open';

export interface Classe {
  /** "HH:MM" */
  ora: string;
  tipo: TipoClasse;
  /** nome mostrato nella pagina /orari */
  nome: string;
}

export interface Giorno {
  /** 1 = lunedì ... 6 = sabato (come Date.getDay(), domenica = 0) */
  numero: number;
  nome: string;
  classi: Classe[];
}

const cf = (ora: string): Classe => ({ ora, tipo: 'crossfit', nome: 'CrossFit' });
const hx = (ora: string, nome = 'HYROX / Functional'): Classe => ({ ora, tipo: 'hyrox', nome });
const og = (ora: string): Classe => ({ ora, tipo: 'open', nome: 'Open Gym' });

export const SETTIMANA: Giorno[] = [
  { numero: 1, nome: 'Lunedì', classi: [cf('09:00'), cf('12:45'), cf('17:30'), cf('18:30'), cf('19:30')] },
  { numero: 2, nome: 'Martedì', classi: [hx('07:15'), hx('09:00'), og('10:00'), hx('12:45'), hx('17:30'), hx('18:30'), hx('19:30')] },
  { numero: 3, nome: 'Mercoledì', classi: [cf('09:00'), cf('12:45'), cf('17:30'), cf('18:30'), cf('19:30')] },
  { numero: 4, nome: 'Giovedì', classi: [hx('07:15'), hx('09:00'), og('10:00'), hx('12:45'), hx('17:30'), hx('18:30'), hx('19:30')] },
  { numero: 5, nome: 'Venerdì', classi: [cf('09:00'), cf('12:45'), cf('17:30'), cf('18:30'), cf('19:30')] },
  { numero: 6, nome: 'Sabato', classi: [og('10:00'), og('11:00'), hx('12:00', 'HYROX')] },
];

/** Etichetta breve per il chip della home (l'Open Gym non è una classe guidata: escluso). */
export const ETICHETTA_BREVE: Record<TipoClasse, string | null> = {
  crossfit: 'CrossFit',
  hyrox: 'HYROX',
  open: null,
};

/**
 * Dati compatti per lo script della home: { "1": [["09:00","CrossFit"], ...], ... }
 * Solo le classi guidate (niente Open Gym).
 */
export function orariPerChip(solo?: TipoClasse): Record<string, [string, string][]> {
  const out: Record<string, [string, string][]> = {};
  for (const g of SETTIMANA) {
    out[g.numero] = g.classi
      .filter((c) => ETICHETTA_BREVE[c.tipo] && (!solo || c.tipo === solo))
      .map((c) => [c.ora, ETICHETTA_BREVE[c.tipo] as string]);
  }
  return out;
}
