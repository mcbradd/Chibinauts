import type { Point } from "./river";

type Mark = "start" | "pickup";
type Sample = Point & { mark?: Mark };
export type Paths = Sample[][];

// Record the courier only. Splashes, burns and manual restarts start new strokes.
export function trace(path: Sample[], point: Point, mark?: Mark) {
  const last = path.at(-1);
  if (!mark && last && Math.hypot(point.x - last.x, point.y - last.y) < 5) return;
  path.push({ x: point.x, y: point.y, mark });
}

export function drawPaths(c: CanvasRenderingContext2D, paths: Paths) {
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  const ink = "#102b3a";
  for (const [seat, path] of paths.entries()) {
    const color = seat ? "#58f1ee" : "#ffbd39";
    c.beginPath();
    for (const { x, y, mark } of path) {
      if (mark === "start") c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    // A solid line and a broken line stay distinguishable on a shared stretch.
    c.setLineDash(seat ? [9, 14] : []);
    c.strokeStyle = ink;
    c.lineWidth = seat ? 6 : 10;
    c.stroke();
    c.strokeStyle = color;
    c.lineWidth = seat ? 3 : 6;
    c.stroke();
    c.setLineDash([]);
    for (const { x, y, mark } of path) {
      if (mark !== "pickup") continue;
      c.save();
      c.translate(x, y);
      c.rotate(Math.PI / 4);
      c.fillStyle = ink;
      c.fillRect(-9, -9, 18, 18);
      c.fillStyle = color;
      c.fillRect(-6, -6, 12, 12);
      c.restore();
    }
    const end = path.at(-1)!;
    const x = Math.min(975, Math.max(25, end.x));
    const y = Math.min(459, Math.max(60, end.y + (seat ? 22 : -22)));
    c.fillStyle = ink;
    c.beginPath();
    c.roundRect(x - 19, y - 13, 38, 26, 9);
    c.fill();
    c.fillStyle = color;
    c.font = "bold 16px system-ui";
    c.textAlign = "center";
    c.fillText("P" + (seat + 1), x, y + 6);
  }
  c.restore();
}
