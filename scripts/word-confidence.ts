import type { Brief } from "../src/games/edition/vocabulary.ts";

// Scheduling judgments live outside the runtime brief. Re-rating a word must
// never invalidate a verified definition or change a player's creation.
export const confidenceOrder = { High: 3, Medium: 2, Low: 1, Unrated: 0 };
type Rating = { level: keyof typeof confidenceOrder; reason: string };
const reviews = new Map<string, Rating>();
function review(keys: string[], level: Rating["level"], reason: string) {
  for (const key of keys) reviews.set(key, { level, reason });
}

review(
  ["adjective-greased"],
  "High",
  "The recipe fixes both sliding and oil. Only the pattern is open.",
);
review(
  ["adjective-rubberized"],
  "High",
  "Grip and rebound have explicit checks. Only the pattern is open.",
);
review(
  ["object-tank-top", "object-sweatshirt"],
  "High",
  "Shirt supplies all reactions. Sleeve length distinguishes the silhouette.",
);
review(
  ["object-boot", "object-sandal"],
  "High",
  "Shoe supplies all motion. The upper or straps distinguish the outline.",
);
review(
  ["object-baseball-cap", "object-beanie"],
  "High",
  "The parent supplies motion. A brim or knit crown distinguishes the shape.",
);
review(
  ["object-street-sign", "object-billboard", "object-stop-sign"],
  "High",
  "Warning behavior is inherited. A distinct sign outline fits the sprite grid.",
);
review(
  ["object-jersey", "object-blouse"],
  "Medium",
  "Shirt behavior is fixed. Distinguishing both poses from a shirt needs care.",
);
review(
  ["object-house", "object-garage", "object-store"],
  "Medium",
  "The building lift is inherited. Both poses must communicate its state on a different facade.",
);
review(
  ["object-cap", "object-visor"],
  "Medium",
  "The canopy is inherited. The open and closed poses must still read as headwear.",
);
review(
  ["object-sneaker", "object-tennis-shoe", "object-cleat"],
  "Medium",
  "The shoe reaction is fixed. Small sole details are hard to distinguish in eight pixels.",
);
review(
  ["object-sign"],
  "Medium",
  "The warning fixes braking. A second trigger and its interaction need design.",
);
review(
  ["object-hat", "object-shirt"],
  "Medium",
  "Wind behavior is specified. The nearby runner response and its priority are open.",
);
review(
  ["object-shoe", "object-mat"],
  "Medium",
  "The lift and inherited rebound must work together on contact.",
);
review(
  ["object-pedal", "object-gearbox"],
  "Medium",
  "The drive direction is fixed. Oil and the second trigger need testing together.",
);
review(
  ["object-glove", "object-wristband", "object-headband"],
  "Low",
  "The brief requires a lift but leaves how the wearable signals that effect unclear.",
);
review(
  ["object-plaque"],
  "Low",
  "The sense of plaque is ambiguous and the inherited warning needs a readable cue.",
);
review(
  ["object-building"],
  "Low",
  "Charge, sound and runner proximity can coincide. The brief leaves precedence open.",
);

export function implementationConfidence(key: string, brief: Brief): Rating {
  const review = reviews.get(key);
  if (review) return review;
  return {
    level: "Unrated",
    reason: brief.parent
      ? "Review the inherited behavior and both poses."
      : "Review the intended behavior and its checks.",
  };
}
