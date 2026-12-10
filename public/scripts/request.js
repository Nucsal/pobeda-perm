const date_request = new Date();
var header = `Заявка от ${date_request.toLocaleDateString()} ${date_request.toLocaleTimeString()}`;

const emailInput = document.getElementById("email");
const phoneNumberInput = document.getElementById("phoneNumber");
const personalAccountInput = document.getElementById("personalAccount");
const popupBackground = document.getElementById("popup-background");
const messageText = document.getElementById("message");


window.addEventListener("load", () => {
	document.getElementById("pagetitle").innerHTML = header;

	fetch("/request/getUserData")
    .then(response => response.json())
    .then(data => {
		personalAccountInput.value = data.login_user ?? ""
        emailInput.value = data.email_user ?? ""
        phoneNumberInput.value = data.phone_number_user ?? ""
    })
	.catch(error => {
		console.log(error);
		messageText.innerHTML = "Ошибка при загрузке данных"
		popupBackground.classList.add("is-open");
	})
})


document.getElementById("request_form").addEventListener("submit", (event) => {
	event.preventDefault();
	//Обязательные
	const address = document.getElementById("address").value;
	const description = document.getElementById("description").value;
	const personalAccount = personalAccountInput.value; //Лицевой счет

	const regExpPersonalAccount = /^\d{11}$/;
	if (!regExpPersonalAccount.test(personalAccount)) {
		messageText.innerHTML = "Лицевой счет должен содержать 11 цифр";
		popupBackground.classList.add("is-open");
		return;
	}

	//Дополнительные
	const room = document.getElementById("room").value || null;
	let date = document.getElementById("date").value;

	const timeFrom = document.getElementById("timeFrom").value;
	const timeTo = document.getElementById("timeTo").value;

	let time = null;
	if (timeFrom && timeTo) {
		time = `${timeFrom} - ${timeTo}`;
	} else if ((!timeFrom && timeTo) || (timeFrom && !timeTo)) {
		messageText.innerHTML = "Оба поля времени должны быть заполнены";
		popupBackground.classList.add("is-open");
		return;
	}
	
	const person = document.getElementById("person").value || null;
	
	const regExpFIO = /^([a-zA-ZА-Яа-я]+)\s+([a-zA-ZА-Яа-я]+)\s+([a-zA-ZА-Яа-я]+)$/;
	if ((!regExpFIO.test(person)) && (person != null)) {
		messageText.innerHTML = "ФИО введены неверно. \nПример оформления: Фамилия Имя Отчество"
		popupBackground.classList.add("is-open");
		return;
	}

	const phoneNumber = document.getElementById("phoneNumber").value || null;

	const regExpPhoneNumber = /^\d{11}$/;
	if ((!regExpPhoneNumber.test(phoneNumber)) && (phoneNumber != null)) {
		messageText.innerHTML = "Номер телефона должен содержать 11 цифр \n (Пример оформления: 89161721121)";
		popupBackground.classList.add("is-open");
		return;
	}
	
	const email = document.getElementById("email").value || null;

	date = new Date(date);
	let formattedDate = null;

	if (date.getFullYear() >= new Date().getFullYear()) {
		formattedDate = `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`;
	} else if (date != "Invalid Date") {
		messageText.innerHTML = "Год введенной даты должен быть больше, или равен текущему";
		popupBackground.classList.add("is-open");
		return;
	}

	fetch("/request/send", {
		method: "POST",
		headers: {"Content-Type": "application/json"},
		body: JSON.stringify({
			header,
			address,
			description,
			personalAccount,
			room,
			date:formattedDate,
			time,
			person,
			phoneNumber,
			email
		})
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
});

document.getElementById("closePopup").addEventListener("click", (event) => {
	event.preventDefault();
	popupBackground.classList.remove("is-open");
})

window.addEventListener("click", (event) => {
	if (event.target == popupBackground) {
		popupBackground.classList.remove("is-open");
	}
})