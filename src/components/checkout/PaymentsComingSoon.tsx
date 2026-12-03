import { API_URL } from "@/lib/env";
import { CONTACT_EMAIL } from "@/lib/contact";
import { CheckoutWaitlist } from "./CheckoutWaitlist";

/**
 * Stands in for the payment step while payments are closed (PAYMENTS_OPEN is false).
 * Every buy button leads here: the checkout page, Letters plans, and the dialog that
 * opens for artwork downloads and rectification. The email sign-up shows only when
 * the commerce API is configured, so the page never offers a form that cannot save.
 */
export function PaymentsComingSoon({ products = [], defaultEmail }: { products?: string[]; defaultEmail?: string }) {
  return (
    <div className="al-soon" role="status">
      <p className="al-eyebrow">Payments coming soon</p>
      <p><strong>We’re setting up secure payments.</strong> You can’t pay on the site just yet, and nothing has been charged.</p>
      {API_URL && <CheckoutWaitlist products={products} defaultEmail={defaultEmail} />}
      <p className="al-fine">Questions? Write to <a className="al-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
    </div>
  );
}
