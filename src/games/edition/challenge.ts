import { describe, type river } from "./river";

type Scene = ReturnType<typeof river>;
const prefix = "#challenge=1.";
const delivery = "#challenge=2.";

// Only transport the maker's public phrases and starting poses. Rebuild bodies from
// this build's dictionary, never deserialize an external physics snapshot.
export function challengeLink(scene: Scene) {
  const start = scene.hero.translation();
  const objects = scene.props.map((p) => {
    const { x, y } = p.body.translation();
    const velocity = p.body.linvel();
    const cargo = p.grip ? scene.props.findIndex((item) => item.body.handle === p.grip?.cargo) : -1;
    return [
      p.name,
      x,
      y,
      p.body.rotation(),
      velocity.x,
      velocity.y,
      p.body.angvel(),
      Math.sign(p.speed),
      p.burning,
      p.heat,
      p.fuel,
      cargo,
      p.grip?.length ?? 0,
      !!p.hydrated,
    ];
  });
  const data = [
    start.x,
    start.y,
    scene.flag.x,
    scene.flag.y,
    ...(scene.parcel ? [scene.parcel.x, scene.parcel.y] : []),
    ...objects,
  ];
  return (
    location.origin +
    location.pathname +
    (scene.parcel ? delivery : prefix) +
    encodeURIComponent(JSON.stringify(data))
  );
}

function check(valid: unknown): asserts valid {
  if (!valid) throw Error("Invalid challenge");
}
function number(value: unknown, min: number, max: number): number {
  check(typeof value === "number" && Number.isFinite(value) && value >= min && value <= max);
  return value;
}
export function openChallenge(scene: Scene, hash: string) {
  const hasParcel = hash.startsWith(delivery);
  check((hasParcel || hash.startsWith(prefix)) && hash.length <= 8192);
  const data: unknown = JSON.parse(
    decodeURIComponent(hash.slice((hasParcel ? delivery : prefix).length)),
  );
  check(Array.isArray(data));
  const [sx, sy, fx, fy, ...objects] = data;
  const parcel = hasParcel
    ? { x: number(objects.shift(), 20, 980), y: number(objects.shift(), 28, 296) }
    : undefined;
  check(objects.length >= 1 && objects.length <= 12);
  const start = { x: number(sx, 16, 984), y: number(sy, 28, 296) };
  const flag = { x: number(fx, 16, 984), y: number(fy, 72, 296) };
  check(!scene.routeError(start) && !scene.routeError(flag, start));
  scene.setRoute(start, flag);
  scene.setParcel(parcel);
  const grips: [number, number, number][] = [];
  for (const row of objects) {
    check(Array.isArray(row) && row.length === 14);
    const [phrase, x, y, angle, vx, vy, spin, direction, lit, heat, fuel, cargo, length, hydrated] =
      row;
    check(typeof phrase === "string" && phrase.length > 0 && phrase.length <= 64);
    const idea = describe(phrase);
    check(
      idea.name === phrase && typeof lit === "boolean" && (!lit || idea.flame || idea.flammable),
    );
    const position = { x: number(x, 0, 1000), y: number(y, -480, 650) };
    const rotation = number(angle, -3.142, 3.142);
    check(scene.canRestore(idea, position, rotation));
    scene.drop(idea, position);
    const prop = scene.props.at(-1)!;
    prop.body.setRotation(rotation, true);
    prop.body.setLinvel({ x: number(vx, -4000, 4000), y: number(vy, -4000, 4000) }, true);
    prop.body.setAngvel(number(spin, -200, 200), true);
    check(
      direction === Math.sign(idea.speed) ||
        ((idea.lift > 0 || idea.animal || idea.respondsToFire) &&
          direction === -Math.sign(idea.speed)),
    );
    prop.speed = Math.abs(prop.speed) * direction;
    check(typeof hydrated === "boolean" && (!hydrated || idea.grows));
    prop.hydrated = hydrated;
    prop.burning = lit;
    prop.heat = number(heat, 0, 1);
    prop.fuel = number(fuel, 0, 4);
    if (cargo !== -1) {
      check(Number.isInteger(cargo) && cargo >= 0 && cargo < objects.length);
      grips.push([scene.props.length - 1, cargo, number(length, 10, 500)]);
    }
  }
  scene.syncPositions();
  for (const [source, cargo, length] of grips) {
    check(scene.restoreGrip(scene.props[source], scene.props[cargo], length));
  }
}
