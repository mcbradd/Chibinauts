import type { Inherit } from "./lexicon";

export type Coating = "oily" | "gluey" | "muddy";

export function surfaces(inherit: Inherit) {
  inherit(
    "block",
    "oil|oil slick|oil spill|oil drop|drop of oil|puddle of oil|motor oil|machine oil|engine oil|crude oil|petroleum|lubricant|lubricating oil|grease|axle grease|lard|butter pat|wax|paraffin",
    {
      surface: "spill",
      applies: "oily",
      w: 48,
      h: 21,
      color: "#574257",
      floating: true,
      flammable: true,
    },
  );
  inherit(
    "oil",
    "mud|mud puddle|mud pie|mud ball|mud bath|mudslide|muck|sludge|slurry|silt|loam|peat|compost|topsoil|soil|potting soil|potting mix|earth|dirt|clod|dirt clod|swamp mud|quicksand",
    {
      applies: "muddy",
      floating: false,
      flammable: false,
      color: "#995d39",
      heavy: true,
    },
  );
  inherit(
    "oil",
    "glue|glue stick|bottle of glue|school glue|craft glue|wood glue|super glue|superglue|hot glue|adhesive|sticky tape|tape|duct tape|packing tape|masking tape|double sided tape|electrical tape|insulating tape|repair tape|fabric tape|gaffer tape|gaffers tape|clear tape|cellophane tape|roll of tape|roll of duct tape|epoxy|epoxy glue|rubber cement|contact cement|model glue|fabric glue|tile adhesive|sealant|caulk|silicone sealant",
    { repairs: true, applies: "gluey", flammable: false, color: "#b4e457" },
  );
  inherit(
    "oil",
    "paste|resin|tree sap|sap|gum|bubble gum|chewing gum|tar|pitch|molasses drop|slime|goo|goop|gunk|putty|flypaper",
    {
      applies: "gluey",
      flammable: false,
      color: "#b4e457",
    },
  );
  inherit(
    "block",
    "sponge|kitchen sponge|bath sponge|wash sponge|scrub sponge|sea sponge|loofah|scouring pad|scrubber|scrub pad|scrub brush|cleaning brush|dish brush|eraser|rubber eraser|squeegee|mop|dust mop|dustpan|duster|feather duster|vacuum cleaner|vacuum|cleaner|floor cleaner|carpet cleaner|washcloth|dishcloth|cleaning cloth|microfiber cloth|paper towel|wet wipe|wipe|tissue|wash mitt",
    {
      surface: "sponge",
      cleaner: true,
      w: 49,
      h: 28,
      floating: true,
      color: "#ffda54",
    },
  );
  inherit(
    "sponge",
    "soap|soap bar|bar of soap|hand soap|dish soap|liquid soap|soap suds|suds|foam|shampoo|conditioner|detergent|dish detergent|laundry detergent|washing powder|washing up liquid|body wash|hand wash|bubble bath|cleaning spray|window cleaner|glass cleaner|polish|degreaser|toothpaste",
    {
      surface: "soap",
      color: "#8de4ea",
      gripFactor: 0,
    },
  );
  inherit(
    "block",
    "sand|sand pile|pile of sand|beach sand|sandbank|dune|sand dune|sandbox|sandpit|sand castle|sandcastle|sandbag|sand bag|bag of sand|grit|dust|sawdust|wood chips|wood shavings|mulch|ash|ashes|powder|sandpaper|emery board|grip tape|traction mat|door mat|doormat",
    {
      surface: "sand",
      w: 90,
      h: 30,
      heavy: true,
      gripFactor: 2.5,
      color: "#eac277",
    },
  );
  inherit(
    "block",
    "rubber|natural rubber|silicone|latex|rubber block|rubber sheet|rubber pad|rubber mat|rubber band|elastic band|bungee|bungee cord|shock absorber|foam block|foam pad|foam mat|crash mat|exercise mat|yoga mat|inflatable mattress|air bed|water bed",
    {
      w: 111,
      h: 26,
      bouncy: true,
      waterproof: true,
      floating: true,
      gripFactor: 2.4,
      color: "#587898",
    },
  );
  inherit(
    "duck",
    "rubber duck|rubber ducky|rubber duckie|bath duck|toy duck|plastic duck|bath toy|squeaky duck|inflatable duck|duck float",
    {
      w: 53,
      h: 39,
      speed: 0,
      lift: 0,
      flying: false,
      bouncy: true,
      floating: true,
      waterproof: true,
      lure: "toy",
      color: "#ffdb36",
    },
  );
}
