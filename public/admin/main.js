/**
 * Seitenskript der Adminseite.
 * Lädt alle Benutzer über GET /api/users, legt pro Benutzer eine Tabellenzeile an,
 * löscht Benutzer über DELETE /api/users/:id und ändert Rollen über PUT /api/users/:id.
 */
import { User } from "./user.js";

const response = await fetch("/api/users");
const data = await response.json();
// Statuszeile für Fehlermeldungen des Servers
const adminMessage = document.getElementById("admin-message");

if(response.ok){
    const userList = document.getElementById("user-list");
    // data ist ein Array: pro Benutzer ein User-Objekt und eine Zeile
    data.forEach(userData => {
        const user = new User(userData, handleDeleteUser, handleEditRole);
        userList.appendChild(user.element);
    });
}else{
    adminMessage.textContent = data.error;
}

/**
 * Löscht einen Benutzer nach Rückfrage und entfernt bei Erfolg seine Zeile.
 * Als Funktionsdeklaration gehoistet, daher schon in der Schleife oben nutzbar.
 * @param {User} user - der User, dessen Löschen-Button geklickt wurde
 */
async function handleDeleteUser(user){
    if(confirm(`Benutzer ${user.username} wirklich löschen?`)){
        // ID steckt in der URL, daher kein body nötig
        const response = await fetch(`/api/users/${user.id}`, {method: "DELETE"});
        const data = await response.json();

        if(response.ok){
            user.element.remove();
        }else{
            adminMessage.textContent = data.error;
        }
    }
}

/**
 * Ändert die Rolle eines Benutzers nach Rückfrage.
 * Bei Abbruch oder Fehler springt das select auf die bisherige Rolle zurück.
 * @param {User} user - der User, dessen Rolle geändert wurde
 * @param {string} newRole - die im select gewählte Rolle
 */
async function handleEditRole(user, newRole){
    if(!confirm(`Rolle von Benutzer ${user.username} wirklich ändern?`)){
        // abgebrochen: Auswahl auf die gespeicherte Rolle zurücksetzen
        user.roleSelect.value = user.role;
        return;
    }

    // neue Rolle im Body, ID in der URL
    const response = await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({role: newRole})
    });
    const data = await response.json();

    if(response.ok){
        // erst nach Bestätigung des Servers die neue Rolle übernehmen
        user.role = newRole;
    }else{
        user.roleSelect.value = user.role;
        adminMessage.textContent = data.error;
    }
}