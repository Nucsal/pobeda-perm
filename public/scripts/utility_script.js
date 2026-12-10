const loginButton = document.querySelector("#logged-as a")

window.addEventListener("load", () => {
    const date = new Date();
    document.querySelector("em").innerHTML = date.toLocaleDateString();

    if (localStorage.getItem("isCookieBtnPressed", true)) {
        document.querySelector(".cookie-agreement").style.visibility = "hidden";
    }

    fetch("/api/logoutButtonRender")
    .then(response => response.json())
    .then(data => {
        if (data.isUserAuthorized == true) {
            loginButton.href = "/logout"
            loginButton.innerHTML = "Выйти из аккаунта"
        }
    })
    .catch(error => console.log(error));
});

document.querySelector(".cookie-agreement__button").addEventListener("click", () => {
    try {
        localStorage.setItem("isCookieBtnPressed", true);
        document.querySelector(".cookie-agreement").style.visibility = "hidden";
    } catch (error) {
        console.log(error)
    }
})