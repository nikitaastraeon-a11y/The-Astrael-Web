import Page from "@/views/Index";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/");

export default function Route() {
  return (
    <>
      <JsonLd path="/" />
      <Page />
    </>
  );
}
