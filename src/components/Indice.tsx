import { useEffect, useState } from "react";

/**
 * Indice dell'articolo. Al computer sta a sinistra e segue la lettura,
 * segnando il capitolo in corso; sul telefono è una riga sola che si apre.
 */
export default function Indice({ voci }: { voci: { id: string; h2: string }[] }) {
  const [aperto, setAperto] = useState(false);
  const [attivo, setAttivo] = useState("");

  useEffect(() => {
    const parti = voci.map((v) => document.getElementById(v.id)).filter((e): e is HTMLElement => !!e);
    if (parti.length === 0 || !("IntersectionObserver" in window)) return;
    const oss = new IntersectionObserver(
      (viste) => viste.forEach((v) => v.isIntersecting && setAttivo(v.target.id)),
      { rootMargin: "-15% 0px -75% 0px" }
    );
    parti.forEach((p) => oss.observe(p));
    return () => oss.disconnect();
  }, [voci]);

  return (
    <nav aria-label="Indice dei contenuti" className={`indice${aperto ? " aperto" : ""}`}>
      <p className="indice-titolo">In questo articolo</p>
      <button type="button" aria-expanded={aperto} aria-controls="indice-voci" onClick={() => setAperto(!aperto)}>
        In questo articolo
      </button>
      <ol id="indice-voci">
        {voci.map((v) => (
          <li key={v.id}>
            <a href={`#${v.id}`} aria-current={attivo === v.id ? "location" : undefined} onClick={() => setAperto(false)}>
              {v.h2}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
