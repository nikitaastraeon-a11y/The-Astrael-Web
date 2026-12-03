"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "@/lib/router";
import QRCode from "qrcode";
import { Check, Lock, Pencil } from "lucide-react";
import { cartItems, formatPrice, grantAccess, hasAccess, letterPlan, rectification, regions, setQuantity, type ArtCheckout, type Item, type Region } from "@/lib/commerce";
import { ContactForm, PaperPage } from "@/components/PaperPage";
import LocationAutocomplete, { type LocationData } from "@/components/birthsky/LocationAutocomplete";
import { useAuth } from "@/contexts/AuthContext";
import { useRegion } from "@/hooks/useRegion";
import { intakeFor } from "@/data/reportIntake";
import { normalizeEmail, readDemo, writeDemo, type DemoProfile } from "@/lib/demoStore";
import { groupOf, PEOPLE_GROUPS, peopleFor, personLine, relationLabel, type SavedPerson } from "@/lib/account";
import { PAYMENTS_OPEN } from "@/lib/env";
import { PaymentsComingSoon } from "@/components/checkout/PaymentsComingSoon";

// ─────────────────────────────────────────────────────────────────────────────
// Shared payment block. Currency is fixed by the visitor's location (useRegion).
// ─────────────────────────────────────────────────────────────────────────────

function PriceNote({ region }: { region: Region }) {
  return <p className="al-fine">Prices in {regions[region].currency}, set for {regions[region].name} from your location.</p>;
}

function PayBlock({ region, amountUsd, label }: { region: Region; amountUsd: number; label?: string }) {
  const [qr, setQr] = useState("");
  const total = formatPrice(amountUsd, region);
  useEffect(() => {
    let live = true;
    setQr("");
    if (region === "IN" && amountUsd) QRCode.toDataURL("THE ASTRAEL DEMO ONLY | " + total).then((src) => { if (live) setQr(src); });
    return () => { live = false; };
  }, [region, amountUsd, total]);
  return (
    <div className="al-pay">
      {region === "IN" ? (
        <div className="al-qr">{qr && <img alt="UPI QR code" src={qr} />}<span><strong>Pay with UPI</strong><br /><small>Scan with any UPI app, or tap Pay on your phone.</small></span></div>
      ) : (
        <div className="al-card-pay"><Lock size={16} /><span><strong>Card, Apple Pay or Google Pay</strong><br /><small>The live shop opens a secure card form here.</small></span></div>
      )}
      <button className="al-btn al-btn-block">{label ?? `Pay ${total}`}</button>
    </div>
  );
}

/** Letters, rectification and artwork: no birth details needed, just contact and pay. */
function SimpleCheckout({ item, onComplete }: { item: Item; onComplete: () => void }) {
  const { profile } = useAuth();
  const region = useRegion();
  function pay(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const email = profile?.email ?? normalizeEmail(String(data.get("email")));
    const name = profile?.full_name ?? String(data.get("name")).trim();
    saveOrder({ email, name, items: [{ id: item.id, title: item.title }], totalUsd: item.priceUsd, region });
    grantAccess(item.id.startsWith("letters-") ? [item.id, "letters"] : [item.id]);
    onComplete();
  }
  if (!PAYMENTS_OPEN) {
    return (
      <div className="al-form">
        <div className="al-line"><strong>{item.title}</strong><strong>{formatPrice(item.priceUsd, region)}</strong></div>
        <PriceNote region={region} />
        <PaymentsComingSoon products={[item.id]} defaultEmail={profile?.email} />
      </div>
    );
  }
  return (
    <form className="al-form" onSubmit={pay}>
      <div className="al-line"><strong>{item.title}</strong><strong>{formatPrice(item.priceUsd, region)}</strong></div>
      <PriceNote region={region} />
      <ContactForm />
      <PayBlock region={region} amountUsd={item.priceUsd} />
    </form>
  );
}

function saveOrder(order: Record<string, unknown> & { region: Region }) {
  const full = { id: crypto.randomUUID(), date: new Date().toISOString(), currency: regions[order.region].currency, ...order };
  writeDemo("orders", [...readDemo<unknown[]>("orders", []), full]);
  return full;
}

// ─────────────────────────────────────────────────────────────────────────────
// Report checkout: who the reading is for → where to send it → pay.
// ─────────────────────────────────────────────────────────────────────────────

interface Person { name: string; date: string; time: string; timeUnknown: boolean; place: LocationData | null }
interface Draft { gift: boolean; person: Person; partner: Person; answers: Record<string, string>; note: string; contactName: string; email: string; saveBirth: boolean }
type Errors = Record<string, string>;

const emptyPerson = (name = ""): Person => ({ name, date: "", time: "", timeUnknown: false, place: null });
const fromProfile = (p: DemoProfile): Person => p.birth
  ? { name: p.full_name, date: p.birth.date, time: p.birth.time, timeUnknown: false, place: { city: p.birth.city, label: p.birth.city, lat: p.birth.lat, lon: p.birth.lng, timezone: p.birth.timezone, utcOffset: 0 } }
  : emptyPerson(p.full_name);
const today = () => new Date().toISOString().slice(0, 10);

function validatePerson(p: Person, prefix: string, errors: Errors) {
  if (!p.name.trim()) errors[prefix + "name"] = "Enter a name for the reading.";
  if (!p.date) errors[prefix + "date"] = "Enter the date of birth.";
  else if (p.date > today()) errors[prefix + "date"] = "The date of birth cannot be in the future.";
  if (!p.timeUnknown && !p.time) errors[prefix + "time"] = "Enter the birth time, or tick “I don’t know the exact time”.";
  if (!p.place) errors[prefix + "place"] = "Choose the birth city from the list.";
}

function Field({ label, error, hint, group, children }: { label: string; error?: string; hint?: ReactNode; group?: boolean; children: ReactNode }) {
  // `group` is for composite inputs (the city search has its own buttons), which must not sit inside a <label>.
  return (
    <div className={"al-field" + (error ? " has-error" : "")}>
      {group ? <div role="group" aria-label={label}><span className="al-label">{label}</span>{children}</div> : <label>{label}{children}</label>}
      {hint && !error && <small>{hint}</small>}
      {error && <small role="alert" className="al-error">{error}</small>}
    </div>
  );
}

function PersonFields({ value, onChange, prefix, errors, who }: { value: Person; onChange: (p: Person) => void; prefix: string; errors: Errors; who: string }) {
  const set = <K extends keyof Person>(k: K, v: Person[K]) => onChange({ ...value, [k]: v });
  return (
    <div className="al-person">
      <Field label={`${who} name`} error={errors[prefix + "name"]}>
        <input value={value.name} onChange={(e) => set("name", e.target.value)} autoComplete={prefix ? "off" : "name"} data-field={prefix + "name"} />
      </Field>
      <div className="al-two">
        <Field label="Date of birth" error={errors[prefix + "date"]}>
          <input type="date" max={today()} value={value.date} onChange={(e) => set("date", e.target.value)} data-field={prefix + "date"} />
        </Field>
        <Field label="Time of birth" error={errors[prefix + "time"]} hint={value.timeUnknown ? "Nikita will read the chart from the date and place. The rising sign and houses are less precise without a time." : "From a birth certificate if you have one."}>
          <input type="time" value={value.timeUnknown ? "" : value.time} disabled={value.timeUnknown} onChange={(e) => set("time", e.target.value)} data-field={prefix + "time"} />
        </Field>
      </div>
      <label className="al-check"><input type="checkbox" checked={value.timeUnknown} onChange={(e) => onChange({ ...value, timeUnknown: e.target.checked, time: e.target.checked ? "" : value.time })} /> I don’t know the exact time</label>
      <Field group label="Place of birth" error={errors[prefix + "place"]} hint="Start typing a city, then choose it from the list.">
        <span data-field={prefix + "place"}><LocationAutocomplete value={value.place?.label ?? ""} onChange={(place) => set("place", place)} dateStr={value.date} timeStr={value.time || "12:00"} /></span>
      </Field>
    </div>
  );
}

const fromSaved = (p: SavedPerson): Person => ({ name: p.name, date: p.birth.date, time: p.timeUnknown ? "" : p.birth.time, timeUnknown: p.timeUnknown, place: { city: p.birth.city, label: p.birth.city, lat: p.birth.lat, lon: p.birth.lng, timezone: p.birth.timezone, utcOffset: 0 } });

/** Fills a person's birth details from someone saved under People on the dashboard. */
function PeoplePicker({ people, onPick, preferPartner = false }: { people: SavedPerson[]; onPick: (p: Person) => void; preferPartner?: boolean }) {
  if (!people.length) return null;
  const groups = preferPartner ? ["Partner" as const, ...PEOPLE_GROUPS.filter((g) => g !== "Partner")] : PEOPLE_GROUPS;
  return (
    <Field label="Choose from your people" hint={<>Or type their details below. <Link className="al-link" to="/dashboard/people">Manage your people</Link></>}>
      <select value="" onChange={(e) => { const p = people.find((x) => x.id === e.target.value); if (p) onPick(fromSaved(p)); }}>
        <option value="">Choose someone you’ve saved…</option>
        {groups.map((g) => {
          const list = people.filter((p) => groupOf(p.relation) === g);
          return list.length ? <optgroup key={g} label={g}>{list.map((p) => <option key={p.id} value={p.id}>{p.name} · {relationLabel(p)}</option>)}</optgroup> : null;
        })}
      </select>
    </Field>
  );
}

function Step({ n, title, state, summary, onEdit, children }: { n: number; title: string; state: "open" | "done" | "next"; summary?: ReactNode; onEdit?: () => void; children?: ReactNode }) {
  return (
    <section className={"al-step is-" + state} aria-current={state === "open" ? "step" : undefined}>
      <header>
        <span className="al-step-n">{state === "done" ? <Check size={14} /> : n}</span>
        <h2>{title}</h2>
        {state === "done" && onEdit && <button type="button" className="al-link al-edit" onClick={onEdit}><Pencil size={13} /> Change</button>}
      </header>
      {state === "done" && summary && <div className="al-step-summary">{summary}</div>}
      {state === "open" && <div className="al-step-body">{children}</div>}
    </section>
  );
}

function ReportCheckout({ onDone }: { onDone: (order: ReturnType<typeof saveOrder>) => void }) {
  const { profile, saveBirth } = useAuth();
  const region = useRegion();
  const [items, setItems] = useState(cartItems);
  const needsPartner = items.some((i) => intakeFor(i.id).partner);
  const prompts = items.flatMap((i) => { const p = intakeFor(i.id).prompt; return p ? [{ id: i.id, title: i.title, ...p }] : []; });

  // Smart defaults: start from the saved profile, then any unfinished draft from this browser.
  const [draft, setDraft] = useState<Draft>(() => {
    const base: Draft = { gift: false, person: profile ? fromProfile(profile) : emptyPerson(), partner: emptyPerson(), answers: {}, note: "", contactName: profile?.full_name ?? "", email: profile?.email ?? "", saveBirth: true };
    const saved = readDemo<Draft | null>("checkout-draft", null);
    return saved ? { ...base, ...saved, ...(profile ? { contactName: profile.full_name, email: profile.email } : {}) } : base;
  });
  useEffect(() => { writeDemo("checkout-draft", draft); }, [draft]);
  const hasSavedBirth = !!profile?.birth;
  const people = profile ? peopleFor(profile) : [];
  const [step, setStep] = useState<1 | 2 | 3>(() => (hasSavedBirth && !prompts.some((p) => p.required) && !needsPartner ? (profile ? 3 : 2) : 1));
  const [errors, setErrors] = useState<Errors>({});
  const [editingSaved, setEditingSaved] = useState(!hasSavedBirth);
  const [noteOpen, setNoteOpen] = useState(!!draft.note);
  const formRef = useRef<HTMLFormElement>(null);
  const total = items.reduce((s, i) => s + i.priceUsd, 0);
  const update = (patch: Partial<Draft>) => setDraft((d) => ({ ...d, ...patch }));

  const focusFirstError = (errs: Errors) => {
    const first = Object.keys(errs)[0];
    requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"] input, input[data-field="${first}"], textarea[data-field="${first}"]`)?.focus());
  };
  function finishStep1() {
    const errs: Errors = {};
    validatePerson(draft.person, "", errs);
    if (needsPartner) validatePerson(draft.partner, "partner.", errs);
    for (const p of prompts) if (p.required && !(draft.answers[p.id] ?? "").trim()) errs["answer." + p.id] = "Nikita needs this to prepare your reading.";
    setErrors(errs);
    if (Object.keys(errs).length) { focusFirstError(errs); return; }
    setStep(profile ? 3 : 2);
  }
  function finishStep2() {
    const errs: Errors = {};
    if (!draft.contactName.trim()) errs.contactName = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(draft.email.trim())) errs.email = "Enter an email address where Nikita can send your reading.";
    setErrors(errs);
    if (Object.keys(errs).length) { focusFirstError(errs); return; }
    setStep(3);
  }
  function pay(e: FormEvent) {
    e.preventDefault();
    if (step === 1) return finishStep1();
    if (step === 2) return finishStep2();
    if (!PAYMENTS_OPEN) return; // Payments are closed: step 3 shows "Payments coming soon" instead.
    const p = draft.person;
    const order = saveOrder({
      name: draft.contactName.trim(), email: normalizeEmail(draft.email), region, totalUsd: total,
      items: items.map((i) => ({ id: i.id, title: i.title, answer: draft.answers[i.id]?.trim() || undefined })),
      readingFor: { gift: draft.gift, ...p }, partner: needsPartner ? draft.partner : undefined, note: draft.note.trim() || undefined,
    });
    if (profile && !draft.gift && draft.saveBirth && p.place && !p.timeUnknown) {
      saveBirth({ date: p.date, time: p.time, city: p.place.label, lat: p.place.lat, lng: p.place.lon, timezone: p.place.timezone });
    }
    writeDemo("cart", []);
    writeDemo("checkout-draft", null);
    onDone(order);
  }

  if (!items.length) return <div className="al-empty"><p>Your cart is empty.</p><Link className="al-btn" to="/shop">Explore the shop</Link></div>;

  const remove = (id: string) => { setQuantity(id, 0); setItems(cartItems()); };
  const who = draft.gift ? "Their" : "Your";

  return (
    <div className="al-checkout">
      <form ref={formRef} className="al-steps" onSubmit={pay} noValidate>
        <ol className="al-progress" aria-label="Checkout progress">
          <li className="is-done"><Check size={12} /> Cart</li>
          <li className={step > 1 ? "is-done" : "is-current"}>{step > 1 && <Check size={12} />} Birth details</li>
          {!profile && <li className={step > 2 ? "is-done" : step === 2 ? "is-current" : ""}>{step > 2 && <Check size={12} />} Contact</li>}
          <li className={step === 3 ? "is-current" : ""}>Payment</li>
        </ol>

        <Step n={1} title={draft.gift ? "Who is the reading for?" : "Your birth details"} state={step === 1 ? "open" : "done"} onEdit={() => setStep(1)}
          summary={<><p>{personLine(draft.person)}</p>{needsPartner && <p>Partner: {personLine(draft.partner)}</p>}{prompts.map((pr) => draft.answers[pr.id] ? <p key={pr.id}><em>{pr.label.replace(" (optional)", "")}:</em> {draft.answers[pr.id]}</p> : null)}</>}>
          <p className="al-step-lede">Nikita prepares each reading by hand from the exact moment and place of birth.</p>
          <div className="al-segment" role="radiogroup" aria-label="Who is the reading for?">
            <button type="button" role="radio" aria-checked={!draft.gift} onClick={() => update({ gift: false, person: profile ? fromProfile(profile) : { ...draft.person, name: draft.person.name } })}>For me</button>
            <button type="button" role="radio" aria-checked={draft.gift} onClick={() => update({ gift: true, person: emptyPerson() })}>A gift for someone</button>
          </div>

          {draft.gift && <PeoplePicker people={people} onPick={(person) => update({ person })} />}

          {hasSavedBirth && !draft.gift && !editingSaved ? (
            <div className="al-saved">
              <span><Check size={16} /></span>
              <div><strong>Using your saved birth details</strong><p>{personLine(draft.person)}</p></div>
              <button type="button" className="al-link" onClick={() => setEditingSaved(true)}>Edit</button>
            </div>
          ) : (
            <PersonFields value={draft.person} onChange={(person) => update({ person })} prefix="" errors={errors} who={who} />
          )}

          {needsPartner && (
            <fieldset className="al-partner">
              <legend>Partner’s birth details</legend>
              <p className="al-fine">The synastry reading compares both charts.</p>
              <PeoplePicker people={people} onPick={(partner) => update({ partner })} preferPartner />
              <PersonFields value={draft.partner} onChange={(partner) => update({ partner })} prefix="partner." errors={errors} who="Partner’s" />
            </fieldset>
          )}

          {prompts.map((pr) => (
            <Field key={pr.id} label={pr.label} error={errors["answer." + pr.id]} hint={items.length > 1 ? `For ${pr.title}` : undefined}>
              <textarea rows={3} placeholder={pr.placeholder} value={draft.answers[pr.id] ?? ""} onChange={(e) => update({ answers: { ...draft.answers, [pr.id]: e.target.value } })} data-field={"answer." + pr.id} />
            </Field>
          ))}

          {noteOpen ? (
            <Field label="Anything you would like Nikita to focus on? (optional)">
              <textarea rows={2} value={draft.note} onChange={(e) => update({ note: e.target.value })} placeholder="For example: career, a relationship, a move" />
            </Field>
          ) : (
            <button type="button" className="al-link al-add" onClick={() => setNoteOpen(true)}>+ Add a note for Nikita (optional)</button>
          )}

          {profile && !draft.gift && (!hasSavedBirth || editingSaved) && (
            <label className="al-check"><input type="checkbox" checked={draft.saveBirth} onChange={(e) => update({ saveBirth: e.target.checked })} /> Save these birth details to my account</label>
          )}
          <button className="al-btn al-btn-block">Continue</button>
          <p className="al-fine al-center"><Lock size={12} /> Birth details are used only to prepare your reading.</p>
        </Step>

        {!profile && (
          <Step n={2} title="Where should Nikita send it?" state={step === 2 ? "open" : step > 2 ? "done" : "next"} onEdit={() => setStep(2)} summary={<p>{draft.contactName} · {draft.email}</p>}>
            <Field label="Your name" error={errors.contactName}>
              <input value={draft.contactName} onChange={(e) => update({ contactName: e.target.value })} autoComplete="name" data-field="contactName" />
            </Field>
            <Field label="Email address" error={errors.email} hint="Your reading and order confirmation go here.">
              <input type="email" inputMode="email" value={draft.email} onChange={(e) => update({ email: e.target.value })} autoComplete="email" data-field="email" />
            </Field>
            <button className="al-btn al-btn-block">Continue to payment</button>
            <p className="al-fine al-center">No account needed. <Link className="al-link" to="/login" state={{ from: "/checkout" }}>Sign in</Link> to use saved details.</p>
          </Step>
        )}

        {profile && step === 3 && (
          <p className="al-sending">Sending to <strong>{profile.email}</strong></p>
        )}

        <Step n={profile ? 2 : 3} title="Payment" state={step === 3 ? "open" : "next"}>
          {PAYMENTS_OPEN
            ? <PayBlock region={region} amountUsd={total} />
            : <PaymentsComingSoon products={items.map((i) => i.id)} defaultEmail={profile?.email ?? draft.email} />}
        </Step>
      </form>

      <aside className="al-summary" aria-label="Order summary">
        <h2>Your order</h2>
        <ul>
          {items.map((i) => (
            <li key={i.id}>
              <img src={i.imageUrl} alt="" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/logo.svg"; }} />
              <div><strong>{i.title}</strong><small>{i.category}</small><button type="button" className="al-link al-remove" onClick={() => remove(i.id)}>Remove</button></div>
              <span>{formatPrice(i.priceUsd, region)}</span>
            </li>
          ))}
        </ul>
        <div className="al-total"><span>Total</span><strong>{formatPrice(total, region)}</strong></div>
        <PriceNote region={region} />
        <ul className="al-assure">
          <li><Check size={14} /> Prepared personally by Nikita</li>
          <li><Check size={14} /> Sent to your email</li>
          <li><Check size={14} /> No account needed</li>
        </ul>
      </aside>
    </div>
  );
}

type Order = ReturnType<typeof saveOrder> & { name?: string; email?: string; readingFor?: Person & { gift: boolean } };

function OrderConfirmed({ order }: { order: Order }) {
  const { profile, signUp, saveBirth } = useAuth();
  const [saved, setSaved] = useState<"" | "ok" | string>("");
  const first = (order.name ?? "").split(" ")[0];
  const p = order.readingFor;
  const saveDetails = () => {
    const err = signUp(order.name ?? "", order.email ?? "");
    if (err) { setSaved(err); return; }
    if (p && !p.gift && p.place && !p.timeUnknown) saveBirth({ date: p.date, time: p.time, city: p.place.label, lat: p.place.lat, lng: p.place.lon, timezone: p.place.timezone });
    setSaved("ok");
  };
  return (
    <div className="al-confirmed">
      <p className="al-eyebrow">Order confirmed</p>
      <h2>Thank you{first ? `, ${first}` : ""}.</h2>
      <p className="al-lede">Nikita has everything needed to prepare your reading.</p>
      <ol className="al-next">
        <li><strong>Confirmation</strong><span>A receipt goes to {order.email}.</span></li>
        <li><strong>Nikita prepares your reading</strong><span>Each chart is read personally, not generated.</span></li>
        <li><strong>Your reading arrives</strong><span>Sent to the same email address.</span></li>
      </ol>
      {p && <p className="al-fine">Reading for: {personLine(p)}. If anything is wrong, reply to the confirmation email.</p>}
      {!profile && saved !== "ok" && (
        <div className="al-save-card">
          <div><strong>Save your details for next time</strong><p>Keep your birth details so your next reading takes one tap.</p></div>
          <button type="button" className="al-btn al-ghost" onClick={saveDetails}>Save my details</button>
          {saved && <p role="alert" className="al-error">{saved}</p>}
        </div>
      )}
      {saved === "ok" && <p role="status" className="al-note">Saved. Your next checkout starts with these details filled in.</p>}
      <p><Link className="al-link" to="/shop">Back to the shop</Link></p>
    </div>
  );
}

/**
 * While payments are closed the checkout steps are switched off: the page lists what the
 * visitor chose, with prices, and says payments are coming soon. Set PAYMENTS_OPEN (lib/env.ts)
 * to bring the full checkout back.
 */
function ClosedCheckout({ special }: { special?: Item }) {
  const { profile } = useAuth();
  const region = useRegion();
  const [lines] = useState<Item[]>(() => (special ? [special] : cartItems()));
  const back = special ? (special.id === "rectification" ? "/rectification" : "/letters") : "/shop";
  if (!lines.length) return <div className="al-empty"><p>Your cart is empty.</p><Link className="al-btn" to="/shop">Explore the shop</Link></div>;
  const total = lines.reduce((sum, line) => sum + line.priceUsd, 0);
  return (
    <div className="al-form">
      {lines.map((line) => <div key={line.id} className="al-line"><span>{line.title}</span><strong>{formatPrice(line.priceUsd, region)}</strong></div>)}
      {lines.length > 1 && <div className="al-line"><strong>Total</strong><strong>{formatPrice(total, region)}</strong></div>}
      <PriceNote region={region} />
      <PaymentsComingSoon products={lines.map((line) => line.id)} defaultEmail={profile?.email} />
      <p><Link className="al-btn al-ghost" to={back}>{special ? "Go back" : "Back to the shop"}</Link></p>
    </div>
  );
}

export default function Checkout() {
  const [params] = useSearchParams();
  const [simpleDone, setSimpleDone] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const id = params.get("item");
  const special = letterPlan(id) ?? (id === "rectification" ? rectification : undefined);
  const paid = useMemo(() => special && hasAccess(special.id), [special, simpleDone]);

  if (!PAYMENTS_OPEN) {
    return <PaperPage title="Payments are coming soon"><ClosedCheckout special={special} /></PaperPage>;
  }

  if (special) {
    return (
      <PaperPage title={simpleDone || paid ? "Order confirmed" : "Checkout"}>
        {simpleDone || paid
          ? <><p>Your purchase is complete.</p><Link className="al-btn" to={id === "rectification" ? "/rectification" : "/letters"}>{id === "rectification" ? "Reveal birth time" : "Open your membership"}</Link></>
          : <SimpleCheckout item={special} onComplete={() => setSimpleDone(true)} />}
      </PaperPage>
    );
  }
  return (
    <PaperPage wide title={order ? "Thank you" : "Checkout"}>
      {order ? <OrderConfirmed order={order} /> : <ReportCheckout onDone={(o) => { setOrder(o as Order); window.scrollTo({ top: 0 }); }} />}
    </PaperPage>
  );
}

// Keep the studio mounted during checkout so the paid file matches the artwork on screen.
export function ArtworkCheckout({ initial = null }: { initial?: ArtCheckout | null }) {
  const [request, setRequest] = useState<ArtCheckout | null>(initial);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = useRef<ArtCheckout | null>(initial);
  const finish = (paidOk: boolean) => { current.current?.finish(paidOk); current.current = null; dialog.current?.close(); setRequest(null); };
  useEffect(() => {
    const open = (event: Event) => { const req = (event as CustomEvent<ArtCheckout>).detail; current.current?.finish(false); current.current = req; setRequest(req); };
    window.addEventListener("astrael:art-checkout", open);
    return () => { window.removeEventListener("astrael:art-checkout", open); current.current?.finish(false); };
  }, []);
  useEffect(() => { if (request && !dialog.current?.open) dialog.current?.showModal(); }, [request]);
  return (
    <dialog ref={dialog} className="al-dialog" onCancel={(e) => { e.preventDefault(); finish(false); }}>
      {request && <><button className="al-link" onClick={() => finish(false)}>Back</button><h2>{request.item.title}</h2><SimpleCheckout item={request.item} onComplete={() => finish(true)} /></>}
    </dialog>
  );
}
