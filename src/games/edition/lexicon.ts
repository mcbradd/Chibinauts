import type { Traits } from "./words";

// Derive from the finished parent, including its art and physical exceptions.
export function extendLibrary(nouns: Map<string, Traits>) {
  function inherit(parent: string, names: string, changes: Partial<Omit<Traits, "noun">> = {}) {
    const base = nouns.get(parent);
    if (!base) throw Error(`Missing parent: ${parent}`);
    const body = { ...base, ...changes };
    for (const name of names.split("|")) {
      if (nouns.has(name)) throw Error(`Duplicate noun: ${name}`);
      nouns.set(name, body);
    }
  }

  inherit("eagle", "bald eagle|sea eagle|osprey|fish eagle", { w: 102, h: 48, color: "#885337" });
  inherit("eagle", "golden eagle|hawk|red tailed hawk|buzzard|kite bird", {
    speed: 130,
    color: "#b46b32",
  });
  inherit("hawk", "falcon|peregrine|peregrine falcon|kestrel|merlin", {
    w: 68,
    h: 34,
    speed: 175,
    color: "#668197",
  });
  inherit("eagle", "condor|vulture|albatross|california condor|andean condor", {
    w: 142,
    h: 55,
    speed: 68,
    color: "#544754",
  });
  inherit("owl", "snowy owl|barn owl|little owl", { w: 66, h: 54, speed: 74, color: "#fff3ce" });
  inherit("owl", "great horned owl|eagle owl", { lift: 1.3, h: 58, color: "#a16a43" });
  inherit("bird", "raven|crow|rook|magpie|jackdaw|blackbird|starling|grackle", {
    w: 67,
    h: 35,
    color: "#393345",
  });
  inherit("bird", "pigeon|carrier pigeon|homing pigeon|rock dove", {
    w: 56,
    h: 36,
    speed: 108,
    color: "#8087aa",
  });
  inherit("pigeon", "dove|white dove|mourning dove", { color: "#fffbee" });
  inherit("pigeon", "sparrow|wren|finch|swallow|swift|lark|skylark|chickadee|warbler|thrush", {
    w: 42,
    h: 26,
    color: "#ac7749",
  });
  inherit("sparrow", "robin|cardinal|redbird|woodpecker", { color: "#ef493b" });
  inherit("sparrow", "canary|goldfinch|yellowhammer", { color: "#ffda41" });
  inherit("sparrow", "bluebird|blue jay|kingfisher|jay", { color: "#308ae8" });
  inherit("sparrow", "hummingbird|sunbird", { w: 32, h: 18, speed: 156, color: "#28ba8b" });
  inherit("parrot", "macaw|toucan|cockatoo|lorikeet", { color: "#f76336" });
  inherit("parrot", "budgie|parakeet|lovebird|budgerigar|cockatiel", {
    w: 48,
    h: 29,
    color: "#88cb37",
  });
  inherit("duck", "mallard|teal|wood duck|puffin|loon|grebe|cormorant", {
    floating: true,
    color: "#378570",
  });
  inherit("mallard", "duckling|gosling|chick|baby bird|baby duck", {
    w: 39,
    h: 28,
    speed: 52,
    color: "#ffd73e",
  });
  inherit("goose", "swan|stork|pelican|white stork|heron|egret|ibis|crane bird", {
    w: 114,
    h: 54,
    floating: true,
    speed: 78,
    color: "#fff6de",
  });
  inherit("swan", "flamingo|spoonbill", { color: "#ff829f" });
  inherit("seagull", "gull|sea gull|tern|sandpiper|plover", { floating: true, color: "#becfda" });
  inherit("bee", "honeybee|honey bee|bumblebee|bumble bee|wasp|hornet|yellow jacket", {
    w: 30,
    h: 22,
    color: "#ffc632",
  });
  inherit("bee", "fly|housefly|gnat|mosquito|midge|fruit fly|flying ant", {
    w: 18,
    h: 14,
    color: "#514759",
  });
  inherit("bee", "ladybug|ladybird|lady beetle|beetle", { w: 24, h: 18, color: "#f34634" });
  inherit("bee", "dragonfly|damselfly|lacewing", { w: 46, h: 16, speed: 148, color: "#38cfcb" });
  inherit("bee", "firefly|lightning bug", { w: 22, h: 16, color: "#dbff56" });
  inherit("butterfly", "moth|monarch|monarch butterfly|luna moth", {
    w: 44,
    h: 34,
    speed: 49,
    color: "#ef9945",
  });
  inherit("bat", "fruit bat|flying fox|vampire bat", { color: "#624665" });
  inherit("dragon", "wyvern|drake|wyrm|sky dragon", { color: "#4ba75b" });
  inherit("wyvern", "fire dragon|fire drake|phoenix|firebird", { flame: true, color: "#ef5325" });
  inherit("wyvern", "ice dragon|frost dragon|snow dragon", { cold: true });
  inherit("eagle", "griffin|gryphon|griffon|hippogriff|thunderbird", {
    w: 145,
    h: 65,
    color: "#d19143",
  });
  inherit("griffin", "roc", { w: 212, h: 90, speed: 64 });
  inherit("pegasus", "winged horse|flying horse|winged unicorn|alicorn", {
    w: 135,
    h: 64,
    color: "#ffedfa",
  });
  inherit("pterodactyl", "pterosaur|pteranodon|quetzalcoatlus", {
    w: 150,
    h: 46,
    color: "#b27b60",
  });

  inherit(
    "fish",
    "trout|rainbow trout|bass|perch|carp|catfish|cod|tilapia|snapper|mackerel|herring|haddock",
    { w: 86, h: 36, color: "#629db2" },
  );
  inherit("trout", "sardine|anchovy|minnow|guppy|smelt|sprat|baitfish|tadpole", {
    w: 35,
    h: 16,
    speed: 60,
  });
  inherit("minnow", "clownfish|clown fish|koi|koi carp|betta|tropical fish", {
    w: 54,
    h: 32,
    color: "#ff8743",
  });
  inherit("trout", "eel|moray|moray eel|electric eel|sea snake|ribbonfish", {
    w: 145,
    h: 21,
    color: "#669958",
  });
  inherit("trout", "swordfish|marlin|sailfish|barracuda|pike|gar", { w: 146, speed: 162 });
  inherit(
    "shark",
    "great white|great white shark|hammerhead|hammerhead shark|tiger shark|bull shark|mako",
    { w: 160, h: 62, speed: 126, color: "#73859a" },
  );
  inherit("whale", "blue whale|humpback whale|sperm whale|whale shark|humpback|leviathan", {
    w: 236,
    h: 86,
    speed: 54,
    color: "#396da8",
  });
  inherit("whale", "orca|killer whale|blackfish", { h: 69, color: "#383541" });
  inherit("whale", "beluga|beluga whale|narwhal", { w: 159, h: 56, color: "#ece5dd" });
  inherit("dolphin", "porpoise|bottlenose dolphin|seal|sea lion|otter|sea otter", {
    speed: 123,
    color: "#688c9d",
  });
  inherit("fish", "ray|stingray|manta|manta ray|skate|flounder|halibut", {
    w: 137,
    h: 24,
    speed: 68,
  });
  inherit("fish", "pufferfish|puffer fish|blowfish|sunfish", {
    w: 68,
    h: 64,
    speed: 45,
    bouncy: true,
    color: "#f5cd56",
  });

  inherit("apple", "seed|grain|birdseed|sunflower seed|kernel|pea|lentil|pip", {
    w: 10,
    h: 10,
    color: "#d9bb68",
  });
  inherit("seed", "nut|acorn|walnut|hazelnut|chestnut|almond|peanut|pecan", {
    w: 18,
    h: 18,
    color: "#ac673b",
  });
  inherit("nut", "berry|cherry|cranberry|raspberry|strawberry", { color: "#ec3b43" });
  inherit("berry", "blueberry|blackberry|grape|plum", { color: "#75408f" });
  inherit("apple", "peach|apricot|nectarine|mango|persimmon|tangerine", { color: "#ff9962" });
  inherit("apple", "lemon|grapefruit|pear|quince", { color: "#ffe546" });
  inherit("apple", "lime|kiwi|avocado", { color: "#98c64d" });
  inherit("melon", "watermelon|honeydew|cantaloupe", { w: 62, h: 62, color: "#53a755" });
  inherit("melon", "coconut", { w: 45, h: 45, floating: true, color: "#914729" });
  inherit("box", "parcel|package|cardboard box|carton|gift|present|gift box", {
    w: 52,
    h: 42,
    color: "#d8994e",
  });
  inherit("parcel", "letter|envelope|postcard|card|mail|note|paper|sheet of paper", {
    w: 36,
    h: 16,
    color: "#fff6de",
  });
  inherit("parcel", "supply crate|cargo|freight|shipping crate|packing crate", { w: 102, h: 74 });
  inherit("steel block", "shipping container|cargo container|freight container", {
    w: 174,
    h: 72,
    color: "#b0533e",
  });
  inherit("steel block", "ingot|iron ingot|steel ingot|iron bar|gold bar|gold ingot", {
    w: 48,
    h: 22,
  });
  inherit("cannonball", "ball bearing|bearing", { w: 28, h: 28 });
  inherit("ball bearing", "pellet|bb|shot", { w: 12, h: 12 });
}
