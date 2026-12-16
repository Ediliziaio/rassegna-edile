import Breadcrumbs from "@/components/Breadcrumbs";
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
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Breadcrumbs items={[{ name: "Home", path: "/" }, { name: "Diventa autore" }]} />
      <h1 className="font-display mb-8 mt-4 border-b-2 border-primary pb-4 text-3xl font-black text-primary md:text-4xl">
        Diventa autore
      </h1>
      <div className="max-w-3xl">
        <PaginaAutore />
      </div>
    </div>
  );
}
