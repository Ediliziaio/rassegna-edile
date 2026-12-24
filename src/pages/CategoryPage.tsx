import { Link, useParams } from "react-router-dom";
import { articles, articlesByCategory } from "@/data/articles";
import { categoryBySlug, SITE } from "@/data/categories";
import { haFoto, haVerticale, listinoCategoria } from "@/data/listino";
import ArticleCard, { Forte, FotoArticolo } from "@/components/ArticleCard";
import AdSlot, { StrisciaPubblicitaria } from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import Domande from "@/components/Domande";
import { Righe, Vetrina } from "@/components/Listino";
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

  // Apre il pezzo più recente non sponsorizzato, meglio se con una foto.
  const liberi = items.filter((a) => !a.sponsor);
  const primo = liberi.slice(0, 4).find(haVerticale) ?? liberi[0] ?? items[0];
  const altri = items.filter((a) => a !== primo);
  // I primi stanno accanto alla colonna dell'annuncio e la riempiono; il resto, in
  // numero pari, corre su due colonne a tutta larghezza.
  const quanti = primo && haFoto(primo) ? 2 : 3;
  const accanto = altri.slice(0, quanti + (Math.max(0, altri.length - quanti) % 2));
  const seguito = altri.slice(accanto.length);
  const lunga = seguito.length > 12;
  const meta = lunga ? 10 : seguito.length;
  // Tre annunci lontani fra loro: in alto a lato, a metà pagina, in fondo.
  const annuncioMeta = (
    <>
      <AdSlot id={`infeed-${cat.slug}`} format="infeed" className="lg:hidden" />
      <StrisciaPubblicitaria />
    </>
  );
  // Dalle altre sezioni: il pezzo più recente di ognuna, prima quelli con una foto.
  const viste = new Set([cat.slug]);
  const fuori = articles.filter((a) => {
    if (a.sponsor || viste.has(a.category) || !haVerticale(a)) return false;
    viste.add(a.category);
    return true;
  });
  const righe = listinoCategoria(cat.slug);
  const conFoto = cat.slug !== "costi";

  return (
    <div className="foglio sezione">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: cat.name }]} />

      <header className={`sezione-testa${righe.length || conFoto ? "" : " sola"}`}>
        <div>
          <h1>{cat.name}</h1>
          <p className="sommario">{cat.description}</p>
        </div>
        {cat.intro && (
          <section aria-labelledby="panoramica" className="sezione-panoramica testo">
            <h2 id="panoramica" className="sr-only">Panoramica: {cat.name}</h2>
            {cat.intro.map((t, i) => (
              <p key={i}>{t}</p>
            ))}
          </section>
        )}
        {(righe.length > 0 || conFoto) && (
          <div className="sezione-merce">
            {conFoto ? <Vetrina slug={cat.slug} righe={righe} /> : <Righe righe={righe} className="cartello" />}
            {righe.length > 0 && (
              <p className="listino-nota">
                Cifre prese dagli articoli, non preventivi. <Link to="/prezzi/">Tutte le voci nell'Osservatorio prezzi</Link>
              </p>
            )}
          </div>
        )}
      </header>

      <div className="sezione-corpo">
        <div>
          {primo && (
            <div className={`sezione-primo${haVerticale(primo) ? "" : " senza-foto"}${haFoto(primo) ? " larga" : ""}`}>
              {haVerticale(primo) && <FotoArticolo article={primo} verticale={!haFoto(primo)} priority={!conFoto} />}
              <Forte a={primo} livello={2} />
            </div>
          )}
          {accanto.map((a) => (
            <ArticleCard key={a.slug} article={a} sezione={false} />
          ))}
        </div>

        <aside className="sezione-lato">
          <AdSlot id={`ad-${cat.slug}-1`} format="halfpage" mobileFormat="rectangle" />
        </aside>
      </div>

      {seguito.length > 0 && (
        <div className="sezione-seguito">
          {seguito.slice(0, meta).map((a) => (
            <ArticleCard key={a.slug} article={a} sezione={false} />
          ))}
        </div>
      )}
      {lunga && annuncioMeta}
      {seguito.length > meta && (
        <div className="sezione-seguito">
          {seguito.slice(meta).map((a) => (
            <ArticleCard key={a.slug} article={a} sezione={false} />
          ))}
        </div>
      )}

      <div className="sezione-dopo">
      {(cat.covers || cat.faq) && (
        <div className="sezione-coda">
          {cat.covers && (
            <section aria-labelledby="cosa-trovi" className="sezione-trovi">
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
      {!lunga && annuncioMeta}
      <section aria-labelledby="altre-sezioni" className="sezione-altre">
        <h2 id="altre-sezioni" className="capo">
          Dalle altre sezioni
        </h2>
        <div className="sezione-ritratti">
          {fuori.slice(0, 4).map((a) => (
            <ArticleCard key={a.slug} article={a} variant="ritratto" />
          ))}
        </div>
        {!lunga && (
          <div className="sezione-seguito">
            {fuori.slice(4, 8).map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        )}
      </section>
      <AdSlot id={`ad-${cat.slug}-2`} format="box" />
      </div>
    </div>
  );
}
