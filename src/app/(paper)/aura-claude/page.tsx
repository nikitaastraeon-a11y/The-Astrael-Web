import Page from "@/views/AuraClaudeStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";
import { notFound } from "next/navigation";
import { IS_PROD } from "@/lib/env";

export const metadata = metaFor("/aura-claude");

/** Internal tool: kept for local and staging builds, not served on the live site. */
export default function Route() {
  if (IS_PROD) notFound();
  return (
    <>
      <JsonLd path="/aura-claude" />
      <Page />
    </>
  );
}
