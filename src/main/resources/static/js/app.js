const createView = document.getElementById("create-view");
const historyView = document.getElementById("history-view");
const historyBtn = document.getElementById("history-btn");
const backBtn = document.getElementById("back-btn");
const brandLink = document.getElementById("brand-link");
const form = document.getElementById("ticket-form");
const formStatus = document.getElementById("form-status");
const submitBtn = document.getElementById("submit-btn");
const ticketList = document.getElementById("ticket-list");
const overlay = document.getElementById("overlay");
const closeModal = document.getElementById("close-modal");

function showCreate() {
    createView.hidden = false;
    historyView.hidden = true;
    historyBtn.classList.remove("active");
}

function showHistory() {
    createView.hidden = true;
    historyView.hidden = false;
    historyBtn.classList.add("active");
    loadTickets();
}

function padId(id) {
    return "#" + String(id).padStart(4, "0");
}

function formatDate(iso) {
    return new Date(iso).toLocaleString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function setStatus(text, kind) {
    formStatus.hidden = !text;
    formStatus.textContent = text;
    formStatus.className = "form-status " + (kind || "");
}

async function loadTickets() {
    ticketList.innerHTML = "<p class=\"empty\">Загрузка журнала…</p>";
    try {
        const response = await fetch("/api/tickets");
        if (!response.ok) {
            throw new Error("Не удалось получить обращения");
        }
        const tickets = await response.json();
        if (!tickets.length) {
            ticketList.innerHTML = "<p class=\"empty\">Пока нет ни одного обращения.</p>";
            return;
        }
        ticketList.innerHTML = "";
        tickets.forEach((ticket) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "ticket";
            button.innerHTML =
                "<div>" +
                    "<p class=\"mono\">" + padId(ticket.id) + "</p>" +
                    "<p class=\"ticket-topic\">" + escapeHtml(ticket.topic) + "</p>" +
                    "<p class=\"ticket-date\">" + formatDate(ticket.createdAt) + "</p>" +
                "</div>" +
                "<span class=\"badge\">" + escapeHtml(ticket.status) + "</span>";
            button.addEventListener("click", () => openTicket(ticket.id));
            ticketList.appendChild(button);
        });
    } catch (error) {
        ticketList.innerHTML = "<p class=\"error-note\">" + escapeHtml(error.message) + "</p>";
    }
}

async function openTicket(id) {
    const response = await fetch("/api/tickets/" + id);
    if (!response.ok) {
        return;
    }
    const ticket = await response.json();
    document.getElementById("modal-id").textContent = padId(ticket.id);
    document.getElementById("modal-title").textContent = ticket.topic;
    document.getElementById("modal-meta").textContent =
        ticket.status + " · " + formatDate(ticket.createdAt);
    document.getElementById("modal-body").textContent = ticket.message;
    overlay.hidden = false;
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;");
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const topic = document.getElementById("topic").value;
    const message = document.getElementById("message").value.trim();
    if (!topic || !message) {
        setStatus("Выберите тему и введите текст обращения.", "err");
        return;
    }
    submitBtn.disabled = true;
    setStatus("Отправляем заявку…");
    try {
        const response = await fetch("/api/tickets", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ topic, message })
        });
        const body = await response.json();
        if (!response.ok) {
            throw new Error(body.error || "Не удалось отправить обращение");
        }
        form.reset();
        setStatus("Обращение " + padId(body.id) + " принято в журнал поддержки.", "ok");
    } catch (error) {
        setStatus(error.message, "err");
    } finally {
        submitBtn.disabled = false;
    }
});

historyBtn.addEventListener("click", showHistory);
backBtn.addEventListener("click", showCreate);
brandLink.addEventListener("click", (event) => {
    event.preventDefault();
    showCreate();
});
closeModal.addEventListener("click", () => {
    overlay.hidden = true;
});
overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
        overlay.hidden = true;
    }
});
