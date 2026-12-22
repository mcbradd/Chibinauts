import { courier, names, portrait, pressColors } from "../../games/edition/couriers";
import type { PartyOptions } from "../../games/edition/product";
import { routes } from "./routes";
import { recordProof, saveScene } from "./storage";

export default {
  crew: { names, colors: pressColors, portrait, draw: courier },
  routes,
  mountPage() {
    const query = new URLSearchParams(location.search);
    if (location.hash || [...query.keys()].some((key) => key !== "library" && key !== "features")) return false;
    void import("./pages").then(({ mount }) => mount(query.get("library"))).catch(() => {
      document.body.textContent = "Chibinauts could not load. Refresh to retry.";
      document.body.hidden = false;
    });
    return true;
  },
  saveCourse(hash) {
    return saveScene(hash);
  },
  onResult(record) {
    const id = new URLSearchParams(location.search).get("commission");
    const tick = record.finishes[0];
    if (!id || !tick || !/^[0-7]\.[0-5]$/.test(id)) return;
    const [station, variant] = id.split(".").map(Number);
    void import("./catalog").then(({ challenge }) => {
      if (new URL(record.url).hash === challenge(station, variant)?.hash) recordProof(id, tick);
    });
  },
} satisfies PartyOptions;
