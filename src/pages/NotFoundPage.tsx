import { Link } from "react-router-dom";
import ElencoSezioni from "@/components/ElencoSezioni";
import { useSeo } from "@/lib/seo";

export default function NotFoundPage() {
  useSeo({
    title: "Pagina non trovata | Rassegna Edile",
    description: "La pagina richiesta non esiste o è stata spostata.",
    canonical: "/404",
    noindex: true,
  });

  return (
    <div className="foglio servizio introvabile">
      <div className="riga">
        <h1 className="riga-voce">Pagina non trovata</h1>
        <span className="riga-cifra">404</span>
      </div>
      <p className="sommario">
        La pagina che cerchi non esiste o è stata spostata.{" "}
        <Link to="/">Torna alla home</Link>
      </p>
      <ElencoSezioni />
    </div>
  );
}
