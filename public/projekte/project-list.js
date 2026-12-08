import { Project } from "./project.js"
/**
 * Verwaltet alle Projektkarten in einem Container.
 */
export class ProjectList {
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

