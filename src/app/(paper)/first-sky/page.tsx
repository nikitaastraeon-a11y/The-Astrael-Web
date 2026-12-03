import Page from "@/views/FirstSky";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/first-sky");

export default function Route() {
  return (
    <>
      <JsonLd path="/first-sky" />
      <Page />
    </>
  );
}
