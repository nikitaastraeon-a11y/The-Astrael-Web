import { useTheme } from "next-themes";
import Grain from "./Grain";

// The Astrael atmosphere: a painted, grainy sky in three layers (sky, moving light, land).
// It follows the theme: dawn blush on paper (light), aurora over spruce at night (dark).
// Plates are rendered by scripts/atmosphere-art.py into public/atmosphere/.

export type Scene = "dawn" | "night";

/** An empty image: the night scene has no light layer when the aurora is off. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

export default function Atmosphere({ scene, land = true, aurora = true }: { scene?: Scene; land?: boolean; aurora?: boolean }) {
  const { theme, resolvedTheme } = useTheme();
  const s: Scene = scene ?? (resolvedTheme === "dark" ? "night" : "dawn");
  const src = (sc: Scene, layer: string) => `/atmosphere/${sc}-${layer}.webp`;
  // Following the system theme (the default, and every pre-rendered page): the browser picks
  // dawn or night from the HTML itself, before any script runs, so the hero never waits on JS.
  const followSystem = !scene && (!theme || theme === "system");
  const layer = (name: "sky" | "light" | "land", nightToo: boolean, priority = false) => {
    const props = { className: "al-atmos-" + name, alt: "", decoding: "async" as const, ...(priority ? { fetchPriority: "high" as const } : {}) };
    if (!followSystem) return <img {...props} src={src(s, name)} />;
    return (
      <picture className="al-atmos-layer">
        <source media="(prefers-color-scheme: dark)" srcSet={nightToo ? src("night", name) : BLANK} />
        <img {...props} src={src("dawn", name)} />
      </picture>
    );
  };
  return (
    <div className={`al-atmos al-atmos--${s}`} aria-hidden="true">
      {layer("sky", true, true)}
      {followSystem ? layer("light", aurora) : (s === "dawn" || aurora) && layer("light", aurora)}
      {land && layer("land", true)}
      <Grain opacity={s === "night" ? .22 : .3} seed={s === "night" ? 7 : 19} />
    </div>
  );
}
