import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import type { RigaListino } from "@/data/listino";
import { articleUrl } from "@/data/articles";

/**
 * La riga di listino: voce a sinistra, puntini di conduzione, cifra a destra.
 * I puntini partono dalla fine della voce anche quando va a capo (index.css).
 */
export function Riga({ voce, nota, destra, className = "" }: { voce: ReactNode; nota?: string; destra: ReactNode; className?: string }) {
  return (
    <span className={`riga ${className}`}>
      <span className="riga-voce">
        {voce}
        {nota && <span className="riga-nota">, {nota}</span>}{" "}
      </span>
      <span className="riga-cifra">{destra}</span>
    </span>
  );
}

/** Titolo di sezione, con quanti articoli contiene. */
export function CapoRiga({ id, voce, href, articoli }: { id: string; voce: string; href: string; articoli: number }) {
  return (
    <Link to={href} className="blocco-capo">
      <h2 id={id}>{voce}</h2>
      <span>{articoli === 1 ? "1 articolo" : `Tutti i ${articoli} articoli`}</span>
    </Link>
  );
}

export function RigaPrezzo({ riga, collega = true, grande = false }: { riga: RigaListino; collega?: boolean; grande?: boolean }) {
  const contenuto = (
    <Riga
      voce={riga.voce}
      nota={riga.nota}
      className={grande ? "riga-grande" : ""}
      destra={
        <>
          <b>{riga.cifra}</b> {riga.unita}
        </>
      }
    />
  );
  return <li>{collega ? <Link to={articleUrl(riga.articolo)}>{contenuto}</Link> : contenuto}</li>;
}

export function Righe({ righe, collega, grande, className = "" }: { righe: RigaListino[]; collega?: boolean; grande?: boolean; className?: string }) {
  if (righe.length === 0) return null;
  return (
    <ul className={`righe ${className}`}>
      {righe.map((r) => (
        <RigaPrezzo key={r.articolo.slug + r.voce} riga={r} collega={collega} grande={grande} />
      ))}
    </ul>
  );
}

/**
 * I cartellini dello scaffale, attaccati sotto la foto: la cifra grande, sotto a
 * che cosa si riferisce, sempre con la precisazione che la accompagna.
 */
export function Cartellini({ righe }: { righe: RigaListino[] }) {
  if (righe.length === 0) return null;
  return (
    <ul className="cartellini" data-quanti={righe.length}>
      {righe.map((r) => (
        <li key={r.voce}>
          <p className="cartellino-cifra">
            <b>{r.cifra}</b> {r.unita}
          </p>
          <p className="cartellino-voce">
            {r.voce}
            {r.nota && <span>, {r.nota}</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}

/**
 * La foto di sezione con i prezzi attaccati sotto: ogni riga porta all'articolo
 * da cui viene la cifra. In prima pagina la foto porta alla sezione.
 */
export function Vetrina({ slug, righe, collega = false }: { slug: string; righe: RigaListino[]; collega?: boolean }) {
  const foto = (
    <div className="foto">
      <img
        src={`/images/${slug}.webp`}
        alt=""
        width={1600}
        height={900}
        loading={collega ? "lazy" : "eager"}
        decoding="async"
      />
    </div>
  );
  return (
    <div className="vetrina">
      {collega ? (
        <Link to={`/${slug}/`} aria-hidden="true" tabIndex={-1}>
          {foto}
        </Link>
      ) : (
        foto
      )}
      <Righe righe={righe} className="cartello" />
    </div>
  );
}
