import { Link } from "react-router-dom";
import { categories, SITE } from "@/data/categories";
import { articlesByCategory } from "@/data/articles";
import { Riga } from "./Listino";

export default function Footer() {
  return (
    <footer className="piede">
      <div className="foglio">
        <div className="piede-colonne">
          <div>
            <p className="piede-nome">Rassegna Edile</p>
            <p>{SITE.description}</p>
            <p>
              Magazine online verticale sull'edilizia. Contenuti tecnici a cura
              della redazione.
            </p>
          </div>

          <nav aria-label="Mappa del sito">
            <p className="piede-titolo">Sezioni</p>
            <ul className="righe">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link to={`/${c.slug}/`}>
                    <Riga voce={c.name} destra={<b>{articlesByCategory(c.slug).length}</b>} />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="piede-nota">A destra, gli articoli pubblicati in ogni sezione.</p>
          </nav>

          <nav aria-label="Pagine di servizio">
            <p className="piede-titolo">La testata</p>
            <ul className="piede-servizio">
              {[
                ["Osservatorio prezzi", "/prezzi/"],
                ["Chi siamo", "/chi-siamo/"],
                ["Redazione e autori", "/redazione/"],
                ["Diventa autore", "/diventa-autore/"],
                ["Contatti", "/contatti/"],
                ["Pubblicità e Media Kit", "/pubblicita/"],
                ["Mappa del sito", "/mappa-del-sito/"],
                ["Privacy Policy", "/privacy/"],
                ["Cookie Policy", "/cookie-policy/"],
              ].map(([label, href]) => (
                <li key={href}>
                  <Link to={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="piede-editore">
          <p>
            Rassegna Edile è una testata edita da <strong>Domus Group S.r.l.</strong> — Sede
            legale: Via Aurelio Saffi 29, 20123 Milano · P.IVA 13132010961 ·
            Capitale sociale 20.000,00 € i.v. · PEC domusgroupsrl@legalmail.it
          </p>
          <p>
            © {new Date().getFullYear()} Domus Group S.r.l. — Tutti i diritti
            riservati. I contenuti sono protetti da copyright e citabili con
            attribuzione e link alla fonte.
          </p>
        </div>
      </div>
    </footer>
  );
}
