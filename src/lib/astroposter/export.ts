import { unlockArtwork } from "@/lib/commerce";
// Rasterize the poster SVG to a print-resolution PNG, or to a true-millimetre
// PDF. The poster can carry text (title, planet labels, city names), so the
// webfonts are fetched and inlined as data URIs once per session — otherwise
// the rasterized SVG falls back to system fonts.

import type { ResolvedSize } from "./sizes";

const FONT_CSS_URL =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@400;500&display=swap";

let embeddedCss: string | null = null;

async function fontFaceCss(): Promise<string> {
  if (embeddedCss !== null) return embeddedCss;
  try {
    const css = await (await fetch(FONT_CSS_URL)).text();
    const urls = Array.from(new Set(css.match(/https:\/\/[^)]+\.woff2?/g) ?? []));
    let out = css;
    await Promise.all(
      urls.map(async (u) => {
        const buf = await (await fetch(u)).arrayBuffer();
        let bin = "";
        const bytes = new Uint8Array(buf);
        for (let i = 0; i < bytes.length; i += 8192) {
          bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
        }
        out = out.split(u).join(`data:font/woff2;base64,${btoa(bin)}`);
      })
    );
    embeddedCss = out;
  } catch {
    embeddedCss = ""; // export still works, just with fallback fonts
  }
  return embeddedCss;
}

// Browsers cap a single canvas dimension (~16k in Safari) and total area.
// A1 landscape at 300 DPI is ~9933px on the long edge — under the per-side cap
// but large; if either side exceeds the limit we scale the whole thing down.
const MAX_SIDE = 12000;

async function svgToCanvas(svgEl: SVGSVGElement, wpx: number, hpx: number): Promise<HTMLCanvasElement> {
  let scale = 1;
  const longest = Math.max(wpx, hpx);
  if (longest > MAX_SIDE) scale = MAX_SIDE / longest;
  const cw = Math.round(wpx * scale);
  const ch = Math.round(hpx * scale);

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(cw));
  clone.setAttribute("height", String(ch));
  const css = await fontFaceCss();
  if (css) {
    const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
    style.textContent = css;
    clone.insertBefore(style, clone.firstChild);
  }

  const blob = new Blob([new XMLSerializer().serializeToString(clone)], {
    type: "image/svg+xml;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("SVG rasterization failed"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, cw, ch);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadPosterPng(
  svgEl: SVGSVGElement,
  size: ResolvedSize,
  filename: string
): Promise<void> {
  // Museum artwork: the clean file is only produced after payment.
  if (!(await unlockArtwork(new XMLSerializer().serializeToString(svgEl)))) return;
  const canvas = await svgToCanvas(svgEl, size.wpx, size.hpx);
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = filename;
  a.click();
}

export async function downloadPosterPdf(
  svgEl: SVGSVGElement,
  size: ResolvedSize,
  filename: string
): Promise<void> {
  // Museum artwork: the clean file is only produced after payment.
  if (!(await unlockArtwork(new XMLSerializer().serializeToString(svgEl)))) return;
  const { jsPDF } = await import("jspdf");
  const canvas = await svgToCanvas(svgEl, size.wpx, size.hpx);
  const pdf = new jsPDF({
    orientation: size.wmm >= size.hmm ? "landscape" : "portrait",
    unit: "mm",
    format: [size.wmm, size.hmm],
  });
  // JPEG at high quality keeps the file printable without ballooning to
  // hundreds of MB the way a full-res PNG payload would.
  pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, size.wmm, size.hmm);
  pdf.save(filename);
}
