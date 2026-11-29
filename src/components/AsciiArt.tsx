/**
 * AsciiArt — tiny hand-set ASCII motifs for sci-fi / terminal flavour.
 * Rendered in Space Mono at low opacity so they read as texture, not clip-art.
 */

const MOTIFS = {
  // small asterism / star cluster
  asterism: String.raw`      .  *   .
   *    .   ✦   .
 .   ✦    .    *
    .   *    .`,
  // crescent + stars
  moon: String.raw`        _.-''-._
      .'  *   . '.
     /   .    ✦   \
    |  ✦    .   *  |
     \   *    .   /
      '._  ✦  _.'
         '----'`,
  // signal / transmission
  wave: String.raw`·· ─·─ ··· ─── ·· ─·`,
};

interface Props {
  motif: keyof typeof MOTIFS;
  className?: string;
}

const AsciiArt = ({ motif, className = "" }: Props) => (
  <pre
    aria-hidden="true"
    className={`font-mono leading-[1.15] whitespace-pre select-none pointer-events-none ${className}`}
  >
    {MOTIFS[motif]}
  </pre>
);

export default AsciiArt;
