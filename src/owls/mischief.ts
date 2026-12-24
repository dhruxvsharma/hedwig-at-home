import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { fetchMap, fold } from "./fold";

const KEEP = "hedwig-at-home:mischief";

/** Whether it's the owls' night. Remembered, and `?owls` opens straight on to it. */
export function useMischief() {
  const [on, setOn] = useState(() => {
    if (new URLSearchParams(location.search).has("owls")) return true;
    try {
      return localStorage.getItem(KEEP) === "yes";
    } catch {
      return false;
    }
  });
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
      localStorage.setItem(KEEP, to ? "yes" : "no");
    } catch {
      // private windows forget; that's fine
    }
    if (location.search.includes("owls")) history.replaceState(null, "", location.pathname);
    const turn = () => {
      flushSync(() => setOn(to));
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) turn();
    else void fold(to, from, turn);
  }, []);
  return [on, swear] as const;
}
