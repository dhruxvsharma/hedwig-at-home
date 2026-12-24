import { useLayoutEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "/src/index.css";
import { Bar } from "/src/bar";
function Bench() {
  const [owls, setOwls] = useState(location.search.includes("owls"));
  const [sound, setSound] = useState(false);
  const [night, setNight] = useState(false);
  useLayoutEffect(() => void document.documentElement.classList.toggle("owls", owls), [owls]);
  useLayoutEffect(() => { if (location.search.includes("light")) document.documentElement.classList.remove("dark"); }, []);
  return (
    <div className={owls ? "" : "bg-background"} style={{ background: owls ? "#14100e" : undefined, color: "var(--foreground)" }}>
      <Bar owls={owls} sound={sound} night={night} onSound={() => setSound(!sound)} onNight={() => setNight(!night)} onSwear={() => { (window as any).swore = ((window as any).swore ?? 0) + 1; if (!location.search.includes("deaf")) setTimeout(() => setOwls(!owls), 600); }} />
      <div style={{ height: 800 }} />
      {["stationery", "in-place", "flock", ...(owls ? ["charms"] : []), "props", "notes"].map((id) => <section key={id} id={id} className="scroll-mt-16 border-t border-line p-12" style={{ height: 700 }}><h2 style={{ fontSize: 40 }}>{id}</h2></section>)}
      <div style={{ height: 500 }} />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Bench />);
