import Page from "@/views/BirthSky";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/birth-sky");

export default function Route() {
  return (
    <>
      <JsonLd path="/birth-sky" />
      <Page />
    </>
  );
}
