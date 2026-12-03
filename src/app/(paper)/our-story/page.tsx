import Page from "@/views/OurStory";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/our-story");

export default function Route() {
  return (
    <>
      <JsonLd path="/our-story" />
      <Page />
    </>
  );
}
