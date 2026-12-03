import ZodiacDetail from "@/views/ZodiacDetail";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";
import { zodiacSigns } from "@/data/zodiacData";

export const dynamicParams = false;
export const generateStaticParams = () => zodiacSigns.map((s) => ({ id: s.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return metaFor("/zodiac/" + (await params).id);
}

export default async function Route({ params }: { params: Promise<{ id: string }> }) {
  const path = "/zodiac/" + (await params).id;
  return (
    <>
      <JsonLd path={path} />
      <ZodiacDetail />
    </>
  );
}
