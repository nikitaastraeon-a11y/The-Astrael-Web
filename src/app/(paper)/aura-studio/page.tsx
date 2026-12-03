import Page from "@/views/AuraStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/aura-studio");

export default function Route() {
  return (
    <>
      <JsonLd path="/aura-studio" />
      <Page />
    </>
  );
}
