import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./lib/installApp";
import "./index.css";
import "./styles/astrael.css";
import "./styles/studio.css";
import "./styles/soft.css";

// The site never scrolls sideways (html/body use overflow-x: clip). Elements positioned
// against the page itself, rather than inside it, can still widen it, and a focus jump or
// scrollIntoView could then nudge the whole page left. If that ever happens, snap it back.
window.addEventListener("scroll", () => {
  if (window.scrollX !== 0) window.scrollTo({ left: 0, top: window.scrollY, behavior: "instant" });
}, { passive: true });

createRoot(document.getElementById("root")!).render(<App />);
