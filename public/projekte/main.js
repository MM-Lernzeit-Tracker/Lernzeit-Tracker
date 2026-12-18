/**
 * Seitenskript der Projektseite.
 * Lädt Projekte und Themen des angemeldeten Benutzers (GET /api/projects, GET /api/topics),
 * legt Projekte an (POST), ändert (PUT) und löscht sie (DELETE /api/projects/:id)
 * und legt Themen an (POST /api/topics). Verwaltet außerdem den Projekt- und den Themen-Dialog
 * (jeweils Anlegen und Bearbeiten); neue Projekte kommen oben in die Liste, die übrigen Themenlisten klappen zu.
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
projectForm.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(projectForm));
    data.title = data.title.trim();
    if(editingProject){
        // Änderung zuerst auf dem Server speichern; ID steckt in der URL
        const response = await fetch(`/api/projects/${editingProject.id}`, {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
        const updatedProject = await response.json();

        // bei Fehler Meldung zeigen, Dialog bleibt mit den Eingaben offen
        if(!response.ok){
            alert(updatedProject.error);
            return;
        }

        // Karte mit den gespeicherten Werten vom Server aktualisieren
        editingProject.editProject(updatedProject);
    } else {
        // erst in der Datenbank anlegen; die Antwort enthält die neue ID
        const response = await fetch("/api/projects", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
        const newProject = await response.json();

        // bei Fehler Meldung zeigen, Dialog bleibt mit den Eingaben offen
        if(!response.ok){
            alert(newProject.error);
            return;
        }

        // Projekt mit den Daten vom Server anlegen, nicht mit den Formulardaten
        const project = new Project(newProject, handleEditProject, handleAddTopic, handleDeleteProject);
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


/**
 * Callback für Project: öffnet den Dialog im Bearbeiten-Modus, vorbefüllt mit den Werten des Projekts.
 * @param {Project} project - das Projekt, dessen Bearbeiten-Button geklickt wurde
 */
const handleEditProject = (project) => {
    editingProject = project;
    projectForm.elements.title.value = project.title;
    projectForm.elements.deadline.value = project.deadline;
    projectDialog.showModal();
};

/**
 * Callback für Project: löscht das Projekt nach Rückfrage auf dem Server und entfernt bei Erfolg die Karte.
 * @param {Project} project - das Projekt, dessen Löschen-Button geklickt wurde
 */
const handleDeleteProject = async (project) => {
    if(confirm(`Lernprojekt ${project.title} wirklich löschen?`)){
        // ID steckt in der URL, daher kein body nötig
        const response = await fetch(`/api/projects/${project.id}`, {method: "DELETE"});
        const data = await response.json();

        if(response.ok){
            project.element.remove();
        }else{
            alert(data.error);
        }
    }
};

// ---------- Themen-Dialog ----------

const topicDialog = document.getElementById("topic-dialog");
const topicForm = document.getElementById("topic-form");
const cancelTopicButton = document.getElementById("cancel-topic");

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
};

// Absenden: je nach Modus bestehendes Thema ändern oder dem gemerkten Projekt ein neues hinzufügen
topicForm.addEventListener("submit", async (e)=>{
    e.preventDefault();
    const data = Object.fromEntries(new FormData(topicForm));
    data.title = data.title.trim();
    if(editingTopic){
        editingTopic.editTopic(data);
    }else{
        // Projekt-ID nur beim Anlegen ergänzen: currentProject wird nur in handleAddTopic gesetzt
        data.projectId = currentProject.id;

        const response = await fetch("/api/topics", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
        const newTopic = await response.json();

        // bei Fehler Meldung zeigen, Dialog bleibt mit den Eingaben offen
        if(!response.ok){
            alert(newTopic.error);
            return;
        }

        // Thema mit den Daten vom Server anlegen (inkl. ID aus der Datenbank)
        currentProject.addTopic(newTopic, handleEditTopic);
    }
    editingTopic = null;
    topicForm.reset();
    topicDialog.close();
});

cancelTopicButton.addEventListener("click", ()=>{
    topicForm.reset();
    topicDialog.close();
});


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
};

// ---------- Laden ----------
// Steht am Ende, weil die Handler oben als const angelegt sind und erst ab ihrer Zeile existieren

const response = await fetch("/api/projects");
const data = await response.json();

/** Projekte nach ID, damit die Themen beim Laden ihrem Projekt zugeordnet werden können */
const projectsById = {};

if(response.ok){
    // data ist ein Array: pro Projekt ein Project-Objekt und eine Karte
    data.forEach(projectData => {
        const project = new Project(projectData, handleEditProject, handleAddTopic, handleDeleteProject);
        projectsById[project.id] = project;
        projectList.appendChild(project.element);
    });

    // Themen laden und über project_id ins passende Projekt einhängen
    const topicResponse = await fetch("/api/topics");
    const topics = await topicResponse.json();

    if(topicResponse.ok){
        topics.forEach(topicData => {
            projectsById[topicData.project_id].addTopic(topicData, handleEditTopic);
        });
        // addTopic klappt die Liste auf; nach dem Laden sollen alle zu sein
        projectList.querySelectorAll("details").forEach((list) => list.open = false);
    }else{
        alert(topics.error);
    }
}else{
    alert(data.error);
}