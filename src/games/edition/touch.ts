// Match the P1 keyboard bindings while keeping held fingers independent of keys.
export function touchControls(field: HTMLElement, codes: string[], tap: (code: string) => void) {
  const held = new Map<number, string>();
  function down(code: string) {
    for (const value of held.values()) if (value === code) return true;
    return false;
  }
  const panels = ["move", "act"].map((side) => {
    const panel = document.createElement("div");
    panel.className = "touch-" + side;
    panel.hidden = true;
    field.append(panel);
    return panel;
  });
  const buttons = ["←", "→", "Jump", "Down", "Switch", "Grab", "Next item", "Next switch"].map(
    (label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      b.dataset.key = codes[i];
      b.setAttribute("aria-label", ["Move left", "Move right"][i] ?? label);
      panels[[0, 1, 5, 6].includes(i) ? 0 : 1].append(b);
      b.oncontextmenu = (e) => e.preventDefault();
      b.onpointerdown = (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        held.set(e.pointerId, codes[i]);
        b.classList.add("held");
        tap(codes[i]);
      };
      b.onpointerup =
        b.onpointercancel =
        b.onlostpointercapture =
          (e) => {
            held.delete(e.pointerId);
            if (!down(codes[i])) b.classList.remove("held");
          };
      return b;
    },
  );
  function clear() {
    held.clear();
    for (const b of buttons) b.classList.remove("held");
  }
  window.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", clear);
  return {
    clear,
    held: down,
    show(active: boolean, cargo = 0, devices = 0) {
      clear();
      field.classList.toggle("touching", active);
      for (const panel of panels) panel.hidden = !active;
      buttons[4].hidden = !devices;
      buttons[5].hidden = !cargo;
      buttons[6].hidden = cargo < 2;
      buttons[7].hidden = devices < 2;
    },
    carrying(value: boolean) {
      const label = value ? "Drop" : "Grab";
      if (buttons[5].textContent !== label) {
        buttons[5].textContent = label;
        buttons[5].setAttribute("aria-label", label);
      }
    },
  };
}
