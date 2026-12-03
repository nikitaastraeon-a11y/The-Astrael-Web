import { CategoryPage } from "@/views/Shop";
import JsonLd from "@/components/JsonLd";
import { metaFor } from "@/lib/metadata";
import { categoryPath, listCategories } from "@/lib/catalog";

export const dynamicParams = false;
export const generateStaticParams = () => listCategories().map((c) => ({ categorySlug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ categorySlug: string }> }) {
  return metaFor(categoryPath({ slug: (await params).categorySlug }));
}

export default async function Route({ params }: { params: Promise<{ categorySlug: string }> }) {
  const path = categoryPath({ slug: (await params).categorySlug });
  return (
    <>
      <JsonLd path={path} />
      <CategoryPage />
    </>
  );
}
