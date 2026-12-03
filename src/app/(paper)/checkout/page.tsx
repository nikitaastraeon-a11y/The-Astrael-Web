import Page from "@/views/Checkout";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/checkout");

export default function Route() {
  return (
    <>
      <JsonLd path="/checkout" />
      <Page />
    </>
  );
}
