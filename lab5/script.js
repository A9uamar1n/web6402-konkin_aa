// Класс из ЛР4: хранит данные одной заявки.
class Booking {
    constructor(name, email, epoch, insurance, comment, agree) {
        this.name = name;
        this.email = email;
        this.epoch = epoch;
        this.insurance = insurance;
        this.comment = comment;
        this.agree = agree;
    }

    // Форматированный вывод в консоль
    print() {
        console.log(
            "===== Новая заявка Chronos Tours =====\n" +
            `Имя:           ${this.name}\n` +
            `Почта:         ${this.email}\n` +
            `Эпоха:         ${this.epoch}\n` +
            `Страховка:     ${this.insurance}\n` +
            `Пожелания:     ${this.comment || "нет"}\n` +
            `Согласие:      ${this.agree ? "да" : "нет"}\n` +
            "======================================"
        );
    }
}

const form = document.getElementById("booking-form");
const formFields = document.getElementById("booking-fields");
const message = document.getElementById("form-message");
const fields = [
    form.elements.name,
    form.elements.email,
    form.elements.epoch,
    form.elements.comment,
    form.elements.agree
];

// Проверяем одно поле и показываем подсказку под ним.
function validateField(field) {
    let error = "";
    // У списка и галочки длину текста проверять не нужно.
    const isTextField = field.type === "text" ||
        field.type === "email" || field.type === "textarea";

    if (field.validity.valueMissing) {
        if (field.type === "checkbox") {
            error = "Для отправки заявки необходимо ваше согласие.";
        } else {
            error = "Заполните это поле.";
        }
    } else if (field.id === "name" && field.value.trim().length < 2) {
        error = "Введите имя длиной не менее двух символов, без учёта пробелов по краям.";
    } else if (field.validity.typeMismatch) {
        error = "Введите почту в формате name@example.com.";
    } else if (isTextField && field.maxLength > 0 && field.value.length > field.maxLength) {
        error = "Допустимо не более " + field.maxLength + " символов.";
    }

    const hint = document.getElementById(field.id + "-error");
    hint.textContent = error;
    field.classList.toggle("form__input--invalid", error !== "");
    field.setAttribute("aria-invalid", error !== "");

    return error === "";
}

function handleFieldInput(event) {
    validateField(event.target);
    message.textContent = "";
}

// input срабатывает при вводе текста, change — при выборе значения.
for (const field of fields) {
    field.addEventListener("input", handleFieldInput);
    field.addEventListener("change", handleFieldInput);
}

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    // Проверяем все поля, даже если пользователь ещё ничего не вводил.
    let firstInvalidField = null;
    for (const field of fields) {
        if (!validateField(field) && firstInvalidField === null) {
            firstInvalidField = field;
        }
    }

    if (firstInvalidField !== null) {
        message.textContent = "Исправьте ошибки в форме.";
        message.className = "form__message form__message--error";
        firstInvalidField.focus();
        return;
    }

    const booking = new Booking(
        form.elements.name.value.trim(),
        form.elements.email.value.trim(),
        form.elements.epoch.value,
        form.elements.insurance.value,
        form.elements.comment.value.trim(),
        form.elements.agree.checked
    );
    booking.print();

    // На время запроса блокируем поля и кнопку, чтобы не отправить заявку дважды.
    formFields.disabled = true;
    message.textContent = "Отправляем заявку...";
    message.className = "form__message form__message--pending";

    try {
        // JSON.stringify превращает объект заявки в строку JSON для отправки.
        const response = await fetch(form.action, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(booking)
        });

        // fetch не считает ответы 404 и 500 сетевыми ошибками, проверяем статус сами.
        if (!response.ok) {
            throw new Error("Ошибка отправки: HTTP " + response.status);
        }

        message.textContent = "Заявка отправлена! Спасибо за обращение в Chronos Tours.";
        message.className = "form__message";
        form.reset();
        for (const field of fields) {
            field.removeAttribute("aria-invalid");
        }
    } catch (error) {
        // При ошибке введённые данные остаются в форме для повторной отправки.
        message.textContent = "Не удалось отправить заявку. Проверьте, что сервер запущен, и попробуйте ещё раз.";
        message.className = "form__message form__message--error";
        console.error("Отправка заявки:", error);
    } finally {
        // finally выполняется и после успеха, и после ошибки.
        formFields.disabled = false;
    }
});
