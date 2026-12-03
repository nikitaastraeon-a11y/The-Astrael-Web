import { Link, useLocation } from "react-router-dom";
import { breadcrumbsFor } from "@/lib/seo";

/** "Shop → Category → Product" and "Horoscope → Sign": the same trail as the BreadcrumbList JSON-LD. */
export function Breadcrumbs() {
  const { pathname } = useLocation();
  const crumbs = breadcrumbsFor(pathname);
  if (crumbs.length < 2) return null;
  return (
    <nav className="al-crumbs" aria-label="Breadcrumb">
      <ol>
        {crumbs.map((c, i) => (
          <li key={c.path}>
            {i < crumbs.length - 1 ? <Link to={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
