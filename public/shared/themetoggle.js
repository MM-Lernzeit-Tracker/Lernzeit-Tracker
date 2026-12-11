/**
 * Hell/Dunkel-Umschalter, auf allen Seiten eingebunden.
 * Wechselt data-theme am <html>-Element; Pico passt daraufhin alle Farben an.
 * Die Auswahl wird im localStorage gespeichert und auf jeder Seite wieder übernommen.
 * Das Symbol zeigt jeweils den Modus, in den umgeschaltet wird.
 */
const root = document.documentElement;   // das <html>-Element
const themeToggle = document.getElementById("theme-toggle");

/**
 * Setzt das Theme und passt das Symbol des Buttons an.
 * @param {"dark" | "light"} theme
 */
const applyTheme = (theme) => {
    root.dataset.theme = theme;
    themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
};

// gespeichertes Theme übernehmen; ohne Eintrag bleibt der Wert aus dem HTML (dark)
applyTheme(localStorage.getItem("theme") ?? root.dataset.theme);

themeToggle.addEventListener("click", () => {
    const newTheme = root.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(newTheme);
    localStorage.setItem("theme", newTheme);
});