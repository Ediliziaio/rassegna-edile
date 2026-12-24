import { Link } from "react-router-dom";

export default function Breadcrumbs({
  items,
}: {
  items: { name: string; path?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="briciole">
      <ol>
        {items.map((it, i) => (
          <li key={i}>
            {i > 0 && <span aria-hidden="true">/</span>}
            {it.path ? <Link to={it.path}>{it.name}</Link> : <span aria-current="page">{it.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
