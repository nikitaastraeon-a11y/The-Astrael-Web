import Page from "@/views/AuraClaudeStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/aura-claude");

export default function Route() {
  return (
    <>
      <JsonLd path="/aura-claude" />
      <Page />
    </>
  );
}
