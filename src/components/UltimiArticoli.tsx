import { articles } from "@/data/articles";
import ArticleCard from "./ArticleCard";

/** I cinque articoli più recenti, solo titoli: pagine di servizio, ricerca vuota, 404. */
export default function UltimiArticoli() {
  return (
    <aside aria-labelledby="ultimi-articoli">
      <h2 id="ultimi-articoli" className="capo">
        Ultimi articoli
      </h2>
      {articles.slice(0, 5).map((a) => (
        <ArticleCard key={a.slug} article={a} variant="titolo" />
      ))}
    </aside>
  );
}
