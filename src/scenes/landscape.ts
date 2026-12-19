import { randomSource } from "../core/random";
export function paint(c: CanvasRenderingContext2D, w: number, h: number) {
  const rand = randomSource(42);
  const mid = Math.floor(w / 2);
  function box(x: number, y: number, a: number, b: number, color: string) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), a, b);
  }
  const sky = c.createLinearGradient(0, 0, 0, 265);
  ["#0c0924", "#1d1046", "#542078", "#b33890", "#ff896b"].forEach(
    (color, i) => void sky.addColorStop([0, 0.37, 0.64, 0.85, 1][i], color),
  );
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < w * 0.48; i++) {
    const x = rand() * w,
      y = 42 + rand() * 182;
    box(x, y, 1, 1, rand() > 0.5 ? "#ffeedb" : "#ae88e2");
    if (i % 13 === 0) {
      box(x - 1, y, 3, 1, "#ffe599");
      box(x, y - 2, 1, 5, "#ffe599");
    }
  }
  for (let i = 0; i < 38; i++) {
    const x = rand() * w,
      y = 171 + rand() * 85;
    box(x, y, Math.ceil(rand() * 48), 1, "#ff98aa44");
    box(x + 6, y - 2, Math.ceil(rand() * 25), 2, "#ff98aa44");
  }
  for (const side of [-1, 1]) {
    const x = mid + side * Math.floor(w * 0.33);
    for (let i = 0; i < 17; i++) box(x + i, 67 - i, 2, 1, `rgba(255,156,180,${1 - i / 17})`);
    box(x - 1, 66, 3, 3, "#fffacb");
  }
  for (let layer = 0; layer < 3; layer++) {
    const color = ["#9a367d", "#582168", "#281346"][layer];
    for (let i = 0; i < w; i += 2) {
      const d = Math.abs(mid - i);
      const y =
        248 +
        layer * 10 -
        Math.min(1, d / 95) *
          (20 + 12 * Math.sin(i * 0.055 + layer * 7) + 6 * Math.sin(i * 0.13) + rand() * 3);
      box(i, y, 2, 285 - Math.floor(y), color);
    }
  }
  box(0, 267, w, 53, "#100a25");
  for (let i = 0; i < w * 0.28; i++)
    box(rand() * w, 269 + rand() * 15, Math.ceil(rand() * 8), 1, "#351642");
  for (const side of [-1, 1]) {
    const x = mid + side * Math.floor(w * 0.375);
    const dark = "#100a25";
    box(x - 4, 217, 9, 53, dark);
    box(x - 2, 215, 5, 3, dark);
    box(x - 15, 241, 29, 6, dark);
    box(x - 16, 230, 6, 15, dark);
    box(x + 9, 225, 6, 19, dark);
    box(x - 3, 219, 1, 27, "#732458");
    box(x - 24, 265, 44, 3, dark);
    for (let i = 0; i < 10; i++) box(x + rand() * 48 - 24, 260 + rand() * 6, 3, 8, dark);
  }
  // Tractor beam
  for (let y = 199; y < 270; y++) {
    const a = Math.floor(11 + (y - 199) * 0.32);
    box(mid - a, y, 2 * a + 1, 1, "#27ffe568");
    box(mid - a + 4, y, 2 * a - 7, 1, "#78ffea50");
  }
  box(mid - 32, 268, 65, 2, "#76ffed");
  box(mid - 24, 270, 49, 2, "#34b1c2");
  const palette: Record<string, string> = {
    x: "#180c38",
    w: "#fff7d6",
    t: "#65fff1",
    a: "#219bcc",
    p: "#ff4394",
    y: "#ffe16f",
    v: "#7646bb",
    g: "#9af772",
  };
  function sprite(lines: string[], y: number) {
    lines.forEach((line, j) => {
      for (const [i, k] of [...line].entries())
        if (palette[k]) box(mid - line.length + i * 2, y + j * 2, 2, 2, palette[k]);
    });
  }
  sprite(
    [
      "...........xxxxxxx...........",
      ".........xxtttttttxx.........",
      "........xtwwaaaaaaatx........",
      ".......xtwaagggggaaatx.......",
      ".......xtwagxgggxgaaatx......",
      ".......xtaagxgggxgaaatx......",
      ".....xxxaaaagggggaaaxxx......",
      "...xxwwwttttttttttttwwwxx....",
      "..xppppppppppppppppppppppx...",
      ".xvvyyvvvyyvvvyyvvvyyvvvyyvx.",
      "xvvvvvvvvvvvvvvvvvvvvvvvvvvvx",
      ".xxxxxxxxxxxxxxxxxxxxxxxxxxx.",
      "....xxaaatttttttttttaaaxx....",
      "......xxxxxxxxxxxxxxxxx......",
    ],
    176,
  );
  sprite(
    [
      "...........x...x..",
      "..........xwxxxwx.",
      "..xxxxxxxxxwwwwxx.",
      ".xwwwxxwwwxwxwxwx.",
      "xxwwxxxxwwxwwwwwx.",
      "xwxxwwwwwxxpppppx.",
      ".xxxwwwwwwwxxxxx..",
      "..xxxxxxxxxx......",
      "..xwx....xwx......",
      "..xxx....xxx......",
    ],
    230,
  );
}
