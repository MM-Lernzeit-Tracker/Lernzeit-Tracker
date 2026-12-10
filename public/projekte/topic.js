/** Anzeigetexte der Prioritätsstufen; der Schlüssel bestimmt auch die Badge-Klasse prio-1 bis prio-3 */
const PRIORITY_LABELS = {1: "hoch", 2: "mittel", 3: "niedrig"}

/**
 * Ein Thema innerhalb eines Lernprojekts mit Priorität und Bearbeitungsstatus.
 * Erzeugt sein eigenes Element (this.element), das vom Projekt eingehängt wird.
 */
export class Topic {
    /**
     * @param {{title: string, priority: string, status: string}} data - Formulardaten;
     *        priority "1"–"3", status "open" | "in-progress" | "done"
     */
    constructor({title, priority, status}){
        this.title = title;
        this.priority = priority;
        this.status = status;
        this.element = this.createTopicElement();
    }

    /**
     * Baut die Themenzeile mit Titel, Prioritäts-Badge, Status-Auswahl und Löschen-Button.
     * Der Status lässt sich direkt in der Zeile ändern und wird in this.status übernommen.
     * @returns {HTMLElement} das fertige Thema
     */
    createTopicElement(){
        const topicElement = document.createElement("article");
        topicElement.className = "topic-item";
        
        const row = document.createElement("div");
        row.className = "control-row";

        const topicTitle = document.createElement("h3");
        topicTitle.textContent = this.title;

        const topicPriority = document.createElement("span");
        Object.assign(topicPriority, {
            textContent: PRIORITY_LABELS[this.priority],
            className: `badge prio-${this.priority}`
        });    

        // value erst nach innerHTML setzen, damit die Optionen bereits existieren
        const topicStatus = document.createElement("select");
        Object.assign(topicStatus, {
            ariaLabel: "Bearbeitungsstatus",
            innerHTML: `<option value="open">offen</option>
                    <option value="in-progress">in Bearbeitung</option>
                    <option value="done">erledigt</option>`,
            value: this.status
        });

        topicStatus.addEventListener("change", ()=>{
            this.status = topicStatus.value;
        });

        const deleteTopicButton = document.createElement("button");
        Object.assign(deleteTopicButton, {
            type: "button",
            innerHTML: '<i class="bi bi-trash"></i>',
            className: "secondary outline danger",
            title: "Lernthema löschen"
        });

        deleteTopicButton.addEventListener("click", ()=>{
            if(confirm(`Lernthema ${this.title} wirklich löschen?`)) this.element.remove();
        })

        topicElement.append(row);

        row.append(topicTitle, topicPriority, topicStatus, deleteTopicButton)

        return topicElement;
    }

}