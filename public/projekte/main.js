import { ProjectList } from "./project-list.js";
// Liste mit dem Container aus dem HTML verbinden
const projectList = new ProjectList(document.querySelector("#project-list"));

// Button "+ Hinzufügen" legt eine neue Karte an
document.querySelector("#add-project").addEventListener("click", () => projectList.add());
