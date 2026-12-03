import Page from "@/views/Letters";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/letters");

export default function Route() {
  return (
    <>
      <JsonLd path="/letters" />
      <Page />
    </>
  );
}
