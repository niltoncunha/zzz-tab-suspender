// Lê a URL original e o título codificados na query string desta página,
// exibe uma prévia e permite restaurar a aba com um clique (ou automaticamente
// ao interagir/rolar, se preferir habilitar isso no futuro).

const params = new URLSearchParams(location.search);
const originalUrl = params.get("url") || "";
const originalTitle = params.get("title") || originalUrl;
const favicon = params.get("favicon") || "";

function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    const msg = chrome.i18n.getMessage(key);
    if (msg) el.textContent = msg;
  });
  document.title = chrome.i18n.getMessage("suspendedTitle") || document.title;
}

document.getElementById("title").textContent = originalTitle || chrome.i18n.getMessage("suspendedTitle") || "Aba suspensa";
document.getElementById("url").textContent = originalUrl;

if (favicon) {
  document.getElementById("favicon").src = favicon;
} else {
  document.getElementById("favicon").style.display = "none";
}

function restore() {
  if (originalUrl) {
    location.href = originalUrl;
  }
}

document.getElementById("restore").addEventListener("click", restore);

// Restaura também se o usuário clicar em qualquer lugar da página (comportamento
// comum em extensões de suspensão de abas) — opcional, mantido simples aqui:
document.body.addEventListener("dblclick", restore);

document.addEventListener("DOMContentLoaded", applyI18n);
