import type { Inherit } from "./lexicon";

export function transport(inherit: Inherit) {
  inherit(
    "block",
    "parachute|chute|parachute canopy|reserve parachute|cargo chute|cargo parachute|rescue parachute|drag chute|drogue|drogue chute|round parachute|supply parachute|airdrop|supply drop",
    {
      canopy: "chute",
      w: 126,
      h: 52,
      material: "fabric",
      flammable: true,
      lift: 1.05,
      color: "#ee5747",
    },
  );
  inherit(
    "parachute",
    "paraglider|parasail|parafoil|ram air parachute|steerable parachute|speed wing|powered paraglider",
    {
      speed: 88,
      color: "#6ccf82",
    },
  );
  inherit(
    "paraglider",
    "glider|hang glider|sailplane|hangglider|delta wing|flying wing|wingsuit|wing suit|ultralight|microlight|kite|box kite|stunt kite|power kite",
    {
      canopy: "wing",
      w: 148,
      h: 42,
      speed: 132,
      color: "#ffbd3e",
    },
  );
  inherit(
    "glider",
    "paper plane|paper airplane|paper aeroplane|paper glider|model glider|toy glider|paper dart|origami airplane",
    {
      w: 78,
      h: 26,
      speed: 108,
      lift: 0.2,
      color: "#fff2d8",
    },
  );
  inherit("parachute", "skydiver|paratrooper|parachutist|parachuter|base jumper|paraglider pilot", {
    canopy: "jumper",
    h: 84,
    w: 86,
    speed: 30,
    lift: 0,
    color: "#69afff",
  });
  inherit(
    "parachute",
    "beach umbrella|patio umbrella|garden parasol|sun umbrella|rain umbrella|golf umbrella|sunshade",
    {
      canopy: "umbrella",
      w: 90,
      h: 58,
      lift: 0,
      color: "#ff7da5",
    },
  );

  inherit(
    "car",
    "automobile|auto|sedan|saloon|compact|compact car|hatchback|coupe|convertible|station wagon|estate car|family car|minivan|van|suv|sport utility vehicle|roadster|crossover|rental car|electric car|hybrid car|self driving car|driverless car",
    { w: 145, h: 59 },
  );
  inherit("auto", "taxi|taxicab|cab|yellow cab|taxi cab|courtesy car|shuttle|airport shuttle", {
    color: "#ffcf43",
    pattern: "checked",
  });
  inherit(
    "auto",
    "police car|patrol car|cop car|police cruiser|squad car|police van|ambulance|paramedic van|emergency vehicle",
    { color: "#437bbc", speed: 168, glow: 79 },
  );
  inherit(
    "auto",
    "race car|racing car|sports car|supercar|rally car|stock car|formula car|dragster|hot rod|racer|speedster|go kart|kart|buggy|dune buggy",
    { w: 128, h: 43, speed: 222, color: "#ef4931" },
  );
  inherit("auto", "limousine|limo|stretch limo|hearse|luxury car|classic car|vintage car", {
    w: 206,
    h: 60,
    color: "#4b485c",
    speed: 88,
  });
  inherit(
    "auto",
    "toy car|model car|remote control car|rc car|miniature car|bumper car|soapbox car|soapbox racer|golf cart|golf buggy",
    { w: 77, h: 35, speed: 126, bouncy: true, color: "#27afae" },
  );
  inherit(
    "truck",
    "pickup|pickup truck|pick up truck|lorry|delivery truck|moving van|delivery van|moving truck|cargo truck|flatbed|flatbed truck|mail truck|postal truck|ice cream truck|food truck|tow truck|garbage truck|trash truck|dump truck|tanker truck|cement mixer|concrete mixer|tractor trailer|semi|semi truck|big rig|moving lorry|box truck",
    { w: 187, h: 81, heavy: true, speed: 96 },
  );
  inherit(
    "truck",
    "monster truck|monster car|off road vehicle|four wheeler|quad bike|atv|all terrain vehicle|off road truck",
    { w: 155, h: 92, bouncy: true, speed: 120, color: "#76ba4c" },
  );
  inherit(
    "bus",
    "school bus|city bus|double decker|double decker bus|tour bus|coach|motor coach|trolleybus|minibus|shuttle bus|party bus|camper|camper van|camping van|motorhome|recreational vehicle|rv|caravan|trailer",
    { w: 205, h: 86, speed: 82, color: "#fac94b" },
  );
  inherit(
    "train",
    "locomotive|steam engine|steam train|railroad car|railway car|boxcar|caboose|freight train|passenger train|trolley|streetcar|tram|tramcar|cable car|subway|subway train|metro|monorail|light rail|minecart|mine cart|mine car|handcar",
    { w: 193, h: 66, heavy: true, color: "#477e94" },
  );
  inherit("train", "bullet train|express train|high speed train|maglev|maglev train", {
    w: 236,
    h: 60,
    speed: 243,
    color: "#d9eeee",
  });
  inherit(
    "truck",
    "tractor|farm tractor|combine|combine harvester|harvester|thresher|lawn mower|riding mower|plow|snowplow|snow plow|snow blower|forklift|forklift truck|crane|mobile crane|tractor loader",
    { art: "tractor", w: 145, h: 91, heavy: true, speed: 69, color: "#79bd42" },
  );
  inherit(
    "tractor",
    "bulldozer|dozer|front loader|loader|backhoe|excavator|digger|earthmover|steamroller|road roller|grader|skid steer|tracked vehicle|crawler|tank",
    { w: 176, h: 89, speed: 63, color: "#f9b23c" },
  );

  inherit(
    "block",
    "bicycle|bike|cycle|push bike|mountain bike|road bike|racing bike|bmx|bmx bike|tricycle|trike|tandem|tandem bicycle|electric bike|e bike|recumbent bicycle|unicycle|penny farthing|motorbike|motorcycle|moped|scooter|motor scooter|electric scooter|kick scooter|dirt bike|chopper|motorized bicycle",
    {
      wheels: true,
      art: "bike",
      w: 108,
      h: 62,
      metal: true,
      speed: 126,
      color: "#f34b38",
    },
  );
  inherit(
    "bike",
    "wheelchair|power chair|electric wheelchair|mobility scooter|baby carriage|stroller|pram|pushchair|baby buggy",
    { w: 81, h: 64, speed: 63, color: "#538dc8" },
  );
  inherit(
    "bike",
    "wheel barrow|shopping cart|shopping trolley|cart|hand cart|pushcart|hand truck|dolly|luggage cart|baggage cart|garden cart|rickshaw|chariot|wagon|red wagon|carriage|coach carriage|horse cart|covered wagon",
    {
      art: "cart",
      w: 117,
      h: 62,
      speed: 74,
      color: "#dc6042",
    },
  );
  inherit("cart", "hay wagon|ox cart|farm wagon|wood cart", {
    material: "wood",
    metal: false,
    flammable: true,
    color: "#ac7043",
  });
  inherit(
    "skateboard",
    "longboard|penny board|roller skate|roller skates|inline skates|roller blades|rollerblade|skates|caster|casters",
    { wheels: true, w: 84, h: 22, speed: 140 },
  );
  inherit(
    "plank",
    "sled|sledge|sleigh|toboggan|snowboard|ski|skis|bobsled|luge|snowmobile|dog sled|ice skate|ice skates|skateboard deck",
    { w: 142, h: 17, speed: 72, color: "#b86342" },
  );
}
