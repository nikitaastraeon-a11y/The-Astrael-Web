import { useState, type ReactNode } from "react";
import { Bookmark } from "lucide-react";
import DaySky from "@/components/sky/DaySky";
import NightSky from "@/components/sky/NightSky";
import AtmosphereStudy, { type Atmosphere } from "@/components/sky/AtmosphereStudy";
import PrintStudy from "@/components/sky/PrintStudy";
import SoftStudy, { type SoftKind } from "@/components/sky/SoftStudy";
import { readDemo, writeDemo } from "@/lib/demoStore";

type Group = "Atmospheres" | "Soft motion" | "Print studies" | "Skies" | "Star marks";
type Study = {id: string; title: string; detail: string; group: Group; art: ReactNode};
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
  ...[["signature","Star signature","The original textured star and lettering."],["app-icon","App icon","The compact star on its olive ground."],["star-flat","Flat star","The ivory eight-point silhouette."]].map(([id,title,detail]): Study => ({
    id, title, detail, group:"Star marks", art:<img className="library-mark" src={`/design-library/astrael-${id}.svg`} alt="" />
  }))
];
const filters = ["All", "Atmospheres", "Soft motion", "Print studies", "Skies", "Star marks", "Shortlist"] as const;

export default function DesignLibrary() {
  const [filter, setFilter] = useState<typeof filters[number]>("All");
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
    </article>)}</div>
    {!visible.length && <p>Select a bookmark beside a study to add it to your shortlist.</p>}
  </main>;
}
