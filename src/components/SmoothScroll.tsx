import { useEffect } from "react";
import { initSmoothScroll } from "@/lib/smoothScroll";

/** Mounts the site-wide Lenis smooth scroll once. Renders nothing. */
const SmoothScroll = () => {
  useEffect(() => initSmoothScroll(), []);
  return null;
};

export default SmoothScroll;
