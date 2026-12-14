import { Goal } from "./goal.js";
/** Anzeigetexte der Prioritätsstufen; der Schlüssel bestimmt auch die CSS-Klasse prio-1 bis prio-3 (Badge-Farbe und Akzent des Themas) */
const PRIORITY_LABELS = {1: "hoch", 2: "mittel", 3: "niedrig"}

/**
 * Ein Thema innerhalb eines Lernprojekts mit Priorität und Bearbeitungsstatus.
 * Erzeugt sein eigenes Element (this.element), das vom Projekt eingehängt wird;
 * Bearbeiten wird per Callback an die Seite gemeldet.
 */
export class Topic {
    /**
     * @param {{title: string, priority: string, status: string}} data - Formulardaten;
     *        priority "1"–"3", status "open" | "in-progress" | "done"
     * @param {(topic: Topic) => void} onEdit - wird beim Klick auf "Bearbeiten" mit diesem Thema aufgerufen
     */
    constructor({title, priority, status}, onEdit){
        this.title = title;
        this.priority = priority;
        this.status = status;
        this.onEdit = onEdit;
        this.element = this.createTopicElement();
    }

    /**
     * Baut das Thema: Themenzeile mit Titel, Prioritäts-Badge, Status-Auswahl, Bearbeiten- und Löschen-Button,
     * darunter das Ziel-Formular und die Zielliste (this.goalList).
     * Titel und Badge werden als Eigenschaften gemerkt, damit editTopic sie aktualisieren kann.
     * @returns {HTMLElement} das fertige Thema
     */
    createTopicElement(){
        const topicElement = document.createElement("article");
        topicElement.className = "topic-item";
        
        const row = document.createElement("div");
        row.className = "control-row";

        this.topicTitle = document.createElement("h3");
        this.topicTitle.textContent = this.title;

        this.topicPriority = document.createElement("span");
        Object.assign(this.topicPriority, {
            textContent: PRIORITY_LABELS[this.priority],
            className: `badge prio-${this.priority}`
        });    

        this.goalList = document.createElement("ul");

        topicElement.append(row, this.createGoalForm(), this.goalList);

        row.append(this.topicTitle, this.topicPriority, this.createTopicStatus(), this.createEditTopicButton(), this.createDeleteTopicButton())

        return topicElement;
    }

    /**
     * Erstellt die Status-Auswahl; eine Änderung wird direkt in this.status übernommen.
     * value wird erst nach innerHTML gesetzt, damit die Optionen bereits existieren.
     * @returns {HTMLSelectElement}
     */
    createTopicStatus () {
        this.topicStatus = document.createElement("select");
        Object.assign(this.topicStatus, {
            ariaLabel: "Bearbeitungsstatus",
            innerHTML: `<option value="open">offen</option>
                    <option value="in-progress">in Bearbeitung</option>
                    <option value="done">erledigt</option>`,
            value: this.status
        });

        this.topicStatus.addEventListener("change", ()=>{
            this.status = this.topicStatus.value;
        });

        return this.topicStatus;
    }

    /**
     * Erstellt den Bearbeiten-Button; meldet den Klick über onEdit an die Seite.
     * @returns {HTMLButtonElement}
     */
    createEditTopicButton () { 
        const editTopicButton = document.createElement("button");
        Object.assign(editTopicButton, {
            type: "button",
            innerHTML: '<i class="bi bi-pencil"></i>',
            className: "secondary outline edit",
            title: "Lernthema bearbeiten"
        });

        editTopicButton.addEventListener("click", ()=>{
            this.onEdit(this)
        });

        return editTopicButton;
    }

    /**
     * Übernimmt geänderte Werte und aktualisiert Titel, Badge (Text und Farbe) und Status-Auswahl.
     * @param {{title: string, priority: string, status: string}} data - Formulardaten aus dem Themen-Dialog
     */
    editTopic(data){
        this.title = data.title;
        this.priority = data.priority;
        this.status = data.status;
        this.topicTitle.textContent = this.title;
        this.topicPriority.textContent = PRIORITY_LABELS[this.priority];
        this.topicPriority.className = `badge prio-${this.priority}`;
        this.topicStatus.value = this.status;
    }

    /**
     * Erstellt den Löschen-Button; entfernt das Thema nach Bestätigung.
     * @returns {HTMLButtonElement}
     */
    createDeleteTopicButton(){
        const deleteTopicButton = document.createElement("button");
        Object.assign(deleteTopicButton, {
            type: "button",
            innerHTML: '<i class="bi bi-trash"></i>',
            className: "secondary outline danger",
            title: "Lernthema löschen"
        });

        deleteTopicButton.addEventListener("click", ()=>{
            if(confirm(`Lernthema ${this.title} wirklich löschen?`)) this.element.remove();
        });

        return deleteTopicButton;
    }

    /**
     * Erstellt das Inline-Formular zum Anlegen von Zielen; beim Absenden wird addGoal aufgerufen.
     * @returns {HTMLFormElement}
     */
    createGoalForm(){
        const goalForm = document.createElement("form");
        Object.assign(goalForm, {
            className: "control-row goal-form",
            innerHTML: `
                <label>Name des Lernziels
                    <input type="text" name="title" placeholder="z. B. Umrechnung Binär in Dezimal" required>
                </label>
                <label>Aufwandsschätzung
                    <input type="number" name="hours" min="0.25" step="0.25" placeholder="Std." required>
                </label>
                <button title="Lernziel hinzufügen" class="outline"><i class="bi bi-plus-lg"></i></button>
                <button type="reset" title="Eingaben widerrufen" class="secondary outline"><i class="bi bi-arrow-counterclockwise"></i></button>`
        });

        goalForm.addEventListener("submit", (e)=>{
            e.preventDefault();
            const data = Object.fromEntries(new FormData(goalForm));
            data.title = data.title.trim();
            this.addGoal(data);
            goalForm.reset();
            goalForm.elements.title.focus();
        })

        return goalForm;
    }

    /**
     * Legt ein neues Ziel an und setzt es an den Anfang der Zielliste.
     * @param {{title: string, hours: string}} data - Formulardaten aus dem Ziel-Formular
     */
    addGoal(data){
        const goal = new Goal(data);
        this.goalList.prepend(goal.element);
    }

}