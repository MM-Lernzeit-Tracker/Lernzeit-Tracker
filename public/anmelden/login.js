const loginForm = document.getElementById("login-form");

loginForm.addEventListener("submit", (e)=>{
    e.preventDefault();
    const username = loginForm.elements.username;

    if(username.value === "Maxi"){
        username.setAttribute("aria-invalid", "false");
    }
})