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

/** Titolo di sezione come riga di listino: il numero resta fuori dall'intestazione. */
export function CapoRiga({ id, voce, href, articoli }: { id: string; voce: string; href: string; articoli: number }) {
  return (
    <Link to={href} className="blocco-capo riga">
      <h2 id={id} className="riga-voce">
        {voce}
      </h2>
      <span className="riga-cifra">{articoli === 1 ? "1 articolo" : `${articoli} articoli`}</span>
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
