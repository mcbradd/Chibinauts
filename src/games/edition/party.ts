import R from "@dimforge/rapier2d-deterministic-compat";
import { courseNames, coursePiece } from "./words";
import { raceScores } from "../../core/raceScores";
import { painter, seatColors } from "./draw";
import { river, describe, bank, gap, type Point } from "./river";
import "@fontsource/bangers/latin-400.css";
import "./party.css";

const pieces = [
  ...new Set([
    "plank",
    "tiny plank",
    "tiny crate",
    "light tiny crate",
    "light box",
    "crate",
    "spring",
    "slippery plank",
    "bouncy plank",
    "tiny slippery plank",
    "tiny bouncy plank",
    "tiny spring",
    "slippery crate",
    "bouncy crate",
    "boardwalk",
    "muddy racetrack",
    "oily boardwalk",
    "sticky ice bridge",
    "mudflat",
    "stepping stone",
    "tiny ice bridge",
    "red spring deck",
    "updraft",
    "triggered up fan",
    "windy upward boardwalk",
    "left conveyor",
    "triggered spring deck",
    "triggered conveying plank",
    "triggered bouncy plank",
    "striped catwalk",
    ...courseNames,
  ]),
];
const keys = [
  ["KeyA", "KeyD", "KeyW", "KeyS", "KeyE", "KeyF"],
  ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Enter", "ShiftRight"],
];
const pads = () =>
  Array.from(navigator.getGamepads?.() ?? []).filter(
    (p): p is Gamepad => !!p && p.mapping === "standard",
  );

export async function play() {
  await R.init();
  document.body.innerHTML = `<main>
 <header><h1>GTFM_Party</h1><strong></strong><time></time><a href="./">2 players</a></header>
 <section></section>
 <canvas width="1000" height="480" aria-label="Six couriers race across the river to the red flag"></canvas>
 <nav><input list="pieces" aria-label="Course piece" value="tiny crate"><datalist id="pieces">${pieces.map((p) => "<option>" + p + "</option>").join("")}</datalist>
 <button id="undo">Undo</button><button id="second">Add arrows</button><button id="go">Race!</button></nav>
 <p role="status"></p>
 </main>`;
  document.body.hidden = false;
  const get = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
  const canvas = get<HTMLCanvasElement>("canvas"),
    draw = painter(canvas.getContext("2d")!);
  const input = get<HTMLInputElement>("input"),
    go = get<HTMLButtonElement>("#go"),
    second = get<HTMLButtonElement>("#second"),
    undo = get<HTMLButtonElement>("#undo");
  const status = get("p"),
    title = get("strong"),
    clock = get("time");
  const seats = seatColors.map((color, i) => {
    const card = document.createElement("article");
    card.style.backgroundColor = color;
    get("section").append(card);
    return {
      card,
      i,
      score: 0,
      delta: 0,
      finish: null as number | null,
      control: "",
      pad: -1,
      use: false,
      take: false,
      up: false,
      down: false,
    };
  });
  let scene = river(),
    maker = 0,
    dual = false,
    phase: "build" | "ready" | "race" | "result" = "build",
    remaining = 0,
    ticks = 0,
    lag = 0;
  let pos: Point | undefined;
  const pressed = new Set<string>();
  const taps = new Set<string>();
  // Pointer previews redraw each frame. Parse only when the maker edits.
  let draft = input.value;
  let preview = coursePiece(draft);
  const piece = () => {
    if (input.value !== draft) {
      draft = input.value;
      preview = coursePiece(draft);
    }
    return preview;
  };
  function assign() {
    const controllers = pads();
    seats.forEach((s, i) => {
      const pad = controllers[i - (dual ? 2 : 1)];
      s.pad = pad?.index ?? -1;
      s.control =
        i === 0 ? "WASD" : dual && i === 1 ? "Arrows" : pad ? "Pad " + (pad.index + 1) : "CPU";
    });
  }
  function hud() {
    const devices = scene.raceDevices();
    const loose = scene.props.filter((p) => p.handling === "carry");
    seats.forEach(({ card, control, i, score }) => {
      const target = scene.racers[i].target;
      const key =
        control === "WASD" ? "E" : control === "Arrows" ? "Enter" : control === "CPU" ? "CPU" : "X";
      const { cargo, nearby } = scene.racers[i];
      const grabKey =
        control === "WASD"
          ? "F"
          : control === "Arrows"
            ? "RShift"
            : control === "CPU"
              ? "CPU"
              : "LT";
      const grab =
        phase === "race" && (cargo || nearby)
          ? grabKey +
            (cargo ? " Drop" : " Grab") +
            (nearby && loose.length > 1 ? " " + (loose.indexOf(nearby) + 1) : "")
          : "";
      const prompt =
        phase === "race" && target
          ? key +
            " " +
            (target.switchedOff ? "Start " : "Stop ") +
            String.fromCharCode(65 + devices.indexOf(target))
          : grab
            ? ""
            : control;
      const { finish, delta } = seats[i];
      const rank =
        1 + seats.filter((s) => s.finish !== null && finish !== null && s.finish < finish).length;
      const state =
        (finish !== null
          ? "#" + rank + " " + (finish * scene.dt).toFixed(3) + "s"
          : phase === "result"
            ? "Missed"
            : [grab, prompt].filter(Boolean).join(" / ")) +
        (phase === "result" ? " / " + (delta > 0 ? "+" : "") + delta : "");
      const label = `P${i + 1}${i === maker ? " ★" : ""} · ${score} pt<small>${state}</small>`;
      if (card.innerHTML !== label) card.innerHTML = label;
    });
    const label = remaining > 0 ? Math.ceil(remaining) + "s" : phase === "build" ? "35s" : "";
    if (clock.textContent !== label) clock.textContent = label;
  }
  function build() {
    scene.dispose();
    scene = river();
    scene.lineUp();
    seats.forEach((s) => {
      s.finish = null;
    });
    phase = "build";
    remaining = 0;
    pos = undefined;
    if (!maker) assign();
    title.textContent = `Round ${maker + 1}/6 · P${maker + 1} builds`;
    go.textContent = "Race!";
    second.hidden = maker !== 0;
    second.textContent = dual ? "Remove arrows" : "Add arrows";
    input.hidden = undo.hidden = false;
    scene.drop(describe("fixed plank"), { x: 500, y: 312 });
    if (seats[maker].control === "CPU") {
      scene.drop(describe(maker % 2 ? "fixed tiny crate" : "fixed spring"), {
        x: 390 + maker * 48,
        y: 282,
      });
      input.hidden = undo.hidden = true;
      status.textContent =
        "CPU course ready. Reach the red flag in 20 seconds. Up jumps, Down drops through.";
    } else
      status.textContent =
        "Click to place a word. Undo can remove the bridge. Maker must finish or lose 5. Join pads now.";
    hud();
  }
  second.onclick = () => {
    dual = !dual;
    second.textContent = dual ? "Remove arrows" : "Add arrows";
    assign();
  };
  undo.onclick = () => {
    const last = scene.props.at(-1);
    if (last) {
      scene.remove(last);
      scene.refreshRaceWind();
      remaining ||= 35;
    }
  };
  input.onfocus = () => input.select();
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      input.blur();
      status.textContent = piece()
        ? "Click the course to place " + input.value + "."
        : "Try " + pieces.join(", ");
    }
  };
  const locate = (event: PointerEvent | MouseEvent) => {
    const b = canvas.getBoundingClientRect();
    const x = ((event.clientX - b.left) * 1000) / b.width;
    let y = ((event.clientY - b.top) * 480) / b.height;
    const surface = piece();
    if (surface?.oneWay && surface.h <= 17 && Math.abs(x - 500) + surface.w / 2 >= gap / 2) {
      const flush = bank - surface.h / 2 - 0.1;
      if (Math.abs(y - flush) <= 7) y = flush;
    }
    return { x, y };
  };
  canvas.onpointermove = (e) => {
    pos = locate(e);
  };
  canvas.onpointerleave = () => {
    pos = undefined;
  };
  function fits(at: Point) {
    const idea = piece();
    return idea &&
      at.x - idea.w / 2 >= 280 &&
      at.x + idea.w / 2 <= 830 &&
      at.y + idea.h / 2 <= 365 &&
      scene.fits(idea, at)
      ? idea
      : undefined;
  }
  canvas.onclick = (e) => {
    if (input.hidden) return;
    pos = locate(e);
    const idea = fits(pos);
    if (!idea) {
      const surface = piece();
      status.textContent = !surface
        ? "Use a course surface like a boardwalk, ice bridge or spring deck. Try tiny, slippery or striped."
        : surface.w > 550
          ? "Too wide for the course. Try short or tiny."
          : "Leave the start, flag and other pieces clear.";
      return;
    }
    if (scene.props.length >= 8) {
      status.textContent = "Eight pieces placed. Undo one or race.";
      return;
    }
    scene.drop(idea, pos);
    scene.refreshRaceWind();
    remaining ||= 35;
    if (idea.handling === "carry")
      status.textContent =
        "Anyone can grab and drop this with F, right Shift or gamepad LT. Closest wins a contested grab.";
    else if (idea.switchedOff)
      status.textContent =
        "Starts off. Run close and use E, Enter or gamepad X to switch it for everyone.";
    else if (idea.coating === "muddy")
      status.textContent = "Mud slows everyone on foot. Jump over it to keep your speed.";
    else if (idea.friction === 0 && idea.hasBelt)
      status.textContent = "The belt has no grip. Try a clean sticky conveyor for traction.";
    else
      status.textContent =
        "Placed " + idea.name + ". Reach the flag in 20 seconds. Up jumps, Down drops through.";
  };
  function start() {
    phase = "ready";
    pressed.clear();
    taps.clear();
    remaining = 2;
    ticks = lag = 0;
    seats.forEach((s) => {
      s.take = s.use = s.up = s.down = false;
    });
    title.textContent = "Get ready!";
    input.hidden = undo.hidden = go.hidden = second.hidden = true;
    status.textContent = scene.props.some((p) => p.handling === "carry")
      ? "Grab / drop with F, right Shift or LT. Switch with E, Enter or X. Up jumps, Down drops through."
      : scene.raceDevices().length
        ? "Up jumps, Down drops through. Switch nearby devices for everyone with E / Enter / gamepad X."
        : "Left / Right to run · Up to jump · Down to drop through · Gamepad stick or D-pad and A";
  }
  go.onclick = () => {
    if (phase === "build") start();
    else if (phase === "result") {
      maker = (maker + 1) % 6;
      if (!maker) seats.forEach((s) => (s.score = 0));
      build();
    }
  };
  window.onkeydown = (e) => {
    if ((phase === "race" || phase === "ready") && keys.flat().includes(e.code)) {
      e.preventDefault();
      pressed.add(e.code);
      if (!e.repeat) taps.add(e.code);
    }
  };
  window.onkeyup = (e) => {
    pressed.delete(e.code);
  };
  window.onblur = () => {
    pressed.clear();
    taps.clear();
  };
  function finish() {
    phase = "result";
    remaining = 0;
    const changes = raceScores(
      maker,
      seats.map((s) => s.finish),
    );
    seats.forEach((s, i) => {
      s.delta = changes[i];
      s.score += s.delta;
    });
    title.textContent = maker === 5 ? "Final scores" : "Round " + (maker + 1) + " scores";
    const best = Math.max(...seats.map((s) => s.score));
    const leaders = seats.filter((s) => s.score === best).map((s) => "P" + (s.i + 1));
    status.textContent =
      (maker === 5 ? "Top score · " + leaders.join(" & ") + " · " : "") +
      "+1 per rival beaten. Ties give no advantage. Maker gets +1 for finishing or −5 for missing.";
    go.hidden = false;
    go.textContent = maker === 5 ? "Rematch" : "P" + (maker + 2) + " builds";
  }
  function tick() {
    const devices = navigator.getGamepads?.() ?? [];
    const { events, notices } = scene.race(
      seats.map((s) => {
        let direction = 0,
          take = false,
          use = false,
          up = false,
          down = false;
        if (s.control === "CPU") {
          const r = scene.racers[s.i],
            p = r.body.translation();
          direction = ticks * scene.dt > 0.1 * (1 + ((s.i - maker + 8) % 6)) ? 1 : 0;
          take = !!r.nearby && Math.abs(r.body.linvel().x) < 10 && p.x > 270;
          use = !!r.target?.switchedOff && Math.abs(r.body.linvel().x) < 10;
          up =
            direction !== 0 &&
            ((p.x > 295 && p.x < 299) || (Math.abs(r.body.linvel().x) < 10 && p.x > 270));
        } else if (s.pad >= 0) {
          const pad = devices[s.pad];
          if (pad) {
            const button = (n: number) => pad.buttons[n]?.pressed;
            direction =
              Number(button(15) || pad.axes[0] > 0.4) - Number(button(14) || pad.axes[0] < -0.4);
            take = !!button(6);
            use = !!(button(2) || button(11));
            up = button(0) || button(12) || pad.axes[1] < -0.5;
            down = button(13) || pad.axes[1] > 0.5;
          }
        } else {
          const [left, right, jump, drop, action, grab] = keys[s.i];
          take = taps.has(grab);
          use = taps.has(action);
          direction = Number(pressed.has(right)) - Number(pressed.has(left));
          up = pressed.has(jump) || taps.has(jump);
          down = pressed.has(drop) || taps.has(drop);
        }
        const move = {
          take: take && !s.take,
          use: use && !s.use,
          direction,
          jump: up && !s.up,
          down,
          dropPressed: down && !s.down,
        };
        s.take = take;
        s.use = use;
        s.up = up;
        s.down = down;
        return move;
      }),
    );
    taps.clear();
    if (events.length) {
      const devices = scene.raceDevices();
      status.textContent =
        events
          .map(
            ({ device, users }) =>
              "P" +
              users.join(" + P") +
              " switched " +
              String.fromCharCode(65 + devices.indexOf(device)) +
              (device.switchedOff ? " off" : " on"),
          )
          .join(" / ") + "   ·   E / Enter / gamepad X";
    }
    if (notices.length)
      status.textContent = notices.join(" / ") + (events.length ? " / " + status.textContent : "");
    ticks++;
    scene.racers.forEach((r, i) => {
      if (r.finished) seats[i].finish ??= ticks;
    });
  }
  let last = performance.now();
  function frame(now: number) {
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    last = now;
    if (phase === "build") {
      if (maker === 0) assign();
      if (remaining > 0 && (remaining -= dt) <= 0) start();
    } else if (phase === "ready") {
      remaining -= dt;
      if (remaining <= 0) {
        phase = "race";
        remaining = 20;
        title.textContent = "Reach the red flag!";
        scene.startRace();
      }
    } else if (phase === "race") {
      lag += dt;
      while (lag >= scene.dt && ticks * scene.dt < 20) {
        tick();
        lag -= scene.dt;
      }
      remaining = 20 - ticks * scene.dt;
      if (remaining <= 0 || scene.racers.every((r) => r.finished)) finish();
    }
    hud();
    draw(scene, now, !input.hidden && pos ? fits(pos) : undefined, pos);
    requestAnimationFrame(frame);
  }
  build();
  requestAnimationFrame(frame);
}
