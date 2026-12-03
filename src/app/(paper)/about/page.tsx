import Page from "@/views/AboutMe";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/about");

export default function Route() {
  return (
    <>
      <JsonLd path="/about" />
      <Page />
    </>
  );
}
