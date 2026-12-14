/**
 * Wandelt Dezimalstunden in eine lesbare Dauer um, z. B. 1.25 → "1 h 15 min".
 * @param {number|string} hours - Stunden als Dezimalzahl (aus dem Formular als String)
 * @returns {string}
 */
const formatHours = (hours) => {
    const totalMinutes = Math.round(Number(hours)*60);
    const h = Math.floor(totalMinutes/60);
    const m = totalMinutes%60;
    if(h === 0) return `${m} min`;
    if(m === 0) return `${h} h`;
    return `${h} h ${m} min`;
}

/**
 * Ein Lernziel innerhalb eines Themas mit geschätztem Aufwand.
 * Erzeugt seine eigene Zeile (this.element), die vom Thema in dessen Zielliste eingehängt wird.
 */
export class Goal {
    /**
     * @param {{title: string, hours: string}} data - Formulardaten; hours in Dezimalstunden
     */
    constructor({title, hours}){
        this.title = title;
        this.hours = hours;
        this.done = false;
        this.element = this.createGoalElement();
    }

    /**
     * Baut die Zielzeile mit Titel, Aufwand, Löschen-Button und Checkbox.
     * Texte über textContent, da sie aus Nutzereingaben stammen.
     * @returns {HTMLLIElement}
     */
    createGoalElement(){
        const goalElement = document.createElement("li");
        goalElement.className = "control-row goal-row";

        const goalTitle = document.createElement("span");
        goalTitle.textContent = this.title;

        const goalHours = document.createElement("span");
        goalHours.textContent = formatHours(this.hours);

        goalElement.append(goalTitle, goalHours, this.createDeleteGoalButton(), this.createGoalCheckBox());

        return goalElement;
    }

    /**
     * Erstellt den Löschen-Button; entfernt das Ziel nach Bestätigung.
     * @returns {HTMLButtonElement}
     */
    createDeleteGoalButton(){
        const deleteGoalButton = document.createElement("button");
        Object.assign(deleteGoalButton, {
            title:"Lernziel löschen",
            className: "secondary outline danger",
            type: "button",
            innerHTML: '<i class="bi bi-trash"></i>'
        });

        deleteGoalButton.addEventListener("click", ()=>{
            if(confirm(`Lernziel ${this.title} wirklich löschen?`)) this.element.remove();
        })

        return deleteGoalButton;
    }

    /**
     * Erstellt die Checkbox; markiert das Ziel als erledigt (Klasse "done" an der Zeile).
     * @returns {HTMLInputElement}
     */
    createGoalCheckBox(){
        const goalCheckBox = document.createElement("input");
        Object.assign(goalCheckBox, {
            type: "checkbox",
            ariaLabel: "Lernziel erledigt"
        })

        goalCheckBox.addEventListener("change", ()=>{
            this.done = goalCheckBox.checked;
            this.element.classList.toggle("done", this.done);
        })

        return goalCheckBox;
    }

}