const tableBody = document.getElementById("tours-body");
const toursMessage = document.getElementById("tours-message");
const refreshButton = document.getElementById("refresh-tours");
const updateInterval = 5 * 60 * 1000; // 5 минут в миллисекундах.
let isLoading = false;

// Создаём строки таблицы из полученного массива туров.
function showTours(tours) {
    tableBody.textContent = "";

    for (const tour of tours) {
        const row = document.createElement("tr");
        row.className = "tour-table__row";

        const nameCell = document.createElement("td");
        nameCell.className = "tour-table__cell tour-table__cell--left";
        nameCell.textContent = tour.name;

        const riskCell = document.createElement("td");
        riskCell.className = "tour-table__cell tour-table__cell--center";
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = tour.risk;
        if (tour.risk === "Низкий") {
            badge.classList.add("badge--low");
        } else if (tour.risk === "Умеренный") {
            badge.classList.add("badge--mid");
        } else if (tour.risk === "Критический") {
            badge.classList.add("badge--high");
        } else {
            // Незнакомый уровень показываем нейтральным цветом.
            badge.classList.add("badge--unknown");
        }
        riskCell.append(badge);

        const priceCell = document.createElement("td");
        priceCell.className = "tour-table__cell tour-table__cell--right";
        priceCell.textContent = tour.price.toLocaleString("ru-RU") + " ₢";

        row.append(nameCell, riskCell, priceCell);
        tableBody.append(row);
    }
}

async function loadTours() {
    // Если прошлый запрос ещё идёт, второй запрос не запускаем.
    if (isLoading) {
        return;
    }
    isLoading = true;
    refreshButton.disabled = true;
    toursMessage.textContent = "Загружаем каталог эпох...";
    toursMessage.classList.remove("catalog__message--error");

    try {
        const response = await fetch("http://localhost:8000/tours", {
            cache: "no-store"
        });
        if (!response.ok) {
            throw new Error("Ошибка загрузки: HTTP " + response.status);
        }

        const result = await response.json();
        if (!Array.isArray(result.data)) {
            throw new Error("В ответе сервера нет массива туров.");
        }
        // Проверяем данные перед очисткой таблицы, чтобы не потерять старые строки.
        for (const tour of result.data) {
            if (tour === null || typeof tour.name !== "string" ||
                typeof tour.risk !== "string" || typeof tour.price !== "number") {
                throw new Error("Сервер вернул неверные данные тура.");
            }
        }

        showTours(result.data);
        if (result.data.length === 0) {
            toursMessage.textContent = "Сейчас нет доступных туров. Каталог проверяется каждые 5 минут.";
        } else {
            toursMessage.textContent = "Обновлено: " + new Date().toLocaleTimeString("ru-RU") +
                ". Автообновление каждые 5 минут.";
        }
    } catch (error) {
        toursMessage.textContent = "Не удалось загрузить каталог. Проверьте, что сервер запущен, и нажмите «Обновить».";
        toursMessage.classList.add("catalog__message--error");
        console.error("Загрузка каталога:", error);
    } finally {
        isLoading = false;
        refreshButton.disabled = false;
    }
}

refreshButton.addEventListener("click", loadTours);
loadTours();
// Передаём функцию без скобок: таймер сам вызовет её через заданный интервал.
setInterval(loadTours, updateInterval);
