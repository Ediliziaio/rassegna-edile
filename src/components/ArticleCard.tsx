import { Link } from "react-router-dom";
import type { Article } from "@/data/types";
import { articleUrl } from "@/data/articles";
import { categoryBySlug } from "@/data/categories";
import { haFoto } from "@/data/listino";
import ArticleVisual from "./ArticleVisual";

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function Data({ iso }: { iso: string }) {
  return <time dateTime={iso}>{formatDate(iso)}</time>;
}

/** Va in ogni elenco in cui compare un contenuto a pagamento. */
export function EtichettaSponsor({ article }: { article: Article }) {
  return article.sponsor ? <p className="sponsor">Contenuto sponsorizzato · {article.sponsor}</p> : null;
}

/**
 * Le tre forme di un articolo negli elenchi:
 * - registro: riga larga con data e sezione a sinistra, titolo e sommario, foto piccola;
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
  variant?: "registro" | "titolo" | "guida";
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
          <Data iso={article.publishedAt} />
        </p>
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

  const foto = haFoto(article);
  return (
    <article className={`voce-registro${foto ? "" : " senza-foto"}`}>
      <p className="data">
        <Data iso={article.publishedAt} />
        {sezione && <span>{categoryBySlug(article.category)?.name}</span>}
      </p>
      <div>
        <EtichettaSponsor article={article} />
        {titolo}
        <p className="sommario">{article.metaDescription}</p>
      </div>
      {foto && (
        <Link to={url} aria-hidden="true" tabIndex={-1}>
          <ArticleVisual category={article.category} slug={article.slug} title={article.heroAlt} />
        </Link>
      )}
    </article>
  );
}
