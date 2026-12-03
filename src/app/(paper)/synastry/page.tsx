import Page from "@/views/SynastryStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/synastry");

export default function Route() {
  return (
    <>
      <JsonLd path="/synastry" />
      <Page />
    </>
  );
}
