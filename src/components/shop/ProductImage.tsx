import type { Product } from "@/lib/catalog";

interface Props {
  product: Pick<Product, "title" | "images">;
  /**
   * "high": the page's main photo (load at once, ahead of everything else).
   * true: above the fold, such as the rest of the shop's first row (load at once).
   * false: below the fold (lazy).
   */
  priority?: boolean | "high";
  /** Layout width hint for the browser's srcset choice. */
  sizes?: string;
  alt?: string;
}

const srcSet = (sources: NonNullable<Product["images"][number]["sources"]>, format: "avif" | "webp") =>
  sources.flatMap((s) => (s[format] ? [`${s[format]} ${s.width}w`] : [])).join(", ");

/**
 * A product photo. Width and height are always set, so the browser reserves the space before
 * the file arrives and nothing below it moves. When the catalogue has encoded variants
 * (the API's images[].sources), AVIF and WebP are offered first; otherwise the plain URL.
 */
export function ProductImage({ product, priority = false, sizes = "(min-width: 900px) 33vw, 100vw", alt = product.title }: Props) {
  const image = product.images[0];
  const loading = priority === "high"
    ? { loading: "eager" as const, fetchpriority: "high" }
    : priority ? { loading: "eager" as const } : { loading: "lazy" as const, decoding: "async" as const };
  const img = (
    <img
      src={image?.url ?? "/logo.svg"}
      width={image?.width ?? 680}
      height={image?.height ?? 540}
      alt={alt}
      {...loading}
      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = "/logo.svg"; }}
    />
  );
  const sources = image?.sources ?? [];
  if (!sources.length) return img;
  const avif = srcSet(sources, "avif");
  const webp = srcSet(sources, "webp");
  return (
    <picture>
      {avif && <source type="image/avif" srcSet={avif} sizes={sizes} />}
      {webp && <source type="image/webp" srcSet={webp} sizes={sizes} />}
      {img}
    </picture>
  );
}
