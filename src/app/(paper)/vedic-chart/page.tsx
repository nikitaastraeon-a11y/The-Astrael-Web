import Page from "@/views/VedicChart";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/vedic-chart");

export default function Route() {
  return (
    <>
      <JsonLd path="/vedic-chart" />
      <Page />
    </>
  );
}
