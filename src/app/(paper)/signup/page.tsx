import Page from "@/views/SignupPage";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/signup");

export default function Route() {
  return (
    <>
      <JsonLd path="/signup" />
      <Page />
    </>
  );
}
