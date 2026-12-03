import Page from "@/views/ZodiacPoster";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/zodiac-poster");

export default function Route() {
  return (
    <>
      <JsonLd path="/zodiac-poster" />
      <Page />
    </>
  );
}
