import { Topic } from "./topic.js";

/**
 * Ein Lernprojekt mit Titel, Deadline und zugehörigen Themen.
 * Erzeugt seine eigene Karte (this.element); Bearbeiten, Löschen und Thema-Hinzufügen
 * werden per Callback an die Seite gemeldet, die Serveranfragen stellt main.js.
 */
export class Project {
    /**
     * @param {{id: number, title: string, deadline: string}} data - Projektdaten vom Server (GET bzw. POST /api/projects)
     * @param {(project: Project) => void} onEdit - wird beim Klick auf "Bearbeiten" mit diesem Projekt aufgerufen
     * @param {(project: Project) => void} onAddTopic - wird beim Klick auf "+" mit diesem Projekt aufgerufen
     * @param {(project: Project) => void} onDelete - wird beim Klick auf "Löschen" mit diesem Projekt aufgerufen
     */
    constructor({title, deadline, id}, onEdit, onAddTopic, onDelete){
        this.title = title;
        this.deadline = deadline;
        this.id = id;           // ID aus der Datenbank, für Löschen und Bearbeiten über die API
        this.onEdit = onEdit;
        this.onAddTopic = onAddTopic;
        this.onDelete = onDelete;
        this.element = this.createProjectElement();
    }

    /**
     * Baut die Projektkarte: Kopfzeile mit Titel, Deadline-Badge, Bearbeiten- und Löschen-Button,
     * darunter die aufklappbare Themenliste (details), deren summary zugleich Überschrift mit +-Button ist.
     * Titel, Deadline, Themenliste und deren summary werden als Eigenschaften gemerkt,
     * damit editProject und addTopic darauf zugreifen können.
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
        });

        // aufklappbare Themenliste; startet zugeklappt, addTopic klappt sie beim neuen Thema auf
        this.topicList = document.createElement("details");
        this.topicList.open = false;

        // summary = Überschrift der Liste mit +-Button
        this.topicListSummary = document.createElement("summary");
        Object.assign(this.topicListSummary, {
            textContent: "Themen",
            className: "section-label"
        });

        const addTopicButton = document.createElement("button");
        Object.assign(addTopicButton,{
            type: "button",
            innerHTML: '<i class="bi bi-plus"></i>',
            title: "Lernthema hinzufügen",
            className: "outline"
        });

        // preventDefault: Klick auf + soll die Liste nicht zusätzlich auf-/zuklappen
        addTopicButton.addEventListener("click", (e)=>{
            e.preventDefault();
            this.onAddTopic(this);
        });

        this.topicListSummary.append(addTopicButton);
        this.topicList.append(this.topicListSummary);

        row.append(this.heading, this.dateText, this.createEditProjectButton(), this.createDeleteProjectButton());
        article.append(row, this.topicList);

        return article;
    }

    /**
     * Erstellt den Löschen-Button; meldet den Klick über onDelete an die Seite.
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

        deleteProjectButton.addEventListener("click", () => {
            this.onDelete(this);
        });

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
        });

        editProjectButton.addEventListener("click", () => {
            this.onEdit(this);
        });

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

    /**
     * Legt ein neues Thema an, setzt es als oberstes Thema direkt hinter das summary der Themenliste
     * und klappt die Themenliste auf, damit das neue Thema sichtbar ist.
     * @param {{title: string, priority: string, status: string}} data - Formulardaten aus dem Themen-Dialog
     * @param {(topic: Topic) => void} onEdit - wird an das Thema weitergereicht und beim Klick auf dessen "Bearbeiten" aufgerufen
     */
    addTopic(data, onEdit){
        const topic = new Topic(data, onEdit);
        this.topicListSummary.after(topic.element);
        this.topicList.open = true;
    }
}