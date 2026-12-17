// Both pages work as transcripts until staging verifies the approved audio.
if (document.body.dataset.audioReady === "true") {
  const audio = document.querySelector("#audio");
  const player = document.querySelector("#player");
  const toggle = document.querySelector("#playBtn");
  const startTour = document.querySelector("#tour-start");
  const progress = player.querySelector("progress");
  const elapsed = player.querySelector("#ptime");
  const steps = Array.from(document.querySelectorAll("[data-start]"));
  let active = -1;
  let following = false;
  let movingToStep = false;
  let motionTimer;
  const beatListeners = [];
  const timeListeners = [];
  function settle() {
    movingToStep = false;
    clearTimeout(motionTimer);
  }
  function trackMotion() {
    clearTimeout(motionTimer);
    motionTimer = setTimeout(settle, 160);
  }

  audio.src = audio.dataset.src;
  player.hidden = Boolean(startTour);
  const format = t => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");

  function highlight(index, recenter = false) {
    if (index === active && !recenter) return;
    active = index;
    steps.forEach((step, i) => {
      step.classList.toggle("active", i === index);
      step.setAttribute("aria-current", String(i === index));
      step.querySelector("[data-tour-step]")?.setAttribute("aria-current", String(i === index));
    });
    if (index >= 0) {
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      movingToStep = true;
      trackMotion();
      steps[index].scrollIntoView({block: "center", behavior: smooth ? "smooth" : "instant"});
    }
    const start = index >= 0 ? Number(steps[index].dataset.start) : 0;
    beatListeners.forEach((listener) => listener(index, start));
    if (typeof window.hackwingOnBeat === "function") window.hackwingOnBeat(index, start);
  }

  async function play(position) {
    player.hidden = false;
    if (position !== undefined) audio.currentTime = position;
    try {
      await audio.play();
      following = true;
      toggle.textContent = "Pause";
      highlight(steps.findLastIndex(step => Number(step.dataset.start) <= audio.currentTime), true);
    } catch (error) {
      if (error.name !== "AbortError") {
        toggle.textContent = "Retry";
        const code = audio.error ? " " + audio.error.code : "";
        elapsed.textContent = "Audio unavailable (" + error.name + code + ")";
      }
    }
  }

  function pause() {
    following = false;
    settle();
    audio.pause();
    toggle.textContent = "Resume";
  }
  toggle.addEventListener("click", () => audio.paused ? play() : pause());
  if (startTour) {
    startTour.textContent = "▶ 33-second tour";
    startTour.addEventListener("click", event => {
      event.preventDefault();
      play(0);
    });
  }

  steps.forEach(step => {
    const button = step.querySelector("[data-tour-step]");
    if (button) {
      // The heading supplies native keyboard activation, while links in the
      // landing card keep their own actions.
      button.disabled = false;
      step.addEventListener("click", event => {
        if (!event.defaultPrevented && !event.target.closest("a[href]")) {
          play(Number(step.dataset.start));
        }
      });
      return;
    }
    step.setAttribute("role", "button");
    step.tabIndex = 0;
    step.addEventListener("click", () => play(Number(step.dataset.start)));
    step.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        step.click();
      }
    });
  });
  audio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration)) return;
    progress.value = audio.currentTime / audio.duration;
    elapsed.textContent = format(audio.currentTime) + " / " + format(audio.duration);
    if (following) highlight(steps.findLastIndex(step => Number(step.dataset.start) <= audio.currentTime));
    timeListeners.forEach((listener) => listener(audio.currentTime, audio.duration));
  });
  audio.addEventListener("ended", () => {
    following = false;
    highlight(-1);
    toggle.textContent = "Replay";
  });
  // Input events distinguish a visitor's scroll from scrollIntoView.
  function interrupt() {
    if (!audio.paused) pause();
  }
  window.addEventListener("scroll", () => {
    if (movingToStep) trackMotion();
    else if (following) interrupt();
  }, {passive: true});
  window.addEventListener("wheel", interrupt, {passive: true});
  window.addEventListener("touchmove", interrupt, {passive: true});
  window.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.target.closest("input,button,textarea")) return;
    if (["ArrowDown","ArrowUp","PageUp","PageDown","Home","End"," "].includes(event.key)) interrupt();
  });
  window.addEventListener("pointerdown", event => {
    if (event.clientX >= document.documentElement.clientWidth) interrupt();
  });

  // A small API so a page can follow the narration: the orbital scrubber seeks
  // and reports time, and the landing page's workbench listens for beats.
  const api = {
    audio,
    steps,
    play,
    pause,
    seek(time) {
      if (Number.isFinite(time)) audio.currentTime = Math.max(0, time);
    },
    get time() { return audio.currentTime; },
    get duration() { return Number.isFinite(audio.duration) ? audio.duration : 0; },
    get playing() { return !audio.paused; },
    onBeat(listener) { beatListeners.push(listener); },
    onTime(listener) { timeListeners.push(listener); }
  };
  window.hackwingPlayer = api;
  if (typeof window.hackwingOnReady === "function") window.hackwingOnReady(api);
}
