import { useState } from "react";
import { Link, Navigate, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { etsyListings, type EtsyShopListing } from "@/data/etsySnapshot";
import { cartItems, formatPrice, initialRegion, setQuantity } from "@/lib/commerce";
import { PaperPage } from "@/components/PaperPage";

// Every purchase happens on this site: product pages and cart only, no links out to Etsy.

const CATEGORY_ORDER = ["Birth charts", "Forecasts", "Relationships", "Career & money", "Personal growth", "Places & maps"];
export const shopCategories = [
  ...CATEGORY_ORDER.filter((c) => etsyListings.some((x) => x.category === c)),
  ...[...new Set(etsyListings.map((x) => x.category))].filter((c) => !CATEGORY_ORDER.includes(c)),
];
const slug = (c: string) => c.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
export const findProduct = (id?: string) => etsyListings.find((x) => x.id === id);

function addToCart(item: EtsyShopListing, quantity = 1) {
  setQuantity(item.id, (cartItems().find((x) => x.id === item.id)?.quantity ?? 0) + quantity);
}
const cartCount = () => cartItems().reduce((n, x) => n + x.quantity, 0);

function ProductImage({ item }: { item: EtsyShopListing }) {
  return <img loading="lazy" src={item.imageUrl} alt={item.title} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/logo.svg"; }} />;
}

function ProductCard({ item, onAdd }: { item: EtsyShopListing; onAdd: (item: EtsyShopListing) => void }) {
  return (
    <article className="al-product">
      <Link to={"/shop/" + item.id}><ProductImage item={item} /></Link>
      <small>{item.category}</small>
      <h2><Link to={"/shop/" + item.id}>{item.title}</Link></h2>
      <p>{item.description}</p>
      <strong>{formatPrice(item.priceUsd, initialRegion())}</strong>
      <div className="al-product-actions">
        <button type="button" className="al-btn al-ghost" onClick={() => onAdd(item)}>Add to cart</button>
        <Link className="al-link" to={"/shop/" + item.id}>Details</Link>
      </div>
    </article>
  );
}

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [message, setMessage] = useState("");
  const [count, setCount] = useState(cartCount);
  const active = shopCategories.find((c) => slug(c) === params.get("category")) ?? null;
  const shown = active ? [active] : shopCategories;
  const add = (item: EtsyShopListing) => { addToCart(item); setCount(cartCount()); setMessage(item.title + " added to your cart."); };

  return (
    <PaperPage wide title="Our shop" intro="Nikita’s Vedic readings, forecasts and reports, by subject. Add what you need to your cart and check out here.">
      <div className="al-tools">
        <nav className="al-chips" aria-label="Shop categories">
          <button type="button" aria-pressed={!active} onClick={() => setParams({})}>All</button>
          {shopCategories.map((c) => (
            <button type="button" key={c} aria-pressed={active === c} onClick={() => setParams({ category: slug(c) })}>{c}</button>
          ))}
        </nav>
        <Link className="al-btn al-ghost" to="/checkout">View cart ({count})</Link>
      </div>
      <p role="status" className="al-status">{message}</p>
      {shown.map((c) => (
        <section key={c} className="al-shop-section" aria-labelledby={"cat-" + slug(c)}>
          <h2 id={"cat-" + slug(c)}>{c}</h2>
          <div className="al-shop-grid">
            {etsyListings.filter((x) => x.category === c).map((item) => <ProductCard key={item.id} item={item} onAdd={add} />)}
          </div>
        </section>
      ))}
    </PaperPage>
  );
}

export function ProductPage() {
  const { id } = useParams();
  const item = findProduct(id);
  const navigate = useNavigate();
  const [quantity, setQty] = useState(1);
  const [message, setMessage] = useState("");
  if (!item) return <Navigate to="/shop" replace />;
  const related = etsyListings.filter((x) => x.category === item.category && x.id !== item.id).slice(0, 3);

  return (
    <PaperPage wide title={item.title}>
      <p><Link className="al-link" to={"/shop?category=" + slug(item.category)}>← {item.category}</Link></p>
      <div className="al-product-page">
        <div className="al-product-media"><ProductImage item={item} /></div>
        <div className="al-product-info">
          <small>{item.category}</small>
          <p className="al-price">{formatPrice(item.priceUsd, initialRegion())}</p>
          <p>{item.description}</p>
          <p className="al-note">A personalised Vedic reading by Nikita, prepared from your birth details after checkout.</p>
          <label className="al-qty-field">Quantity
            <span className="al-qty">
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
              <span>{quantity}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(99, q + 1))}>+</button>
            </span>
          </label>
          <div className="al-product-actions">
            <button type="button" className="al-btn" onClick={() => { addToCart(item, quantity); navigate("/checkout"); }}>Buy now</button>
            <button type="button" className="al-btn al-ghost" onClick={() => { addToCart(item, quantity); setMessage(`${quantity} × ${item.title} added to your cart.`); }}>Add to cart</button>
          </div>
          <p role="status" className="al-status">{message} {message && <Link className="al-link" to="/checkout">View cart</Link>}</p>
        </div>
      </div>
      {related.length > 0 && (
        <section className="al-shop-section">
          <h2>More in {item.category}</h2>
          <div className="al-shop-grid">
            {related.map((r) => (
              <article key={r.id} className="al-product">
                <Link to={"/shop/" + r.id}><ProductImage item={r} /></Link>
                <h2><Link to={"/shop/" + r.id}>{r.title}</Link></h2>
                <strong>{formatPrice(r.priceUsd, initialRegion())}</strong>
              </article>
            ))}
          </div>
        </section>
      )}
    </PaperPage>
  );
}
