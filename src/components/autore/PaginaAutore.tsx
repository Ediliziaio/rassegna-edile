import type { CSSProperties } from "react";
import ModuloAutore from "./ModuloAutore";
import "./modulo-autore.css";

interface Sezione {
  titolo: string;
  testo?: string[];
  elenco?: string[];
  /** true: l'elenco è una sequenza di passaggi. */
  passaggi?: boolean;
}

/** Candidature degli autori: i testi sono di questa testata, il modulo arriva al CRM. */
export const DESCRIZIONE = "Prezzi, mercato e dati delle costruzioni: diventa autore di Rassegna Edile. Requisiti, uso delle fonti e modulo per proporre un’analisi.";

const INTRO = "Rassegna Edile vive di numeri: prezzi dei materiali, prezzari, compravendite, andamento del settore. Cerchiamo chi li sa leggere e raccontare.";

const PRIMA: Sezione[] = [
  {
    titolo: "Chi scrive con noi",
    testo: [
      "Computisti, estimatori, responsabili acquisti, agenti immobiliari, economisti, analisti, giornalisti economici. Se ogni giorno confronti listini o valuti immobili, hai già in mano il materiale per un buon articolo."
    ]
  },
  {
    titolo: "Analisi che ci interessano",
    elenco: [
      "Prezzi dei materiali e variazioni nel tempo",
      "Prezzari regionali e voci di computo",
      "Costo al metro quadro di lavorazioni e ristrutturazioni",
      "Mercato immobiliare locale e nazionale",
      "Statistiche ISTAT, ANCE e di settore spiegate bene"
    ]
  }
];

const DOPO: Sezione[] = [
  {
    titolo: "Il valore sta nella fonte",
    testo: [
      "Ogni cifra va accompagnata da provenienza, data e unità di misura. Se i dati li hai raccolti tu, spiega come: quanti preventivi, in quale zona, in quale periodo. I dati riservati dei clienti non vanno mai riportati.",
      "I contenuti ordinari portano la firma della redazione. Le analisi degli autori esterni portano invece il nome e la qualifica di chi le ha scritte, dopo un controllo da parte nostra."
    ]
  },
  {
    titolo: "Iter della candidatura",
    elenco: [
      "Ci racconti l’analisi che vorresti fare e i dati che hai.",
      "Se è adatta alla testata, la redazione ti contatta via email.",
      "Stabiliamo insieme perimetro, tabelle, consegna ed eventuale compenso.",
      "Il testo, inedito, viene controllato e poi pubblicato."
    ],
    passaggi: true
  }
];

function Sezioni({ voci }: { voci: Sezione[] }) {
  return voci.map(({ titolo, testo, elenco, passaggi }) => {
    const Elenco = passaggi ? "ol" : "ul";
    return (
      <section key={titolo}>
        <h2 className="font-display font-bold">{titolo}</h2>
        {testo?.map((t) => <p key={t}>{t}</p>)}
        {elenco && <Elenco>{elenco.map((v) => <li key={v}>{v}</li>)}</Elenco>}
      </section>
    );
  });
}

export default function PaginaAutore() {
  return (
    <div className="da" style={{ "--ma-colore": "#163260" } as CSSProperties}>
      <p className="da-intro">{INTRO}</p>
      <a className="da-salta" href="#candidatura">Vai al modulo</a>
      <Sezioni voci={PRIMA} />
      <h2 className="font-display font-bold">Invia la candidatura</h2>
      <ModuloAutore
        formId="b68b3924-672f-40f1-94e5-ec5a8e2931fc"
        argomenti={["Prezzi dei materiali","Prezzari e computi","Costi di ristrutturazione","Mercato immobiliare","Statistiche di settore"]}
        esempio="Es. Come è cambiato il prezzo del calcestruzzo in tre province negli ultimi 24 mesi, dai preventivi che ho raccolto."
        privacyHref="/privacy/"
        colore="#163260"
      />
      <Sezioni voci={DOPO} />
    </div>
  );
}
