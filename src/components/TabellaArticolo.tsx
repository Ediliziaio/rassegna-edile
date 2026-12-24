import type { ReactNode } from "react";

/** Una colonna di sole cifre (e unità) si legge incolonnata a destra. */
const CIFRA = /^(circa |fino a |oltre |da )?€?\s?[+\-–−]?\d[\d.,\s]*\+?(\s*(?:[-–x×]|a)\s*\d[\d.,]*\+?)?\s*(€|euro|%|m²|m³|mq|mc|mm|cm|ml|m|kg|kW|kWh|kWp|t|g|h|anni|mesi|giorni|ore|min)?(\s?\/\s?[\wà²³]+(?: lineare)?)?$|^[—–-]$/i;

export default function TabellaArticolo({
  headers,
  rows,
  cella = (t) => t,
}: {
  headers: string[];
  rows: string[][];
  cella?: (testo: string) => ReactNode;
}) {
  const cifre = headers.map((_, i) => i > 0 && rows.length > 0 && rows.every((r) => CIFRA.test((r[i] ?? "").trim())));
  return (
    <div className="tabella" tabIndex={0} role="region" aria-label={`Tabella: ${headers.join(", ")}`}>
      <table className={headers.length > 2 ? "schede" : undefined}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} className={cifre[i] ? "cifre" : undefined}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={cifre[j] ? "cifre" : undefined} data-voce={j > 0 ? headers[j] : undefined}>
                  {cella(c)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
