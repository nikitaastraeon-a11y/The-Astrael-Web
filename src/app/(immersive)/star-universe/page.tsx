import Page from "@/views/StarUniverse";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/star-universe");

export default function Route() {
  return (
    <>
      <JsonLd path="/star-universe" />
      <Page />
    </>
  );
}
