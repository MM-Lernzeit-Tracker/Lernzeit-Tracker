/**
 * Ein Lernprojekt mit Titel und Deadline.
 * Erzeugt seine eigene Karte (this.element); Bearbeiten wird per Callback an die Seite gemeldet.
 */
export class Project {
    /**
     * @param {{title: string, deadline: string}} data - Formulardaten, deadline im Format JJJJ-MM-TT
     * @param {(project: Project) => void} onEdit - wird beim Klick auf "Bearbeiten" mit diesem Projekt aufgerufen
     */
    constructor({title, deadline}, onEdit){
        this.title = title;
        this.deadline = deadline;
        this.onEdit = onEdit;
        this.element = this.createProjectElement();
    }

    /**
     * Baut die Projektkarte mit Titel, Deadline-Badge sowie Bearbeiten- und Löschen-Button.
     * Titel und Deadline werden als Eigenschaften gemerkt, damit editProject sie aktualisieren kann.
     * @returns {HTMLElement} die fertige Karte
     */
    createProjectElement(){

        const article = document.createElement("article");

        const row = document.createElement("div");
        row.className = "control-row";

        this.heading = document.createElement("h2");
        this.heading.textContent = this.title;

        this.dateText = document.createElement("span");
        Object.assign(this.dateText, {
            textContent: `fällig am ${new Date(this.deadline).toLocaleDateString("de-DE")}`,
            className: "badge deadline"
        })
        
        row.append(this.heading, this.dateText, this.createEditProjectButton(), this.createDeleteProjectButton());
        article.appendChild(row);

        return article;
    }

    /**
     * Erstellt den Löschen-Button; entfernt die Karte nach Bestätigung.
     * @returns {HTMLButtonElement}
     */
    createDeleteProjectButton(){
        const deleteProjectButton = document.createElement("button");
        Object.assign(deleteProjectButton, {
            type: "button",
            innerHTML: '<i class="bi bi-trash"></i>',
            className: "secondary outline danger",
            title: "Lernprojekt löschen"
        });

        deleteProjectButton.addEventListener("click",()=>{
            if(confirm(`Lernprojekt ${this.title} wirklich löschen?`))this.element.remove();
        })

        return deleteProjectButton;
    }

    /**
     * Erstellt den Bearbeiten-Button; meldet den Klick über onEdit an die Seite.
     * @returns {HTMLButtonElement}
     */
    createEditProjectButton(){
        const editProjectButton = document.createElement("button");
        Object.assign(editProjectButton, {
            type: "button",
            innerHTML: '<i class="bi bi-pencil"></i>',
            className: "secondary outline edit",
            title: "Lernprojekt bearbeiten"
        })

        editProjectButton.addEventListener("click",()=>{
            this.onEdit(this);
        })

        return editProjectButton;
    }   

    /**
     * Übernimmt geänderte Werte und aktualisiert die Anzeige der Karte.
     * @param {{title: string, deadline: string}} data - Formulardaten aus dem Bearbeiten-Dialog
     */
    editProject(data){
        this.title = data.title;
        this.deadline = data.deadline;
        this.heading.textContent = this.title;
        this.dateText.textContent = `fällig am ${new Date(this.deadline).toLocaleDateString("de-DE")}`;
    }

}