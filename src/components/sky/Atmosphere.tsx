import { useTheme } from "next-themes";
import Grain from "./Grain";

// The Astrael atmosphere: a painted, grainy sky in three layers (sky, moving light, land).
// It follows the theme: dawn blush on paper (light), aurora over spruce at night (dark).
// Plates are rendered by scripts/atmosphere-art.py into public/atmosphere/.

export type Scene = "dawn" | "night";

export default function Atmosphere({ scene, land = true, aurora = true }: { scene?: Scene; land?: boolean; aurora?: boolean }) {
  const { resolvedTheme } = useTheme();
  const s: Scene = scene ?? (resolvedTheme === "dark" ? "night" : "dawn");
  const src = (layer: string) => `/atmosphere/${s}-${layer}.webp`;
  return (
    <div className={`al-atmos al-atmos--${s}`} aria-hidden="true">
      <img className="al-atmos-sky" src={src("sky")} alt="" decoding="async" fetchPriority="high" />
      {(s === "dawn" || aurora) && <img className="al-atmos-light" src={src("light")} alt="" decoding="async" />}
      {land && <img className="al-atmos-land" src={src("land")} alt="" decoding="async" />}
      <Grain opacity={s === "night" ? .22 : .3} seed={s === "night" ? 7 : 19} />
    </div>
  );
}
