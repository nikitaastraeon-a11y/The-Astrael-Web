"use client";
import { Link } from "@/lib/router";
import { PaperPage } from "@/components/PaperPage";

export default function NotFound() {
  return (
    <PaperPage sky="night" title="This part of the sky is empty" intro="No page lives at this address. The stars you are looking for may have moved.">
      <p><Link className="al-btn" to="/">Back to The Astrael</Link></p>
    </PaperPage>
  );
}
