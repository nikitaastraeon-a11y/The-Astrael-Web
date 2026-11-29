import { unlockArtwork } from "@/lib/commerce";
// Export the poster SVG to a high-resolution PNG or print PDF.
// Webfonts must be embedded as data URIs or the rasterized SVG falls back
// to system fonts, so we fetch and inline them once per session.

const FONT_CSS_URL =
  "https://fonts.googleapis.com/css2?family=Great+Vibes&family=Cormorant+Garamond:ital,wght@0,400;0,500;1,400;1,500&family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@400;500&display=swap";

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

export async function posterToCanvas(
  svgEl: SVGSVGElement,
  widthPx: number
): Promise<HTMLCanvasElement> {
  const vb = svgEl.viewBox.baseVal;
  const heightPx = Math.round((widthPx * vb.height) / vb.width);

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("width", String(widthPx));
  clone.setAttribute("height", String(heightPx));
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
    canvas.width = widthPx;
    canvas.height = heightPx;
    canvas.getContext("2d")!.drawImage(img, 0, 0, widthPx, heightPx);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function downloadPng(
  svgEl: SVGSVGElement,
  filename: string,
  widthPx = 3000
): Promise<void> {
  // Museum artwork: the clean file is only produced after payment.
  if (!(await unlockArtwork(new XMLSerializer().serializeToString(svgEl)))) return;
  const canvas = await posterToCanvas(svgEl, widthPx);
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = filename;
  a.click();
}

export async function downloadPdf(
  svgEl: SVGSVGElement,
  filename: string
): Promise<void> {
  // Museum artwork: the clean file is only produced after payment.
  if (!(await unlockArtwork(new XMLSerializer().serializeToString(svgEl)))) return;
  const { jsPDF } = await import("jspdf");
  const canvas = await posterToCanvas(svgEl, 3000);
  // 3:4 poster, sized as 450 × 600 mm (fits A2 print with bleed)
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: [450, 600] });
  pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 450, 600);
  pdf.save(filename);
}
