const DEFAULTS = {
  enabled: true,
  minutesInactive: 30,
  ignorePinned: true,
  ignoreAudio: true,
  ignoreActiveWindow: true,
  excludedDomains: []
};

function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    const msg = chrome.i18n.getMessage(key);
    if (msg) {
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        // skip for inputs that use value
      } else {
        el.textContent = msg;
      }
    }
  });
  document.title = chrome.i18n.getMessage("optionsTitle") || document.title;
}

function load() {
  chrome.storage.sync.get(DEFAULTS, (settings) => {
    document.getElementById("enabled").checked = settings.enabled;
    document.getElementById("minutesInactive").value = settings.minutesInactive;
    document.getElementById("ignorePinned").checked = settings.ignorePinned;
    document.getElementById("ignoreAudio").checked = settings.ignoreAudio;
    document.getElementById("ignoreActiveWindow").checked = settings.ignoreActiveWindow;
    document.getElementById("excludedDomains").value = settings.excludedDomains.join("\n");
  });
}

function save() {
  const settings = {
    enabled: document.getElementById("enabled").checked,
    minutesInactive: Math.max(1, parseInt(document.getElementById("minutesInactive").value, 10) || 30),
    ignorePinned: document.getElementById("ignorePinned").checked,
    ignoreAudio: document.getElementById("ignoreAudio").checked,
    ignoreActiveWindow: document.getElementById("ignoreActiveWindow").checked,
    excludedDomains: document.getElementById("excludedDomains").value
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean)
  };

  chrome.storage.sync.set(settings, () => {
    const status = document.getElementById("status");
    status.textContent = chrome.i18n.getMessage("savedStatus") || "Salvo ✓";
    setTimeout(() => (status.textContent = ""), 1500);
  });
}

document.getElementById("save").addEventListener("click", save);
document.addEventListener("DOMContentLoaded", () => {
  applyI18n();
  load();
});
