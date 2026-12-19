import type { Inherit } from "./lexicon";
import type { Traits } from "./words";

export function brood(inherit: Inherit, nouns: ReadonlyMap<string, Traits>) {
  inherit(
    "basket",
    "nest|bird nest|bird's nest|birds nest|nest box|nesting box|nesting basket|nesting site|chicken nest|duck nest|eagle nest|eagle's nest|eyrie|aerie|dragon nest|dinosaur nest|hatchery|nursery nest",
    { broodRange: 138, nursery: "nest", w: 88, h: 34, color: "#d4994f" },
  );
  inherit(
    "block",
    "incubator|egg incubator|hatching machine|hatching box|brooder|heat lamp|heating lamp|brooder lamp|warming lamp|egg warmer|heating pad|heat pad|hot water bottle|heat pack|hand warmer|space heater|heater|radiator|electric blanket|heating blanket",
    { nursery: "heater", broodRange: 168, w: 58, h: 48, metal: true, color: "#ef7957" },
  );
  inherit(
    "chicken",
    "hen|mother hen|broody hen|laying hen|brooding hen|pullet|mother bird|mother duck|mama bird|mama duck",
    { broodRange: 148, w: 61, h: 48, color: "#df8e4a", speed: 58, flying: false, lift: 0 },
  );
  inherit(
    "chicken",
    "rooster|cockerel|turkey|wild turkey|pheasant|grouse|guinea fowl|peacock|peafowl|peahen|partridge|quail|bobwhite|ptarmigan",
    { flying: false, lift: 0, speed: 82, jumpSpeed: 238, color: "#ae6651" },
  );
  inherit("rooster", "ostrich|emu|cassowary|rhea|moa|elephant bird|dodo", {
    w: 105,
    h: 82,
    heavy: true,
    speed: 172,
    color: "#745844",
  });
  inherit(
    "puffin",
    "penguin|emperor penguin|king penguin|rockhopper penguin|little penguin|adelie penguin|gentoo penguin|chinstrap penguin|baby penguin",
    { w: 52, h: 64, flying: false, lift: 0, swimming: true, seeks: "fish", color: "#384655" },
  );
  inherit(
    "duckling",
    "cygnet|baby swan|eaglet|baby eagle|owlet|baby owl|fledgling|hatchling|baby chicken|baby goose|nestling",
    { w: 37, h: 30, color: "#dece9f" },
  );
  inherit(
    "turtle",
    "sea turtle|green turtle|green sea turtle|loggerhead|loggerhead turtle|leatherback|leatherback turtle|hawksbill turtle|baby turtle|baby sea turtle",
    { swimming: true, floating: true, w: 70, h: 42, speed: 76, color: "#409974" },
  );
  // Only registered animal names can produce an egg. A hatch resolves the
  // actual animal definition so later species refinements carry through.
  function shells(names: string, color: string, size: number) {
    for (const species of names.split("|")) {
      if (!nouns.has(species)) throw Error("Missing hatchling: " + species);
      inherit("egg", species + " egg", {
        hatchesTo: species,
        color,
        w: size,
        h: size,
        fragile: false,
      });
    }
  }
  shells(
    "sparrow|robin|bluebird|jay|blue jay|kingfisher|canary|cardinal|wren|starling|finch|goldfinch|hummingbird|woodpecker|thrush|swallow|swift|parrot|macaw|parakeet|budgie|cockatoo|lovebird|toucan|cockatiel|pigeon|dove|raven|crow|magpie|blackbird",
    "#96d9ef",
    30,
  );
  shells(
    "owl|snowy owl|barn owl|hawk|falcon|peregrine falcon|osprey|vulture|condor|albatross|seagull|stork|flamingo|pelican|ibis|egret|heron|puffin|loon|mallard|penguin|emperor penguin|turkey|ostrich|emu|dodo|quail|peacock|pheasant|partridge|kiwi bird",
    "#ffdfb2",
    40,
  );
  shells(
    "turtle|sea turtle|green sea turtle|loggerhead turtle|leatherback turtle|hawksbill turtle|tortoise|box turtle|terrapin|snake|cobra|python|king cobra|corn snake|lizard|gecko|chameleon|iguana|bearded dragon|komodo dragon|crocodile|alligator|frog|toad|salamander|axolotl|newt|fish|salmon|goldfish|trout|octopus|snail|spider|beetle|bee|ant|butterfly|moth",
    "#addeb4",
    34,
  );
  shells(
    "dinosaur|stegosaurus|triceratops|brontosaurus|brachiosaurus|diplodocus|ankylosaurus|tyrannosaurus|tyrannosaurus rex|t rex|raptor|velociraptor|allosaurus|spinosaurus|pterodactyl|pterosaur|pteranodon",
    "#85bf84",
    50,
  );
  shells(
    "dragon|wyvern|drake|fire dragon|ice dragon|frost dragon|sky dragon|phoenix|firebird|griffin|gryphon|hippogriff|thunderbird|roc|basilisk|sea monster",
    "#cf95ea",
    46,
  );
  for (const [species, names] of [
    ["chick", "chicken egg|hen egg|hen's egg|hens egg|fertile egg|hatching egg|speckled egg"],
    ["baby bird", "bird egg|bird's egg|birds egg"],
    ["duckling", "duck egg"],
    ["gosling", "goose egg"],
    ["cygnet", "swan egg"],
    ["eaglet", "eagle egg|bald eagle egg"],
    ["moth", "cocoon|silk cocoon"],
    ["butterfly", "chrysalis|butterfly cocoon|pupa"],
    ["monarch butterfly", "monarch chrysalis"],
  ])
    inherit("egg", names, { hatchesTo: species, color: "#ffefbb", fragile: false });
}
