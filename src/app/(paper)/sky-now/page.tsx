import Page from "@/views/SkyNow";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/sky-now");

export default function Route() {
  return (
    <>
      <JsonLd path="/sky-now" />
      <Page />
    </>
  );
}
