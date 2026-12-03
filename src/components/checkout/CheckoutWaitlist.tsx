import { useState, type KeyboardEvent } from "react";
import { API_URL, TURNSTILE_SITE_KEY } from "@/lib/env";
import { Turnstile } from "./Turnstile";

type State = { kind: "idle" | "sending" } | { kind: "done"; email: string } | { kind: "error"; message: string };

/**
 * Shown in place of the payment block while payments are closed (NEXT_PUBLIC_PAYMENTS_OPEN=false).
 * Not a <form>: it sits inside checkout's own form, so it submits on its button and on Enter.
 * POST /v1/waitlist always answers 202 {"status":"ok"}, also for an email already on the list.
 */
export function CheckoutWaitlist({ products, defaultEmail = "" }: { products: string[]; defaultEmail?: string }) {
  const [email, setEmail] = useState(defaultEmail);
  const [token, setToken] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [state, setState] = useState<State>({ kind: "idle" });

  async function submit() {
    const address = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(address)) return setState({ kind: "error", message: "Enter an email address so we can tell you when checkout opens." });
    if (TURNSTILE_SITE_KEY && !token) return setState({ kind: "error", message: "Please complete the check above the button first." });
    setState({ kind: "sending" });
    try {
      if (!API_URL) throw new Error("NEXT_PUBLIC_API_URL is not set");
      const res = await fetch(API_URL + "/v1/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: address, source: "checkout", products, turnstile_token: token }),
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
    return <p role="status" className="al-note">Thank you. We’ll email <strong>{state.email}</strong> as soon as checkout opens.</p>;
  }
  return (
    <div className="al-form al-waitlist" role="group" aria-labelledby="checkout-waitlist">
      <p id="checkout-waitlist">Purchases open soon — leave your email and we’ll tell you as soon as checkout opens.</p>
      <label>
        Email address
        <input type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={onKey} />
      </label>
      <Turnstile onToken={setToken} resetKey={resetKey} />
      <button type="button" className="al-btn al-btn-block" onClick={submit} disabled={state.kind === "sending"}>
        {state.kind === "sending" ? "Saving…" : "Tell me when checkout opens"}
      </button>
      {state.kind === "error" && <p role="alert">{state.message}</p>}
    </div>
  );
}
