import { Privacy as Page } from "@/views/Policies";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/privacy");

export default function Route() {
  return (
    <>
      <JsonLd path="/privacy" />
      <Page />
    </>
  );
}
