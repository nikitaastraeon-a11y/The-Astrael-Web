import Page from "@/views/Shop";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/shop");

export default function Route() {
  return (
    <>
      <JsonLd path="/shop" />
      <Page />
    </>
  );
}
