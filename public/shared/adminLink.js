/**
 * Fügt für Admins einen Link zur Benutzerverwaltung in die Navigation ein.
 * Die Rolle kommt über GET /api/me aus der Session; für andere Benutzer passiert nichts.
 * Nur Komfort: geschützt wird die Adminseite allein durch die Prüfung im Server.
 */
const response = await fetch("/api/me");
const data = await response.json();

if (data.role === "admin"){
    const adminLink = document.createElement("a");
    Object.assign(adminLink, {
        href: "/admin/",            // absoluter Pfad: funktioniert auf allen Seiten gleich
        textContent: "Benutzerverwaltung",
        id: "admin-link"
    });

    // Links der nav stehen in <li>, daher zuerst einpacken; prepend setzt ihn an den Anfang der Liste
    const navLink = document.createElement("li");
    navLink.appendChild(adminLink);
    const navLinks = document.getElementById("nav-links");
    navLinks.prepend(navLink);
}