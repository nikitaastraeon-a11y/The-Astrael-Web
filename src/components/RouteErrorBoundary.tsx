import { Component, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import { PaperPage } from "@/components/PaperPage";

// One page failing (for example a 3D view on a device without WebGL) must not blank the whole site.
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.error("Page failed to render:", error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <>
        <Navbar />
        <PaperPage title="This page could not load" intro="Something on this page is not supported by your browser or device.">
          <Link className="al-btn" to="/">Back to The Astrael</Link>
        </PaperPage>
      </>
    );
  }
}

/** Resets on navigation so moving to another page recovers. */
export default function RouteErrorBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <Boundary key={pathname}>{children}</Boundary>;
}
