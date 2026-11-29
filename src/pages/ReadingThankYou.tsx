import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

export default function ReadingThankYou() {
  const [params] = useSearchParams();
  const ref = params.get("ref");

  useEffect(() => {
    document.title = "Order received — Astraeon";
  }, []);

  return (
    <div className="sales min-h-screen">
      <main className="mx-auto flex min-h-screen max-w-[560px] flex-col justify-center px-6 py-20 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--ink-faint)]">
          Astraeon
        </p>
        <h1 className="mt-4 text-[clamp(2.25rem,6vw,3.25rem)]">Got it.</h1>

        {ref ? (
          <p className="mt-6 text-sm text-[var(--ink-soft)]">
            Your order reference is{" "}
            <code className="rounded border border-[var(--line)] bg-[var(--wash)] px-2 py-1 font-semibold">
              {ref}
            </code>
          </p>
        ) : null}

        <p className="sales-prose mt-8">
          Your details and your payment screenshot are with me. I check payments by hand, usually
          within a few hours, and you will get a confirmation email once I do.
        </p>
        <p className="sales-prose mt-5">
          Then I compute your chart and write the report. It lands in your inbox, not on a dashboard.
        </p>

        <p className="mt-10 text-sm text-[var(--ink-soft)]">
          Something wrong with a birth detail? Email{" "}
          <a className="underline" href="mailto:nikita.astraeon@gmail.com">
            nikita.astraeon@gmail.com
          </a>{" "}
          {ref ? `quoting ${ref}` : "with your name"} and I will fix it before I start.
        </p>
      </main>
    </div>
  );
}
