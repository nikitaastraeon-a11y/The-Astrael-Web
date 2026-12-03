import Page from "@/views/ChartStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/chart-studio");

export default function Route() {
  return (
    <>
      <JsonLd path="/chart-studio" />
      <Page />
    </>
  );
}
