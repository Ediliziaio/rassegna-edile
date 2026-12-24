import { Fragment } from "react";
import { Link } from "react-router-dom";
import { articles, articlesByCategory, articleUrl } from "@/data/articles";
import type { Article } from "@/data/types";
import { categories, categoryBySlug, SITE } from "@/data/categories";
import {
  type RigaListino,
  articoloApertura,
  haFoto,
  haVerticale,
  listinoArticolo,
  listinoPrima,
  listinoSezione,
} from "@/data/listino";
import ArticleCard, { Data, EtichettaSponsor, Forte, FotoArticolo } from "@/components/ArticleCard";
import AdSlot, { StrisciaPubblicitaria } from "@/components/AdSlot";
import { CapoRiga, Cartellini, Righe, Vetrina } from "@/components/Listino";
import { useSeo, breadcrumbJsonLd } from "@/lib/seo";

const CONSEGNA = "consegna-materiali-cantiere-costi-servizi";
const SCAFFALE = "costi";

/**
 * Le sezioni dopo le notizie, riga per riga. «largo» prende tutta la pagina con la
 * foto di sezione, «mezzo» apre con una foto in verticale, «quarto» è una colonna.
 */
const PIANTA: { slug: string; forma: "largo" | "mezzo" | "quarto" }[][] = [
  [{ slug: "ristrutturazioni", forma: "largo" }],
  [
    { slug: "serramenti-infissi", forma: "mezzo" },
    { slug: "materiali-costruzione", forma: "mezzo" },
  ],
  [{ slug: "efficienza-energetica", forma: "largo" }],
  [
    { slug: "impianti", forma: "quarto" },
    { slug: "incentivi-bonus", forma: "quarto" },
    { slug: "tecnologie-innovazione", forma: "quarto" },
    { slug: "normative", forma: "quarto" },
  ],
];
const QUANTI = { largo: 5, mezzo: 5, quarto: 3 };
const MEDI = { largo: 2, mezzo: 0, quarto: 0 };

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
  // Con i cartellini l'apertura è già alta; senza, la colonna prende due pezzi in più.
  const cifre = apertura ? listinoArticolo(apertura.slug).slice(0, 4) : [];
  const secondi = prendi(articles, cifre.length ? 2 : 4);
  const guide = prendi(articles.filter((a) => a.pillar), 3);
  const consegna = prendi(articles.filter((a) => a.slug === CONSEGNA), 1)[0];
  const ultime = prendi(articles, 5);
  const scaffale = prendi(articlesByCategory(SCAFFALE).filter((a) => haFoto(a) && !a.sponsor), 8);
  const note = new Set(PIANTA.flat().map((s) => s.slug));
  // Una sezione nuova, non ancora in pianta, si aggiunge in fondo da sola.
  const nuove = categories.filter((c) => c.slug !== SCAFFALE && !note.has(c.slug));
  const pianta = nuove.length ? [...PIANTA, nuove.map((c) => ({ slug: c.slug, forma: "mezzo" as const }))] : PIANTA;
  const righe = pianta.map((riga) =>
    riga
      .map(({ slug, forma }) => {
        const tutti = articlesByCategory(slug);
        // Apre il pezzo più recente non sponsorizzato, con la sua foto se deve mostrarla.
        const liberi = tutti.filter((a) => !a.sponsor && !usati.has(a.slug));
        const forte = (forma === "mezzo" ? liberi.find(haVerticale) : undefined) ?? liberi[0];
        if (forte) usati.add(forte.slug);
        const medi = prendi(liberi.filter(haVerticale), MEDI[forma]);
        const altri = [...medi, ...prendi(tutti, QUANTI[forma] - 1 - medi.length)];
        return {
          slug,
          forma,
          quanti: tutti.length,
          cifre: listinoSezione(slug, forma === "largo" ? 3 : 2),
          forte,
          medi,
          brevi: altri.filter((a) => !medi.includes(a)),
        };
      })
      .filter((s) => s.quanti > 0)
  );
  return { apertura, cifre, secondi, guide, consegna, ultime, scaffale, righe };
}

type Sezione = ReturnType<typeof componi>["righe"][number][number];

function Apertura({ a, cifre }: { a: Article; cifre: RigaListino[] }) {
  return (
    <article className="apertura">
      <p className="data">
        <Link to={`/${a.category}/`}>{categoryBySlug(a.category)?.name}</Link>
        <Data iso={a.publishedAt} />
      </p>
      <EtichettaSponsor article={a} />
      <h2 className={`apertura-titolo${a.title.length > 72 ? " lungo" : ""}`}>
        <Link to={articleUrl(a)}>{a.title}</Link>
      </h2>
      {haFoto(a) && <FotoArticolo article={a} verticale={false} priority />}
      <Cartellini righe={cifre} />
      <p className="sommario">{a.metaDescription}</p>
    </article>
  );
}

function Reparto({ s }: { s: Sezione }) {
  const nome = categoryBySlug(s.slug)?.name ?? "";
  const seguono = (
    <div className="seguono">
      {s.medi.map((a) => (
        <ArticleCard key={a.slug} article={a} variant="medio" />
      ))}
      {s.brevi.map((a) => (
        <ArticleCard key={a.slug} article={a} variant="titolo" />
      ))}
    </div>
  );
  return (
    <section aria-labelledby={`cat-${s.slug}`} className={`reparto ${s.forma}`}>
      <CapoRiga id={`cat-${s.slug}`} voce={nome} href={`/${s.slug}/`} articoli={s.quanti} />
      {s.forma === "mezzo" ? (
        <>
          {s.forte && (
            <div className="reparto-forte">
              {haVerticale(s.forte) && <FotoArticolo article={s.forte} />}
              <Forte a={s.forte}>
                <Righe righe={s.cifre} className="cartello" />
              </Forte>
            </div>
          )}
          {seguono}
        </>
      ) : (
        <div className="reparto-corpo">
          <Vetrina slug={s.slug} righe={s.cifre} collega />
          <div>
            {s.forte && <Forte a={s.forte} />}
            {seguono}
          </div>
        </div>
      )}
    </section>
  );
}

export default function HomePage() {
  const { apertura, cifre, secondi, guide, consegna, ultime, scaffale, righe } = componi();
  const listino = listinoPrima(apertura?.slug);
  const prima = ultime.find((a) => !a.sponsor && haFoto(a));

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
              <ArticleCard key={a.slug} article={a} variant="medio" sommario />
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
              Sono riferimenti, non preventivi. <Link to="/prezzi/">Tutte le voci nell'Osservatorio prezzi</Link>
            </p>
          </section>
        )}
      </div>

      <StrisciaPubblicitaria />

      <section aria-labelledby="ultimi" className="prima-ultime">
        <h2 id="ultimi" className="capo">
          Ultime notizie
        </h2>
        {prima && (
          <div className="ultime-forte">
            <FotoArticolo article={prima} verticale={false} />
            <Forte a={prima} />
          </div>
        )}
        <div>
          {ultime
            .filter((a) => a !== prima)
            .map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
        </div>
      </section>

      {scaffale.length > 0 && (
        <section aria-labelledby={`cat-${SCAFFALE}`} className="scaffale">
          <CapoRiga
            id={`cat-${SCAFFALE}`}
            voce={categoryBySlug(SCAFFALE)?.name ?? ""}
            href={`/${SCAFFALE}/`}
            articoli={articlesByCategory(SCAFFALE).length}
          />
          <div className="ripiani">
            {scaffale.map((a) => (
              <ArticleCard key={a.slug} article={a} variant="scaffale" />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="piu-letti" className="guide">
        <h2 id="piu-letti" className="capo">
          Guide di riferimento
        </h2>
        {guide.map((a) => (
          <ArticleCard key={a.slug} article={a} variant="ritratto" sommario />
        ))}
        <div className="guide-lato">
          <AdSlot id="rect-home-sidebar" format="rectangle" />
          {consegna && (
            <article className="voce-guida">
              <EtichettaSponsor article={consegna} />
              <h3 className="titolo">
                <Link to={articleUrl(consegna)}>
                  Quanto costa consegnare i materiali in cantiere? Confronta due preventivi
                </Link>
              </h3>
              <p className="sommario">{consegna.metaDescription}</p>
            </article>
          )}
        </div>
      </section>

      {righe.map((riga, i) => (
        <Fragment key={riga.map((s) => s.slug).join()}>
          <div className={`fila fila-${riga[0]?.forma}`}>
            {riga.map((s) => (
              <Reparto key={s.slug} s={s} />
            ))}
          </div>
          {i === 2 && <AdSlot id="infeed-home-1" format="infeed" />}
          {i === righe.length - 1 && <AdSlot id="infeed-home-2" format="infeed" />}
        </Fragment>
      ))}
    </div>
  );
}
