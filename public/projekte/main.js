/**
 * Seitenskript der Projektseite.
 * Verwaltet den Projekt-Dialog und den Themen-Dialog (jeweils Anlegen und Bearbeiten)
 *  * und fügt neue Projekte oben in die Liste ein; die Themenlisten der übrigen Projekte werden dabei zugeklappt.
 */
import { Project } from "./project.js";

const projectDialog = document.getElementById("project-dialog");
const projectForm = document.getElementById("project-form");
const projectList = document.getElementById("project-list");

/** Projekt, das gerade bearbeitet wird; null = Dialog legt ein neues Projekt an */
let editingProject = null;

/** Projekt, dem über den Themen-Dialog ein Thema hinzugefügt wird */
let currentProject = null;

// Absenden: je nach Modus bestehendes Projekt ändern oder neues anlegen
projectForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(projectForm));
    data.title = data.title.trim();
    if(editingProject){
        editingProject.editProject(data);
    } else {
        const project = new Project(data, handleEditProject, handleAddTopic);
        // Themenlisten aller bisherigen Projekte zuklappen
        projectList.querySelectorAll("details").forEach((list) => list.open = false);
        projectList.prepend(project.element);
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
const handleEditProject = (project) =>{
    editingProject = project;
    projectForm.elements.title.value = project.title;
    projectForm.elements.deadline.value = project.deadline;
    projectDialog.showModal();
}


// ---------- Themen-Dialog ----------

const topicDialog = document.getElementById("topic-dialog");
const topicForm = document.getElementById("topic-form");
const cancelTopicButton = document.getElementById("cancel-topic");
const revokeTopicButton = document.getElementById("revoke-topic");

/** Thema, das gerade bearbeitet wird; null = Dialog legt ein neues Thema an */
let editingTopic = null;

/**
 * Callback für Project: merkt sich das Projekt und öffnet den Themen-Dialog im Anlege-Modus.
 * @param {Project} project - das Projekt, dessen +-Button geklickt wurde
 */
const handleAddTopic = (project) => {
    currentProject = project;
    editingTopic = null;
    topicDialog.showModal();        
}

// Absenden: je nach Modus bestehendes Thema ändern oder dem gemerkten Projekt ein neues hinzufügen
topicForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(topicForm));
    data.title = data.title.trim();
    if(editingTopic){
        editingTopic.editTopic(data);
    }else{
        currentProject.addTopic(data, handleEditTopic);
    }
    editingTopic=null;
    topicForm.reset();
    topicDialog.close();
})

cancelTopicButton.addEventListener("click", ()=>{
    topicForm.reset();
    topicDialog.close();
})

revokeTopicButton.addEventListener("click", ()=>{
    topicForm.reset();
})

// Formular bei jedem Schließen leeren, auch per Escape
topicDialog.addEventListener("close", () => {
    topicForm.reset();
});

/**
 * Callback für Topic: öffnet den Themen-Dialog im Bearbeiten-Modus, vorbefüllt mit den Werten des Themas.
 * @param {import("./topic.js").Topic} topic - das Thema, dessen Bearbeiten-Button geklickt wurde
 */
const handleEditTopic = (topic) => {
    editingTopic = topic;
    topicForm.elements.title.value = topic.title;
    topicForm.elements.priority.value = topic.priority;
    topicForm.elements.status.value = topic.status; 
    topicDialog.showModal();
}
