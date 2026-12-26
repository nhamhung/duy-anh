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
