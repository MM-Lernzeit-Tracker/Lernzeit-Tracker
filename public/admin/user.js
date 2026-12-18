/**
 * Klasse User – eine Zeile der Benutzertabelle auf der Adminseite.
 * Baut die Zeile selbst und meldet Löschen und Rollenwechsel über Callbacks an main.js.
 */
export class User {
    /**
     * @param {Object} data - Benutzerdaten aus GET /api/users
     * @param {number} data.id - Benutzer-ID, wird für das Löschen gebraucht
     * @param {string} data.username - Benutzername
     * @param {string} data.role - Rolle ("user" oder "admin")
     * @param {string} data.created_at - Zeitpunkt der Registrierung (ISO-Format)
     * @param {Function} onDelete - wird beim Klick auf Löschen mit diesem User aufgerufen
     * @param {Function} onRoleChange - wird beim Rollenwechsel mit diesem User und der neuen Rolle aufgerufen
     */
    constructor ({id, username, role, created_at}, onDelete, onRoleChange){
        this.id = id;
        this.username = username;
        this.role = role;
        this.created_at = created_at;
        this.onDelete = onDelete;
        this.onRoleChange = onRoleChange;
        this.element = this.createUserElement();
    }

    /**
     * Erzeugt die Tabellenzeile mit Name, Rolle, Datum und Löschen-Button.
     * Merkt sich das select in this.roleSelect, damit main.js es zurücksetzen kann.
     * @returns {HTMLTableRowElement} die fertige Zeile
     */
    createUserElement(){
        const userRow = document.createElement("tr");

        // Name per textContent: Benutzereingabe, daher kein innerHTML (Schutz vor XSS)
        const userNameData = document.createElement("td");
        userNameData.textContent = this.username;

        // Rollenauswahl; Optionen sind fest und enthalten keine Benutzerdaten, daher innerHTML unbedenklich.
        // Reihenfolge wichtig: value erst nach innerHTML setzen, sonst gibt es die Optionen noch nicht
        const userRoleData = document.createElement("td");
        const userRole = document.createElement("select");
        Object.assign(userRole, {
            ariaLabel: "Rolle",
            innerHTML: `<option value="user">user</option>
                        <option value="admin">admin</option>`,
            value: this.role
        });

        // select merken, damit main.js es bei Abbruch oder Fehler zurücksetzen kann
        this.roleSelect = userRole;
        // Rollenwechsel an main.js melden, mit der neu gewählten Rolle; der fetch passiert dort
        userRole.addEventListener("change", () => {
            this.onRoleChange(this, userRole.value);
        });
        userRoleData.appendChild(userRole);

        // Datum aus dem ISO-Format als TT.MM.JJJJ anzeigen
        const createdAtData = document.createElement("td");
        createdAtData.textContent = new Date(this.created_at).toLocaleDateString("de-DE");

        // Löschen-Button in eigener Zelle; meldet nur an main.js, der fetch passiert dort
        const deleteData = document.createElement("td");
        const deleteUserButton = document.createElement("button");
        Object.assign(deleteUserButton, {
            className: "secondary outline danger",
            ariaLabel: "Benutzer löschen",
            innerHTML: '<i class="bi bi-trash"></i>'
        });
        deleteUserButton.addEventListener("click", () => {
            this.onDelete(this);
        });
        deleteData.appendChild(deleteUserButton);

        userRow.append(userNameData, userRoleData, createdAtData, deleteData);

        return userRow;
    }
}