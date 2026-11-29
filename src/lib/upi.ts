import QRCode from "qrcode";

/* Temporary manual-UPI collection. This whole module goes away when Razorpay
   is live: the QR is replaced by a hosted checkout and the screenshot upload by
   a signed webhook. Until then the payee details live in Vite env with a
   fallback so the page works on a fresh clone. VITE_ vars are public by
   design (they end up in the bundle) — a UPI VPA is meant to be shown to
   anyone paying you, so that is fine. */

export const UPI_VPA = import.meta.env.VITE_UPI_VPA || "gnikita432-2@okhdfcbank";
export const UPI_PAYEE_NAME = import.meta.env.VITE_UPI_PAYEE_NAME || "Nikita Gupta";

/** A upi:// intent link. On a phone this opens GPay, PhonePe, Paytm etc. with
 *  the amount already filled in, which is why we prefer it to a bare QR on
 *  mobile: nobody can pay the wrong amount by hand.
 *
 *  Built by hand rather than with URLSearchParams: that encodes spaces as
 *  "+", and several UPI apps show the plus signs verbatim in the payee name
 *  instead of decoding them. */
export function upiPayUri(amountInr: number, note: string): string {
  const params: [string, string][] = [
    ["pa", UPI_VPA],
    ["pn", UPI_PAYEE_NAME],
    ["am", amountInr.toFixed(2)],
    ["cu", "INR"],
    ["tn", note],
  ];
  const query = params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  return `upi://pay?${query}`;
}

/** QR as an inline SVG string, generated client side (this app has no server
 *  to render it on) so there is no image file to keep in sync with the price. */
export async function upiQrSvg(amountInr: number, note: string): Promise<string> {
  return QRCode.toString(upiPayUri(amountInr, note), {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    color: { dark: "#111111", light: "#ffffff" },
  });
}
