// ===== Suspensor de Abas — background.js =====
// Suspende abas que ficam inativas (não focadas) por X minutos,
// trocando-as por uma página leve (suspended.html) que preserva
// título, URL e favicon, restaurando com um clique.

const DEFAULTS = {
  enabled: true,
  minutesInactive: 30,          // tempo de inatividade até suspender
  ignorePinned: true,           // não suspender abas fixadas
  ignoreAudio: true,            // não suspender abas tocando áudio/vídeo
  ignoreActiveWindow: true,     // não suspender a aba ativa na janela em foco
  excludedDomains: []           // domínios que nunca devem ser suspensos
};

const SUSPENDED_PAGE = "suspended.html";
// Guarda o timestamp da última vez que cada aba esteve ativa/visível
const lastActive = new Map(); // tabId -> timestamp (ms)

// ---------- Configuração ----------
async function getSettings() {
  const stored = await chrome.storage.sync.get(DEFAULTS);
  return { ...DEFAULTS, ...stored };
}

// ---------- Utilitários ----------
function isSuspendedUrl(url) {
  return !!url && url.includes(chrome.runtime.getURL(SUSPENDED_PAGE));
}

function getDomain(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

async function isExcluded(tab, settings) {
  if (!tab.url) return true; // sem URL (chrome://, new tab, etc.) — não suspender
  if (!/^https?:\/\//.test(tab.url)) return true; // protocolos especiais
  if (isSuspendedUrl(tab.url)) return true; // já suspensa
  if (settings.ignorePinned && tab.pinned) return true;
  if (settings.ignoreAudio && tab.audible) return true;

  const domain = getDomain(tab.url);
  if (settings.excludedDomains.some(d => domain.includes(d))) return true;

  return false;
}

// ---------- Suspensão ----------
async function suspendTab(tab) {
  const settings = await getSettings();
  if (await isExcluded(tab, settings)) return;

  const suspendedUrl =
    chrome.runtime.getURL(SUSPENDED_PAGE) +
    "?url=" + encodeURIComponent(tab.url) +
    "&title=" + encodeURIComponent(tab.title || tab.url) +
    "&favicon=" + encodeURIComponent(tab.favIconUrl || "");

  try {
    await chrome.tabs.update(tab.id, { url: suspendedUrl });
  } catch (e) {
    // aba pode ter sido fechada nesse meio-tempo; ignorar silenciosamente
  }
}

async function suspendTabById(tabId) {
  try {
    const tab = await chrome.tabs.get(tabId);
    await suspendTab(tab);
  } catch {
    // aba já não existe
  }
}

// ---------- Varredura periódica ----------
async function checkTabs() {
  const settings = await getSettings();
  if (!settings.enabled) return;

  const now = Date.now();
  const thresholdMs = settings.minutesInactive * 60 * 1000;

  const tabs = await chrome.tabs.query({});
  const activeTabIds = new Set(
    (await chrome.tabs.query({ active: true })).map(t => t.id)
  );

  for (const tab of tabs) {
    if (settings.ignoreActiveWindow && activeTabIds.has(tab.id)) {
      lastActive.set(tab.id, now); // aba ativa nunca "envelhece"
      continue;
    }

    const last = lastActive.get(tab.id) ?? now;
    if (!lastActive.has(tab.id)) lastActive.set(tab.id, now);

    if (now - last >= thresholdMs) {
      await suspendTab(tab);
    }
  }
}

// ---------- Eventos que resetam o timer de inatividade ----------
chrome.tabs.onActivated.addListener(({ tabId }) => {
  lastActive.set(tabId, Date.now());
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "loading" && !isSuspendedUrl(tab.url)) {
    lastActive.set(tabId, Date.now());
  }
});

chrome.tabs.onRemoved.addListener((tabId) => {
  lastActive.delete(tabId);
});

chrome.windows.onFocusChanged.addListener(async (windowId) => {
  if (windowId === chrome.windows.WINDOW_ID_NONE) return;
  const tabs = await chrome.tabs.query({ active: true, windowId });
  const now = Date.now();
  for (const tab of tabs) lastActive.set(tab.id, now);
});

// ---------- Alarme periódico (roda mesmo com o service worker dormindo) ----------
chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create("checkTabs", { periodInMinutes: 1 });
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create("checkTabs", { periodInMinutes: 1 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "checkTabs") checkTabs();
});

// ---------- Mensagens do popup (ação manual) ----------
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "suspendCurrentTab" && msg.tabId) {
    suspendTabById(msg.tabId).then(() => sendResponse({ ok: true }));
    return true; // resposta assíncrona
  }
  if (msg.type === "suspendAllTabs") {
    (async () => {
      const tabs = await chrome.tabs.query({});
      for (const tab of tabs) await suspendTab(tab);
      sendResponse({ ok: true });
    })();
    return true;
  }
});
