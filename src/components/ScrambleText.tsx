import type { JSX } from "react";
import { useEffect, useRef, useState } from "react";

/**
 * ScrambleText — resolves text from a flicker of glyphs, like a terminal
 * decoding a transmission. Fires once when scrolled into view.
 */

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ✦✧·∴⟡◇△▽01";

interface Props {
  text: string;
  className?: string;
  /** ms per character reveal step */
  speed?: number;
  as?: keyof JSX.IntrinsicElements;
}

const ScrambleText = ({ text, className = "", speed = 28, as = "span" }: Props) => {
  const [display, setDisplay] = useState(text);
  const ref = useRef<HTMLElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const run = () => {
      if (started.current) return;
      started.current = true;
      let frame = 0;
      const total = text.length;
      const id = setInterval(() => {
        frame++;
        const revealed = Math.floor(frame / 2);
        const out = text
          .split("")
          .map((ch, i) => {
            if (ch === " ") return " ";
            if (i < revealed) return ch;
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join("");
        setDisplay(out);
        if (revealed >= total) {
          clearInterval(id);
          setDisplay(text);
        }
      }, speed);
    };

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && run()),
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [text, speed]);

  const Tag = as as any;
  return (
    <Tag ref={ref} className={className}>
      {display}
    </Tag>
  );
};

export default ScrambleText;
