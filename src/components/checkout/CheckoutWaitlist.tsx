import { useState, type KeyboardEvent } from "react";
import { API_URL, TURNSTILE_SITE_KEY } from "@/lib/env";
import { Turnstile } from "./Turnstile";

type State = { kind: "idle" | "sending" } | { kind: "done"; email: string } | { kind: "error"; message: string };

interface Copy { intro: string; cta: string; done: string }
const CHECKOUT_COPY: Copy = {
  intro: "Leave your email and we’ll tell you as soon as checkout opens.",
  cta: "Tell me when checkout opens",
  done: "as soon as checkout opens",
};

/**
 * An email sign-up that posts to the commerce API's waitlist. Checkout shows it inside
 * "Payments coming soon"; the app waitlist uses it with source "app" and its own copy.
 * Not a <form>: it sits inside checkout's own form, so it submits on its button and on Enter.
 * POST /v1/waitlist always answers 202 {"status":"ok"}, also for an email already on the list.
 */
export function CheckoutWaitlist({ products = [], defaultEmail = "", source = "checkout", copy = CHECKOUT_COPY }: { products?: string[]; defaultEmail?: string; source?: string; copy?: Copy }) {
  const [email, setEmail] = useState(defaultEmail);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit() {
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) return setState({ kind: "error", message: "Enter your email address." });
    if (TURNSTILE_SITE_KEY && !token) return setState({ kind: "error", message: "Please complete the check above the button first." });
    setState({ kind: "sending" });
    try {
      if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not set");
      const res = await fetch(API_URL + "/v1/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address, source, products, turnstile_token: token }),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      setState({ kind: "done", email: address });
    } catch {
      // A Turnstile token works once, so a retry needs a fresh one.
      setToken("");
      setResetKey((n) => n + 1);
      setState({ kind: "error", message: "We couldn’t save your email just now. Please try again in a minute." });
    }
  }

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { e.preventDefault(); submit(); }
  };

  if (state.kind === "done") {
    return <p role="status" className="al-note">Thank you. We’ll email <strong>{state.email}</strong> {copy.done}.</p>;
  }
  return (
    <div className="al-form al-waitlist" role="group" aria-labelledby={source + "-waitlist"}>
      <p id={source + "-waitlist"}>{copy.intro}</p>
      <label>
        Email address
        <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={onKey} />
      </label>
      <Turnstile onToken={setToken} resetKey={resetKey} />
      <button type="button" className="al-btn al-btn-block" onClick={submit} disabled={state.kind === "sending"}>
        {state.kind === "sending" ? "Saving…" : copy.cta}
      </button>
      {state.kind === "error" && <p role="alert">{state.message}</p>}
    </div>
  );
}
