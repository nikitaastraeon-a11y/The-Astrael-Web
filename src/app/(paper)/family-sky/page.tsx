import Page from "@/views/FamilySky";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/family-sky");

export default function Route() {
  return (
    <>
      <JsonLd path="/family-sky" />
      <Page />
    </>
  );
}
