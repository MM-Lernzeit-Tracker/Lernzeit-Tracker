/**
 * Seitenskript der Anmeldung.
 * Schickt Benutzername und Passwort an POST /api/login
 * und leitet nach Erfolg zur Übersicht weiter.
 */
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const passwordInvalid = document.getElementById("password-invalid");
const usernameInvalid = document.getElementById("username-invalid");

loginForm.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const username = loginForm.elements.username;
    const password = loginForm.elements.password;

    // Fehler vom letzten Versuch zurücksetzen
    [password, username].forEach((field) => field.removeAttribute("aria-invalid"));
    passwordInvalid.textContent = "";
    usernameInvalid.textContent = "";
    loginMessage.textContent = "";

    const response = await fetch("/api/login", {
        method: "POST",
        headers: {"Content-Type" : "application/json"},
        body: JSON.stringify({username: username.value, password: password.value})
    });
    const data = await response.json();

    if(response.ok){
        [password, username].forEach((field)=>field.setAttribute("aria-invalid", "false"));
        loginMessage.textContent = data.message;
        // kurze Pause, damit die Erfolgsmeldung lesbar ist
        setTimeout(()=>{window.location.href = "/index.html";}, 1000);
    } else {
        // 401 (Zugangsdaten falsch), 400 oder 500: beide Felder markieren, Meldung vom Server anzeigen
        [password, username].forEach((field)=>field.setAttribute("aria-invalid", "true"));
        loginMessage.textContent = data.error;
    }
});
