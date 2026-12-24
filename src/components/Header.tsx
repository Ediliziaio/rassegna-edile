import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { categories, SITE } from "@/data/categories";

const servizio = [
  ["Osservatorio prezzi", "/prezzi/"],
  ["Cerca", "/cerca/"],
  ["Redazione", "/redazione/"],
  ["Diventa autore", "/diventa-autore/"],
  ["Pubblicità", "/pubblicita/"],
  ["Contatti", "/contatti/"],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  // Calcolata solo lato client dopo il montaggio: evita che il prerender SSG
  // "congeli" la data di build e mantiene sempre la data odierna reale.
  const [today, setToday] = useState("");
  useEffect(() => {
    setToday(
      new Date().toLocaleDateString("it-IT", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);
  useEffect(() => {
    if (!open) return;
    const chiudi = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", chiudi);
    return () => window.removeEventListener("keydown", chiudi);
  }, [open]);

  const chiudi = () => setOpen(false);

  return (
    <header className="testata">
      <a className="salta" href="#contenuto">
        Vai al contenuto
      </a>
      <div className="foglio testata-alta">
        <span className="testata-data">{today}</span>
        <nav aria-label="Utility" className="testata-servizio">
          {servizio.map(([nome, href]) => (
            <Link key={href} to={href}>
              {nome}
            </Link>
          ))}
        </nav>
      </div>

      {/* Il nome della testata è la prima riga del listino */}
      <div className="foglio testata-nome">
        <Link to="/" aria-label="Rassegna Edile — Home">
          <span className="testata-titolo">Rassegna Edile</span>
          <span className="testata-punti" aria-hidden="true" />
          <span className="testata-motto">{SITE.tagline}</span>
        </Link>
        <button
          type="button"
          className="testata-menu"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="main-menu"
        >
          {open ? "Chiudi" : "Menu"}
        </button>
      </div>

      <nav aria-label="Categorie principali" className={`foglio testata-voci${open ? " aperto" : ""}`}>
        <ul id="main-menu">
          {categories.map((c) => (
            <li key={c.slug}>
              <NavLink to={`/${c.slug}/`} onClick={chiudi}>
                {c.name}
              </NavLink>
            </li>
          ))}
          {servizio.map(([nome, href]) => (
            <li key={href} className="solo-tel">
              <NavLink to={href} onClick={chiudi}>
                {nome}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
