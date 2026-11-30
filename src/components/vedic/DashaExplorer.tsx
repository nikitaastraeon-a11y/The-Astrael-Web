import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PlanetGlyph from "./PlanetGlyph";
import { MEANING } from "@/lib/vedic";
import { buildDashaTree, activeChain, progress, divide, type Period, type DashaRaw } from "@/lib/dasha";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const fmt = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
const dur = (p: Period) => {
  if (p.years >= 1) return `${p.years.toFixed(p.years < 2 ? 1 : 0)} yr`;
  const m = Math.round(p.years * 12);
  return m >= 1 ? `${m} mo` : `${Math.round(p.years * 365)} d`;
};

const LEVELS = ["Mahādaśā", "Antardaśā", "Pratyantar", "Sūkṣma"];

const DashaExplorer = ({ dasha }: { dasha: DashaRaw[] }) => {
  const now = Date.now();
  const tree = useMemo(() => buildDashaTree(dasha), [dasha]);
  const birth = tree[0]?.start ?? 0;
  const chain = useMemo(() => activeChain(tree, now), [tree, now]);

  // full active chain incl. 4th level (sookshma)
  const activeArr = useMemo(() => {
    const arr: Period[] = [];
    if (chain.maha) arr.push(chain.maha);
    if (chain.antar) arr.push(chain.antar);
    if (chain.prat) arr.push(chain.prat);
    if (chain.prat) {
      const sook = divide(chain.prat, birth).find((s) => s.start <= now && now < s.end);
      if (sook) arr.push(sook);
    }
    return arr;
  }, [chain, birth, now]);

  const [path, setPath] = useState<Period[]>([]);

  if (!tree.length) {
    return <p className="text-sm text-muted-foreground text-center py-8">No dasha data available.</p>;
  }

  // list shown at the current depth
  const list = path.length === 0
    ? tree
    : (path[path.length - 1].children ?? divide(path[path.length - 1], birth));

  const depth = path.length;            // 0=Maha … 3=Sookshma
  const canDrill = depth < 3;
  const pathIsActive = path.every((p, i) => p === activeArr[i]);

  const abbr = (n: string) => n.slice(0, 2);
  const codeFor = (p: Period) => [...path, p].map((x) => abbr(x.lord)).join(" › ");

  return (
    <div className="space-y-5">

      {/* ── You are here ─────────────────────────────────────────── */}
      {activeArr.length > 0 && (
        <div className="al-panel">
          <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-foreground data-pulse" />
              <span className="al-label">You are here</span>
            </div>
            <button
              onClick={() => setPath(activeArr.slice(0, 3))}
              type="button"
              className="al-btn al-ghost al-sm">
              Open current period
            </button>
          </div>
          <div className="flex items-center flex-wrap gap-x-1.5 gap-y-2">
            {activeArr.map((p, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-muted-foreground text-sm" aria-hidden="true">›</span>}
                <span className="flex items-center gap-1.5 border border-border bg-background px-2.5 py-1.5">
                  <PlanetGlyph name={p.lord} size={17} className="text-foreground" />
                  <span className="text-[.95rem] font-semibold text-foreground leading-none">{p.lord}</span>
                  <span className="text-xs text-muted-foreground ml-0.5">{LEVELS[i]}</span>
                </span>
              </span>
            ))}
          </div>
          {chain.prat && (
            <div className="mt-3.5">
              <div className="flex justify-between al-num text-xs text-muted-foreground mb-1.5">
                <span>{fmt(activeArr[activeArr.length - 1].start)}</span>
                <span>{fmt(activeArr[activeArr.length - 1].end)}</span>
              </div>
              <div className="h-1 bg-border overflow-hidden">
                <motion.div className="h-full bg-foreground"
                  initial={{ width: 0 }} animate={{ width: `${progress(activeArr[activeArr.length - 1]) * 100}%` }}
                  transition={{ duration: 0.8 }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Level stepper ────────────────────────────────────────── */}
      <div className="flex items-center">
        {LEVELS.map((name, i) => {
          const reachable = i <= depth;
          const isCur = i === depth;
          return (
            <div key={name} className="flex items-center flex-1 last:flex-none">
              <button
                disabled={!reachable}
                onClick={() => setPath(path.slice(0, i))}
                className={`flex items-center gap-2 ${reachable ? "cursor-pointer" : "cursor-default opacity-40"}`}>
                <span className={`w-6 h-6 flex items-center justify-center al-num text-xs border ${
                  isCur ? "bg-foreground text-background border-foreground"
                    : reachable ? "border-foreground text-foreground" : "border-border text-muted-foreground"
                }`}>{i + 1}</span>
                <span className={`text-sm font-semibold hidden sm:inline ${
                  isCur ? "text-foreground" : "text-muted-foreground"
                }`}>{name}</span>
              </button>
              {i < LEVELS.length - 1 && (
                <div className={`flex-1 h-px mx-2 ${i < depth ? "bg-foreground/60" : "bg-border"}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* ── Breadcrumb path ──────────────────────────────────────── */}
      {path.length > 0 && (
        <div className="flex items-center flex-wrap gap-2 text-sm">
          <button onClick={() => setPath([])} className="text-muted-foreground hover:text-foreground transition-colors">All</button>
          {path.map((p, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="text-muted-foreground" aria-hidden="true">›</span>
              <button onClick={() => setPath(path.slice(0, i + 1))}
                className="flex items-center gap-1.5 font-semibold text-foreground hover:text-al-gold transition-colors">
                <PlanetGlyph name={p.lord} size={15} className="text-muted-foreground" />
                {p.lord}
              </button>
            </span>
          ))}
        </div>
      )}

      {/* ── Period list (current level) ──────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div key={path.map((p) => p.lord).join("-")}
          initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }}
          transition={{ duration: 0.2 }}
          className="border border-border bg-card divide-y divide-border">

          {/* header */}
          <div className="grid grid-cols-[1.4fr_1fr_1fr_auto] gap-2 px-3 sm:px-4 py-3">
            {["Period", "Begins", "Ends", ""].map((h, i) => (
              <span key={i} className="text-[.72rem] tracking-[.14em] uppercase font-semibold text-muted-foreground">{h}</span>
            ))}
          </div>

          {list.map((p, i) => {
            const isNow = pathIsActive && p.start <= now && now < p.end;
            return (
              <button key={i}
                onClick={() => canDrill && setPath([...path, p])}
                className={`w-full grid grid-cols-[1.4fr_1fr_1fr_auto] gap-2 items-center px-3 sm:px-4 py-3.5 text-left transition-colors ${
                  isNow ? "bg-secondary" : "hover:bg-secondary/60"
                } ${canDrill ? "cursor-pointer" : "cursor-default"}`}>
                <span className="flex items-center gap-3 min-w-0">
                  {isNow && <span className="w-1.5 h-1.5 rounded-full bg-foreground shrink-0" />}
                  <PlanetGlyph name={p.lord} size={20}
                    className={isNow ? "text-foreground" : "text-muted-foreground"} />
                  <span className="min-w-0">
                    <span className="text-[1rem] font-semibold leading-tight block text-foreground">
                      {p.lord}
                      {isNow && <span className="al-badge al-badge--ink ml-2 !py-0 !text-[.68rem]">Now</span>}
                    </span>
                    <span className="text-xs text-muted-foreground">{codeFor(p)} · {dur(p)}</span>
                  </span>
                </span>
                <span className="al-num text-[.78rem] sm:text-[.85rem] text-foreground">{fmt(p.start)}</span>
                <span className="al-num text-[.78rem] sm:text-[.85rem] text-foreground">{fmt(p.end)}</span>
                <span className={`text-muted-foreground ${canDrill ? "" : "opacity-0"}`}>›</span>
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* meaning of the level we're inside */}
      {path.length > 0 && (
        <p className="text-[.95rem] text-muted-foreground leading-relaxed px-1">
          <span className="text-foreground font-semibold">{path[path.length - 1].lord} {LEVELS[path.length - 1]}:</span>{" "}
          {MEANING[path[path.length - 1].lord]} The sub-periods below colour this stretch month to month.
        </p>
      )}
    </div>
  );
};

export default DashaExplorer;
