const params = new URLSearchParams(location.search);
if (
  params.get("game") === "classic" ||
  ["classic", "board", "tactic"].some((key) => params.has(key))
) {
  import("./classic.ts");
} else {
  import("./games/edition/crossing.ts")
    .then(({ play }) => play())
    .catch(() => {
      document.body.innerHTML =
        'Could not load the crossing. <a href="">Retry</a> or <a href="?classic">play Classic</a>.';
      document.body.hidden = false;
    });
}
