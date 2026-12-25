import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { App } from "./App";
import { Stills } from "./stills";
import { Tune } from "./tune";
import "./index.css";

// ?tune opens the bare specimen sheet used for tuning the feel, and ?stills every bird standing still; everything else gets the page.
const query = new URLSearchParams(location.search);
const page = query.has("tune") ? <Tune /> : query.has("stills") ? <Stills /> : <App />;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {page}
    <Analytics />
  </StrictMode>,
);
