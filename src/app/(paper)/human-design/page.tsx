import Page from "@/views/HumanDesignStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/human-design");

export default function Route() {
  return (
    <>
      <JsonLd path="/human-design" />
      <Page />
    </>
  );
}
