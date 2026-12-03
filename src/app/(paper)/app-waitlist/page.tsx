import { Waitlist as Page } from "@/views/Community";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/app-waitlist");

export default function Route() {
  return (
    <>
      <JsonLd path="/app-waitlist" />
      <Page />
    </>
  );
}
