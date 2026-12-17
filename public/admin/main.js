/**
 * Seitenskript der Adminseite.
 * Lädt alle Benutzer über GET /api/users, legt pro Benutzer eine Tabellenzeile an
 * und löscht Benutzer über DELETE /api/users/:id.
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
        const user = new User(userData, handleDeleteUser);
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