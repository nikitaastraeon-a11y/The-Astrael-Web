import { lazy, type ComponentType } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface LazyPage { (props: any): JSX.Element; preload: () => Promise<void> }

/**
 * A route component in its own chunk. Unlike React.lazy alone, once the chunk has been
 * loaded (by preload() before the first render, see main.tsx) it renders synchronously,
 * so a pre-rendered page is never swapped for a Suspense fallback.
 */
export function lazyPage(load: () => Promise<ComponentType<any>>): LazyPage {
  let Loaded: ComponentType<any> | null = null;
  let pending: Promise<void> | null = null;
  const preload = () => (pending ??= load().then(
    (component) => { Loaded = component; },
    (error) => { pending = null; throw error; },
  ));
  const Lazy = lazy(() => preload().then(() => ({ default: Loaded as ComponentType<any> })));
  const Page = ((props: any) => (Loaded ? <Loaded {...props} /> : <Lazy {...props} />)) as LazyPage;
  Page.preload = preload;
  return Page;
}
