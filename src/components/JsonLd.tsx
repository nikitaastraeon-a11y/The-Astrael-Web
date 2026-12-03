import { SITE_URL } from "@/lib/env";
import { jsonLdFor } from "@/lib/seo";

/** The route's schema.org blocks, in the page's static HTML. Server component. */
export default function JsonLd({ path }: { path: string }) {
  if (!SITE_URL) return null;
  return (
    <>
      {jsonLdFor(path, SITE_URL).map((block, i) => (
        // "<" is escaped so no text in the data can close the script element.
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(block).replace(/</g, "\\u003c") }} />
      ))}
    </>
  );
}
