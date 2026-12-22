const scenes = "chibinauts.studio.2.";
const legacy = "chibinauts.press.1.";
const memory = new Map<string, string | null>();

function read(key: string): string | null {
  if (memory.has(key)) return memory.get(key) ?? null;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
    memory.delete(key);
    return true;
  } catch {
    memory.set(key, value);
    return false;
  }
}

export function decode(text: string | null): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

export type Scene = { format: "shared-race-link"; course: string; title?: string };

export function sceneFrom(value: unknown): Scene | undefined {
  if (!value || typeof value !== "object") return;
  if (!("format" in value) || value.format !== "shared-race-link") return;
  if (!("course" in value) || typeof value.course !== "string" || !value.course.startsWith("#race=")) return;
  return {
    format: value.format,
    course: value.course,
    title: "title" in value && typeof value.title === "string" ? value.title.slice(0, 100) : undefined,
  };
}

export const sceneSlots = () => Array.from({ length: 12 }, (_, i) => sceneFrom(decode(read(`${scenes}slot${i}`))));
export const oldSlots = () => Array.from({ length: 12 }, (_, i) => read(`${legacy}slot${i}`));
export const oldNote = (station: number, task: number) => read(`${legacy}book${station}.${task}`);
export const proofs = (id: string) => {
  const entries = decode(read(`${scenes}proof${id}`));
  return Array.isArray(entries) ? entries.filter((tick) => Number.isInteger(tick) && tick > 0) : [];
};

export function recordProof(id: string, tick: number) {
  const prior = proofs(id);
  if (prior.includes(tick)) return;
  write(`${scenes}proof${id}`, JSON.stringify([...prior, tick].sort((a, b) => a - b).slice(0, 12)));
}

export function saveScene(course: string, title?: string) {
  const index = sceneSlots().findIndex((entry) => entry === undefined);
  if (index < 0) return "All 12 Studio slots are used. Clear one to save another scene.";
  const scene: Scene = { format: "shared-race-link", course, title };
  const persistent = write(`${scenes}slot${index}`, JSON.stringify(scene));
  return `Saved to Studio slot ${index + 1}${persistent ? "" : " for this page only"}`;
}

export const clearScene = (index: number) => write(`${scenes}slot${index}`, null);
export const getNotes = (key: string) => decode(read(key));
export const saveNotes = (key: string, value: unknown) => write(key, JSON.stringify(value));
