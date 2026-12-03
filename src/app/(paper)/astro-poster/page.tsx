import Page from "@/views/AstroPoster";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/astro-poster");

export default function Route() {
  return (
    <>
      <JsonLd path="/astro-poster" />
      <Page />
    </>
  );
}
