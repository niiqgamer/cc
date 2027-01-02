const paperMotion = (() => {
  const sounds = {};
  if (typeof Audio !== "undefined") {
    for (const name of ["open", "close"]) {
      const path = "assets/paper-" + name + ".wav";
      const sound = new Audio(globalThis.embedded?.[path] || path);
      sound.preload = "auto";
      sound.volume = name === "open" ? .44 : .7;
      sounds[name] = sound;
    }
  }

  let active = false;
  // A newly focused dialog button can receive Enter before the sheet lands.
  document.addEventListener?.("click", event => {
    if (!active) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  function play(name) {
    const sound = sounds[name];
    if (!sound) return;
    sound.currentTime = 0;
    sound.play().catch(() => {});
  }

  function fly(update, after) {
    if (active) return;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      after?.();
      return;
    }
    active = true;
    const root = document.documentElement;
    const size = Math.min(innerWidth, innerHeight, 680);
    root.style.setProperty("--wing-x", .4 * size / innerWidth);
    root.style.setProperty("--wing-y", .24 * size / innerHeight);
    root.classList.add("flying");
    play("close");
    const flight = document.startViewTransition(update);
    let arrival;
    flight.ready.then(() => {
      arrival = setTimeout(() => play("open"), 620);
    }, () => {}); // The browser may skip capture, e.g. in a hidden tab.
    flight.finished.finally(() => {
      clearTimeout(arrival);
      active = false;
      root.classList.remove("flying");
      after?.();
    });
  }
  return { fly };
})();
