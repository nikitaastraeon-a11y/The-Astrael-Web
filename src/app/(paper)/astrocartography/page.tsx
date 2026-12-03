import Page from "@/views/AstroCartography";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/astrocartography");

export default function Route() {
  return (
    <>
      <JsonLd path="/astrocartography" />
      <Page />
    </>
  );
}
