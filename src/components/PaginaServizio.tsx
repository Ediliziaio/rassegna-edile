import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import Breadcrumbs from "./Breadcrumbs";
import UltimiArticoli from "./UltimiArticoli";

const pagine = [
  ["Chi siamo", "/chi-siamo/"],
  ["Redazione e autori", "/redazione/"],
  ["Diventa autore", "/diventa-autore/"],
  ["Contatti", "/contatti/"],
  ["Pubblicità e Media Kit", "/pubblicita/"],
  ["Mappa del sito", "/mappa-del-sito/"],
  ["Privacy Policy", "/privacy/"],
  ["Cookie Policy", "/cookie-policy/"],
];

/** Pagine di servizio: stessa griglia dell'articolo, con le altre pagine a sinistra. */
export default function PaginaServizio({ titolo, children }: { titolo: string; children: ReactNode }) {
  return (
    <div className="foglio servizio">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: titolo }]} />
      <h1>{titolo}</h1>
      <div className="servizio-corpo">
        <nav aria-label="Pagine della testata" className="servizio-pagine">
          <ul>
            {pagine.map(([nome, href]) => (
              <li key={href}>
                <NavLink to={href}>{nome}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div>{children}</div>
        <UltimiArticoli />
      </div>
    </div>
  );
}
