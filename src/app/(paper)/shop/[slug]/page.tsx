import { ProductPage } from "@/views/Shop";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";
import { listProducts, productPath } from "@/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = () => listProducts().map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return metaFor(productPath({ slug: (await params).slug }));
}

export default async function Route({ params }: { params: Promise<{ slug: string }> }) {
  const path = productPath({ slug: (await params).slug });
  return (
    <>
      <JsonLd path={path} />
      <ProductPage />
    </>
  );
}
