import { Terms as Page } from "@/views/Policies";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/terms");

export default function Route() {
  return (
    <>
      <JsonLd path="/terms" />
      <Page />
    </>
  );
}
