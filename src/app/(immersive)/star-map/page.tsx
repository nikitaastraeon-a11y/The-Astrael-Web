import Page from "@/views/StarMap";
import AfterHydration from "@/components/AfterHydration";
import PageStub from "@/components/PageStub";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/star-map");

export default function Route() {
  return (
    <>
      <JsonLd path="/star-map" />
      <AfterHydration fallback={<PageStub path="/star-map" />}>
        <Page />
      </AfterHydration>
    </>
  );
}
