import { seoFor } from "@/lib/seo";

/** What the static HTML of a browser-only page contains: its heading and description, for crawlers and first paint. Server component. */
export default function PageStub({ path }: { path: string }) {
  const seo = seoFor(path);
  return (
    <main className="al-page" aria-busy="true">
      <h1>{seo.title.replace(" · The Astrael", "")}</h1>
      <p className="al-intro">{seo.description}</p>
    </main>
  );
}
