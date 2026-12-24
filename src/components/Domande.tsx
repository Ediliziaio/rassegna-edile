/** Domande frequenti: il segno + / – lo mette il foglio di stile. */
export default function Domande({ voci }: { voci: { q: string; a: string }[] }) {
  return (
    <div className="domande">
      {voci.map((f, i) => (
        <details key={i}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
