const popupBackground = document.getElementById("popup-background")
const messageText = document.getElementById("message");
const regExpPersonalAccount = /^\d{11}$/;
let redirect = "";

document.getElementById("auth-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const userLogin = document.getElementById("user-login").value;
    if (!regExpPersonalAccount.test(userLogin)) {
		messageText.innerHTML = "Логин является вашим лицевым счетом и должен содержать 11 цифр";
		popupBackground.classList.add("is-open");
		return;
    }
    
    fetch("/forgotPassword", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({userLogin})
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
    });
});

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