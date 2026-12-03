import Page from "@/views/Horoscope";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/horoscope");

export default function Route() {
  return (
    <>
      <JsonLd path="/horoscope" />
      <Page />
    </>
  );
}
