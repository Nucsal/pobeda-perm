const emailInput = document.getElementById("email");
const phoneNumberInput = document.getElementById("phoneNumber");
const emailBtn = document.getElementById("emailBtn");
const phoneNumberBtn = document.getElementById("phoneNumberBtn")
const popupBackground = document.getElementById("popup-background");
const messageText = document.getElementById("message");

window.addEventListener("load", () => {
    fetch("/personal/getUserData")
    .then(response => response.json())
    .then(data => {
		if (data.message == "Пользователь не найден, попробуйте перезагрузить страницу") {
			emailInput.disabled = true;
			phoneNumberInput.disabled = true;
			emailBtn.disabled = true;
			phoneNumberBtn.disabled = true;

			messageText.innerHTML = data.message;
			popupBackground.classList.add("is-open");
			return;
		}
        emailInput.value = data.email_user ?? ""
        phoneNumberInput.value = data.phone_number_user ?? ""
    })
	.catch(error => {
		console.log(error);
		
		emailInput.disabled = true;
		phoneNumberInput.disabled = true;
		emailBtn.disabled = true;
		phoneNumberBtn.disabled = true;
		
		messageText.innerHTML = "Ошибка при загрузке данных"
		popupBackground.classList.add("is-open");
	})
})

document.getElementById("emailForm").addEventListener("submit", (event) => {
	event.preventDefault();
	const email = emailInput.value;

	fetch("/personal/changeEmail", {
		method: "POST",
		headers: {"Content-Type":"application/json"},
		body: JSON.stringify({email})
	})
	.then(response => response.json())
	.then(data => {
		messageText.innerHTML = data.message;
		popupBackground.classList.add("is-open");
	})
	.catch(error => {
		console.log(error);
		messageText.innerHTML = `Ошибка: ${error.message}`;
		popupBackground.classList.add("is-open");
	})
})

document.getElementById("phoneNumberForm").addEventListener("submit", (event) => {
	event.preventDefault();
	const phoneNumber = phoneNumberInput.value;

	const regExpPhoneNumber = /^\d{11}$/;
	if (!regExpPhoneNumber.test(phoneNumber)) {
		messageText.innerHTML = "Номер телефона должен содержать 11 цифр \n (Пример оформления: 89161721121)";
		popupBackground.classList.add("is-open");
		return;
	}

	fetch("/personal/changePhoneNumber", {
		method: "POST",
		headers: {"Content-Type":"application/json"},
		body: JSON.stringify({phoneNumber})
	})
	.then(response => response.json())
	.then(data => {
		messageText.innerHTML = data.message;
		popupBackground.classList.add("is-open");
	})
	.catch(error => {
		console.log(error);
		messageText.innerHTML = `Ошибка: ${error.message}`;
		popupBackground.classList.add("is-open")
	})
})

document.getElementById("changePasswordForm").addEventListener("submit", (event) => {
	event.preventDefault();
	const currentPassword = document.getElementById("currentPassword").value;
	const newPassword = document.getElementById("newPassword").value;
	const newPasswordConfirmation = document.getElementById("newPasswordConfirmation").value;

	fetch("/personal/changePassword", {
		method: "POST",
		headers: {"Content-Type": "application/json"},
		body: JSON.stringify({currentPassword, newPassword, newPasswordConfirmation})
	})
	.then(response => response.json())
	.then(data => {
		messageText.innerHTML = data.message;
		popupBackground.classList.add("is-open");
	})
	.catch(error => {
		console.log(error);
		messageText.innerHTML = `Ошибка: ${error.message}`;
		popupBackground.classList.add("is-open");
	})
})

document.getElementById("closePopup").addEventListener("click", (event) => {
	event.preventDefault();
	popupBackground.classList.remove("is-open");
})

window.addEventListener("click", (event) => {
	if (event.target == popupBackground) {
		popupBackground.classList.remove("is-open");
	}
})