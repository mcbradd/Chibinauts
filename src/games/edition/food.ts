import type { Inherit } from "./lexicon";

export type Flavor = "meat" | "fish" | "cheese" | "fruit" | "vegetable" | "grain" | "sweet";
export type Diet = Flavor | "plants" | "carnivore";
export const diets = new Map<string, Diet>([
  ["herbivorous", "plants"],
  ["carnivorous", "carnivore"],
  ["meat-loving", "meat"],
  ["fruit-loving", "fruit"],
  ["fish-loving", "fish"],
  ["cheese-loving", "cheese"],
  ["grain-eating", "grain"],
  ["vegetable-loving", "vegetable"],
  ["sweet-toothed", "sweet"],
]);
export const flavors = new Map<string, Flavor>([
  ["candied", "sweet"],
  ["meaty", "meat"],
  ["cheesy", "cheese"],
  ["fruity", "fruit"],
  ["fish-flavored", "fish"],
]);
export const mealNames: Record<Diet, string> = {
  meat: "meat",
  fish: "fish",
  cheese: "cheese",
  fruit: "fruit",
  vegetable: "vegetables",
  grain: "seeds or grain",
  sweet: "sweets",
  plants: "fruit, vegetables or grain",
  carnivore: "meat or fish",
};
export function accepts(diet: Diet | undefined, meal: Flavor | undefined) {
  if (!diet) return true;
  if (diet === "plants") return meal === "fruit" || meal === "vegetable" || meal === "grain";
  if (diet === "carnivore") return meal === "meat" || meal === "fish";
  return meal === diet;
}
export function meals(inherit: Inherit) {
  inherit(
    "cheese",
    "mozzarella|parmesan|parmigiano|gruyere|gruyère|edam|blue cheese|feta|feta cheese|cheddar cheese|gouda cheese|goat cheese|goat's cheese|goats cheese|soft cheese|hard cheese|curd|cheese curd|cottage cheese|cream cheese|ricotta|provolone|stilton|camembert|jack cheese|monterey jack|pepper jack|cheese wheel|wheel of cheese|slice of cheese|string cheese|cheese stick|cheese slice|queso|paneer|halloumi|mascarpone|burrata|cheese ball",
  );
  inherit(
    "carrot",
    "vegetable stick|carrot stick|parsnip|rutabaga|swede|horseradish|daikon|giant radish|bell pepper|pepper|red pepper|green pepper|chili pepper|chilli pepper|jalapeno|jalapeño|habanero|okra|black bean|chickpea|garbanzo bean|edamame|snap pea|snow pea|sugar snap pea|shallot|green onion|spring onion|scallion|rhubarb|eggplant|aubergine|garlic|garlic clove|garlic bulb|clove of garlic|ginger root|ginger|squash|butternut squash|gourd|artichoke|pickle|gherkin|dill pickle",
  );
  inherit(
    "lettuce",
    "kale|spinach|collard greens|romaine|romaine lettuce|iceberg lettuce|bok choy|chard|swiss chard|watercress|arugula|rocket salad|cauliflower|red cabbage|leafy greens|salad greens|collard|endive|leek greens|radicchio",
  );
  inherit(
    "steak",
    "lamb chop|mutton|sirloin|ribeye|rib eye steak|t bone steak|filet mignon|veal|ribs of beef|spare ribs|bacon rasher|strip of bacon|turkey leg|turkey breast|chicken thigh|chicken wing|chicken drumstick|chicken nugget|meat strip|beef jerky|beef patty|pork belly slice|bratwurst|chorizo|liverwurst|frankfurter|bologna|pork sausage|beef sausage|smoked sausage|sausage link",
  );
  inherit(
    "fish fillet",
    "fish filet|filet of fish|tuna steak|salmon steak|salmon filet|cod fillet|cod filet|smoked fish|smoked trout|smoked herring|pickled herring|tinned fish|canned fish|canned tuna|tuna fish|fish fingers|fish finger|sushi roll|maki|nigiri|california roll|tuna roll|salmon roll|seafood|fish dinner|fish steak",
  );
  inherit(
    "cookie",
    "dessert|sweets|candy|sweet|taffy|gummy bear|gumdrop|jelly bean|candy cane|lollipop|s'more|smore|caramel apple|toffee|hard candy|chocolate truffle|bonbon|bon bon|fudge brownie|rock candy|candy corn|peanut brittle|jelly baby|gummy worm|licorice|liquorice|candy apple|sugar cube|chocolate chip|sprinkles|butterscotch|praline|candy floss stick|lemon drop|peppermint candy|gum ball|gumball|marzipan|nougat|cotton candy stick|candy heart",
  );

  inherit(
    "toast",
    "food|meal|snack|treat|bite|morsel|lunch|breakfast|dinner|supper|brunch|picnic|packed lunch|school lunch|lunch plate|plate of food|rations|ration|field ration|feast|banquet|buffet|leftovers|leftover food|scraps|food scraps|table scraps|comfort food|fast food|street food|finger food|snack food|appetizer|entree|main course|side dish",
    { w: 44, h: 28 },
  );
  inherit(
    "cookie",
    "kibble|pet food|pet treat|animal food|animal feed|pet snack|dog food|dog biscuit|dog treat|dog snack|puppy food|puppy treat|puppy chow|dog chow|dog kibble|dog cookie|dry dog food|wet dog food|puppy biscuit|dental chew|chew stick|dog chew|training treat|bacon strip|meat scrap|doggy treat|doggie treat|doggy biscuit|bone biscuit",
    { w: 40, h: 21, lure: "meat", flavor: undefined, color: "#c18349", art: "biscuit" },
  );
  inherit(
    "kibble",
    "cat food|kitty food|kitten food|cat treat|cat biscuit|cat kibble|cat chow|kitty kibble|kitten chow|dry cat food|wet cat food|tuna treat|fish food|fish flakes|fish pellet|fish bait|bait|bait fish|fishing bait|shrimp pellet|turtle food",
    { lure: "fish", color: "#eda17a" },
  );
  inherit(
    "popcorn",
    "bird seed|bird food|bird feed|bird mix|seed mix|wild bird seed|parrot food|chicken feed|suet|suet cake|millet|sunflower kernels|pumpkin seeds|mixed seeds|rabbit food|rabbit pellets|guinea pig food|hamster food|hamster treat|horse feed|horse treat|horse food|livestock feed|cattle feed|pig feed|pig food|fodder|feed|pellets|grain mix|bran|bran flakes|cereal|breakfast cereal|corn flakes|muesli|trail mix|mixed nuts|fruit snack|dried fruit|granola cereal",
    { w: 36, h: 25, flavor: "grain", lure: "produce" },
  );
  inherit(
    "apple",
    "fruit|fresh fruit|piece of fruit|green apple|red apple|crabapple|crab apple|pomegranate|dragonfruit|dragon fruit|pitaya|rambutan|lychee|passion fruit|passionfruit|guava|papaya|persimmon fruit|blood orange|clementine|mandarin|mandarin orange|kumquat|star fruit|starfruit|jackfruit|durian|fig|date fruit|prune|dragon eye fruit|longan|mangosteen|breadfruit|plantain fruit|quandong|ugli fruit",
  );
  inherit(
    "berry",
    "mulberry|gooseberry|boysenberry|elderberry|lingonberry|huckleberry|cloudberry|currant|blackcurrant|redcurrant|black currant|red currant|acai berry|açaí berry|goji berry|raisin|sultana|olive fruit|cherry tomato|grape tomato",
  );
}
