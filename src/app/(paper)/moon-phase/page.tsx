import Page from "@/views/MoonPhase";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/moon-phase");

export default function Route() {
  return (
    <>
      <JsonLd path="/moon-phase" />
      <Page />
    </>
  );
}
