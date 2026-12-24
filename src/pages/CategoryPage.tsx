import { Fragment } from "react";
import { Link, useParams } from "react-router-dom";
import { articlesByCategory, articleUrl } from "@/data/articles";
import { categoryBySlug, SITE } from "@/data/categories";
import { haFoto, listinoCategoria } from "@/data/listino";
import ArticleCard, { Data, EtichettaSponsor } from "@/components/ArticleCard";
import ArticleVisual from "@/components/ArticleVisual";
import AdSlot, { StrisciaPubblicitaria } from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import Domande from "@/components/Domande";
import { Righe } from "@/components/Listino";
import { useSeo, breadcrumbJsonLd } from "@/lib/seo";
import NotFoundPage from "./NotFoundPage";

export default function CategoryPage() {
  const { category } = useParams<{ category: string }>();
  const cat = category ? categoryBySlug(category) : undefined;
  const items = category ? articlesByCategory(category) : [];

  useSeo({
    title: cat ? cat.metaTitle : "Sezione non trovata",
    description: cat?.metaDescription ?? "",
    canonical: `/${category}/`,
    image: cat ? `${SITE.url}/images/og/${cat.slug}.jpg` : undefined,
    jsonLd: cat
      ? [
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: cat.name, path: `/${cat.slug}/` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: cat.name,
            description: cat.description,
            url: `${SITE.url}/${cat.slug}/`,
            isPartOf: { "@id": SITE.url + "/#website" },
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: items.length,
              itemListElement: items.map((a, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE.url}/${a.category}/${a.slug}/`,
                name: a.title,
              })),
            },
          },
          ...(cat.faq?.length
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "FAQPage",
                  mainEntity: cat.faq.map((f) => ({
                    "@type": "Question",
                    name: f.q,
                    acceptedAnswer: { "@type": "Answer", text: f.a },
                  })),
                },
              ]
            : []),
        ]
      : [],
  });

  if (!cat) return <NotFoundPage />;

  // Apre il pezzo più recente non sponsorizzato; gli altri seguono per data.
  const primo = items.find((a) => !a.sponsor) ?? items[0];
  const altri = items.filter((a) => a !== primo);
  // I primi stanno accanto alla colonna degli annunci e la riempiono; il resto
  // corre su due colonne a tutta larghezza, senza una colonna laterale vuota.
  const accanto = altri.length > 4 ? altri.slice(0, 3) : altri;
  const seguito = altri.slice(accanto.length);
  const righe = listinoCategoria(cat.slug);

  return (
    <div className="foglio sezione">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: cat.name }]} />

      <header className={`sezione-testa${righe.length ? "" : " senza-righe"}`}>
        <div>
          <h1>{cat.name}</h1>
          <p className="sommario">{cat.description}</p>
        </div>
        {righe.length > 0 && (
          <div>
            <Righe righe={righe} />
            <p className="listino-nota">
              Cifre prese dagli articoli, non preventivi. <Link to="/prezzi/">Tutte le voci nell'Osservatorio prezzi</Link>
            </p>
          </div>
        )}
      </header>

      <div className="sezione-corpo">
        <div>
          {primo && (
            <article className={`sezione-primo${haFoto(primo) ? "" : " senza-foto"}`}>
              {haFoto(primo) && (
                <Link to={articleUrl(primo)} aria-hidden="true" tabIndex={-1}>
                  <ArticleVisual category={primo.category} slug={primo.slug} title={primo.heroAlt} priority />
                </Link>
              )}
              <div>
                <EtichettaSponsor article={primo} />
                <h2>
                  <Link to={articleUrl(primo)}>{primo.title}</Link>
                </h2>
                <p className="sommario">{primo.metaDescription}</p>
                <p className="data">
                  <Data iso={primo.publishedAt} />
                </p>
              </div>
            </article>
          )}
          {accanto.map((a, i) => (
            <Fragment key={a.slug}>
              <ArticleCard article={a} sezione={false} />
              {i === 1 && <AdSlot id={`infeed-${cat.slug}`} format="infeed" />}
            </Fragment>
          ))}
        </div>

        <aside className="sezione-lato">
          <AdSlot id={`ad-${cat.slug}-1`} format="halfpage" mobileFormat="rectangle" />
          <AdSlot id={`ad-${cat.slug}-2`} format="box" />
        </aside>
      </div>

      <StrisciaPubblicitaria />

      {seguito.length > 0 && (
        <div className="sezione-seguito">
          {seguito.map((a) => (
            <ArticleCard key={a.slug} article={a} sezione={false} />
          ))}
        </div>
      )}

      {cat.intro && (
        <section aria-labelledby="panoramica" className="sezione-panoramica">
          <h2 id="panoramica" className="sr-only">Panoramica: {cat.name}</h2>
          <div className="testo">
            {cat.intro.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </div>
        </section>
      )}

      {(cat.covers || cat.faq) && (
        <div className="sezione-coda">
          {cat.covers && (
            <section aria-labelledby="cosa-trovi">
              <h2 id="cosa-trovi" className="capo">
                Cosa trovi in questa sezione
              </h2>
              {cat.covers.map((c) => (
                <div key={c.title} className="voce-guida">
                  <h3 className="titolo">{c.title}</h3>
                  <p className="sommario">{c.text}</p>
                </div>
              ))}
            </section>
          )}
          {cat.faq && (
            <section aria-labelledby="faq-sezione">
              <h2 id="faq-sezione" className="capo">
                Domande frequenti su {cat.name.toLowerCase()}
              </h2>
              <Domande voci={cat.faq} />
            </section>
          )}
        </div>
      )}
    </div>
  );
}
