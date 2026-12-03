import Page from "@/views/Reviews";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/reviews");

export default function Route() {
  return (
    <>
      <JsonLd path="/reviews" />
      <Page />
    </>
  );
}
