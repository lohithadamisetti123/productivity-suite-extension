const SESSIONS_KEY = "sessions";
const NOTES_KEY = "notes";
const BLOCKED_SITES_KEY = "blockedSites";

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "add-page-to-notes",
    title: "Add page to notes",
    contexts: ["page"]
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "add-page-to-notes" || !tab) return;
  try {
    const url = tab.url || "";
    const title = tab.title || "Untitled";
    const toAppend = `\n- ${title} (${url})`;
    const data = await chrome.storage.local.get(NOTES_KEY);
    const existing = data[NOTES_KEY] || "";
    const updated = existing + toAppend;
    await chrome.storage.local.set({ [NOTES_KEY]: updated });
  } catch (e) {
    console.error("Error appending page to notes:", e);
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === "save-session") {
    await saveCurrentWindowSession("Quick session " + new Date().toLocaleString());
  }
});

async function saveCurrentWindowSession(name) {
  try {
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const urls = tabs
      .filter((t) => !!t.url)
      .map((t) => t.url);
    const data = await chrome.storage.local.get(SESSIONS_KEY);
    const sessions = data[SESSIONS_KEY] || {};
    sessions[name] = urls;
    await chrome.storage.local.set({ [SESSIONS_KEY]: sessions });
  } catch (e) {
    console.error("Error saving session:", e);
  }
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "loading" || !tab.url) {
    return;
  }
  try {
    const { blockedSites } = await chrome.storage.sync.get(BLOCKED_SITES_KEY);
    const list = blockedSites || [];
    const urlObj = new URL(tab.url);
    const hostname = urlObj.hostname;

    const isBlocked = list.some((blockedHost) => {
      if (!blockedHost) return false;
      return hostname === blockedHost || hostname.endsWith("." + blockedHost);
    });

    if (isBlocked) {
      const blockedUrl = chrome.runtime.getURL("blocked.html");
      if (tab.pendingUrl && tab.pendingUrl.startsWith(blockedUrl)) {
        return;
      }
      chrome.tabs.update(tabId, { url: blockedUrl });
    }
  } catch (e) {
    console.error("Error in onUpdated for blocking:", e);
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const { type, payload } = message;

  if (type === "SAVE_SESSION") {
    saveCurrentWindowSession(payload.name)
      .then(() => sendResponse({ ok: true }))
      .catch((err) => {
        console.error(err);
        sendResponse({ ok: false, error: err.message });
      });
    return true;
  }

  if (type === "RESTORE_SESSION") {
    (async () => {
      try {
        const data = await chrome.storage.local.get(SESSIONS_KEY);
        const sessions = data[SESSIONS_KEY] || {};
        const urls = sessions[payload.name] || [];
        if (urls.length === 0) {
          sendResponse({ ok: false, error: "No URLs in session" });
          return;
        }
        await chrome.windows.create({
          url: urls
        });
        sendResponse({ ok: true });
      } catch (e) {
        console.error("Error restoring session:", e);
        sendResponse({ ok: false, error: e.message });
      }
    })();
    return true;
  }

  if (type === "GET_SESSIONS") {
    chrome.storage.local.get(SESSIONS_KEY, (data) => {
      sendResponse({ sessions: data[SESSIONS_KEY] || {} });
    });
    return true;
  }

  if (type === "GET_NOTES") {
    chrome.storage.local.get(NOTES_KEY, (data) => {
      sendResponse({ notes: data[NOTES_KEY] || "" });
    });
    return true;
  }

  if (type === "SET_NOTES") {
    chrome.storage.local.set({ [NOTES_KEY]: payload.notes }, () => {
      sendResponse({ ok: true });
    });
    return true;
  }

  if (type === "GET_BLOCKED_SITES") {
    chrome.storage.sync.get(BLOCKED_SITES_KEY, (data) => {
      sendResponse({ blockedSites: data[BLOCKED_SITES_KEY] || [] });
    });
    return true;
  }

  if (type === "SET_BLOCKED_SITES") {
    chrome.storage.sync.set({ [BLOCKED_SITES_KEY]: payload.blockedSites }, () => {
      sendResponse({ ok: true });
    });
    return true;
  }

  if (type === "EXPORT_DATA") {
    (async () => {
      try {
        const local = await chrome.storage.local.get([SESSIONS_KEY, NOTES_KEY]);
        const sync = await chrome.storage.sync.get([BLOCKED_SITES_KEY]);

        const exportData = {
          sessions: local[SESSIONS_KEY] || {},
          notes: local[NOTES_KEY] || "",
          blockedSites: sync[BLOCKED_SITES_KEY] || []
        };

        const json = JSON.stringify(exportData, null, 2);
        const encoded = encodeURIComponent(json);
        const dataUrl = `data:application/json;charset=utf-8,${encoded}`;

        const filename = "productivity_suite_export.json";

        chrome.downloads.download(
          {
            url: dataUrl,
            filename,
            saveAs: false
          },
          () => {
            if (chrome.runtime.lastError) {
              console.error("Download error:", chrome.runtime.lastError);
              sendResponse({ ok: false, error: chrome.runtime.lastError.message });
            } else {
              sendResponse({ ok: true });
            }
          }
        );
      } catch (e) {
        console.error("Error exporting data:", e);
        sendResponse({ ok: false, error: e.message });
      }
    })();
    return true;
  }
});