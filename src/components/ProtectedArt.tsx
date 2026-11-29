import type { ReactNode } from "react";

/**
 * On-screen preview wrapper for museum artwork. It adds a light "The Astrael"
 * watermark and blocks right-click / drag-to-save. The clean file is only
 * produced by the export helpers after `unlockArtwork` confirms payment.
 * (Browsers cannot block OS screenshots; the watermark is the deterrent.)
 */
export default function ProtectedArt({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={"al-protected " + className}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      {children}
      <span className="al-watermark" aria-hidden="true" />
      <span className="al-watermark-badge" aria-hidden="true">✷ The Astrael · preview</span>
    </div>
  );
}
