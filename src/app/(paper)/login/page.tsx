import Page from "@/views/LoginPage";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/login");

export default function Route() {
  return (
    <>
      <JsonLd path="/login" />
      <Page />
    </>
  );
}
