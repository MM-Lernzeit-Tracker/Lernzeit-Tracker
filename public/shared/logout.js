/**
 * Abmelden-Button der geschützten Seiten.
 * Beendet die Session über POST /api/logout und leitet zur Anmeldung weiter.
 */
const logoutButton = document.getElementById("logout-button");

logoutButton.addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST" });
    // auch bei Fehler zur Anmeldung: dort ist man ohne Session ohnehin richtig
    window.location.href = "/anmelden/";
});