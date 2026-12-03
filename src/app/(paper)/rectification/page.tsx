import Page from "@/views/RectificationStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/rectification");

export default function Route() {
  return (
    <>
      <JsonLd path="/rectification" />
      <Page />
    </>
  );
}
