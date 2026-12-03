import DashboardApp from "@/views/Dashboard";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/dashboard");
export const dynamicParams = false;

// One static document: the section is read from the address in the browser, and
// Cloudflare serves it for every /dashboard/... address (public/_redirects).
export function generateStaticParams() {
  return [{ slug: [] }];
}

export default function Route() {
  return <DashboardApp />;
}
