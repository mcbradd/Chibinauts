import type { Inherit } from "./lexicon";

export function kitchen(inherit: Inherit) {
  inherit(
    "block",
    "stove|oven|range cooker|gas stove|electric stove|stovetop|pizza oven|wood fired oven|cooker|barbecue|barbeque|bbq|grill|smoker|kiln",
    {
      kitchen: "oven",
      material: "metal",
      w: 82,
      h: 72,
      cookRange: 110,
      color: "#da5941",
    },
  );
  inherit(
    "stove",
    "toaster|toaster oven|microwave|microwave oven|air fryer|deep fryer|waffle iron|hot plate|griddle|panini press|rice cooker|pressure cooker|slow cooker|crock pot|popcorn maker",
    {
      w: 56,
      h: 38,
      cookRange: 82,
      color: "#95baca",
    },
  );
  inherit(
    "block",
    "chef|cook|sous chef|head chef|line cook|short order cook|grill cook|pizza chef|master chef|culinary artist",
    {
      kitchen: "chef",
      w: 42,
      h: 76,
      speed: 68,
      cookRange: 95,
      color: "#fcf7dd",
    },
  );
  inherit(
    "chef",
    "baker|pastry chef|chocolatier|pastry cook|bread maker|bread baker|confectioner|cake decorator",
    { color: "#f8bca9", speed: 43 },
  );
  // Each stage uses the same footprint so a recipe can finish on a crowded platform.
  inherit(
    "block",
    "bread|slice of bread|bread slice|loaf|loaf of bread|white bread|wheat bread|rye bread|sourdough|garlic bread|brioche|baguette|bagel|bun|bread roll|english muffin|pita|flatbread|naan|tortilla|cornbread|pretzel|croissant",
    {
      kitchen: "loaf",
      w: 54,
      h: 30,
      lure: "produce",
      cooksTo: "toast",
      color: "#ffdb88",
    },
  );
  inherit(
    "bread",
    "toast|buttered toast|french toast|crouton|cracker|breadstick|rusk|rice cake|waffle|pancake|flapjack|crepe|biscuit",
    {
      cooksTo: undefined,
      color: "#bc7133",
    },
  );
  inherit(
    "bread",
    "dough|bread dough|sourdough starter|batter|flour|wheat flour|cornmeal|wheat|oats|barley|oatmeal",
    { color: "#fff3ca", cooksTo: "bread" },
  );
  inherit("dough", "cookie dough|gingerbread dough|shortbread dough", { cooksTo: "cookie" });
  inherit(
    "toast",
    "cookie|chocolate chip cookie|gingerbread|gingerbread man|shortbread|oatmeal cookie|brownie|chocolate bar|chocolate|fudge|candy bar|granola bar|granola",
    {
      kitchen: "cookie",
      color: "#e99e50",
    },
  );
  inherit("dough", "cake batter|cake mix|muffin mix", { cooksTo: "cake" });
  inherit(
    "toast",
    "cake|birthday cake|chocolate cake|wedding cake|pound cake|fruitcake|sponge cake|cupcake|muffin|cheesecake|pastry|donut|doughnut|eclair|macaron|pie|apple pie|pumpkin pie|cherry pie|tart|pudding|custard",
    {
      kitchen: "layers",
      color: "#fa92a7",
      bouncy: true,
    },
  );
  inherit("toast", "corn kernel|popcorn kernel|unpopped popcorn", {
    kitchen: "cookie",
    color: "#ffcb3d",
    cooksTo: "popcorn",
    w: 49,
    h: 24,
  });
  inherit(
    "toast",
    "popcorn|kettle corn|caramel corn|puffed rice|cotton candy|candy floss|fairy floss|marshmallow|meringue|whipped cream",
    {
      kitchen: "puffs",
      color: "#fff1ba",
      bouncy: true,
      floating: true,
      w: 49,
      h: 24,
    },
  );
  inherit(
    "toast",
    "sandwich|grilled cheese|cheese sandwich|grilled cheese sandwich|pizza|pizza slice|slice of pizza|cheese pizza|pepperoni pizza|quesadilla|nachos|lasagna|mac and cheese|macaroni and cheese|cheese toast|cheese pizza slice",
    {
      kitchen: "layers",
      lure: "cheese",
      color: "#ffb42e",
    },
  );
  inherit("dough", "pizza dough|raw pizza|uncooked pizza", { cooksTo: "pizza" });
  inherit(
    "sandwich",
    "hamburger|burger|cheeseburger|bacon cheeseburger|hot dog|corn dog|chili dog|sausage roll|sub sandwich|club sandwich|ham sandwich|taco|burrito|kebab|kebob|shawarma|meatball sub|meat pie|chicken sandwich",
    {
      lure: "meat",
      color: "#974524",
    },
  );
  inherit(
    "sandwich",
    "veggie burger|vegetable sandwich|salad|fruit salad|coleslaw|veggie wrap|falafel|avocado toast|peanut butter sandwich|peanut butter and jelly sandwich",
    { lure: "produce", color: "#74bf48" },
  );
  inherit(
    "meat",
    "cooked steak|roast|roast beef|roast chicken|fried chicken|grilled chicken|barbecue ribs|ribs|meatball|meatloaf|jerky|fried bacon|cooked meat|brisket|pulled pork|salami|pepperoni|prosciutto|pastrami",
    { kitchen: "cookie", color: "#a75036" },
  );
  inherit(
    "meat",
    "raw meat|raw steak|raw beef|raw chicken|raw pork|raw bacon|ground beef|minced meat|burger patty|pork belly|chicken breast",
    { cooksTo: "cooked meat" },
  );
  inherit(
    "meat",
    "cooked fish|grilled fish|fried fish|fish taco|fish sandwich|tuna sandwich|fish and chips|smoked salmon|salmon fillet|crab cake",
    { kitchen: "layers", lure: "fish", color: "#fa9468" },
  );
  inherit(
    "toast",
    "ice cream|ice cream cone|ice cream sandwich|gelato|sorbet|frozen yogurt|popsicle|ice pop|ice lolly|snow cone|sundae|milkshake",
    {
      kitchen: "puffs",
      cold: true,
      color: "#ffbcd0",
    },
  );
  inherit("toast", "canister", {
    kitchen: "jar",
    lure: undefined,
    material: "glass",
    fragile: true,
    w: 35,
    h: 45,
    color: "#b4e8e9",
  });
  inherit(
    "canister",
    "peanut butter|peanut butter jar|nut butter|almond butter|honey|maple syrup|syrup|molasses|caramel|mustard|marmalade|cooking oil|olive oil|vegetable oil",
    { lure: "produce", color: "#df952c" },
  );
  inherit(
    "peanut butter",
    "jam|jelly|jello|fruit preserves|strawberry jam|raspberry jam|grape jelly|ketchup|tomato sauce|salsa|hot sauce|barbecue sauce",
    { color: "#e24262" },
  );
  inherit(
    "peanut butter",
    "milk|yogurt|yoghurt|cream|sour cream|butter|mayonnaise|mayo|sugar|salt|sea salt|rice|white rice|brown rice|coconut milk",
    { color: "#fffce6" },
  );
  inherit(
    "toast",
    "pasta|spaghetti|macaroni|noodles|ramen|ravioli|dumpling|gnocchi|chips|crisps|fries|french fries|potato chips|baked potato|roast potato|mashed potatoes|hash browns|tater tots",
    { kitchen: "puffs", color: "#ffd470" },
  );
}
