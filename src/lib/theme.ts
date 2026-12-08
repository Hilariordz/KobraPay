export const themeStorageKey = "kobrapay-theme";

// Run before the first paint, including on routes reached directly.
export const initializeTheme = `(() => {
  const key = ${JSON.stringify(themeStorageKey)};
  function restoreTheme() {
    try {
      const saved = localStorage.getItem(key);
      document.documentElement.classList.toggle("dark", saved === "dark");
    } catch {}
  }
  restoreTheme();
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) restoreTheme();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) restoreTheme();
  });
})();`;
