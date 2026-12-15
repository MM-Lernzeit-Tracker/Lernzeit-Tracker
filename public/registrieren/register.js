/**
 * Seitenskript der Registrierung.
 * Prüft die Eingaben im Browser, legt das Konto über POST /api/register an
 * und leitet nach Erfolg zur Anmeldung weiter.
 */
const registerForm = document.getElementById("register-form");
const registerMessage = document.getElementById("register-message");
const passwordInvalid = document.getElementById("password-invalid");
const usernameInvalid = document.getElementById("username-invalid");

registerForm.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const password = registerForm.elements.password;
    const passwordRepeat = registerForm.elements.passwordRepeat;
    const username = registerForm.elements.username;

    // Fehler vom letzten Versuch zurücksetzen
    [password, passwordRepeat, username].forEach((field) => field.removeAttribute("aria-invalid"));
    passwordInvalid.textContent = "";
    usernameInvalid.textContent = "";
    registerMessage.textContent = "";

    // Prüfung im Browser für schnelle Rückmeldung; aria-invalid färbt das Feld über Pico rot
    if(password.value !== passwordRepeat.value){
        passwordRepeat.setAttribute("aria-invalid", "true");
        passwordInvalid.textContent = "Passwörter stimmen nicht überein!";
    }else if(password.value.length < 8 ){
        password.setAttribute("aria-invalid", "true");
        passwordRepeat.setAttribute("aria-invalid", "true");
        passwordInvalid.textContent = "Passwort muss mindestens aus 8 Zeichen bestehen!";
    }else if(!isNaN(username.value) || username.value.length < 4){
        username.setAttribute("aria-invalid", "true");
        usernameInvalid.textContent = "Nutzername darf nicht nur aus Zahlen bestehen & muss mindestens 4 Zeichen lang sein!";
    }
    else{
        // Konto anlegen; passwordRepeat wird nur im Browser gebraucht und nicht mitgeschickt
        const response = await fetch("/api/register", {
            method: "POST",
            headers: {"Content-Type" : "application/json"},
            body: JSON.stringify({username: username.value, password: password.value})
        });
        const data = await response.json();

        if (response.ok) {
            // erst jetzt grün: Server hat den Benutzer angelegt
            [password, passwordRepeat, username].forEach((field) => field.setAttribute("aria-invalid", "false"));
            registerMessage.textContent = data.message;
            // kurze Pause, damit die Erfolgsmeldung lesbar ist
            setTimeout(()=>{window.location.href = "/anmelden/";}, 1000);
        } else if (response.status === 409) {
            // Benutzername vergeben: Fehler direkt am Feld anzeigen
            username.setAttribute("aria-invalid", "true");
            usernameInvalid.textContent = data.error;
        } else {
            // sonstige Fehler (400, 500) betreffen das ganze Formular
            registerMessage.textContent = data.error;
        }
    }
});
