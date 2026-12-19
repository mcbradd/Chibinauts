import "./landscape.css";

export const touchScreen =
  navigator.maxTouchPoints > 0 || matchMedia("(any-pointer: coarse)").matches;

export function landscapePrompt(clear: () => void) {
  const prompt = document.createElement("dialog");
  prompt.id = "rotateDevice";
  prompt.setAttribute("aria-label", "Rotate your device");
  prompt.innerHTML = `<div aria-hidden="true">↻</div><b>Rotate your device</b><span>Turn your screen sideways to play GTFM_Party.</span>`;
  document.body.append(prompt);
  prompt.oncancel = (e) => e.preventDefault();
  const portrait = matchMedia(
    touchScreen ? "(orientation: portrait)" : "(orientation: portrait) and (max-width: 600px)",
  );
  const sync = () => {
    clear();
    if (portrait.matches) {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      if (!prompt.open) prompt.showModal();
    } else prompt.close();
  };
  portrait.addEventListener("change", sync);
  sync();
  return () => portrait.matches;
}
