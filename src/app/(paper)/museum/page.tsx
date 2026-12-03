import Page from "@/views/Museum";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/museum");

export default function Route() {
  return (
    <>
      <JsonLd path="/museum" />
      <Page />
    </>
  );
}
