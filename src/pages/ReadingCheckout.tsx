import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { getOffer, formatInr } from "@/data/offers";
import { upiPayUri, upiQrSvg, UPI_VPA } from "@/lib/upi";
import { RichText } from "@/components/sales/RichText";
import { OfferCover } from "@/components/sales/OfferCover";
import { CheckoutCard } from "@/components/sales/CheckoutCard";

/* Standalone sales page — the link that goes in the Instagram bio. No
   Navbar, no FooterSection, no links back into the app: someone arriving
   from a bio click should see one offer and one action. Every other page in
   this app renders <Navbar/> itself, so simply not doing that here is what
   keeps this page invisible outside a direct link. */
export default function ReadingCheckout() {
  const { offer: slug } = useParams<{ offer: string }>();
  const offer = getOffer(slug);

  const [qrSvg, setQrSvg] = useState<string | null>(null);

  useEffect(() => {
    if (!offer) return;
    let cancelled = false;
    upiQrSvg(offer.priceInr, `Astraeon ${offer.slug}`).then((svg) => {
      if (!cancelled) setQrSvg(svg);
    });
    return () => {
      cancelled = true;
    };
  }, [offer]);

  useEffect(() => {
    if (offer) document.title = `${offer.title} — Astraeon`;
  }, [offer]);

  if (!offer) return <Navigate to="/reading/blueprint" replace />;

  const payUri = upiPayUri(offer.priceInr, `Astraeon ${offer.slug}`);

  return (
    <div className="sales min-h-screen">
      <div className="mx-auto w-full max-w-[1360px] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(400px,470px)] lg:items-start lg:gap-x-16 xl:gap-x-24">
          {/* ── Hero ─────────────────────────────────────────────────── */}
          <header className="mx-auto max-w-[620px] text-center lg:col-start-1 lg:row-start-1">
            <OfferCover title={offer.title} kicker={offer.kicker} />

            <p className="mt-12 text-2xl font-bold tracking-tight sm:text-3xl">{offer.kicker}</p>
            <h1 className="mt-1 text-[clamp(2.5rem,7vw,4.25rem)]">{offer.title}</h1>

            <p className="sales-prose mt-7">{offer.tagline}</p>

            <p className="mt-9 text-2xl font-bold sm:text-3xl">
              {offer.compareAtInr ? (
                <span className="mr-3 font-medium text-[var(--ink-faint)] line-through">
                  {formatInr(offer.compareAtInr)}
                </span>
              ) : null}
              {formatInr(offer.priceInr)}
            </p>

            <div className="mt-7">
              <a href="#checkout" className="sales-btn">
                Get the report
              </a>
            </div>

            <p className="sales-prose mt-8 text-lg">
              <strong>About me:</strong> I am Nikita. I read charts the way an analyst reads data,
              classical Vedic technique and modern Western astrology, computed rather than guessed,
              and written for people who want the reasoning shown.
            </p>
          </header>

          {/* ── Checkout ─────────────────────────────────────────────── */}
          <div
            id="checkout"
            className="mt-14 scroll-mt-6 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mt-0 lg:sticky lg:top-8"
          >
            <CheckoutCard
              slug={offer.slug}
              title={offer.title}
              kicker={offer.kicker}
              priceInr={offer.priceInr}
              delivery={offer.delivery}
              qrSvg={qrSvg}
              payUri={payUri}
              upiVpa={UPI_VPA}
            />
          </div>

          {/* ── Body ─────────────────────────────────────────────────── */}
          <div className="mx-auto max-w-[620px] lg:col-start-1 lg:row-start-2">
            <section className="mt-20 text-center">
              <h2 className="text-3xl sm:text-4xl">What&rsquo;s included</h2>
              <ul className="mt-8 space-y-6 text-left">
                {offer.includes.map((item) => (
                  <li key={item} className="flex gap-4">
                    <span aria-hidden className="mt-1.5 shrink-0 text-sm text-[var(--ink-faint)]">
                      ✦
                    </span>
                    <span className="sales-prose text-lg">
                      <RichText>{item}</RichText>
                    </span>
                  </li>
                ))}
                <li className="flex gap-4">
                  <span aria-hidden className="mt-1.5 shrink-0 text-sm text-[var(--ink-faint)]">
                    ✦
                  </span>
                  <span className="sales-prose text-lg">Delivered within {offer.delivery}.</span>
                </li>
              </ul>
            </section>

            <section className="mt-24 text-center">
              <h2 className="text-[clamp(2rem,5vw,3.25rem)]">
                {offer.statement.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </h2>
              <div className="mt-10">
                <a href="#checkout" className="sales-btn">
                  Get started
                </a>
              </div>
            </section>

            {offer.body.map((block) => (
              <section key={block.heading ?? block.paragraphs[0]} className="mt-24 text-center">
                {block.heading ? <h2 className="text-3xl sm:text-4xl">{block.heading}</h2> : null}
                {block.paragraphs.map((p) => (
                  <p key={p} className="sales-prose mt-6 text-lg">
                    <RichText>{p}</RichText>
                  </p>
                ))}
              </section>
            ))}

            <section className="mt-24">
              <h2 className="text-center text-3xl sm:text-4xl">Questions</h2>
              <dl className="mt-10 space-y-8">
                {offer.faq.map((item) => (
                  <div key={item.q} className="sales-rule pt-8 first:border-t-0 first:pt-0">
                    <dt className="text-lg font-bold tracking-tight">{item.q}</dt>
                    <dd className="sales-prose mt-3 text-lg">{item.a}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <footer className="sales-rule mt-24 pt-8 pb-4 text-center text-sm text-[var(--ink-faint)]">
              <p>
                Astraeon · Reports are written by hand for reflection, not as medical, legal or
                financial advice.
              </p>
              <p className="mt-2">
                Questions before you buy? Email{" "}
                <a className="underline" href="mailto:nikita.astraeon@gmail.com">
                  nikita.astraeon@gmail.com
                </a>
              </p>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
