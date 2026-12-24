import { Link } from "react-router-dom";
import { articlesByCategory } from "@/data/articles";
import { categories } from "@/data/categories";
import { Riga } from "./Listino";
import UltimiArticoli from "./UltimiArticoli";

/** Ricerca vuota e 404: le sezioni come righe di listino, accanto agli ultimi articoli. */
export default function ElencoSezioni() {
  return (
    <div className="elenco-sezioni">
      <nav aria-label="Sezioni della testata">
        <h2 className="capo">Le sezioni</h2>
        <ul className="righe">
          {categories.map((c) => {
            const n = articlesByCategory(c.slug).length;
            return (
              <li key={c.slug}>
                <Link to={`/${c.slug}/`}>
                  <Riga voce={c.name} destra={n === 1 ? "1 articolo" : `${n} articoli`} />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <UltimiArticoli />
    </div>
  );
}
