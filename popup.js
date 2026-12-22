function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    const msg = chrome.i18n.getMessage(key);
    if (msg) el.textContent = msg;
  });
  document.title = chrome.i18n.getMessage("popupTitle") || document.title;
}

const enabledCheckbox = document.getElementById("enabled");

chrome.storage.sync.get({ enabled: true }, (settings) => {
  enabledCheckbox.checked = settings.enabled;
});

enabledCheckbox.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: enabledCheckbox.checked });
});

document.getElementById("suspendCurrent").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab) {
    await chrome.runtime.sendMessage({ type: "suspendCurrentTab", tabId: tab.id });
    window.close();
  }
});

document.getElementById("suspendAll").addEventListener("click", async () => {
  await chrome.runtime.sendMessage({ type: "suspendAllTabs" });
  window.close();
});

document.getElementById("openOptions").addEventListener("click", (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

document.addEventListener("DOMContentLoaded", applyI18n);
