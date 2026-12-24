import { useCallback, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";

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
  const swear = useCallback((to: boolean) => {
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
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) turn();
    else document.startViewTransition(turn);
  }, []);
  return [on, swear] as const;
}
