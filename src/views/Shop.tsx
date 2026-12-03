"use client";
import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "@/lib/router";
import {
  categoryPath, findCategoryBySlug, findProductByEtsyId, findProductBySlug, listCategories, listProducts, listReviews,
  productPath, productsInCategory, reviewStats, type Category, type Product,
} from "@/lib/catalog";
import { cartItems, formatPrice, setQuantity, type Region } from "@/lib/commerce";
import { useRegion } from "@/hooks/useRegion";
import { intakeFor } from "@/data/reportIntake";
import { PaperPage } from "@/components/PaperPage";
import { ProductImage } from "@/components/shop/ProductImage";
import { seoFor } from "@/lib/seo";
import NotFound from "./NotFound";

// Every purchase happens on this site: product pages and cart only, no links out to Etsy.

/** How many cards make the first row of the grid on a wide screen (loaded eagerly; the first one first). */
const FIRST_ROW = 4;

// Each report is prepared for one person, so it is added once (no quantities).
const addToCart = (item: Product) => setQuantity(item.slug, 1);
const inCart = (slug: string) => cartItems().some((x) => x.id === slug);
const cartCount = () => cartItems().length;

/** Sets expectations before checkout: what Nikita will ask for. */
function needsLine(item: Product) {
  const intake = intakeFor(item.etsyId);
  const parts = ["your date, time and place of birth"];
  if (intake.partner) parts.push("your partner’s birth details");
  if (intake.prompt?.required) parts.push(intake.prompt.label.toLowerCase());
  return `At checkout, Nikita will ask for ${parts.join(", ").replace(/, ([^,]*)$/, " and $1")}. It takes about a minute.`;
}

function ProductCard({ item, onAdd, region, added, priority }: { item: Product; onAdd: (item: Product) => void; region: Region; added: boolean; priority: boolean | "high" }) {
  return (
    <article className="al-product">
      <Link to={productPath(item)}><ProductImage product={item} priority={priority} /></Link>
      <small>{item.category}</small>
      <h2><Link to={productPath(item)}>{item.title}</Link></h2>
      <p>{item.description}</p>
      <strong>{formatPrice(item.priceUsd, region)}</strong>
      <div className="al-product-actions">
        {added
          ? <Link className="al-btn al-ghost" to="/checkout">In your cart · Checkout</Link>
          : <button type="button" className="al-btn al-ghost" onClick={() => onAdd(item)}>Add to cart</button>}
        <Link className="al-link" to={productPath(item)}>Details</Link>
      </div>
    </article>
  );
}

function CategoryChips({ active }: { active: Category | null }) {
  return (
    <nav className="al-chips" aria-label="Shop categories">
      <Link to="/shop" aria-current={!active ? "page" : undefined}>All</Link>
      {listCategories().map((c) => (
        <Link key={c.slug} to={categoryPath(c)} aria-current={active?.slug === c.slug ? "page" : undefined}>{c.name}</Link>
      ))}
    </nav>
  );
}

/** Product sections with a shared cart message. The first section's first row loads eagerly. */
function useCart() {
  const [message, setMessage] = useState("");
  const [count, setCount] = useState(cartCount);
  const add = (item: Product) => { addToCart(item); setCount(cartCount()); setMessage(item.title + " is in your cart."); };
  return { message, count, add };
}

function Sections({ groups, add, count, region }: { groups: { category: Category; items: Product[] }[]; add: (p: Product) => void; count: number; region: Region }) {
  return (
    <>
      {groups.map(({ category, items }, i) => (
        <section key={category.slug} className={"al-shop-section" + (i > 0 ? " al-below" : "")} aria-labelledby={"cat-" + category.slug}>
          <h2 id={"cat-" + category.slug}>{category.name}</h2>
          <div className="al-shop-grid">
            {items.map((item, j) => (
              <ProductCard key={item.slug} item={item} onAdd={add} region={region} added={count >= 0 && inCart(item.slug)} priority={i === 0 && j === 0 ? "high" : i === 0 && j < FIRST_ROW} />
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

/** Every word of the query must appear in the title, category or summary. */
function matches(item: Product, words: string[]) {
  const text = `${item.title} ${item.category} ${item.description}`.toLowerCase();
  return words.every((w) => text.includes(w));
}

export default function Shop() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState("");
  const { message, count, add } = useCart();
  const region = useRegion();
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = useMemo(
    () => listCategories()
      .map((category) => ({ category, items: productsInCategory(category.name).filter((p) => matches(p, words)) }))
      .filter((g) => g.items.length),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query],
  );

  // Older links filtered the shop with ?category=<slug>; categories now have their own pages.
  const legacy = findCategoryBySlug(params.get("category"));
  if (legacy) return <Navigate to={categoryPath(legacy)} replace />;

  return (
    <PaperPage wide title="Our shop" intro="Nikita’s Vedic readings, forecasts and reports, by subject. Add what you need to your cart and check out here.">
      <div className="al-tools">
        <label className="al-search">
          Search readings
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="For example: marriage, career, 2027" autoComplete="off" />
        </label>
        <Link className="al-btn al-ghost" to="/checkout">View cart ({count})</Link>
      </div>
      <CategoryChips active={null} />
      <p role="status" className="al-status">{words.length ? (groups.length ? "" : `No readings match “${query.trim()}”. Try another word, or browse a category.`) : message}</p>
      <Sections groups={groups} add={add} count={count} region={region} />
    </PaperPage>
  );
}

export function CategoryPage() {
  const { categorySlug } = useParams();
  const category = findCategoryBySlug(categorySlug);
  const { message, count, add } = useCart();
  const region = useRegion();
  if (!category) return <NotFound />;
  return (
    <PaperPage wide title={category.name} intro={seoFor(categoryPath(category)).description}>
      <div className="al-tools">
        <CategoryChips active={category} />
        <Link className="al-btn al-ghost" to="/checkout">View cart ({count})</Link>
      </div>
      <p role="status" className="al-status">{message}</p>
      <Sections groups={[{ category, items: productsInCategory(category.name) }]} add={add} count={count} region={region} />
    </PaperPage>
  );
}

const formatHours = (hours: number) => (hours % 24 === 0 && hours > 72 ? `${hours / 24} days` : `${hours} hours`);
const fmtDate = (iso: string) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Reviews of the shop as a whole. They carry no product id, so they are labelled as shop-wide. */
function ShopReviews() {
  const all = listReviews();
  const stats = reviewStats(all);
  const latest = all.filter((r) => r.text.trim()).slice(0, 3);
  if (!stats.total) return null;
  return (
    <section className="al-shop-reviews al-below" aria-labelledby="shop-reviews">
      <h2 id="shop-reviews">Reviews of Nikita’s readings</h2>
      <p className="al-fine">
        <strong>{stats.avg.toFixed(2)} out of 5</strong> from {stats.total} reviews across all of Nikita’s readings on Etsy.
        These reviews are about the shop as a whole, not only this reading.
      </p>
      <ul>
        {latest.map((r) => (
          <li key={r.name + r.date + r.text.slice(0, 12)}>
            <span className="al-num" role="img" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}</span>
            <blockquote>{r.text}</blockquote>
            <footer>{r.name} · {fmtDate(r.date)}</footer>
          </li>
        ))}
      </ul>
      <p><Link className="al-link" to="/reviews">Read all {stats.total} reviews</Link></p>
    </section>
  );
}

export function ProductPage() {
  const { slug } = useParams();
  const item = findProductBySlug(slug);
  const navigate = useNavigate();
  const region = useRegion();
  const [added, setAdded] = useState(() => !!item && inCart(item.slug));
  if (!item) {
    // Old product URLs used the Etsy listing id. _redirects answers them with a 301; this covers the in-app case.
    const old = findProductByEtsyId(slug);
    return old ? <Navigate to={productPath(old)} replace /> : <NotFound />;
  }
  const related = listProducts().filter((x) => x.category === item.category && x.slug !== item.slug).slice(0, 3);

  return (
    <PaperPage wide title={item.title}>
      <div className="al-product-page">
        <div className="al-product-media"><ProductImage product={item} priority="high" sizes="(min-width: 760px) 50vw, 100vw" /></div>
        <div className="al-product-info">
          <small>{item.category}</small>
          <p className="al-price">{formatPrice(item.priceUsd, region)}</p>
          <p>{item.description}</p>
          <ul className="al-assure">
            <li>Personalised digital Vedic astrology report — a PDF delivered by email within {formatHours(item.readyHours)}</li>
            <li>For self-reflection and entertainment — not live consulting or a guaranteed prediction.</li>
          </ul>
          <div className="al-product-actions">
            <button type="button" className="al-btn" onClick={() => { addToCart(item); navigate("/checkout"); }}>Buy now</button>
            {added
              ? <Link className="al-btn al-ghost" to="/checkout">In your cart · Checkout</Link>
              : <button type="button" className="al-btn al-ghost" onClick={() => { addToCart(item); setAdded(true); }}>Add to cart</button>}
          </div>
          <p className="al-fine">{needsLine(item)}</p>
          <details className="al-details">
            <summary>What’s inside this reading</summary>
            <p>{item.description}</p>
            <p>Nikita prepares it by hand from your chart and sends it as a PDF to your email within {formatHours(item.readyHours)}.</p>
          </details>
        </div>
      </div>
      <ShopReviews />
      {related.length > 0 && (
        <section className="al-shop-section al-below">
          <h2>More in {item.category}</h2>
          <div className="al-shop-grid">
            {related.map((r) => (
              <article key={r.slug} className="al-product">
                <Link to={productPath(r)}><ProductImage product={r} /></Link>
                <h2><Link to={productPath(r)}>{r.title}</Link></h2>
                <strong>{formatPrice(r.priceUsd, region)}</strong>
              </article>
            ))}
          </div>
        </section>
      )}
    </PaperPage>
  );
}
