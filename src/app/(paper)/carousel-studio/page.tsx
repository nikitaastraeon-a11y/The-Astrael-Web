import Page from "@/views/CarouselStudio";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";

export const metadata = metaFor("/carousel-studio");

export default function Route() {
  return (
    <>
      <JsonLd path="/carousel-studio" />
      <Page />
    </>
  );
}
