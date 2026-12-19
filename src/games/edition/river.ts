import R from "@dimforge/rapier2d-deterministic-compat";

export const bank = 320,
  water = 376,
  gap = 320;
export type Point = { x: number; y: number };
export type Idea = ReturnType<typeof describe>;
export type Prop = Idea & { body: R.RigidBody };

export function describe(text: string) {
  const words = text.toLowerCase().trim().split(/\s+/);
  const noun = words.pop();
  if (noun !== "plank" && noun !== "crate" && noun !== "spring")
    throw Error(`${noun ? `“${noun}” isn't available. ` : ""}Try a plank, crate or spring.`);
  const unknown = words.find((w) => !["long", "bouncy", "floating", "heavy"].includes(w));
  if (unknown) throw Error(`“${unknown}” isn't available. Try long, floating, bouncy or heavy.`);
  return {
    name: [...words, noun].join(" "),
    noun,
    w: (noun === "plank" ? 396 : 70) * (words.includes("long") ? 1.5 : 1),
    h: noun === "plank" ? 16 : noun === "crate" ? 70 : 32,
    floating: words.includes("floating"),
    bouncy: noun === "spring" || words.includes("bouncy"),
    heavy: words.includes("heavy"),
  };
}

export function river() {
  const world = new R.World({ x: 0, y: 1300 });
  world.lengthUnit = 40;
  world.timestep = 1 / 120;
  const props: Prop[] = [];
  for (const x of [170, 830])
    world.createCollider(R.ColliderDesc.cuboid(170, 120).setTranslation(x, bank + 120));
  for (const x of [-10, 1010])
    world.createCollider(R.ColliderDesc.cuboid(10, 600).setTranslation(x, 0));
  const hero = world.createRigidBody(R.RigidBodyDesc.dynamic().lockRotations().setCcdEnabled(true));
  const courier = world.createCollider(
    R.ColliderDesc.capsule(10, 14).setFriction(0).setDensity(0.5),
    hero,
  );
  let grace = 0,
    launchCooldown = 0,
    won = false;
  function home() {
    hero.setTranslation({ x: 135, y: bank - 26 }, true);
    hero.setLinvel({ x: 0, y: 0 }, true);
    grace = launchCooldown = 0;
    won = false;
  }
  home();
  function remove(prop: Prop) {
    props.splice(props.indexOf(prop), 1);
    world.removeRigidBody(prop.body);
  }
  function fits(idea: Idea, pos: Point, selected?: Prop, angle = 0) {
    const cos = Math.abs(Math.cos(angle)),
      sin = Math.abs(Math.sin(angle));
    const halfWidth = (cos * idea.w + sin * idea.h) / 2;
    const halfHeight = (sin * idea.w + cos * idea.h) / 2;
    // Allow resting contact within the solver's subpixel tolerance when resizing.
    const inset = selected ? 0.1 : 0;
    const shape = new R.Cuboid(idea.w / 2 - inset, idea.h / 2 - inset);
    return (
      pos.x >= halfWidth &&
      pos.x <= 1000 - halfWidth &&
      pos.y >= halfHeight &&
      pos.y + halfHeight <= 470 &&
      !world.intersectionWithShape(
        pos,
        angle,
        shape,
        undefined,
        undefined,
        undefined,
        selected?.body,
      )
    );
  }
  function edit(prop: Prop, idea: Idea, moveTo?: Point) {
    const { body } = prop;
    const resize = idea.w !== prop.w || idea.h !== prop.h;
    if (!moveTo && prop.name === idea.name) return true;
    const angle = moveTo ? 0 : body.rotation();
    if ((resize || moveTo) && !fits(idea, moveTo ?? body.translation(), prop, angle)) return false;
    if (moveTo) {
      body.setTranslation(moveTo, true);
      body.setRotation(0, true);
    }
    const collider = body.collider(0);
    if (resize) collider.setHalfExtents({ x: idea.w / 2, y: idea.h / 2 });
    collider.setDensity(idea.heavy ? 5 : 1);
    collider.setRestitution(idea.bouncy ? 0.85 : 0.03);
    body.wakeUp();
    Object.assign(prop, idea);
    return true;
  }
  function drop(idea: Idea, pos: Point) {
    const body = world.createRigidBody(
      R.RigidBodyDesc.dynamic().setTranslation(pos.x, pos.y).setCcdEnabled(true),
    );
    world.createCollider(
      R.ColliderDesc.cuboid(idea.w / 2, idea.h / 2)
        .setDensity(idea.heavy ? 5 : 1)
        .setFriction(0.85)
        .setRestitution(idea.bouncy ? 0.85 : 0.03)
        .setRestitutionCombineRule(R.CoefficientCombineRule.Max),
      body,
    );
    props.push({ ...idea, body });
  }
  function step(direction: number, jump: boolean) {
    if (won) return;
    for (const prop of [...props]) {
      const body = prop.body,
        { y } = body.translation();
      if (y > 650) {
        remove(prop);
        continue;
      }
      // A floating body displaces water. Extra mass lowers the waterline.
      if (prop.floating && y + prop.h / 2 > water) {
        const v = body.linvel();
        const depth = y + prop.h / 2 - water;
        const lift = Math.min(3, depth / (prop.h * 0.35)) * (prop.heavy ? 0.45 : 1);
        body.setLinvel(
          { x: v.x + (18 - v.x) * 0.02, y: v.y + (-1300 * lift - 12 * v.y) * world.timestep },
          true,
        );
        body.setAngvel(body.angvel() * 0.9 - Math.sin(body.rotation() * 2) * 0.3, true);
      }
    }
    const p = hero.translation(),
      v = hero.linvel();
    const hit = world.castRay(
      new R.Ray(p, { x: 0, y: 1 }),
      27,
      true,
      undefined,
      undefined,
      undefined,
      hero,
    );
    const pad =
      hit && props.find((o) => o.bouncy && o.body.handle === hit.collider.parent()?.handle);
    grace = hit && v.y >= -10 ? 10 : Math.max(0, grace - 1);
    launchCooldown--;
    let vy = v.y;
    if (pad && launchCooldown <= 0 && v.y >= -10) {
      vy = -785;
      launchCooldown = 30;
      grace = 0;
    } else if (jump && grace) {
      vy = -455;
      grace = 0;
    } else if (hit && direction && Math.abs(v.y) < 10) {
      // Check just beyond the capsule's next stride before it can shove a low step away.
      const ahead = { x: p.x + direction * 17, y: p.y };
      const ledge = world.castRay(
        new R.Ray(ahead, { x: 0, y: 1 }),
        23,
        true,
        undefined,
        undefined,
        courier,
      );
      const rise = ledge && 24 - ledge.timeOfImpact;
      if (rise && rise <= 17) {
        const lifted = { x: p.x, y: p.y - rise };
        if (!world.intersectionWithShape(lifted, 0, courier.shape, undefined, undefined, courier))
          hero.setTranslation(lifted, true);
      }
    }
    hero.setLinvel({ x: direction * 280, y: vy }, true);
    world.step();
    const { x, y } = hero.translation();
    if (y > water + 5) {
      home();
      return "splash";
    }
    if (Math.abs(x - 884) < 30 && y < bank && y > bank - 108) {
      won = true;
      return "won";
    }
  }
  return {
    hero,
    props,
    fits,
    edit,
    drop,
    step,
    remove,
    dt: world.timestep,
    reset() {
      for (const prop of [...props]) remove(prop);
      home();
    },
  };
}
