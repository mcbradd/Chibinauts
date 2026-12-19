import type { Inherit } from "./lexicon";

export function sight(inherit: Inherit) {
  inherit(
    "block",
    "telescope|spyglass|spy glass|scope|spotting scope|monocular|binocular|binoculars|field glasses|opera glasses|refractor|reflecting telescope|radio telescope|space telescope|observatory|long lens|zoom lens|telephoto lens|viewfinder|rangefinder|range finder|night vision goggles|night vision scope|infrared goggles|scanning scope",
    {
      optic: "scope",
      beam: 535,
      w: 95,
      h: 34,
      metal: true,
      color: "#cc9054",
    },
  );
  inherit(
    "telescope",
    "microscope|magnifying glass|magnifier|loupe|hand lens|eyepiece|lens|contact lens|reading glasses|eyeglasses|glasses|spectacles|monocle|sunglasses|shades|prism|kaleidoscope",
    {
      w: 55,
      h: 36,
      beam: 230,
      metal: false,
      material: "glass",
      fragile: true,
      color: "#83c9dc",
    },
  );
  inherit(
    "telescope",
    "camera|video camera|movie camera|digital camera|camera phone|instant camera|camcorder|film camera|webcam|web cam|security camera|surveillance camera|action camera|camera lens|dashcam|trail camera|infrared camera|thermal camera|photocopier|scanner|motion sensor|motion detector|detector|radar|sonar|range scanner|metal detector|barcode scanner|camera flash|flashbulb|flash gun",
    {
      optic: "camera",
      beam: 352,
      w: 63,
      h: 52,
      color: "#445969",
    },
  );
  inherit(
    "camera",
    "projector|slide projector|overhead projector|film projector|movie projector|video projector|laser projector|laser|laser pointer|laser beam|light beam|light ray|ray of light|sunbeam|ray of sunshine|high beam|torch light|inspection lamp|work light|studio lamp|stage lamp|disco light|police spotlight|search lamp|security light|follow spot|head light|car headlight|bike headlight|high intensity lamp",
    {
      beam: 443,
      w: 72,
      h: 49,
      color: "#e8ad43",
    },
  );
  inherit(
    "block",
    "giant|giantess|titan|colossus|behemoth|ogre|troll|hill giant|mountain giant|frost giant|stone giant|forest giant|cave troll|mountain troll|rock troll|brute|monster|orc|hobgoblin|giant monster|gargantua|kaiju|minotaur",
    {
      optic: "giant",
      scary: true,
      heavy: true,
      brave: true,
      w: 83,
      h: 136,
      speed: 56,
      interest: "food",
      color: "#7dab56",
    },
  );
  inherit(
    "giant",
    "cyclops|cyclopes|one eyed giant|one eyed monster|one eyed ogre|one eyed troll|eye monster|giant eye|watcher|stone guardian",
    {
      optic: "eye",
      beam: 340,
      interest: "treasure",
      color: "#a779c7",
    },
  );
}
