import { ritaglioDi } from "@/data/listino";

/**
 * Visual editoriale per articolo: copertina WebP dedicata (per slug),
 * con fallback all'immagine di categoria.
 * - width/height espliciti + aspect-ratio → nessun layout shift (CLS = 0)
 * - lazy-load nativo su tutte le immagini tranne la LCP (priority)
 * - alt descrittivo con keyword fornito dal data model (heroAlt)
 */
export default function ArticleVisual({
  category,
  slug,
  title,
  className = "",
  priority = false,
  verticale = false,
}: {
  category: string;
  slug?: string;
  title: string;
  className?: string;
  priority?: boolean;
  /** in verticale: delle copertine col titolo dentro si vede solo la foto accanto */
  verticale?: boolean;
}) {
  const src = slug ? `/images/articles/${slug}.webp` : `/images/${category}.webp`;
  const lato = verticale && slug ? ritaglioDi(slug) : undefined;
  return (
    <div className={`foto${verticale ? " verticale" : ""}${lato ? ` da-${lato}` : ""} ${className}`}>
      <img
        src={src}
        alt={title}
        width={1200}
        height={630}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
    </div>
  );
}
