"use client";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";

/**
 * The server HTML cannot know the visitor's saved profile or the page's ?query. Pages start from
 * their defaults (so hydration matches) and many seed their form state from those two on first
 * render. Once the browser has read them, the page is mounted again with the real values, once.
 * Anonymous visitors on a plain URL are not remounted.
 */
export default function FreshPage({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const [landingSearch, setLandingSearch] = useState("");
  useEffect(() => setLandingSearch(window.location.search), []);
  return <Fragment key={(profile?.id ?? "-") + landingSearch}>{children}</Fragment>;
}
