import { Fragment } from "react";
import { Link } from "react-router-dom";
import { articles, articlesByCategory, articleUrl } from "@/data/articles";
import type { Article } from "@/data/types";
import { categories, categoryBySlug, SITE } from "@/data/categories";
import { type RigaListino, articoloApertura, haFoto, listinoArticolo, listinoPrima, listinoSezione } from "@/data/listino";
import ArticleCard, { Data, EtichettaSponsor } from "@/components/ArticleCard";
import ArticleVisual from "@/components/ArticleVisual";
import AdSlot, { StrisciaPubblicitaria } from "@/components/AdSlot";
import { CapoRiga, Righe } from "@/components/Listino";
import { useSeo, breadcrumbJsonLd } from "@/lib/seo";

const CONSEGNA = "consegna-materiali-cantiere-costi-servizi";

/** Compone la prima pagina: ogni articolo compare una volta sola, per data. */
function componi() {
  const usati = new Set<string>();
  const prendi = (lista: Article[], quanti: number) => {
    const scelti = lista.filter((a) => !usati.has(a.slug)).slice(0, quanti);
    scelti.forEach((a) => usati.add(a.slug));
    return scelti;
  };
  const apertura = articoloApertura();
  if (apertura) usati.add(apertura.slug);
  // Con le cifre l'apertura è già alta; senza, la colonna prende due pezzi in più.
  const cifre = apertura ? listinoArticolo(apertura.slug).slice(0, 4) : [];
  const secondi = prendi(articles, cifre.length ? 4 : 6);
  const guide = prendi(articles.filter((a) => a.pillar), 5);
  const consegna = prendi(articles.filter((a) => a.slug === CONSEGNA), 1)[0];
  const ultime = prendi(articles, 6);
  const sezioni = categories
    .map((c) => {
      const tutti = articlesByCategory(c.slug);
      return { c, quanti: tutti.length, righe: listinoSezione(c.slug, 3), pezzi: prendi(tutti, 4) };
    })
    .filter((s) => s.quanti > 0);
  return { apertura, cifre, secondi, guide, consegna, ultime, sezioni };
}

function Apertura({ a, cifre }: { a: Article; cifre: RigaListino[] }) {
  return (
    <article className={`apertura${haFoto(a) ? "" : " senza-foto"}${cifre.length ? "" : " senza-cifre"}`}>
      <p className="data">
        <Link to={`/${a.category}/`}>{categoryBySlug(a.category)?.name}</Link>
        <Data iso={a.publishedAt} />
      </p>
      <EtichettaSponsor article={a} />
      <h2 className={`apertura-titolo${a.title.length > 72 ? " lungo" : ""}`}>
        <Link to={articleUrl(a)}>{a.title}</Link>
      </h2>
      <div className="apertura-corpo">
        {haFoto(a) && (
          <Link to={articleUrl(a)} aria-hidden="true" tabIndex={-1}>
            <ArticleVisual category={a.category} slug={a.slug} title={a.heroAlt} priority />
          </Link>
        )}
        <div>
          <p className="sommario">{a.metaDescription}</p>
          <Righe righe={cifre} collega={false} grande />
        </div>
      </div>
    </article>
  );
}

export default function HomePage() {
  const { apertura, cifre, secondi, guide, consegna, ultime, sezioni } = componi();
  const listino = listinoPrima(apertura?.slug);

  useSeo({
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    canonical: "/",
    jsonLd: [
      breadcrumbJsonLd([{ name: "Home", path: "/" }]),
      {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: SITE.name,
        description: SITE.description,
        url: SITE.url + "/",
        isPartOf: { "@id": SITE.url + "/#website" },
      },
    ],
  });

  return (
    <div className="foglio prima">
      {/* The homepage shipped without an H1: Google had no heading stating what
          this site is about, on its most important page. Visually hidden so the
          existing layout is untouched. */}
      <h1 className="sr-only">
        Rassegna Edile: mercato e prezzi dell'edilizia italiana
      </h1>

      <div className="prima-alta">
        <div className="prima-pezzi">
          {apertura && <Apertura a={apertura} cifre={cifre} />}
          <div className="secondi">
            {secondi.map((a) => (
              <ArticleCard key={a.slug} article={a} variant="titolo" sommario />
            ))}
          </div>
        </div>

        {listino.length > 0 && (
          <section className="listino" aria-labelledby="listino">
            <h2 id="listino">Il listino</h2>
            <p className="listino-nota">Cifre prese dai nostri articoli: ogni riga porta alla guida che la spiega.</p>
            {listino.map((g) => (
              <Fragment key={g.gruppo}>
                <h3>{g.gruppo}</h3>
                <Righe righe={g.righe} />
              </Fragment>
            ))}
            <p className="listino-nota">
              Riferimenti di mercato, non preventivi. <Link to="/prezzi/">Tutte le voci nell'Osservatorio prezzi</Link>
            </p>
          </section>
        )}
      </div>

      <StrisciaPubblicitaria />

      <div className="prima-ultime">
        <section aria-labelledby="ultimi">
          <h2 id="ultimi" className="capo">
            Ultime notizie
          </h2>
          {ultime.map((a) => (
            <ArticleCard key={a.slug} article={a} />
          ))}
        </section>

        <aside aria-labelledby="piu-letti">
          <h2 id="piu-letti" className="capo">
            Guide di riferimento
          </h2>
          {guide.map((a) => (
            <ArticleCard key={a.slug} article={a} variant="guida" />
          ))}
          {consegna && (
            <article className="voce-guida">
              <EtichettaSponsor article={consegna} />
              <h3 className="titolo">
                <Link to={articleUrl(consegna)}>
                  Quanto costa consegnare i materiali in cantiere? Confronta due preventivi
                </Link>
              </h3>
            </article>
          )}
          <AdSlot id="rect-home-sidebar" format="rectangle" />
        </aside>
      </div>

      <div className="colonne">
        {sezioni.map(({ c, quanti, righe, pezzi }, i) => (
          <Fragment key={c.slug}>
            <section aria-labelledby={`cat-${c.slug}`} className="blocco">
              <CapoRiga id={`cat-${c.slug}`} voce={c.name} href={`/${c.slug}/`} articoli={quanti} />
              <Righe righe={righe} />
              {pezzi.map((a) => (
                <ArticleCard key={a.slug} article={a} variant="titolo" />
              ))}
            </section>
            {i === 3 && <AdSlot id="infeed-home-1" format="infeed" />}
            {i === 7 && <AdSlot id="infeed-home-2" format="infeed" />}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
