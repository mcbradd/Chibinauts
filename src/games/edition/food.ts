import type { Inherit } from "./lexicon";

export function meals(inherit: Inherit) {
  inherit(
    "toast",
    "food|meal|snack|treat|bite|morsel|lunch|breakfast|dinner|supper|brunch|picnic|packed lunch|school lunch|lunch plate|plate of food|rations|ration|field ration|feast|banquet|buffet|leftovers|leftover food|scraps|food scraps|table scraps|comfort food|fast food|street food|finger food|snack food|appetizer|entree|main course|side dish|dessert|sweets|candy|sweet|taffy|gummy bear|gumdrop|jelly bean|candy cane|lollipop|s'more|smore|caramel apple",
    { w: 44, h: 28 },
  );
  inherit(
    "cookie",
    "kibble|pet food|pet treat|animal food|animal feed|pet snack|dog food|dog biscuit|dog treat|dog snack|puppy food|puppy treat|puppy chow|dog chow|dog kibble|dog cookie|dry dog food|wet dog food|puppy biscuit|dental chew|chew stick|dog chew|training treat|bacon strip|meat scrap|doggy treat|doggie treat|doggy biscuit|bone biscuit",
    { w: 40, h: 21, lure: "meat", color: "#c18349", art: "biscuit" },
  );
  inherit(
    "kibble",
    "cat food|kitty food|kitten food|cat treat|cat biscuit|cat kibble|cat chow|kitty kibble|kitten chow|dry cat food|wet cat food|tuna treat|fish food|fish flakes|fish pellet|fish bait|bait|bait fish|fishing bait|shrimp pellet|turtle food",
    { lure: "fish", color: "#eda17a" },
  );
  inherit(
    "popcorn",
    "bird seed|bird food|bird feed|bird mix|seed mix|wild bird seed|parrot food|chicken feed|suet|suet cake|millet|sunflower kernels|pumpkin seeds|mixed seeds|rabbit food|rabbit pellets|guinea pig food|hamster food|hamster treat|horse feed|horse treat|horse food|livestock feed|cattle feed|pig feed|pig food|fodder|feed|pellets|grain mix|bran|bran flakes|cereal|breakfast cereal|corn flakes|muesli|trail mix|mixed nuts|fruit snack|dried fruit|granola cereal",
    { w: 36, h: 25, lure: "produce" },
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
