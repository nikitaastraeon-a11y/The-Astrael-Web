import type { ReactNode } from "react";

/* The offer copy in data/offers.ts uses **bold** so the config file stays
   readable. This turns that into elements. Nothing else is supported on
   purpose: it is a config file, not a CMS. */
export function RichText({ children }: { children: string }): ReactNode {
  return children.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    ),
  );
}
