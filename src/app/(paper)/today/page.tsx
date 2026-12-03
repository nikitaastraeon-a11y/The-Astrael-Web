import Page from "@/views/TodaySky";
import AfterHydration from "@/components/AfterHydration";
import PageStub from "@/components/PageStub";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/today");

export default function Route() {
  return (
    <>
      <JsonLd path="/today" />
      <AfterHydration fallback={<PageStub path="/today" />}>
        <Page />
      </AfterHydration>
    </>
  );
}
