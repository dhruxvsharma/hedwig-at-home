import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { fetchMap, fold } from "./fold";

const KEEP = "hedwig-at-home:mischief";

/**
 * Whether it's the owls' night. It always is when you turn up, unless you came for the pigeons with `?pigeons`. If you send the
 * owls off they stay off in this tab, and they're back the next time you visit. index.html decides, before anything's drawn.
 */
export function useMischief() {
  const [on, setOn] = useState(() => document.documentElement.classList.contains("owls"));
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("owls", on);
  }, [on]);
  useEffect(() => {
    // It comes along once everything else has.
    const id = window.setTimeout(() => void fetchMap().catch(() => {}), 3500);
    return () => clearTimeout(id);
  }, []);
  const swear = useCallback((to: boolean, from: Element | null = null) => {
    try {
      sessionStorage.setItem(KEEP, to ? "yes" : "no");
    } catch {
      // private windows forget; that's fine
    }
    if (/owls|pigeons/.test(location.search)) history.replaceState(null, "", location.pathname);
    const turn = () => {
      flushSync(() => setOn(to));
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) turn();
    else void fold(to, from, turn);
  }, []);
  return [on, swear] as const;
}
