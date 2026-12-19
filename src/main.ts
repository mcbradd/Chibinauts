const params = new URLSearchParams(location.search);
if (["classic", "board", "tactic"].some((key) => params.has(key))) {
  document.body.hidden = false;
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
