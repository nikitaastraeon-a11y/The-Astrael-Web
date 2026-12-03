import Page from "@/views/MoonPhaseCalendar";
import AfterHydration from "@/components/AfterHydration";
import PageStub from "@/components/PageStub";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/moon-calendar");

export default function Route() {
  return (
    <>
      <JsonLd path="/moon-calendar" />
      <AfterHydration fallback={<PageStub path="/moon-calendar" />}>
        <Page />
      </AfterHydration>
    </>
  );
}
