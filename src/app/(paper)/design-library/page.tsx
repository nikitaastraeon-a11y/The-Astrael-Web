import Page from "@/views/DesignLibrary";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/design-library");

export default function Route() {
  return (
    <>
      <JsonLd path="/design-library" />
      <Page />
    </>
  );
}
