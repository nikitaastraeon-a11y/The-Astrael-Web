import { RefundPolicy as Page } from "@/views/Policies";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/refund-policy");

export default function Route() {
  return (
    <>
      <JsonLd path="/refund-policy" />
      <Page />
    </>
  );
}
