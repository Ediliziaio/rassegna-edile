import PaginaServizio from "@/components/PaginaServizio";
import PaginaAutore, { DESCRIZIONE } from "@/components/autore/PaginaAutore";
import { SITE } from "@/data/categories";
import { useSeo } from "@/lib/seo";

export default function DiventaAutorePage() {
  useSeo({
    title: `Diventa autore | ${SITE.name}`,
    description: DESCRIZIONE,
    canonical: "/diventa-autore/",
  });

  return (
    <PaginaServizio titolo="Diventa autore">
      <PaginaAutore />
    </PaginaServizio>
  );
}
