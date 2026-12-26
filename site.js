const themeButton = document.querySelector("#theme");
const themeKey = "duy-anh-portfolio-theme";
const preference = window.matchMedia("(prefers-color-scheme: dark)");

function updateLabel() {
  const current = document.documentElement.dataset.theme;
  const next = current === "dark" ? "Light" : "Dark";
  themeButton.textContent = next + " mode";
  return next.toLowerCase();
}

function applyPreference() {
  document.documentElement.dataset.theme = preference.matches ? "dark" : "light";
}

applyPreference();
let manualTheme = false;
try {
  const saved = localStorage.getItem(themeKey);
  if (saved === "light" || saved === "dark") {
    document.documentElement.dataset.theme = saved;
    manualTheme = true;
  }
} catch {
  // The theme still works when storage is unavailable.
}

themeButton.addEventListener("click", () => {
  manualTheme = true;
  document.documentElement.dataset.theme = updateLabel();
  try {
    localStorage.setItem(themeKey, document.documentElement.dataset.theme);
  } catch {
    // Keep the selected mode for the current page.
  }
  updateLabel();
});
preference.addEventListener("change", () => {
  if (!manualTheme) applyPreference();
  updateLabel();
});
updateLabel();
themeButton.hidden = false;

// Each frame records the order after one adjacent swap in insertion sort.
const bars = [...document.querySelectorAll(".sort-bars span")];
const controls = document.querySelector(".sort-controls");
const toggle = document.querySelector("#sort-toggle");
const replay = document.querySelector("#sort-replay");
const statusText = document.querySelector("#sort-status");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function insertionFrames() {
  const order = [6, 3, 9, 1, 7, 4, 10, 2, 8, 5];
  const frames = [];
  for (let i = 1; i < order.length; i++) {
    const value = order[i];
    frames.push({ order: [...order], value });
    for (let j = i; j > 0 && order[j - 1] > value; j--) {
      [order[j - 1], order[j]] = [value, order[j - 1]];
      frames.push({ order: [...order], value });
    }
  }
  frames.push({ order, value: null });
  return frames;
}

const frames = insertionFrames();
const last = frames.length - 1;
let step = 0;
let timer;

function drawStep() {
  const { order, value } = frames[step];
  order.forEach((number, index) => {
    const bar = bars[number - 1];
    bar.style.setProperty("--slot", index);
    bar.classList.toggle("active", value === number);
  });
  statusText.textContent = value ? "Inserting " + value : "Sorted";
  toggle.disabled = step === last;
  toggle.textContent = "Pause";
}

function scheduleStep() {
  if (step < last) {
    timer = setTimeout(() => {
      step++;
      drawStep();
      scheduleStep();
    }, 450);
  }
}

function restart() {
  clearTimeout(timer);
  controls.hidden = reducedMotion.matches;
  step = reducedMotion.matches ? last : 0;
  drawStep();
  // Reset instantly so replay never animates the shuffle.
  bars.forEach(bar => bar.getAnimations().forEach(animation => animation.cancel()));
  if (!reducedMotion.matches) scheduleStep();
}

toggle.addEventListener("click", () => {
  const pausing = toggle.textContent === "Pause";
  if (pausing) {
    clearTimeout(timer);
    toggle.textContent = "Resume";
  } else {
    toggle.textContent = "Pause";
    scheduleStep();
  }
  bars.forEach(bar => bar.getAnimations().forEach(animation => {
    if (pausing) animation.pause();
    else animation.play();
  }));
});
replay.addEventListener("click", restart);
reducedMotion.addEventListener("change", restart);
restart();
