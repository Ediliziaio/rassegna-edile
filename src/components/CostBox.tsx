import { Link } from "react-router-dom";
import { listinoArticolo, tabellePrezzi } from "@/data/listino";
import { Righe } from "./Listino";

/**
 * Le cifre documentate nell'articolo, come righe di listino.
 *
 * Attinge alle stesse voci dell'Osservatorio prezzi (o, se l'articolo non ha
 * tabelle di prezzo, alle cifre citate nel testo e verificate in listino.ts):
 * non introduce cifre nuove e non le somma. Prima mostrava anche un minimo e un
 * massimo calcolati fra voci diverse, un intervallo che l'articolo non dava.
 */
export default function CostBox({ slug }: { slug: string }) {
  const tabelle = tabellePrezzi((r) => r.fonteSlug === slug);
  const citate = tabelle.length === 0 ? listinoArticolo(slug) : [];
  if (tabelle.length === 0 && citate.length === 0) return null;

  return (
    <aside className="costi" aria-labelledby="quanto-costa" data-cost-box>
      <p id="quanto-costa" className="costi-titolo">
        Quanto costa
      </p>
      {tabelle.map((t) => (
        <div key={t.contesto + t.colonna}>
          <p className="costi-colonna">{t.colonna}</p>
          <Righe righe={t.righe} collega={false} />
        </div>
      ))}
      <Righe righe={citate} collega={false} />
      <p className="listino-nota">
        {citate.length > 0 ? "Cifre citate nell'articolo, non preventivi" : "Riferimenti di mercato, non preventivi"} ·{" "}
        <Link to="/prezzi/">tutti i prezzi nell'Osservatorio</Link>
      </p>
    </aside>
  );
}
