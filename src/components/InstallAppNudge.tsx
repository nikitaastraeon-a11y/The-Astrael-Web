import { useEffect, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Copy, EllipsisVertical, MonitorDown, Plus, Share, SquarePlus, Star } from "lucide-react";
import { detectPlatform, isInstalled, useInstallPrompt, type Platform } from "@/lib/installApp";

// "Use it like an app": three drawn steps per device for adding The Astrael to the
// home screen, opened on the visitor's own device. Where the browser offers a one-tap
// install (Chrome, Edge, Android) a button does it directly. Hidden inside the app itself.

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

const TABS: { id: Platform; label: string }[] = [
  { id: "ios", label: "iPhone & iPad" },
  { id: "android", label: "Android" },
  { id: "desktop", label: "Computer" },
];

export default function InstallAppSection() {
  const [platform, setPlatform] = useState<Platform>("ios");
  const [installed, setInstalled] = useState(false);
  const [done, setDone] = useState(false);
  const { canInstall, install } = useInstallPrompt();

  // Read the device after mount so the server-built page and the first render agree.
  useEffect(() => { setPlatform(detectPlatform()); setInstalled(isInstalled()); }, []);

  if (installed) return null;

  return (
    <section className="al-section" id="install" aria-labelledby="install-title">
      <header className="al-section-head al-section-head--row">
        <div>
          <p className="al-eyebrow">Use it like an app</p>
          <h2 id="install-title">Keep your sky one tap away.</h2>
          <p className="al-section-lede">Add The Astrael to your home screen. It opens full screen like an app, with nothing to download from a store. It takes about ten seconds.</p>
        </div>
        {canInstall && !done && (
          <button type="button" className="al-btn" onClick={async () => setDone(await install())}>Install the app</button>
        )}
        {done && <p className="al-note" role="status">Installed. Find The Astrael with your other apps.</p>}
      </header>

      <div className="al-install">
        <div className="al-install-tabs" role="tablist" aria-label="Your device">
          {TABS.map((t) => (
            <button key={t.id} type="button" role="tab" id={"install-tab-" + t.id} aria-controls="install-steps" aria-selected={platform === t.id} className="al-tab" onClick={() => setPlatform(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
        <ol className="al-install-steps" id="install-steps" role="tabpanel" aria-labelledby={"install-tab-" + platform}>
          {STEPS[platform].map((s, i) => (
            <li key={platform + i}>
              <div className="al-install-shot" aria-hidden="true">{s.shot}</div>
              <span className="al-num">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
