import Page from "@/views/Transits";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/transits");

export default function Route() {
  return (
    <>
      <JsonLd path="/transits" />
      <Page />
    </>
  );
}
