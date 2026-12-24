import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { Article } from "@/data/types";
import { articles, articleUrl } from "@/data/articles";
import { categoryBySlug } from "@/data/categories";
import { haVerticale } from "@/data/listino";
import ArticleVisual from "./ArticleVisual";

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** Negli elenchi l'anno in corso si dà per detto: è quello dell'ultimo articolo. */
const ANNO = articles[0]?.publishedAt.slice(0, 4);

export function Data({ iso, breve = false }: { iso: string; breve?: boolean }) {
  const testo = formatDate(iso);
  return <time dateTime={iso}>{breve ? testo.replace(` ${ANNO}`, "") : testo}</time>;
}

/** Va in ogni elenco in cui compare un contenuto a pagamento. */
export function EtichettaSponsor({ article }: { article: Article }) {
  return article.sponsor ? <p className="sponsor">Contenuto sponsorizzato · {article.sponsor}</p> : null;
}

/** La foto di un articolo, che porta all'articolo; niente se la copertina è solo testo. */
export function FotoArticolo({ article, verticale = true, priority }: { article: Article; verticale?: boolean; priority?: boolean }) {
  return (
    <Link to={articleUrl(article)} aria-hidden="true" tabIndex={-1} className="porta-foto">
      <ArticleVisual
        category={article.category}
        slug={article.slug}
        title={article.heroAlt}
        verticale={verticale}
        priority={priority}
      />
    </Link>
  );
}

/** Il pezzo che apre un blocco: titolo grande e sommario; la foto la mette chi lo usa. */
export function Forte({ a, livello = 3, children }: { a: Article; livello?: 2 | 3; children?: ReactNode }) {
  const Titolo = livello === 2 ? "h2" : "h3";
  return (
    <article className="forte">
      <EtichettaSponsor article={a} />
      <Titolo className="titolo">
        <Link to={articleUrl(a)}>{a.title}</Link>
      </Titolo>
      <p className="sommario">{a.metaDescription}</p>
      <p className="data">
        <Data iso={a.publishedAt} breve />
      </p>
      {children}
    </article>
  );
}

/**
 * Le forme di un articolo negli elenchi:
 * - registro: riga larga con data e sezione a sinistra, titolo e sommario, foto in verticale;
 * - medio:    foto in verticale accanto a titolo e data;
 * - ritratto: foto in verticale grande, titolo e sommario sotto;
 * - scaffale: la merce sul ripiano, il titolo sulla striscia gialla;
 * - titolo:   solo titolo e data, per i blocchi fitti;
 * - guida:    titolo e sommario, senza data, per l'apertura delle sezioni.
 */
export default function ArticleCard({
  article,
  variant = "registro",
  sezione = true,
  sommario = false,
  livello = 3,
}: {
  article: Article;
  variant?: "registro" | "medio" | "ritratto" | "scaffale" | "titolo" | "guida";
  /** false dove la sezione è già detta dalla pagina. */
  sezione?: boolean;
  /** Il sommario anche nella forma «titolo» (solo da 640 px in su). */
  sommario?: boolean;
  livello?: 2 | 3;
}) {
  const url = articleUrl(article);
  const Titolo = livello === 2 ? "h2" : "h3";
  const titolo = (
    <Titolo className="titolo">
      <Link to={url}>{article.title}</Link>
    </Titolo>
  );

  if (variant === "titolo") {
    return (
      <article className="voce-titolo">
        <EtichettaSponsor article={article} />
        {titolo}
        {sommario && <p className="sommario">{article.metaDescription}</p>}
        <p className="data">
          <Data iso={article.publishedAt} breve />
        </p>
      </article>
    );
  }

  if (variant === "scaffale") {
    return (
      <article className="voce-scaffale">
        <FotoArticolo article={article} verticale={false} />
        <div>
          <EtichettaSponsor article={article} />
          {titolo}
          <p className="data">
            <Data iso={article.publishedAt} breve />
          </p>
        </div>
      </article>
    );
  }

  if (variant === "medio" || variant === "ritratto") {
    const verticale = haVerticale(article);
    return (
      <article className={`voce-${variant}${verticale ? "" : " senza-foto"}`}>
        {verticale && <FotoArticolo article={article} />}
        <div>
          <EtichettaSponsor article={article} />
          {titolo}
          {sommario && <p className="sommario">{article.metaDescription}</p>}
          <p className="data">
            <Data iso={article.publishedAt} breve />
          </p>
        </div>
      </article>
    );
  }

  if (variant === "guida") {
    return (
      <article className="voce-guida">
        <EtichettaSponsor article={article} />
        {titolo}
        <p className="sommario">{article.metaDescription}</p>
      </article>
    );
  }

  const foto = haVerticale(article);
  return (
    <article className={`voce-registro${foto ? "" : " senza-foto"}`}>
      <p className="data">
        <Data iso={article.publishedAt} breve />
        {sezione && <span>{categoryBySlug(article.category)?.name}</span>}
      </p>
      <div>
        <EtichettaSponsor article={article} />
        {titolo}
        <p className="sommario">{article.metaDescription}</p>
      </div>
      {foto && <FotoArticolo article={article} />}
    </article>
  );
}
