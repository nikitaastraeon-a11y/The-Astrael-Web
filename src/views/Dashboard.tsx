"use client";
import { useEffect, useReducer, useState, type FormEvent, type ReactNode } from "react";
import { productPath } from "@/lib/catalog";
import { Link, Navigate, NavLink, ParamsProvider, useLocation, useNavigate, useParams, useSearchParams } from "@/lib/router";
import { ArrowLeft, Check, ChevronRight, Plus } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { PlacementCell } from "@/components/PlacementCell";
import LocationAutocomplete, { type LocationData } from "@/components/birthsky/LocationAutocomplete";
import {
  chartOrNull, deletePerson, fmtDate, fmtTime, formatOrderTotal, groupOf, initials, isReport, listingFor, orderRef, orderStatus,
  ordersFor, PEOPLE_GROUPS, peopleFor, personLine, profileSteps, RELATIONS, relationLabel, savedKundli, savePerson, STATUS_LABEL,
  unlockedIds, type OrderPerson, type OrderStatus, type PeopleGroup, type Placement, type SavedPerson, type StoredOrder,
} from "@/lib/account";
import { setQuantity } from "@/lib/commerce";
import type { DemoProfile } from "@/lib/demoStore";

// The signed-in visitor's home: their chart, orders, what they own and their details.
// Plain paper (no sky), one accent on the primary action of each view.

/** Re-render whenever the demo store changes (checkout, unlocks, another tab). */
function useStoreUpdates() {
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    window.addEventListener("astrael:store", bump);
    window.addEventListener("storage", bump);
    return () => { window.removeEventListener("astrael:store", bump); window.removeEventListener("storage", bump); };
  }, []);
}

const greeting = () => { const h = new Date().getHours(); return h < 5 ? "Good night" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
const orderDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
const orderTitle = (o: StoredOrder) => o.items.length > 1 ? `${o.items[0].title} + ${o.items.length - 1} more` : o.items[0]?.title ?? "Order";

// ───────────────────────────── Layout ─────────────────────────────

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { profile, ready } = useAuth();
  const location = useLocation();
  useStoreUpdates();
  useEffect(() => { window.scrollTo({ top: 0 }); }, [location.pathname]);
  if (!ready) return <main className="al-page" aria-busy="true" />;
  if (!profile) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  const first = profile.full_name.split(" ")[0];
  const count = ordersFor(profile.email).length;
  const people = peopleFor(profile).length;
  return (
    <main className="al-page al-wide al-account">
      <header className="al-account-head">
        <p className="al-eyebrow">Your account</p>
        <h1>{greeting()}, {first}.</h1>
        <p className="al-fine">{profile.email}{profile.created_at && <> · Member since {new Date(profile.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</>}</p>
      </header>
      <nav className="al-tabs" aria-label="Account sections">
        <NavLink end to="/dashboard">Overview</NavLink>
        <NavLink to="/dashboard/people">People{people > 0 && <span className="al-count">{people}</span>}</NavLink>
        <NavLink to="/dashboard/orders">Orders{count > 0 && <span className="al-count">{count}</span>}</NavLink>
        <NavLink to="/dashboard/library">Library</NavLink>
        <NavLink to="/dashboard/profile">Profile</NavLink>
      </nav>
      {children}
    </main>
  );
}

function useProfile(): DemoProfile {
  // The layout redirects signed-out visitors, so the children always have a profile.
  return useAuth().profile!;
}

// ───────────────────────────── Overview ─────────────────────────────

export function DashboardOverview() {
  const profile = useProfile();
  const latest = ordersFor(profile.email)[0];
  const steps = profileSteps(profile);
  const left = steps.filter((s) => !s.done).length;
  const people = peopleFor(profile);
  return (
    <div className="al-account-grid">
      <ChartCard profile={profile} />
      <div className="al-account-side">
      <section className="al-panel">
        <header><h2>Latest order</h2>{latest && <Link className="al-link" to="/dashboard/orders">All orders</Link>}</header>
        {latest ? (
          <Link className="al-order-mini" to={"/dashboard/orders/" + latest.id}>
            <strong>{orderTitle(latest)}</strong>
            <small>{orderRef(latest)} · {orderDate(latest.date)}</small>
            <StatusTrack status={orderStatus(latest)} compact />
          </Link>
        ) : (
          <div className="al-empty-mini"><p>No orders yet. Nikita’s readings are prepared by hand from your exact birth moment.</p><Link className="al-link" to="/shop">Explore the shop</Link></div>
        )}
      </section>
      <section className="al-panel">
        <header><h2>Your people</h2>{people.length > 0 && <Link className="al-link" to="/dashboard/people">All {people.length}</Link>}</header>
        {people.length ? (
          <ul className="al-people-mini">
            {people.slice(0, 4).map((p) => (
              <li key={p.id}><Link to={"/dashboard/people/" + p.id}><span className="al-avatar" aria-hidden="true">{initials(p.name)}</span><span><strong>{p.name}</strong><small>{relationLabel(p)}</small></span></Link></li>
            ))}
          </ul>
        ) : (
          <p className="al-empty-mini-text">Keep the charts of your family, partner, friends and colleagues in one place.</p>
        )}
        <Link className="al-link al-add-link" to="/dashboard/people/new"><Plus size={14} /> Add a person</Link>
      </section>
      {left > 0 && (
        <section className="al-panel">
          <header><h2>Finish setting up</h2><span className="al-fine">{steps.length - left} of {steps.length}</span></header>
          <div className="al-meter" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={steps.length - left}><span style={{ width: `${((steps.length - left) / steps.length) * 100}%` }} /></div>
          <ul className="al-checklist">
            {steps.map((s) => <li key={s.label} className={s.done ? "is-done" : ""}><span>{s.done && <Check size={12} />}</span>{s.label}</li>)}
          </ul>
        </section>
      )}
      </div>
    </div>
  );
}

function ChartCard({ profile }: { profile: DemoProfile }) {
  const b = profile.birth;
  if (!b) {
    return (
      <section className="al-panel al-chart-card">
        <header><h2>Your chart</h2></header>
        <p className="al-chart-empty">Save your birth details once to see your Lagna, Moon and Sun here, and to fill in every chart, poster and checkout on the site.</p>
        <Link className="al-btn" to="/dashboard/profile#birth">Add birth details</Link>
      </section>
    );
  }
  const cells = chartOrNull(b);
  if (!cells) {
    return (
      <section className="al-panel al-chart-card">
        <header><h2>Your chart</h2></header>
        <p className="al-chart-empty">Your saved birth details could not be read. Choose your birth city again to see your chart.</p>
        <Link className="al-btn" to="/dashboard/profile#birth">Update birth details</Link>
      </section>
    );
  }
  const moon = cells[1];
  return (
    <section className="al-panel al-chart-card">
      <header><h2>Your chart</h2><Link className="al-link" to="/dashboard/profile#birth">Edit</Link></header>
      <div className="al-big3">{cells.map((p) => <PlacementCell key={p.label} p={p} />)}</div>
      <p className="al-fine">Sidereal (Lahiri), from {fmtDate(b.date)} · {fmtTime(b.time)} · {b.city}.</p>
      <div className="al-actions">
        <Link className="al-btn" to="/vedic-chart">Open your Kundli</Link>
        <Link className="al-link" to={"/zodiac/" + moon.sign.toLowerCase()}>Today’s horoscope for {moon.rashi} Moon</Link>
      </div>
    </section>
  );
}

// ───────────────────────────── Orders ─────────────────────────────

const TRACK: OrderStatus[] = ["received", "preparing", "delivered"];
const TRACK_NOTE: Record<OrderStatus, string> = {
  received: "Nikita has your details and will begin your reading soon.",
  preparing: "Nikita is reading your chart.",
  delivered: "Your reading has been sent to your email.",
  complete: "Available now in your library.",
};

function StatusTrack({ status, compact = false }: { status: OrderStatus; compact?: boolean }) {
  if (status === "complete") return <p className="al-track-note"><span className="al-pill is-done">Complete</span> {!compact && TRACK_NOTE.complete}</p>;
  const at = TRACK.indexOf(status);
  return (
    <div className={"al-track" + (compact ? " is-compact" : "")}>
      <ol aria-label={`Order status: ${STATUS_LABEL[status]}`}>
        {TRACK.map((s, i) => (
          <li key={s} className={i < at ? "is-done" : i === at ? "is-current" : ""} aria-current={i === at ? "step" : undefined}>
            <span>{i <= at && <Check size={11} />}</span>{STATUS_LABEL[s]}
          </li>
        ))}
      </ol>
      {!compact && <p className="al-fine">{TRACK_NOTE[status]}</p>}
    </div>
  );
}

export function DashboardOrders() {
  const profile = useProfile();
  const orders = ordersFor(profile.email);
  if (!orders.length) {
    return (
      <div className="al-empty">
        <h2>No orders yet</h2>
        <p>When you order a reading, you can follow it here from received to delivered.</p>
        <Link className="al-btn" to="/shop">Explore the shop</Link>
      </div>
    );
  }
  return (
    <ul className="al-orders" aria-label="Your orders">
      {orders.map((o) => {
        const status = orderStatus(o);
        return (
          <li key={o.id}>
            <Link to={o.id}>
              <div>
                <strong>{orderTitle(o)}</strong>
                <small>{orderRef(o)} · {orderDate(o.date)}{o.readingFor?.gift && " · Gift"}</small>
              </div>
              <span className={"al-pill" + (status === "delivered" || status === "complete" ? " is-done" : "")}>{STATUS_LABEL[status]}</span>
              <strong className="al-num">{formatOrderTotal(o)}</strong>
              <ChevronRight size={16} aria-hidden="true" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function DashboardOrder() {
  const profile = useProfile();
  const navigate = useNavigate();
  const { id } = useParams();
  const order = ordersFor(profile.email).find((o) => o.id === id);
  if (!order) {
    return <div className="al-empty"><h2>Order not found</h2><p>This order is not on this account.</p><Link className="al-link" to="/dashboard/orders">Back to your orders</Link></div>;
  }
  const status = orderStatus(order);
  const reports = order.items.filter((i) => isReport(i.id));
  const orderAgain = () => { reports.forEach((i) => setQuantity(i.id, 1)); navigate("/checkout"); };
  return (
    <article className="al-order">
      <Link className="al-link al-back" to="/dashboard/orders"><ArrowLeft size={14} /> All orders</Link>
      <header className="al-order-head">
        <div><h2>Order {orderRef(order)}</h2><p className="al-fine">Placed {new Date(order.date).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" })}</p></div>
        <span className={"al-pill" + (status === "delivered" || status === "complete" ? " is-done" : "")}>{STATUS_LABEL[status]}</span>
      </header>
      <StatusTrack status={status} />

      <div className="al-order-body">
        <div className="al-order-main">
          <Block title={order.items.length > 1 ? "Items" : "Item"}>
            <ul className="al-order-items">
              {order.items.map((i) => {
                const listing = listingFor(i.id);
                return (
                  <li key={i.id}>
                    {listing && <img src={listing.images[0]?.url} width={listing.images[0]?.width} height={listing.images[0]?.height} loading="lazy" decoding="async" alt="" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/logo.svg"; }} />}
                    <div>
                      {listing ? <Link to={productPath(listing)}><strong>{i.title}</strong></Link> : <strong>{i.title}</strong>}
                      {listing && <small>{listing.category}</small>}
                      {i.answer && <p><em>Your question:</em> {i.answer}</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Block>
          {order.readingFor && (
            <Block title={order.readingFor.gift ? "Reading for (gift)" : "Reading for"}>
              <p>{personLine(order.readingFor)}</p>
              {order.readingFor.gift && <SaveToPeople person={order.readingFor} />}
              {order.partner && <p><em>Partner:</em> {personLine(order.partner)}</p>}
              {order.partner && <SaveToPeople person={order.partner} relation="Partner" />}
            </Block>
          )}
          {order.note && <Block title="Your note for Nikita"><p>{order.note}</p></Block>}
        </div>

        <aside className="al-order-side">
          <Block title="Sent to"><p>{order.name}<br />{order.email}</p></Block>
          <Block title="Payment">
            <div className="al-total"><span>Total</span><strong>{formatOrderTotal(order)}</strong></div>
            <p className="al-fine">Paid in {order.currency}.</p>
          </Block>
          {reports.length > 0 && <button type="button" className="al-btn al-ghost al-btn-block" onClick={orderAgain}>Order again</button>}
          {status === "received" && <p className="al-fine">Something wrong in the birth details? Reply to your confirmation email and Nikita will correct it before she begins.</p>}
        </aside>
      </div>
    </article>
  );
}

/** Offers to keep a gift recipient or partner from an order, unless they are saved already. */
function SaveToPeople({ person, relation }: { person: OrderPerson; relation?: string }) {
  const profile = useProfile();
  if (!person.place || peopleFor(profile).some((p) => p.name === person.name && p.birth.date === person.date)) return null;
  return <Link className="al-link al-add-link" to="/dashboard/people/new" state={{ prefill: person, relation }}><Plus size={14} /> Save {person.name.split(" ")[0]} to your people</Link>;
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return <section className="al-block"><h3>{title}</h3>{children}</section>;
}

// ───────────────────────────── Library ─────────────────────────────

export function DashboardLibrary() {
  const profile = useProfile();
  const owned = unlockedIds(profile);
  const kundli = savedKundli(profile);
  const art = owned.filter((id) => id.startsWith("art.")).length;
  const letters = owned.includes("letters");
  const rectified = owned.includes("rectification");
  return (
    <>
      <p className="al-lede al-library-lede">Everything you have unlocked on The Astrael. Readings arrive by email.</p>
      <div className="al-library">
        <LibraryItem title="Your Kundli" on={!!kundli} state={kundli ? "Saved" : "Not saved yet"}
          detail={kundli ? `${kundli.name} · ${kundli.city} · saved ${orderDate(kundli.saved_at)}` : "Your D-1 and D-9 charts with your dasha timeline."}
          to="/vedic-chart" action={kundli ? "Open Kundli" : "Make your Kundli"} />
        <LibraryItem title="Letters from The Astrael" on={letters} state={letters ? "Active" : "Not a member"}
          detail={letters ? "This month’s letter, hora guide, stickers and sky calendar." : "A monthly letter from your chart, with your best dates and hours."}
          to="/letters" action={letters ? "Open Letters" : "About Letters"} />
        <LibraryItem title="Museum artwork" on={art > 0} state={art ? `${art} unlocked` : "None yet"}
          detail={art ? "Open the same design in the studio to download it again at no charge." : "Keepsakes of your sky: birth sky, moon phase, couple and family posters."}
          to="/museum" action="Open the museum" />
        <LibraryItem title="Birth time rectification" on={rectified} state={rectified ? "Unlocked" : "Not unlocked"}
          detail={rectified ? "Your rectified birth time is ready in the studio." : "Find your accurate birth time from life events."}
          to="/rectification" action={rectified ? "Reveal birth time" : "Open the studio"} />
      </div>
    </>
  );
}

function LibraryItem({ title, on, state, detail, to, action }: { title: string; on: boolean; state: string; detail: string; to: string; action: string }) {
  return (
    <section className={"al-panel al-lib" + (on ? " is-on" : "")}>
      <header><h2>{title}</h2><span className={"al-pill" + (on ? " is-done" : "")}>{state}</span></header>
      <p>{detail}</p>
      <Link className="al-link" to={to}>{action}</Link>
    </section>
  );
}

// ───────────────────────────── Profile ─────────────────────────────

export function DashboardProfile() {
  const profile = useProfile();
  const { updateName, saveBirth, signOut, deleteAccount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [nameMsg, setNameMsg] = useState("");
  const [birthMsg, setBirthMsg] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [place, setPlace] = useState<LocationData | null>(() => profile.birth
    ? { city: profile.birth.city, label: profile.birth.city, lat: profile.birth.lat, lon: profile.birth.lng, timezone: profile.birth.timezone, utcOffset: 0 }
    : null);
  const [date, setDate] = useState(profile.birth?.date ?? "");
  const [time, setTime] = useState(profile.birth?.time ?? "");

  useEffect(() => {
    if (location.hash === "#birth") requestAnimationFrame(() => document.getElementById("birth")?.scrollIntoView({ block: "start" }));
  }, [location.hash]);

  const saveName = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const err = updateName(String(new FormData(e.currentTarget).get("name")));
    setNameMsg(err ?? "Saved.");
  };
  const submitBirth = (e: FormEvent) => {
    e.preventDefault();
    if (!date || !time) { setBirthMsg("Enter your birth date and time."); return; }
    if (!place) { setBirthMsg("Choose your birth city from the list."); return; }
    saveBirth({ date, time, city: place.label, lat: place.lat, lng: place.lon, timezone: place.timezone });
    setBirthMsg("Saved. Your chart on the overview now uses these details.");
  };

  return (
    <div className="al-profile">
      <section className="al-panel">
        <header><h2>Your details</h2></header>
        <form className="al-form" onSubmit={saveName}>
          <label>Your name<input name="name" defaultValue={profile.full_name} autoComplete="name" required onChange={() => setNameMsg("")} /></label>
          <label>Email address<input value={profile.email} readOnly aria-describedby="email-note" /></label>
          <small id="email-note">Your orders and readings are linked to this email.</small>
          <button className="al-btn al-ghost">Save name</button>
          <p role="status" className="al-fine">{nameMsg}</p>
        </form>
      </section>

      <section className="al-panel" id="birth">
        <header><h2>Birth details</h2></header>
        <p className="al-fine">Saved once, used everywhere: your Kundli, posters, astrocartography and checkout.</p>
        <form className="al-form" onSubmit={submitBirth} noValidate>
          <div className="al-two">
            <label>Birth date<input type="date" max={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => { setDate(e.target.value); setBirthMsg(""); }} /></label>
            <label>Birth time<input type="time" value={time} onChange={(e) => { setTime(e.target.value); setBirthMsg(""); }} /></label>
          </div>
          <div className="al-field">
            <div role="group" aria-label="Birth city">
              <span className="al-label">Birth city</span>
              <LocationAutocomplete value={place?.label ?? ""} onChange={(p) => { setPlace(p); setBirthMsg(""); }} dateStr={date} timeStr={time || "12:00"} />
            </div>
          </div>
          <button className="al-btn">Save birth details</button>
          <p role="status" className="al-fine">{birthMsg}</p>
        </form>
      </section>

      <section className="al-panel">
        <header><h2>Account</h2></header>
        <div className="al-actions">
          <button type="button" className="al-btn al-ghost" onClick={() => { signOut(); navigate("/"); }}>Sign out</button>
        </div>
        <div className="al-danger">
          {confirmDelete ? (
            <>
              <p><strong>Delete your account?</strong> This removes your profile, saved birth details, saved Kundli and unlocks from this browser. Order records stay so Nikita can finish readings in progress.</p>
              <div className="al-actions">
                <button type="button" className="al-btn al-danger-btn" onClick={() => { deleteAccount(); navigate("/"); }}>Delete account</button>
                <button type="button" className="al-link" onClick={() => setConfirmDelete(false)}>Keep my account</button>
              </div>
            </>
          ) : (
            <button type="button" className="al-link" onClick={() => setConfirmDelete(true)}>Delete account</button>
          )}
        </div>
      </section>
    </div>
  );
}

// ───────────────────────────── People ─────────────────────────────

const groupSlug = (g: PeopleGroup) => g.toLowerCase();

export function DashboardPeople() {
  const profile = useProfile();
  const [params, setParams] = useSearchParams();
  const people = peopleFor(profile);
  if (!people.length) {
    return (
      <div className="al-empty al-people-empty">
        <h2>Keep the charts of the people in your life</h2>
        <p>Save birth details once for your mother, your partner, a best friend or a colleague. Each person gets their own Lagna, Moon and Sun, and their Kundli is one tap away.</p>
        <Link className="al-btn" to="new"><Plus size={16} /> Add your first person</Link>
      </div>
    );
  }
  const counts = PEOPLE_GROUPS.map((g) => [g, people.filter((p) => groupOf(p.relation) === g).length] as const).filter(([, n]) => n > 0);
  const active = PEOPLE_GROUPS.find((g) => groupSlug(g) === params.get("group") && counts.some(([c]) => c === g)) ?? null;
  const shown = active ? [active] : counts.map(([g]) => g);
  return (
    <>
      <div className="al-tools">
        <nav className="al-chips" aria-label="Filter people">
          <button type="button" aria-pressed={!active} onClick={() => setParams({})}>All · {people.length}</button>
          {counts.map(([g, n]) => <button type="button" key={g} aria-pressed={active === g} onClick={() => setParams({ group: groupSlug(g) })}>{g} · {n}</button>)}
        </nav>
        <Link className="al-btn" to="new"><Plus size={16} /> Add a person</Link>
      </div>
      {shown.map((g) => (
        <section key={g} className="al-people-section" aria-labelledby={"people-" + groupSlug(g)}>
          {!active && <h2 id={"people-" + groupSlug(g)}>{g}</h2>}
          {active && <h2 id={"people-" + groupSlug(g)} className="sr-only">{g}</h2>}
          <div className="al-people-grid">{people.filter((p) => groupOf(p.relation) === g).map((p) => <PersonCard key={p.id} person={p} />)}</div>
        </section>
      ))}
    </>
  );
}

function PersonCard({ person: p }: { person: SavedPerson }) {
  const cells = chartOrNull(p.birth, p.timeUnknown);
  const moon = cells?.find((c) => c.label === "Moon");
  return (
    <article className="al-panel al-person-card">
      <header>
        <span className="al-avatar" aria-hidden="true">{initials(p.name)}</span>
        <div><h3>{p.name}</h3><small>{relationLabel(p)}</small></div>
        <Link className="al-link" to={p.id} aria-label={`Edit ${p.name}`}>Edit</Link>
      </header>
      {cells ? (
        <dl className="al-mini3">
          {p.timeUnknown && <div><dt>Lagna</dt><dd className="is-muted">Needs time</dd></div>}
          {cells.map((c) => <div key={c.label}><dt>{c.label}</dt><dd>{c.rashi}</dd></div>)}
        </dl>
      ) : <p className="al-fine">Chart unavailable. <Link className="al-link" to={p.id}>Choose the birth city again</Link>.</p>}
      <p className="al-fine">{fmtDate(p.birth.date)} · {p.timeUnknown ? "time unknown" : fmtTime(p.birth.time)} · {p.birth.city}</p>
      {p.note && <p className="al-person-note">{p.note}</p>}
      <div className="al-actions">
        <Link className="al-link" to={"/vedic-chart?person=" + p.id}>Open Kundli</Link>
        {moon && !moon.uncertain && <Link className="al-link" to={"/zodiac/" + moon.sign.toLowerCase()}>{moon.rashi} horoscope</Link>}
      </div>
    </article>
  );
}

interface PersonDraft { name: string; relation: string; label: string; date: string; time: string; timeUnknown: boolean; place: LocationData | null; note: string }
const toPlace = (b: { city: string; lat: number; lng: number; timezone: string }): LocationData => ({ city: b.city, label: b.city, lat: b.lat, lon: b.lng, timezone: b.timezone, utcOffset: 0 });

export function DashboardPerson() {
  const profile = useProfile();
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const existing = id ? peopleFor(profile).find((p) => p.id === id) : undefined;
  const state = location.state as { prefill?: OrderPerson; relation?: string } | null;
  const [draft, setDraft] = useState<PersonDraft>(() => {
    if (existing) return { name: existing.name, relation: existing.relation, label: existing.label ?? "", date: existing.birth.date, time: existing.timeUnknown ? "" : existing.birth.time, timeUnknown: existing.timeUnknown, place: toPlace(existing.birth), note: existing.note ?? "" };
    const pre = state?.prefill;
    return { name: pre?.name ?? "", relation: state?.relation ?? "", label: "", date: pre?.date ?? "", time: pre?.time ?? "", timeUnknown: pre?.timeUnknown ?? false, note: "",
      place: pre?.place ? { city: pre.place.label, label: pre.place.label, lat: pre.place.lat, lon: pre.place.lon, timezone: pre.place.timezone, utcOffset: 0 } : null };
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);
  if (id && !existing) return <div className="al-empty"><h2>Person not found</h2><Link className="al-link" to="/dashboard/people">Back to your people</Link></div>;
  const set = <K extends keyof PersonDraft>(k: K, v: PersonDraft[K]) => { setDraft((d) => ({ ...d, [k]: v })); setErrors((e) => ({ ...e, [k]: "" })); };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!draft.name.trim()) errs.name = "Enter their name.";
    if (!draft.relation) errs.relation = "Choose how you know them.";
    if (!draft.date) errs.date = "Enter their date of birth.";
    else if (draft.date > new Date().toISOString().slice(0, 10)) errs.date = "The date of birth cannot be in the future.";
    if (!draft.timeUnknown && !draft.time) errs.time = "Enter the birth time, or tick “I don’t know the exact time”.";
    if (!draft.place) errs.place = "Choose the birth city from the list.";
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    const p = draft.place!;
    savePerson(profile, {
      id: existing?.id, name: draft.name.trim(), relation: draft.relation, label: draft.relation === "Other" ? draft.label.trim() || undefined : undefined,
      birth: { date: draft.date, time: draft.timeUnknown ? "12:00" : draft.time, city: p.label, lat: p.lat, lng: p.lon, timezone: p.timezone },
      timeUnknown: draft.timeUnknown, note: draft.note.trim() || undefined,
    });
    navigate("/dashboard/people?group=" + groupSlug(groupOf(draft.relation)));
  };
  const err = (k: string) => errors[k] ? <small role="alert" className="al-error">{errors[k]}</small> : null;

  return (
    <div className="al-profile">
      <Link className="al-link al-back" to="/dashboard/people"><ArrowLeft size={14} /> Your people</Link>
      <section className="al-panel">
        <header><h2>{existing ? `Edit ${existing.name}` : "Add a person"}</h2></header>
        <form className="al-form" onSubmit={submit} noValidate>
          <div className="al-two">
            <label>Name<input value={draft.name} onChange={(e) => set("name", e.target.value)} autoComplete="off" aria-invalid={!!errors.name} />{err("name")}</label>
            <label>Relationship
              <select value={draft.relation} onChange={(e) => set("relation", e.target.value)} aria-invalid={!!errors.relation}>
                <option value="" disabled>Choose…</option>
                {PEOPLE_GROUPS.map((g) => g === "Other"
                  ? <option key={g} value="Other">Other</option>
                  : <optgroup key={g} label={g}>{RELATIONS[g].map((r) => <option key={r}>{r}</option>)}</optgroup>)}
              </select>{err("relation")}
            </label>
          </div>
          {draft.relation === "Other" && <label>How do you know them? (optional)<input value={draft.label} onChange={(e) => set("label", e.target.value)} placeholder="For example: neighbour, mentor, teacher" /></label>}
          <div className="al-two">
            <label>Date of birth<input type="date" max={new Date().toISOString().slice(0, 10)} value={draft.date} onChange={(e) => set("date", e.target.value)} aria-invalid={!!errors.date} />{err("date")}</label>
            <label>Time of birth<input type="time" value={draft.timeUnknown ? "" : draft.time} disabled={draft.timeUnknown} onChange={(e) => set("time", e.target.value)} aria-invalid={!!errors.time} />{err("time")}</label>
          </div>
          <label className="al-check"><input type="checkbox" checked={draft.timeUnknown} onChange={(e) => { set("timeUnknown", e.target.checked); setErrors((x) => ({ ...x, time: "" })); }} /> I don’t know the exact time</label>
          {draft.timeUnknown && <small>Their Moon and Sun can still be read from the date. The Lagna needs a birth time.</small>}
          <div className="al-field">
            <div role="group" aria-label="Birth city">
              <span className="al-label">Birth city</span>
              <LocationAutocomplete value={draft.place?.label ?? ""} onChange={(p) => set("place", p)} dateStr={draft.date} timeStr={draft.time || "12:00"} />
            </div>
            {err("place")}
          </div>
          <label>Note (optional)<textarea rows={2} value={draft.note} onChange={(e) => set("note", e.target.value)} placeholder="Anything to remember, for example: birth time from her mother’s memory" /></label>
          <div className="al-actions">
            <button className="al-btn">{existing ? "Save changes" : "Save person"}</button>
            <Link className="al-link" to="/dashboard/people">Cancel</Link>
          </div>
        </form>
        {existing && (
          <div className="al-danger">
            {confirmDelete ? (
              <>
                <p><strong>Remove {existing.name}?</strong> Their saved birth details will be deleted from your account.</p>
                <div className="al-actions">
                  <button type="button" className="al-btn al-danger-btn" onClick={() => { deletePerson(profile, existing.id); navigate("/dashboard/people"); }}>Remove</button>
                  <button type="button" className="al-link" onClick={() => setConfirmDelete(false)}>Keep</button>
                </div>
              </>
            ) : <button type="button" className="al-link" onClick={() => setConfirmDelete(true)}>Remove {existing.name}</button>}
          </div>
        )}
      </section>
    </div>
  );
}

// ───────────────────────────── Routing ─────────────────────────────

/**
 * The account area is one static document (/dashboard); the section is read from the address.
 * Cloudflare serves it for every /dashboard/... address (public/_redirects), and links inside it
 * use the History API, so there is no reload between sections.
 */
export default function DashboardApp() {
  const { pathname } = useLocation();
  const [section, id] = pathname.replace(/^\/dashboard\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  let view: ReactNode;
  if (!section) view = <DashboardOverview />;
  else if (section === "people") view = id ? <DashboardPerson key={id} /> : <DashboardPeople />;
  else if (section === "orders") view = id ? <DashboardOrder key={id} /> : <DashboardOrders />;
  else if (section === "library") view = <DashboardLibrary />;
  else if (section === "profile") view = <DashboardProfile />;
  else view = <Navigate to="/dashboard" />;
  return (
    <DashboardLayout>
      <ParamsProvider params={id && id !== "new" ? { id } : {}}>{view}</ParamsProvider>
    </DashboardLayout>
  );
}
