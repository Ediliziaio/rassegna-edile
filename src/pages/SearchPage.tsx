import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { articles } from "@/data/articles";
import ArticleCard from "@/components/ArticleCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import ElencoSezioni from "@/components/ElencoSezioni";
import UltimiArticoli from "@/components/UltimiArticoli";
import { useSeo } from "@/lib/seo";

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const [input, setInput] = useState(q);

  useSeo({
    title: q ? `Ricerca: ${q} | Rassegna Edile` : "Cerca | Rassegna Edile",
    description:
      "Cerca tra gli articoli di Rassegna Edile: guide, costi, norme e incentivi per l'edilizia.",
    canonical: "/cerca/",
    noindex: true, // pagina di servizio: non indicizzare per evitare thin content
  });

  const results = useMemo(() => {
    if (!q) return [];
    const terms = q.toLowerCase().split(/\s+/);
    return articles.filter((a) => {
      const hay = [
        a.title,
        a.metaDescription,
        a.primaryKeyword,
        a.answerBox,
        ...a.tags,
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [q]);

  return (
    <div className="foglio servizio">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Cerca" }]} />
      <h1>Cerca nel sito</h1>

      <form
        className="cerca"
        onSubmit={(e) => {
          e.preventDefault();
          setParams(input.trim() ? { q: input.trim() } : {});
        }}
        role="search"
      >
        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Cerca articoli, guide, bonus…"
          aria-label="Cerca articoli"
        />
        <button type="submit">Cerca</button>
      </form>

      {q && (
        <p className="esito" role="status">
          {results.length} risultat{results.length === 1 ? "o" : "i"} per «{q}»
        </p>
      )}

      {results.length > 0 ? (
        <div className="esiti">
          <div>
            {results.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
          <UltimiArticoli />
        </div>
      ) : (
        <>
          {q && (
            <p className="vuoto">
              Nessun articolo trovato. Prova con termini più generali, ad esempio
              «fotovoltaico», «ristrutturazione» o «bonus».
            </p>
          )}
          <ElencoSezioni />
        </>
      )}
    </div>
  );
}
