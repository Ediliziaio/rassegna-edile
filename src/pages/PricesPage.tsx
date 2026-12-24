import { type ReactNode, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { priceRows } from "@/data/prices.generated";
import { categories, SITE } from "@/data/categories";
import Breadcrumbs from "@/components/Breadcrumbs";
import AdSlot from "@/components/AdSlot";
import { Righe } from "@/components/Listino";
import { articleUrl } from "@/data/articles";
import { type TabellaPrezzi, tabellePrezzi } from "@/data/listino";
import type { Category } from "@/data/types";
import { useSeo, breadcrumbJsonLd } from "@/lib/seo";

function Gruppo({ cat, tabelle, children }: { cat: Category; tabelle: TabellaPrezzi[]; children?: ReactNode }) {
  return (
    <section id={`p-${cat.slug}`} className="anchor-target">
      <h2 className="capo">
        <Link to={`/${cat.slug}/`}>{cat.name}</Link>
      </h2>
      <div className="osservatorio-tabelle">
        {tabelle.map((t) => (
          <div key={t.articolo.slug + t.contesto + t.colonna} className="osservatorio-tabella">
            <h3>
              <Link to={articleUrl(t.articolo)}>{t.articolo.title}</Link>
            </h3>
            <p className="costi-colonna">{t.colonna}</p>
            <Righe righe={t.righe} />
          </div>
        ))}
        {children}
      </div>
    </section>
  );
}

export default function PricesPage() {
  const [query, setQuery] = useState("");
  const [filtroCat, setFiltroCat] = useState("");

  const fonti = new Set(priceRows.map((r) => r.fonteSlug)).size;

  /* Filtro solo client-side: il render iniziale — e quindi l'HTML
     prerenderizzato consegnato ai crawler — contiene sempre tutte le voci. */
  const norm = (s: string) =>
    s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  const tabelle = useMemo(() => {
    const q = norm(query.trim());
    return tabellePrezzi((r) => {
      if (filtroCat && r.categoria !== filtroCat) return false;
      if (!q) return true;
      return (
        norm(r.voce).includes(q) ||
        norm(r.contesto).includes(q) ||
        norm(r.colonna).includes(q) ||
        norm(r.fonteTitolo).includes(q)
      );
    });
  }, [query, filtroCat]);

  const byCat = categories
    .map((c) => {
      const sue = tabelle.filter((t) => t.articolo.category === c.slug);
      return { cat: c, tabelle: sue, quante: sue.reduce((n, t) => n + t.righe.length, 0) };
    })
    .filter((g) => g.quante > 0);
  const visibili = byCat.reduce((n, g) => n + g.quante, 0);

  const filtroAttivo = query.trim() !== "" || filtroCat !== "";

  useSeo({
    title: "Osservatorio prezzi edilizia 2026: costi a confronto",
    description: `Quanto costano ${priceRows.length} lavorazioni e materiali edili: range di prezzo per ristrutturazioni, impianti, isolamento e serramenti, con la fonte di ogni dato.`,
    canonical: "/prezzi/",
    image: `${SITE.url}/og-cover.png`,
    jsonLd: [
      breadcrumbJsonLd([
        { name: "Home", path: "/" },
        { name: "Osservatorio prezzi", path: "/prezzi/" },
      ]),
      {
        "@context": "https://schema.org",
        "@type": "Dataset",
        name: "Osservatorio prezzi dell'edilizia — Rassegna Edile",
        description:
          "Raccolta strutturata di intervalli di prezzo per lavorazioni, materiali e impianti edili in Italia, con indicazione della fonte redazionale di ciascuna voce.",
        url: `${SITE.url}/prezzi/`,
        inLanguage: "it-IT",
        keywords: ["prezzi edilizia", "costi ristrutturazione", "prezzario"],
        creator: { "@id": SITE.url + "/#organization" },
        isAccessibleForFree: true,
        variableMeasured: [...new Set(priceRows.map((r) => r.unita))].map((u) => ({
          "@type": "PropertyValue",
          name: `Prezzo (${u})`,
          unitText: u,
        })),
      },
    ],
  });

  return (
    <div className="foglio osservatorio">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Osservatorio prezzi" }]} />

      <header className="sezione-testa">
        <div>
          <h1>Osservatorio prezzi dell'edilizia</h1>
          <p className="sommario">
            {priceRows.length} voci di costo estratte dalle nostre guide e messe a
            confronto in un unico prospetto: lavorazioni, materiali e impianti con
            il relativo intervallo di prezzo e il rimando all'articolo che lo
            documenta.
          </p>
        </div>

        <section aria-labelledby="metodo" className="metodo">
          <h2 id="metodo" className="sr-only">
            Metodo
          </h2>
          <p>
            I valori riportati sono <strong>riferimenti di mercato</strong>,
            non preventivi. Servono a capire l'ordine di grandezza di una spesa
            e a riconoscere un'offerta fuori scala, non a sostituire un computo
            metrico: il prezzo effettivo dipende da stato dell'immobile,
            accessibilità del cantiere, area geografica e livello di finitura.
          </p>
          <p>
            Ogni riga conserva il collegamento all'articolo da cui proviene, con
            il contesto tecnico che ne spiega le variabili. Le voci raccolte qui
            derivano da {fonti} guide della redazione: è un prospetto ricavato
            dai nostri contenuti, aggiornato quando gli articoli di origine
            vengono rivisti.
          </p>
        </section>
      </header>

      <section className="filtri" aria-label="Filtra le voci">
        <label>
          <span>Cerca una voce di costo</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Es. cappotto, fotovoltaico, bagno, infissi…"
          />
        </label>
        <label>
          <span>Categoria</span>
          <select value={filtroCat} onChange={(e) => setFiltroCat(e.target.value)}>
            <option value="">Tutte le categorie</option>
            {categories
              .filter((c) => priceRows.some((r) => r.categoria === c.slug))
              .map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
          </select>
        </label>
        <p aria-live="polite">
          {filtroAttivo ? (
            <>
              <strong>{visibili}</strong> {visibili === 1 ? "voce trovata" : "voci trovate"} su {priceRows.length}
              {" · "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFiltroCat("");
                }}
              >
                azzera i filtri
              </button>
            </>
          ) : (
            <>
              Tutte le <strong>{priceRows.length}</strong> voci. Digita per restringere
              il prospetto.
            </>
          )}
        </p>
      </section>

      <nav aria-label="Sezioni dell'osservatorio" className="salti">
        <ul>
          {byCat.map(({ cat, quante }) => (
            <li key={cat.slug}>
              <a href={`#p-${cat.slug}`}>
                {cat.name} <span>({quante})</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="osservatorio-corpo">
        <div>
          {filtroAttivo && visibili === 0 && (
            <p className="vuoto">
              Nessuna voce corrisponde alla ricerca. Prova con il nome della lavorazione
              o del materiale, per esempio &laquo;cappotto&raquo; o &laquo;pompa di calore&raquo;.
            </p>
          )}
          {byCat.slice(0, 2).map((g) => (
            <Gruppo key={g.cat.slug} {...g} />
          ))}
        </div>

        <aside className="sezione-lato">
          <AdSlot id="ad-prezzi-sidebar" format="halfpage" mobileFormat="rectangle" />
        </aside>
      </div>

      {/* Il resto del prospetto corre a tutta larghezza, senza colonna laterale. */}
      <div className="osservatorio-seguito">
        {byCat.slice(2).map((g, i) => (
          <Gruppo key={g.cat.slug} {...g}>
            {i === 0 && <AdSlot id="ad-prezzi-infeed" format="infeed" />}
          </Gruppo>
        ))}
        {byCat.length < 3 && <AdSlot id="ad-prezzi-infeed" format="infeed" />}
      </div>
    </div>
  );
}
