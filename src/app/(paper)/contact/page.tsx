import { Contact as Page } from "@/views/Policies";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/contact");

export default function Route() {
  return (
    <>
      <JsonLd path="/contact" />
      <Page />
    </>
  );
}
