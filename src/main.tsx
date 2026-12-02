import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./lib/installApp";
import "./index.css";
import "./styles/astrael.css";
import "./styles/studio.css";
import "./styles/soft.css";

createRoot(document.getElementById("root")!).render(<App />);
