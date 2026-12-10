const popupBackground = document.getElementById("popup-background")
const messageText = document.getElementById("message");
const regExpPersonalAccount = /^\d{11}$/;
let redirect = "";

document.getElementById("form_auth").addEventListener("submit", (event) => {
    event.preventDefault();

    const userLogin = document.getElementById("userLogin").value;
    if (!regExpPersonalAccount.test(userLogin)) {
		messageText.innerHTML = "Логин является вашим лицевым счетом и должен содержать 11 цифр";
		popupBackground.classList.add("is-open");
		return;
    }
    const userPassword = document.getElementById("userPassword").value;
    const checkbox = document.getElementById("USER_REMEMBER").checked;

    fetch("/auth/login", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            login:userLogin,
            password:userPassword,
            checkbox
        })
    })
    .then(response => response.json())
    .then(data => {
        messageText.innerHTML = data.message;
        popupBackground.classList.add("is-open")
        if (data.redirect) redirect = data.redirect;
    })
    .catch(error => {
        console.log(error);
        messageText.innerHTML = error;
		popupBackground.classList.add("is-open");
    })
})

document.getElementById("regButton").addEventListener("click", (event) => {
    event.preventDefault();
    const userLogin = document.getElementById("userLogin").value;
    if (!regExpPersonalAccount.test(userLogin)) {
		messageText.innerHTML = "Логин является вашим лицевым счетом и должен содержать 11 цифр";
		popupBackground.classList.add("is-open");
		return;
    }
    const userPassword = document.getElementById("userPassword").value;
    const checkbox = document.getElementById("USER_REMEMBER").checked;
    fetch("/auth/registration", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({
            login:userLogin,
            password:userPassword,
            checkbox
        })
    })
    .then(response => response.json())
    .then(data => {
        messageText.innerHTML = data.message;
        popupBackground.classList.add("is-open")
        if (data.redirect) redirect = data.redirect;
    })
    .catch(error => {
        console.log(error);
        messageText.innerHTML = error;
		popupBackground.classList.add("is-open");
    })
})

document.getElementById("closePopup").addEventListener("click", (event) => {
	event.preventDefault();
	popupBackground.classList.remove("is-open");
    if (redirect) window.location.href = redirect;
})

window.addEventListener("click", (event) => {
	if (event.target == popupBackground) {
		popupBackground.classList.remove("is-open");
        if (redirect) window.location.href = redirect;
	}
})