import type { Traits } from "./words";

// Named young keep any bespoke art, movement or diet they already have.
// New species-specific names derive from the finished adult, including markings.
export function nursery(nouns: Map<string, Traits>) {
  function offspring(adult: string, names: string) {
    const parent = nouns.get(adult);
    if (!parent) throw Error("Missing adult: " + adult);
    for (const name of names.split("|")) {
      const original = nouns.get(name);
      const child = original ?? {
        ...parent,
        w: Math.max(16, Math.round(parent.w * 0.6)),
        h: Math.max(14, Math.round(parent.h * 0.6)),
        heavy: false,
        speed: parent.speed * 0.8,
      };
      nouns.set(name, { ...child, maturesTo: adult });
    }
  }

  offspring("dog", "puppy|pup|puppy dog|dog pup|dog puppy|doggy puppy|whelp");
  offspring("cat", "kitten|kitty kitten|cat kitten|kitten cat");
  offspring("horse", "colt|foal|filly|horse foal|yearling");
  offspring("pig", "piglet|baby pig|pigling|suckling piglet");
  offspring("sheep", "lamb|lambkin");
  offspring("goat", "goat kid|kid goat");
  offspring("rabbit", "rabbit kit|rabbit kitten|bunny kit");
  offspring("cow", "calf|cow calf|heifer");
  offspring("deer", "fawn|deer fawn");
  offspring("gazelle", "gazelle calf|gazelle fawn");
  offspring("kangaroo", "joey|kangaroo joey");
  offspring("elephant", "baby elephant|elephant calf");
  offspring("gorilla", "gorilla baby|gorilla infant");
  offspring("bear", "cub|bear cub");
  offspring("fox", "fox kit|fox cub|fox pup");
  offspring("wolf", "wolf pup|wolf cub|wolf puppy");
  offspring("lion", "lion cub|lion kitten");
  offspring("penguin", "penguin chick|baby penguin");
  offspring("bird", "baby bird|fledgling|nestling|hatchling|bird chick");
  offspring("chicken", "chick|baby chicken|chicken chick");
  offspring("duck", "duckling|baby duck");
  offspring("goose", "gosling|baby goose");
  offspring("swan", "cygnet|baby swan");
  offspring("eagle", "eaglet|baby eagle");
  offspring("owl", "owlet|baby owl");
  offspring("frog", "tadpole|pollywog|polliwog|froglet");
  offspring("butterfly", "caterpillar");
  offspring("moth", "silkworm");
  offspring("bee", "bee larva");
  offspring("chameleon", "baby chameleon");
  offspring("turtle", "baby turtle|turtle hatchling");
  offspring("sea turtle", "baby sea turtle|sea turtle hatchling");
  offspring("dragon", "dragon hatchling|dragonling|wyrmling|dragon whelp");
  offspring("dinosaur", "dinosaur hatchling|dinosaur chick");
  offspring("person", "baby|child|toddler|infant|youngster");
  offspring("robot", "robot puppy|robot pup");

  const groups: Record<string, string> = {
    cub: "tiger|leopard|snow leopard|cheetah|jaguar|cougar|puma|hyena|grizzly|black bear|brown bear|polar bear|panda|giant panda|red panda|badger|otter|bobcat|lynx",
    calf: "whale|blue whale|humpback whale|orca|dolphin|beluga|giraffe|moose|elk|reindeer|caribou|hippo|rhinoceros|rhino|buffalo|water buffalo|yak|bison|camel|mammoth",
    pup: "seal|sea lion|otter|sea otter|bat|coyote|dingo|jackal|rat|mouse|hamster|guinea pig|shark|great white shark",
    kit: "beaver|skunk|raccoon|ferret|squirrel|weasel|arctic fox",
    joey: "wallaby|koala|wombat|opossum",
    foal: "donkey|zebra|pony|unicorn|pegasus",
    chick:
      "parrot|robin|pigeon|sparrow|flamingo|emu|ostrich|puffin|hawk|falcon|peacock|turkey|raven|crow|phoenix|griffin",
    hatchling:
      "crocodile|alligator|snake|lizard|gecko|iguana|tortoise|python|raptor|velociraptor|triceratops|t rex|wyvern",
    puppy:
      "pug|husky|terrier|chihuahua|poodle|bulldog|dalmatian|corgi|dachshund|greyhound|great dane|mastiff|pomeranian",
    kitten: "tabby|calico|maine coon|siamese|persian",
  };
  for (const [stage, parents] of Object.entries(groups))
    for (const adult of parents.split("|")) offspring(adult, adult + " " + stage);
}
