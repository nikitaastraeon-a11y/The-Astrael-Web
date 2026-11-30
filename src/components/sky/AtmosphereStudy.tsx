import "./AtmosphereStudy.css";

export type Atmosphere = "ember" | "blush" | "spruce" | "fjord" | "polar" | "dust";

export default function AtmosphereStudy({ kind }: { kind: Atmosphere }) {
  const plate = "/design-library/atmospheres/" + kind;
  const hasLandscape = kind === "ember" || kind === "spruce" || kind === "fjord" || kind === "polar";
  return (
    <div className={`atmosphere atmosphere--${kind}`} aria-hidden="true">
      <img className="atmosphere-ground" src={plate + ".webp"} alt="" loading="lazy" />
      <img className="atmosphere-light" src={plate + "-light.webp"} alt="" loading="lazy" />
      {hasLandscape && <img src={plate + "-land.webp"} alt="" loading="lazy" />}
    </div>
  );
}
