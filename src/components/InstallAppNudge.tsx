import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { ChevronLeft, ChevronRight, Copy, EllipsisVertical, MonitorDown, Plus, Share, SquarePlus, Star, X } from "lucide-react";
import { detectPlatform, isInstalled, useInstallPrompt, type Platform } from "@/lib/installApp";

// "Use it like an app": a small card that slides in from the side (a sheet from the
// bottom on phones) with the three drawn steps for the visitor's own device. It waits
// a while before showing, and comes back after a few days unless the visitor says
// "Don't show again". Where the browser offers a one-tap install (Chrome, Edge,
// Android) a button does it directly. Never shown inside the installed app.

const SHOW_AFTER_MS = 25_000;           // time on the site before the card first slides in
const SNOOZE_DAYS = { close: 2, ok: 7 }; // how long "x" and "OK" hide it
const KEY = "astrael-install-nudge";    // localStorage: { until: number } or { never: true }
const SKIP = /^\/(checkout|login|signup|dashboard)/; // keep quiet during focused tasks

type Saved = { until?: number; never?: boolean };
const read = (): Saved => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
const save = (v: Saved) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ } };
const isDue = () => { const s = read(); return !s.never && (!s.until || Date.now() > s.until); };

const ICON = "/icons/icon-192.png";

/* Small drawn screens. `.is-tap` marks the thing to press. */
const Bar = ({ children }: { children: ReactNode }) => <div className="al-install-bar">{children}</div>;
const Row = ({ icon, label, tap }: { icon: ReactNode; label: string; tap?: boolean }) => (
  <div className={"al-install-row" + (tap ? " is-tap" : "")}><span>{label}</span>{icon}</div>
);
const HomeScreen = ({ label = "Astrael" }: { label?: string }) => (
  <div className="al-install-home">
    {Array.from({ length: 7 }, (_, i) => <span key={i} />)}
    <figure className="is-tap"><img src={ICON} alt="" /><figcaption>{label}</figcaption></figure>
  </div>
);
const host = typeof window !== "undefined" ? window.location.hostname.replace(/^www\./, "") : "";
const Url = ({ end }: { end?: ReactNode }) => <div className="al-install-url"><span>{host || "The Astrael"}</span>{end}</div>;

type Step = { title: string; text: string; shot: ReactNode };

const STEPS: Record<Platform, Step[]> = {
  ios: [
    {
      title: "Tap Share",
      text: "In Safari, tap the Share button at the bottom of the screen (top right on iPad).",
      shot: <><Url /><Bar><ChevronLeft /><ChevronRight /><span className="is-tap"><Share /></span><Copy /></Bar></>,
    },
    {
      title: "Add to Home Screen",
      text: "Scroll down the list and tap Add to Home Screen.",
      shot: <div className="al-install-sheet"><Row label="Copy" icon={<Copy />} /><Row label="Add to Home Screen" icon={<SquarePlus />} tap /><Row label="Add to Favourites" icon={<Star />} /></div>,
    },
    {
      title: "Tap Add",
      text: "Tap Add in the top corner. The Astrael is now on your home screen.",
      shot: <HomeScreen />,
    },
  ],
  android: [
    {
      title: "Open the menu",
      text: "In Chrome, tap the three dots at the top right.",
      shot: <><Url end={<span className="is-tap"><EllipsisVertical /></span>} /><div className="al-install-blank" /></>,
    },
    {
      title: "Install app",
      text: "Tap Install app. On some phones it says Add to Home screen.",
      shot: <div className="al-install-sheet"><Row label="New tab" icon={<Plus />} /><Row label="Install app" icon={<MonitorDown />} tap /><Row label="Bookmarks" icon={<Star />} /></div>,
    },
    {
      title: "Tap Install",
      text: "Confirm, and The Astrael appears with your other apps.",
      shot: <HomeScreen />,
    },
  ],
  desktop: [
    {
      title: "Click the install icon",
      text: "In Chrome or Edge, click the install icon at the right of the address bar.",
      shot: <><Url end={<span className="is-tap"><MonitorDown /></span>} /><div className="al-install-blank" /></>,
    },
    {
      title: "Click Install",
      text: "A small window asks to install The Astrael. Click Install.",
      shot: (
        <div className="al-install-dialog">
          <div><img src={ICON} alt="" /><strong>Install app?</strong></div>
          <small>The Astrael</small>
          <span className="is-tap">Install</span>
        </div>
      ),
    },
    {
      title: "Open it any time",
      text: "It opens in its own window from your dock or Start menu. In Safari on a Mac, use File, then Add to Dock.",
      shot: <div className="al-install-dock">{Array.from({ length: 3 }, (_, i) => <span key={i} />)}<img className="is-tap" src={ICON} alt="" />{Array.from({ length: 2 }, (_, i) => <span key={i} />)}</div>,
    },
  ],
};

export default function InstallAppNudge() {
  const { pathname } = useLocation();
  const [platform, setPlatform] = useState<Platform>("desktop");
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const { canInstall, install } = useInstallPrompt();
  const quiet = SKIP.test(pathname);

  // Decide on the device after mount, then wait before sliding in.
  useEffect(() => {
    if (open || quiet || isInstalled() || !isDue()) return;
    setPlatform(detectPlatform());
    const t = window.setTimeout(() => { if (isDue()) setOpen(true); }, SHOW_AFTER_MS);
    return () => window.clearTimeout(t);
  }, [open, quiet]);

  const dismiss = (how: "close" | "ok" | "never") => {
    save(how === "never" ? { never: true } : { until: Date.now() + SNOOZE_DAYS[how] * 864e5 });
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") dismiss("close"); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open || quiet) return null;

  const steps = STEPS[platform];
  const s = steps[step];
  const last = step === steps.length - 1;

  return (
    <aside className="al-nudge" role="dialog" aria-labelledby="install-nudge-title">
      <button type="button" className="al-nudge-x" aria-label="Close" onClick={() => dismiss("close")}><X /></button>
      <p className="al-eyebrow">Use it like an app</p>
      <h2 id="install-nudge-title">Keep your sky one tap away.</h2>

      {done ? (
        <p className="al-note" role="status">Installed. Find The Astrael with your other apps.</p>
      ) : canInstall ? (
        <>
          <p className="al-nudge-lede">Add The Astrael to your {platform === "desktop" ? "computer" : "home screen"}. It opens like an app, with nothing to download from a store.</p>
          <button type="button" className="al-btn al-sm" onClick={async () => setDone(await install())}>Install the app</button>
        </>
      ) : (
        <div className="al-nudge-step" key={platform + step}>
          <div className="al-install-shot" aria-hidden="true">{s.shot}</div>
          <p className="al-nudge-count al-num">Step {step + 1} of {steps.length}</p>
          <h3>{s.title}</h3>
          <p>{s.text}</p>
          <div className="al-nudge-nav">
            <button type="button" className="al-btn al-ghost al-sm" disabled={step === 0} onClick={() => setStep(step - 1)} aria-label="Previous step"><ChevronLeft /></button>
            <span aria-hidden="true">{steps.map((_, i) => <i key={i} className={i === step ? "is-on" : ""} />)}</span>
            <button type="button" className="al-btn al-ghost al-sm" disabled={last} onClick={() => setStep(step + 1)} aria-label="Next step"><ChevronRight /></button>
          </div>
        </div>
      )}

      <footer className="al-nudge-foot">
        <button type="button" className="al-link" onClick={() => dismiss("never")}>Don't show again</button>
        <button type="button" className="al-btn al-ghost al-sm" onClick={() => dismiss("ok")}>OK</button>
      </footer>
    </aside>
  );
}
