import PaperShell from "@/components/PaperShell";
import NotFound from "@/views/NotFound";
import { NOT_FOUND } from "@/lib/seo";

export const metadata = { title: { absolute: NOT_FOUND.title }, description: NOT_FOUND.description, robots: { index: false, follow: false } };

export default function NotFoundPage() {
  return <PaperShell><NotFound /></PaperShell>;
}
