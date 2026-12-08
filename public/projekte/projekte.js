/**
 * Projekte-Seite: Lernprojekte anlegen, benennen und entfernen.
 */

/**
 * Ein einzelnes Lernprojekt als Karte mit Eingabefeld und Buttons.
 */
class Project {
    /**
     * Erstellt ein neues, noch unbenanntes Lernprojekt samt Karte.
     */
    constructor() {
        this.title = "";              // Titel bleibt leer, bis der Nutzer ihn bestaetigt
        this.element = this.create(); // fertige Karte als <article>
    }

    /**
     * Baut die Karte mit Eingabefeld, Speichern- und Loeschen-Button.
     * @returns {HTMLElement} die fertige Karte
     */
    create() {
        const article = document.createElement("article");

        // Zeile für Eingabefeld und Buttons, gleich gestaltet wie die Kopfzeile
        const row = document.createElement("div");
        row.className = "control-row";

        // Eingabefeld im Objekt merken, damit add() den Fokus setzen kann
        this.titleInput = document.createElement("input");
        this.titleInput.placeholder = "Name des Lernprojekts";

        this.saveButton = document.createElement("button");
        this.saveButton.innerHTML='<i class="bi bi-check-lg"></i> Erstellen';
        this.saveButton.className = "outline";
        this.saveButton.addEventListener("click", () => {
            this.title = this.titleInput.value;
            const heading = document.createElement("h2");
            heading.textContent = this.title;      // textContent: Eingabe wird nicht als HTML ausgefuehrt
            this.titleInput.replaceWith(heading);  // Eingabefeld durch Ueberschrift ersetzen
            this.saveButton.remove();              // Button wird nicht mehr gebraucht
        });

        const deleteButton = document.createElement("button");
        deleteButton.innerHTML = '<i class="bi bi-trash"></i>';
        deleteButton.title = "Lernprojekt löschen";
        // optisch zurückhaltender als Erstellen
        // Pfeilfunktion, damit "this" auf dieses Projekt zeigt und nicht auf den Button
        deleteButton.addEventListener("click", () => {
            if(confirm(`Lernprojekt ${this.title || "Ohne Namen"} wirklich löschen?`)){
                this.remove();
            }
        });

        row.append(this.titleInput, this.saveButton, deleteButton);
        article.append(row);
        return article;
    }

    /**
     * Entfernt die Karte von der Seite.
     */
    remove() {
        this.element.remove();
    }
}

/**
 * Verwaltet alle Projektkarten in einem Container.
 */
class ProjectList {
    /**
     * @param {HTMLElement} container - Element, in dem die Karten angezeigt werden
     */
    constructor(container) {
        this.container = container;
    }

    /**
     * Legt eine neue, leere Karte an und setzt den Cursor ins Eingabefeld.
     */
    add() {
        const project = new Project();
        this.container.append(project.element);
        project.titleInput.focus();
    }

    /**
     * Entfernt alle Karten aus dem Container.
     */
    removeAll() {
        this.container.replaceChildren();
    }
}

// Liste mit dem Container aus dem HTML verbinden
const projectList = new ProjectList(document.querySelector("#project-list"));

// Button "+ Hinzufügen" legt eine neue Karte an
document.querySelector("#add-project").addEventListener("click", () => projectList.add());
