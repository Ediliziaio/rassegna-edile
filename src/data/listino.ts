import type { Article } from "./types";
import { articles } from "./articles";
import { priceRows } from "./prices.generated";
import gruppi from "./listino-voci.json";
import copertineConTesto from "./copertine-con-testo.json";
import ritagli from "./ritagli.json";

/**
 * IL LISTINO
 *
 * Ogni riga (voce, puntini, cifra) porta una cifra scritta in un articolo.
 * Qui non si inventa, non si arrotonda e non si somma nulla:
 *
 * - voce «da tabella» (riga + colonna): la cifra è la cella dell'articolo,
 *   letta adesso, così se l'articolo cambia cambia anche il listino;
 * - voce «da testo» (cifra + frase): la frase deve comparire ancora,
 *   parola per parola, nell'articolo.
 *
 * Se la cella o la frase non ci sono più, la riga non si mostra e basta: la
 * build non fallisce. Le voci si aggiungono in listino-voci.json. Non vanno mai
 * inserite le cifre degli esempi «ipotetici» che molti articoli usano per
 * confrontare due preventivi: non sono prezzi.
 */
export interface RigaListino {
  voce: string;
  nota?: string;
  cifra: string;
  unita: string;
  articolo: Article;
}

interface VoceDichiarata {
  /** prima = pannello della prima pagina; sezione = blocco di sezione; articolo = solo nell'articolo */
  dove: string;
  voce: string;
  nota?: string;
  slug: string;
  riga?: string;
  colonna?: string;
  cifra?: string;
  unita?: string;
  frase?: string;
}

const perSlug = new Map(articles.map((a) => [a.slug, a]));

const pulisci = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();

const testi = new Map<string, string>();
function testoDi(a: Article) {
  let t = testi.get(a.slug);
  if (t === undefined) {
    t = pulisci(
      a.sections
        .flatMap((s) => [
          ...(s.paragraphs ?? []),
          ...(s.list ?? []),
          ...(s.subsections ?? []).flatMap((x) => x.paragraphs),
          ...(s.blocks ?? []).flatMap((b) =>
            b.type === "list" ? b.items : b.type === "table" ? [] : [b.text]
          ),
        ])
        .join(" ")
    );
    testi.set(a.slug, t);
  }
  return t;
}

function tabelleDi(a: Article) {
  return a.sections.flatMap((s) => [
    ...(s.table ? [{ h2: s.h2, ...s.table }] : []),
    ...(s.blocks ?? []).flatMap((b) => (b.type === "table" ? [{ h2: s.h2, headers: b.headers, rows: b.rows }] : [])),
  ]);
}

/** «95-130» → «95–130»: cambia solo il trattino tipografico, mai la cifra. */
const tratto = (s: string) => s.replace(/(\d\+?)\s*[-–]\s*(?=\d)/g, "$1–").trim();

/**
 * Divide la cella in cifra e unità. L'unità è quella scritta nella cella o,
 * se manca, quella dell'intestazione di colonna («Costo indicativo (euro/mq)»).
 */
export function leggiCella(cella: string, intestazione: string): { cifra: string; unita: string; resto: string } {
  const m = cella.trim().match(/^(\+?\d[\d.,]*\+?(?:\s*[-–]\s*\d[\d.,]*\+?)?)\s*(€|euro)?(\/[^\s,(]+(?: lineare)?)?\s*(.*)$/);
  if (!m) return { cifra: cella, unita: "", resto: "" };
  const daColonna = intestazione.match(/(?:€|euro)(\/[^\s,)]+)?/i);
  const unita = m[2] || m[3] ? `€${m[3] ?? ""}` : daColonna ? `€${daColonna[1] ?? ""}` : "";
  return { cifra: tratto(m[1]), unita, resto: m[4].replace(/^[(,]\s*|\)$/g, "").trim() };
}

function risolvi(v: VoceDichiarata): RigaListino | null {
  const articolo = perSlug.get(v.slug);
  if (!articolo) return null;
  if (v.riga && v.colonna) {
    for (const t of tabelleDi(articolo)) {
      const c = t.headers.indexOf(v.colonna);
      const cella = c > 0 ? t.rows.find((r) => r[0]?.trim() === v.riga)?.[c] : undefined;
      if (!cella || !/\d/.test(cella)) continue;
      const { cifra, unita, resto } = leggiCella(cella, v.colonna);
      if (!unita) return null;
      return { voce: v.voce, nota: v.nota ?? (resto || undefined), cifra, unita, articolo };
    }
    return null;
  }
  if (!v.cifra || !v.unita || !v.frase) return null;
  if (!v.frase.includes(v.cifra) || !testoDi(articolo).includes(pulisci(v.frase))) return null;
  return { voce: v.voce, nota: v.nota, cifra: tratto(v.cifra), unita: v.unita, articolo };
}

const righeDi = (voci: VoceDichiarata[]) => voci.map(risolvi).filter((r): r is RigaListino => r !== null);
const tutte: VoceDichiarata[] = gruppi.flatMap((g) => g.voci as VoceDichiarata[]);

/** Il pannello della prima pagina: gruppi senza righe verificate spariscono. */
export const listinoPrima = (escludi?: string) =>
  gruppi
    .map((g) => ({
      gruppo: g.gruppo,
      righe: righeDi((g.voci as VoceDichiarata[]).filter((v) => v.dove === "prima" && v.slug !== escludi)),
    }))
    .filter((g) => g.righe.length > 0);

/** Righe per il blocco di una sezione in prima pagina. */
export const listinoSezione = (categoria: string, quante: number) =>
  righeDi(tutte.filter((v) => v.dove === "sezione" && perSlug.get(v.slug)?.category === categoria)).slice(0, quante);

/** Tutte le righe dichiarate di una sezione, per la testata della pagina di sezione. */
export const listinoCategoria = (categoria: string) =>
  righeDi(tutte.filter((v) => v.dove !== "articolo" && perSlug.get(v.slug)?.category === categoria));

/** Le cifre citate nel testo di un articolo. */
export const listinoArticolo = (slug: string) => righeDi(tutte.filter((v) => v.slug === slug && v.frase));

export interface TabellaPrezzi {
  articolo: Article;
  colonna: string;
  contesto: string;
  righe: RigaListino[];
}

/**
 * Le voci dell'Osservatorio (prices.generated.ts, estratte dalle tabelle),
 * raggruppate per tabella e mostrate con la cella così come l'articolo la
 * scrive: il file generato perde «+», «€/mc» e le precisazioni tra parentesi.
 */
export function tabellePrezzi(filtro: (r: (typeof priceRows)[number]) => boolean): TabellaPrezzi[] {
  const out: TabellaPrezzi[] = [];
  for (const r of priceRows) {
    if (!filtro(r)) continue;
    const articolo = perSlug.get(r.fonteSlug);
    const tabella =
      articolo &&
      tabelleDi(articolo).find(
        (t) => t.h2 === r.contesto && t.headers.includes(r.colonna) && t.rows.some((x) => x[0]?.trim() === r.voce)
      );
    const cella = tabella?.rows.find((x) => x[0]?.trim() === r.voce)?.[tabella.headers.indexOf(r.colonna)];
    if (!articolo || !cella) continue;
    const { cifra, unita, resto } = leggiCella(cella, r.colonna);
    let g = out.find((x) => x.articolo === articolo && x.contesto === r.contesto && x.colonna === r.colonna);
    if (!g) out.push((g = { articolo, colonna: r.colonna, contesto: r.contesto, righe: [] }));
    g.righe.push({ voce: r.voce, nota: resto || undefined, cifra, unita, articolo });
  }
  return out;
}

/* ---------------------------------------------------------------- */

const senzaAccenti = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const PREZZI_E_MERCATO =
  /\b(cost[aio]|costano|prezz[oi]|tariff[ae]|listin[oi]|prezzari[oi]?|preventiv[oi]|mercato|noleggi\w*|quotazion[ei])\b/;

/** Un pezzo parla di prezzi e mercato se sta in «Costi d'impresa» o se lo dice il titolo. */
export const diPrezzi = (a: Article) =>
  a.category === "costi" || PREZZI_E_MERCATO.test(senzaAccenti(`${a.title} ${a.primaryKeyword}`));

/**
 * REGOLA DELL'APERTURA: comanda il pezzo più recente su prezzi e mercato, mai
 * un contenuto sponsorizzato. Senza pezzi così, l'ultimo articolo pubblicato.
 */
export const articoloApertura = (lista: Article[] = articles): Article | undefined =>
  lista.find((a) => !a.sponsor && diPrezzi(a)) ?? lista.find((a) => !a.sponsor) ?? lista[0];

/**
 * Copertine con un titolo disegnato dentro: in un elenco lo ripeterebbero due
 * volte. Restano nell'articolo. Un articolo nuovo parte con la foto.
 */
const conTesto = new Set<string>(copertineConTesto);
export const haFoto = (a: Article) => !conTesto.has(a.slug);

/**
 * Molte copertine con il titolo dentro hanno accanto una bella foto: tagliata in
 * verticale (3:4) sul lato libero, si vede solo quella. I lati stanno in ritagli.json.
 */
const lati = new Map<string, "destra" | "sinistra">([
  ...ritagli.destra.map((s) => [s, "destra"] as const),
  ...ritagli.sinistra.map((s) => [s, "sinistra"] as const),
]);
export const ritaglioDi = (slug: string) => lati.get(slug);
/** C'è qualcosa da mostrare in verticale: una foto, o il ritaglio di una copertina. */
export const haVerticale = (a: Article) => haFoto(a) || lati.has(a.slug);
