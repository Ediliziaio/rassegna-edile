import SectionBlocks, { renderInline } from "@/components/SectionBlocks";
import { Link, useParams } from "react-router-dom";
import { articleByPath, articles, articlesByCategory, articleUrl, readingTime, relatedArticles } from "@/data/articles";
import type { Article } from "@/data/types";
import { haFoto, haVerticale, ritaglioDi } from "@/data/listino";
import { categoryBySlug, SITE } from "@/data/categories";
import ArticleCard, { Data, FotoArticolo } from "@/components/ArticleCard";
import ArticleVisual from "@/components/ArticleVisual";
import AdSlot from "@/components/AdSlot";
import CostBox, { haPrezzi } from "@/components/CostBox";
import Domande from "@/components/Domande";
import GooglePreferiti from "@/components/GooglePreferiti";
import Indice from "@/components/Indice";
import TabellaArticolo from "@/components/TabellaArticolo";
import Breadcrumbs from "@/components/Breadcrumbs";
import { useSeo, breadcrumbJsonLd } from "@/lib/seo";
import NotFoundPage from "./NotFoundPage";

/** Un pezzo a metà lettura e tre in fondo, diversi dai correlati e mai a pagamento. */
function daLeggere(a: Article, correlati: Article[]) {
  const pronti = [...new Set([...articlesByCategory(a.category), ...articles])].filter(
    (x) => x !== a && !x.sponsor && !correlati.includes(x) && haVerticale(x)
  );
  return { meta: pronti[0], dopo: pronti.slice(1, 4) };
}

export default function ArticlePage() {
  const { category, slug } = useParams<{ category: string; slug: string }>();
  const article = category && slug ? articleByPath(category, slug) : undefined;
  const cat = article ? categoryBySlug(article.category) : undefined;
  const related = article ? relatedArticles(article) : [];
  const url = article ? SITE.url + articleUrl(article) : "";

  useSeo({
    title: article ? article.metaTitle : "Articolo non trovato",
    description: article?.metaDescription ?? "",
    canonical: article ? articleUrl(article) : "/",
    ogType: "article",
    image: article ? `${SITE.url}/images/articles/${article.slug}.webp` : undefined,
    publishedAt: article?.publishedAt,
    updatedAt: article?.updatedAt,
    jsonLd: article
      ? [
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: cat?.name ?? "", path: `/${article.category}/` },
            { name: article.title, path: articleUrl(article) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            ...(article.sponsor ? { sponsor: { "@type": "Organization", name: article.sponsor } } : {}),
    headline: article.title,
            description: article.metaDescription,
            image: {
              "@type": "ImageObject",
              url: `${SITE.url}/images/articles/${article.slug}.webp`,
              width: 1200,
              height: 630,
              caption: article.heroAlt,
            },
            datePublished: article.publishedAt,
            dateModified: article.updatedAt,
            inLanguage: "it-IT",
            // Firma redazionale: la responsabilita e dell'organizzazione,
            // non di una persona non verificabile.
            author: { "@id": SITE.url + "/#organization" },
            publisher: { "@id": SITE.url + "/#organization" },
            isAccessibleForFree: true,
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
            articleSection: cat?.name,
            keywords: [article.primaryKeyword, ...article.tags].join(", "),
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: article.faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]
      : [],
  });

  if (!article || !cat) return <NotFoundPage />;

  const indice = [...article.sections.map((s) => ({ id: s.id, h2: s.h2 })), { id: "faq", h2: "Domande frequenti" }];
  const shareText = encodeURIComponent(article.title);
  const shareUrl = encodeURIComponent(url);

  // Foto intera, ritaglio in verticale delle copertine col titolo dentro, oppure
  // niente: una copertina di sole scritte ripeterebbe il titolo, e scende nel testo.
  const forma = haFoto(article) ? "foto" : ritaglioDi(article.slug) ? "ritaglio" : "testo";
  const prezzi = haPrezzi(article.slug);
  const { meta, dopo } = daLeggere(article, related);
  const meto = Math.max(2, Math.floor(article.sections.length / 2));
  const figura = (
    <figure>
      <ArticleVisual
        category={article.category}
        slug={article.slug}
        title={article.heroAlt}
        verticale={forma === "ritaglio"}
        priority={forma !== "testo"}
      />
      <figcaption>{article.heroAlt}</figcaption>
    </figure>
  );

  return (
    <div className="foglio">
      {/* ===== TESTA: a sinistra il titolo, a destra la merce con i suoi prezzi ===== */}
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: cat.name, path: `/${cat.slug}/` },
          { name: article.title },
        ]}
      />
      <header className={`articolo-testa con-${forma}${forma === "testo" && !prezzi ? " sola" : ""}`}>
        <div className="articolo-titolo">
          {article.sponsor && <p className="sponsor" role="note">Contenuto sponsorizzato · {article.sponsor}</p>}
          <h1 className={article.title.length > 72 ? "lungo" : undefined}>{article.title}</h1>

          <div className="firma">
            <p>
              di{" "}
              <Link to="/redazione/">{article.author}</Link>
            </p>
            <p>
              Pubblicato il <Data iso={article.publishedAt} />
              {article.updatedAt > article.publishedAt && (
                <> · Aggiornato il <Data iso={article.updatedAt} /></>
              )}{" "}
              · {readingTime(article)} min di lettura
            </p>
            {/* Condivisione leggera: solo link, nessuno script esterno */}
            <p className="condividi">
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Condividi su Facebook"
              >
                Facebook
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Condividi su X"
              >
                X
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Condividi su LinkedIn"
              >
                LinkedIn
              </a>
              <a
                href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Condividi su WhatsApp"
              >
                WhatsApp
              </a>
            </p>
            <GooglePreferiti />
          </div>

          {/* Risposta rapida (AEO): 40-60 parole auto-conclusive */}
          <div className="risposta" data-answer-box>
            <p className="risposta-titolo">Risposta rapida</p>
            <p>{article.answerBox}</p>
          </div>
        </div>

        {(forma !== "testo" || prezzi) && (
          <div className="articolo-merce">
            {forma !== "testo" && figura}
            {/* Costi documentati: il tratto distintivo della testata */}
            <CostBox slug={article.slug} />
          </div>
        )}
      </header>

      <div className="articolo">
        {/* ===== INDICE: segue la lettura al computer, si apre al tocco sul telefono ===== */}
        <div className="articolo-indice">
          <Indice voci={indice} />
        </div>

        {/* ===== CORPO ARTICOLO ===== */}
        <article className="articolo-corpo">
          {article.slug === "case-prefabbricate-prezzi-guida" && (<aside className="prova" aria-labelledby="esempio-operativo">
<h2 id="esempio-operativo">Casa prefabbricata da 120 m², la prova sul preventivo</h2>
          <p>Esempio di calcolo con importi ipotetici, al netto IVA e senza terreno. Se il prezzo è 1.500 €/m² su 120 m² lordi, la casa costa 180.000 €. Aggiungi 22.000 € per le fondazioni, 6.000 € per gli allacci e 12.000 € per le prestazioni tecniche solo se esclusi. Il totale parziale è 220.000 €.</p><p>Chiedi la superficie usata per il prezzo. Se dai disegni risultano 100 m² utili, quei 220.000 € equivalgono a 2.200 € per metro utile. Per confrontare un secondo fornitore usa la stessa superficie e controlla trasporto, gru, sistemazioni esterne e imposte prima di stimare il budget finale.</p>
          <a href="/costi/preventivo-corpo-misura-confronto-costi/">Confronta le voci a corpo e a misura</a>
        </aside>)}
        {/* Sezioni */}
        <div data-editorial-body className="testo">
          {article.sections.map((s, si) => (
            <section key={s.id} id={s.id} className="anchor-target">
              <h2>{s.h2}</h2>
              {s.blocks ? <SectionBlocks blocks={s.blocks} /> : s.paragraphs?.map((p, i) => <p key={i}>{renderInline(p)}</p>)}
              {s.list && (
                <ul>
                  {s.list.map((li, i) => (
                    <li key={i}>{li}</li>
                  ))}
                </ul>
              )}
              {s.table && <TabellaArticolo headers={s.table.headers} rows={s.table.rows} />}
              {s.subsections?.map((sub, i) => (
                <div key={i}>
                  <h3>{sub.h3}</h3>
                  {sub.paragraphs.map((p, j) => (
                    <p key={j}>{renderInline(p)}</p>
                  ))}
                </div>
              ))}
              {/* Slot in-article tra le sezioni: spazio riservato, nessun CLS */}
              {si === 1 && <AdSlot id="ad-article-inline" format="infeed" />}
              {si === 0 && forma === "testo" && figura}
              {si === meto && meta && (
                <aside className="leggi-anche" aria-label="Leggi anche">
                  <FotoArticolo article={meta} />
                  <p>
                    <span>Leggi anche</span>
                    <Link to={articleUrl(meta)}>{meta.title}</Link>
                  </p>
                </aside>
              )}
            </section>
          ))}
        </div>

        {/* FAQ con markup FAQPage */}
        <section id="faq" className="anchor-target" aria-labelledby="faq-title">
          <h2 id="faq-title" className="capo">
            Domande frequenti
          </h2>
          <Domande voci={article.faq} />
        </section>

        {/* Autore (E-E-A-T) */}
        <section aria-label="Autore" className="autore">
          <p className="autore-titolo">L'autore</p>
          <p className="autore-nome">
            {article.author} <span>{article.authorRole}</span>
          </p>
          <p>
            Contenuto redatto secondo le linee guida editoriali di Rassegna
            Edile: fonti verificate, dati aggiornati e revisione tecnica
            della redazione.{" "}
            <Link to="/redazione/">Scopri la redazione</Link>
          </p>
        </section>
      </article>

      {/* ===== COLONNA ===== */}
        <aside className="articolo-lato">
          <AdSlot id="ad-article-sidebar" format="halfpage" mobileFormat="rectangle" />
          <section aria-labelledby="correlati">
            <h2 id="correlati" className="capo">
              Articoli correlati
            </h2>
            {related.map((r) => (
              <ArticleCard key={r.slug} article={r} variant="medio" />
            ))}
          </section>
        </aside>
      </div>

      {dopo.length > 0 && (
        <section aria-labelledby="da-leggere" className="da-leggere">
          <h2 id="da-leggere" className="capo">
            Da leggere dopo
          </h2>
          {dopo.map((a) => (
            <ArticleCard key={a.slug} article={a} variant="medio" sommario />
          ))}
        </section>
      )}
    </div>
  );
}
