import Page from "@/views/NavamsaStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/charts");

export default function Route() {
  return (
    <>
      <JsonLd path="/charts" />
      <Page />
    </>
  );
}
