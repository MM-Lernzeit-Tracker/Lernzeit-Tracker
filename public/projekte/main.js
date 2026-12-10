/**
 * Seitenskript der Projektseite.
 * Verwaltet den Projekt-Dialog (Anlegen und Bearbeiten) und fügt neue Projekte in die Liste ein.
 */
import { Project } from "./project.js";

const projectDialog = document.getElementById("project-dialog");
const projectForm = document.getElementById("project-form");
const projectList = document.getElementById("project-list");

/** Projekt, das gerade bearbeitet wird; null = Dialog legt ein neues Projekt an */
let editingProject = null;

// Absenden: je nach Modus bestehendes Projekt ändern oder neues anlegen
projectForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(projectForm));
    data.title = data.title.trim();
    if(editingProject){
        editingProject.editProject(data);
    } else {
        const project = new Project(data, handleEdit);
        projectList.appendChild(project.element);
    }
    editingProject = null;
    projectForm.reset();
    projectDialog.close();
});

// Dialog im Anlege-Modus öffnen
document.getElementById("open-project-dialog").addEventListener("click", ()=>{
    editingProject = null;
    projectDialog.showModal();
});

document.getElementById("cancel-project").addEventListener("click",()=>{
    projectForm.reset();
    projectDialog.close();
});

// Formular bei jedem Schließen leeren, auch per Escape
projectDialog.addEventListener("close", () => {
    projectForm.reset();
});

document.getElementById("revoke-project").addEventListener("click", ()=>{
    projectForm.reset();
});

/**
 * Callback für Project: öffnet den Dialog im Bearbeiten-Modus, vorbefüllt mit den Werten des Projekts.
 * @param {Project} project - das Projekt, dessen Bearbeiten-Button geklickt wurde
 */
const handleEdit = (project) =>{
    editingProject = project;
    projectForm.elements.title.value = project.title;
    projectForm.elements.deadline.value = project.deadline;
    projectDialog.showModal();
}