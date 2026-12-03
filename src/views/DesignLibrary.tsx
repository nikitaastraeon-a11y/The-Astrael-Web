"use client";
import { useState, type ReactNode } from "react";
import { useSearchParams } from "@/lib/router";
import { Bookmark } from "lucide-react";
import DaySky from "@/components/sky/DaySky";
import NightSky from "@/components/sky/NightSky";
import AtmosphereStudy, { type Atmosphere } from "@/components/sky/AtmosphereStudy";
import PrintStudy from "@/components/sky/PrintStudy";
import SoftStudy, { type SoftKind } from "@/components/sky/SoftStudy";
import { readDemo, writeDemo } from "@/lib/demoStore";

type Group = "Atmospheres" | "Soft motion" | "Print studies" | "Skies" | "Star marks";
type Study = {id: string; title: string; detail: string; group: Group; art: ReactNode; file?: string};
const soft: [SoftKind, string, string][] = [
  ["ribbon", "Silk ribbon", "A dusk-pink ribbon drifts and folds, its edges worn soft."],
  ["ribbons-pair", "Four ribbons", "Dusty bands slide over each other on warm paper."],
  ["orbs", "Blurred moons", "Three lamps with no edge, breathing slowly through the haze."],
  ["veil", "Night veil", "Soft curtains of blue and rose sway down the dark."],
  ["low-sun", "Low sun", "A hazy sun lifts behind a dusk horizon, heat shimmering."],
  ["fog", "Valley fog", "Layered hills while pale fog slides through them."],
  ["soft-stars", "Soft stars", "The Astrael star glows, dims and glows again."],
  ["ink", "Ink bloom", "Three washes spread and overlap on cream paper."],
  ["light-leak", "Light leak", "Warm film leaks sweep across a dark frame."],
];
const atmospheres: [Atmosphere, string, string][] = [
  ["ember", "Ember moon", "A small apricot moon holds still as a warm cloud crosses the violet sky."],
  ["spruce", "Under the spruce", "A green veil lifts over a stand of dark pines."],
  ["blush", "Coral negative", "A blue-grey shadow drifts between paper white and coral."],
  ["fjord", "Fjord after midnight", "Pale turquoise rays stretch above a mountain lake."],
  ["polar", "Polar rose", "A violet fringe hangs above the green light and evergreen silhouettes."],
  ["dust", "Violet dust", "A curling seam of dark dust moves behind a fixed field of stars."],
];
const logoStudies = [
  ["aureole", "Aureole", "A slender halo passes behind an eight-point star. The open ends of the ring leave the longest rays free."],
  ["benediction", "Benediction", "A broad star sends three fine rays downward. Its light falls toward the person looking up."],
  ["guiding-flame", "Guiding flame", "One long ray bends into a trail of light. The guiding star and the path beneath it are a single shape."],
  ["herald", "Herald", "An eight-point star whose lowest ray falls long toward the earth, like the star that led travellers to one place."],
  ["glory", "Glory", "The Astrael star set in a burst of fine rays, like the gilded glory behind an altar."],
  ["nimbus", "Nimbus", "A halo opens wherever the four great rays pass through it. The light is bigger than the circle drawn around it."],
  ["mandorla", "Mandorla", "The almond of light from old icons, with the star cut through so the paper shines from inside."],
  ["shepherds-star", "Shepherd's star", "One star stands over two hills, its long ray pointing into the valley where the way lies."],
  ["seraph", "Seraph", "A tall star rises between two swept wings: a messenger carrying light down to us."],
  ["crown-of-twelve", "Crown of twelve", "One star circled by twelve small ones, one for each sign. The divine light and the zodiac in one mark."],
  ["wayfinder", "Wayfinder", "Two tapered cuts trace a winding path toward a star. Divine light gives the traveller a bearing."],
  ["pilgrim", "Pilgrim", "One winding stroke becomes the lower ray of a star. The path and the light guiding it share one silhouette."],
  ["star-pass", "Star pass", "A narrow trail cuts between two ridges. One star hangs over the pass, showing the traveller where to cross."],
  ["pilgrim-gate", "Starlit gate", "A winding path enters a pointed doorway. The star is an opening in the arch, letting light through."],
  ["held-light", "Held light", "Two open palms cradle one star. A devotional mark for the idea behind The Astrael: divine light held with care."],
  ["moonseed", "Moonseed", "A crescent curls around a single bright seed. The Moon gives the mark its astrological thread; the seed suggests a fresh beginning."],
  ["first-house", "First house", "An A-shaped peak rises from a horizon line. A star cut into its centre ties the initial to the rising sign and the moment of birth."],
  ["skyreader", "Skyreader", "An open book lifts its pages toward one star. It shows what The Astrael does: read the sky and put its meaning into words."],
  ["aperture", "Aperture", "A star cut through the A lets the paper shine through. The initial carries its own light."],
  ["vigil", "Vigil", "A shallow lamp holds a single star in place of a flame. A small light kept through the night."],
  ["stillpoint", "Stillpoint", "Four sweeping cuts turn around a fixed star. The sky moves while its guiding light holds steady."],
] as const;

const studies: Study[] = [
  ...atmospheres.map(([kind, title, detail]): Study => ({
    id: kind, title, detail, group: "Atmospheres", art: <AtmosphereStudy kind={kind} />,
  })),
  ...soft.map(([k, title, detail]): Study => ({id:`soft-${k}`, title, detail, group:"Soft motion", art:<SoftStudy kind={k}/>})),
  {id:"tide", title:"Moon on water", detail:"Broken pencil strokes catch the moonlight as the tide shifts.", group:"Print studies", art:<PrintStudy kind="tide"/>},
  {id:"frond", title:"Pressed in blue", detail:"Pale fern silhouettes sway against the blue of a sun print.", group:"Print studies", art:<PrintStudy kind="frond"/>},
  {id:"sun", title:"The last exposure", detail:"A soft-edged sun sinks behind four layers of dusty rose ink.", group:"Print studies", art:<PrintStudy kind="sun"/>},
  {id:"night", title:"Night sky", detail:"A grainy Milky Way turns above the treeline.", group:"Skies", art:<NightSky/>},
  {id:"day", title:"Day sky", detail:"Passing clouds and birds in the daylight sky.", group:"Skies", art:<DaySky/>},
  ...logoStudies.map(([id, title, detail]): Study => {
    const file = `/design-library/astrael-${id}.svg`;
    return { id, title, detail, group: "Star marks", file,
      art: <div className={`library-logo-proof library-logo-proof--${id}`}>
        <img src={file} alt="" /><span>The Astrael</span>
      </div>
    };
  }),
  ...[["signature","Star signature","The original textured star and lettering."],["app-icon","App icon","The compact star on its olive ground."],["star-flat","Flat star","The ivory eight-point silhouette."]].map(([id,title,detail]): Study => ({
    id, title, detail, group:"Star marks", art:<img className="library-mark" src={`/design-library/astrael-${id}.svg`} alt="" />
  }))
];
const filters = ["All", "Atmospheres", "Soft motion", "Print studies", "Skies", "Star marks", "Shortlist"] as const;

export default function DesignLibrary() {
  const [params] = useSearchParams();
  const [filter, setFilter] = useState<typeof filters[number]>(params.get("view") === "logos" ? "Star marks" : "All");
  const [saved, setSaved] = useState<string[]>(() => readDemo("design-shortlist", []));
  const [storageError, setStorageError] = useState(false);
  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id];
    setSaved(next);
    try { writeDemo("design-shortlist", next); setStorageError(false); }
    catch { setStorageError(true); }
  }
  const visible = studies.filter(study => filter === "All" || filter === study.group || (filter === "Shortlist" && saved.includes(study.id)));
  return <main className="al-design-library">
    <header><h1>Design library</h1><p>Soft motion, moving skies, ink studies and star marks. Shortlist the ones you’d like to see in The Astrael.</p></header>
    <div className="library-filters" role="group" aria-label="Filter studies">{filters.map(item =>
      <button key={item} type="button" aria-pressed={item === filter} onClick={() => setFilter(item)}>{item}{item === "Shortlist" && ` (${saved.length})`}</button>
    )}</div>
    {storageError && <p role="status">Your shortlist is available for this visit. Browser storage is unavailable.</p>}
    <div className="library-grid">{visible.map(study => <article key={study.id}>
      <div className={study.group === "Atmospheres" ? "library-swatch library-swatch--portrait" : "library-swatch"} role="img" aria-label={study.detail}>{study.art}</div>
      <div className="library-caption"><h2>{study.title}</h2>
        <button className="library-save" aria-label={`Shortlist ${study.title}`} aria-pressed={saved.includes(study.id)} onClick={() => toggle(study.id)}><Bookmark size={18}/></button>
      </div><p>{study.detail}</p>
      {study.file && <a className="al-link library-logo-file" href={study.file} download>Download SVG</a>}
    </article>)}</div>
    {!visible.length && <p>Select a bookmark beside a study to add it to your shortlist.</p>}
  </main>;
}
