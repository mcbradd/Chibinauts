import type { river } from "./river";

type Turn = "solo" | "build" | "pass" | "race" | "score";

export function localTurns(scene: ReturnType<typeof river>, clear: (message: string) => void) {
  const button = (id: string) => document.getElementById(id) as HTMLButtonElement;
  const mode = button("mode"),
    advance = button("advance"),
    reset = button("reset");
  const title = document.querySelector("header strong")!;
  const panel = document.getElementById("handoff")!;
  const report = panel.querySelector("strong")!;
  const detail = panel.querySelector("span")!;
  const next = button("next");
  const form = document.querySelector("fieldset")!;
  let turn: Turn = "solo",
    maker = 0,
    runner = 0,
    deadline = 0;
  let restore: () => void,
    solo: () => void,
    deliveredSolo = false;
  const scores = [0, 0],
    crossed = [false, false];

  function change(phase: Turn, message: string) {
    turn = phase;
    panel.hidden = phase !== "pass" && phase !== "score";
    form.disabled = !panel.hidden;
    advance.hidden = phase !== "build" && phase !== "race";
    advance.textContent = phase === "build" ? "Lock in" : "Concede";
    mode.textContent = phase === "solo" ? "2 players" : "Solo";
    reset.disabled = !panel.hidden;
    button("again").hidden = true;
    clear(message);
  }
  function build() {
    scene.reset();
    scene.hold(true);
    runner = maker;
    crossed.fill(false);
    deadline = performance.now() + 35000;
    change("build", "Change the crossing for both players. Lock in when ready.");
  }
  mode.onclick = () => {
    if (turn === "solo") {
      solo = scene.freeze();
      deliveredSolo = !button("again").hidden;
      maker = 0;
      scores.fill(0);
      build();
    } else {
      solo();
      title.textContent = "Reach the red flag!";
      change("solo", "A / D or arrows to move · Space to jump · Enter to write");
      button("again").hidden = !deliveredSolo;
    }
  };
  function pass() {
    restore();
    change("pass", "Your clock starts when you press Start.");
    title.textContent = "Pass the keyboard";
    report.textContent = "Player " + (runner + 1) + (runner === maker ? " · Maker" : " · Rival");
    detail.textContent = "20 seconds to reach the flag. You can still create and edit.";
    next.textContent = "Start crossing";
    next.focus({ preventScroll: true });
  }
  function finish(success: boolean) {
    crossed[runner] = success;
    if (runner === maker) {
      runner = 1 - maker;
      pass();
      title.textContent = "Maker " + (success ? "crossed!" : "missed") + " · Pass to rival";
      return;
    }
    const delta = Number(crossed[maker]) - Number(crossed[runner]);
    scores[maker] += delta;
    change("score", "Only the maker scores. Beat your rival for +1 or lose to them for −1.");
    title.textContent = "P1 " + scores[0] + "  ·  P2 " + scores[1];
    report.textContent =
      "Player " + (maker + 1) + " as maker " + (delta > 0 ? "+1" : delta < 0 ? "−1" : "±0");
    detail.textContent = crossed
      .map((won, i) => "P" + (i + 1) + (won ? " crossed" : " missed"))
      .join("  ·  ");
    next.textContent = "Rematch · Player " + (runner + 1) + " builds";
    next.focus({ preventScroll: true });
  }
  next.onclick = () => {
    if (turn === "score") {
      maker = 1 - maker;
      build();
    } else if (turn === "pass") {
      deadline = performance.now() + 20000;
      change("race", "A / D or arrows to move · Space to jump · Enter to write");
    }
  };
  advance.onclick = () => {
    if (turn === "build") {
      scene.hold(false);
      restore = scene.freeze();
      pass();
    } else if (turn === "race") finish(false);
  };
  return {
    get paused() {
      return !panel.hidden;
    },

    retry() {
      if (turn === "race") restore();
      else scene.reset();
    },
    tick(time: number) {
      if (turn !== "build" && turn !== "race") return;
      const left = Math.ceil((deadline - time) / 1000);
      if (left <= 0) {
        advance.click();
        return;
      }
      const text =
        "P" + (runner + 1) + (turn === "build" ? " builds" : " crosses") + " · " + left + "s";
      if (title.textContent !== text) title.textContent = text;
    },
    delivered() {
      if (turn !== "race") return false;
      finish(true);
      return true;
    },
  };
}
