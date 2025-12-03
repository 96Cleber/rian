chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === "runSteps") {
    chrome.storage.local.set({ agentStatus: "running", agentResult: null });
    runSteps(message.steps);
    sendResponse({ started: true });
    return true;
  }

  if (message.action === "checkStatus") {
    chrome.storage.local.get(["agentStatus", "agentResult"], (data) => {
      sendResponse(data);
    });
    return true;
  }
});

async function runSteps(steps) {
  let tabId = null;

  try {
    const navigateStep = steps.find(s => s.type === "navigate");
    const tab = await chrome.tabs.create({ url: navigateStep.url, active: true });
    tabId = tab.id;

    await waitForLoad(tabId);

    const typeStep = steps.find(s => s.type === "type");
    if (typeStep) {
      await chrome.scripting.executeScript({
        target: { tabId },
        func: (sel, txt) => {
          const el = document.querySelector(sel);
          if (el) {
            el.focus();
            el.value = txt;
            el.dispatchEvent(new Event("input", { bubbles: true }));
          }
        },
        args: [typeStep.selector, typeStep.text]
      });
      await sleep(500);
    }

    const submitStep = steps.find(s => s.type === "submit");
    if (submitStep) {
      await chrome.scripting.executeScript({
        target: { tabId },
        func: (sel) => {
          const el = document.querySelector(sel);
          if (el) {
            const form = el.closest("form");
            if (form) form.submit();
          }
        },
        args: [submitStep.selector]
      });

      await sleep(2000);
      await waitForLoad(tabId);
      await sleep(2000);
    }

    const [result] = await chrome.scripting.executeScript({
      target: { tabId },
      func: extractData
    });

    await chrome.storage.local.set({
      agentStatus: "done",
      agentResult: { success: true, data: result.result }
    });

  } catch (error) {
    await chrome.storage.local.set({
      agentStatus: "done",
      agentResult: { success: false, error: error.message }
    });
  }
}

function extractData() {
  const results = [];
  const allH3 = document.querySelectorAll("h3");

  for (const h3 of allH3) {
    const link = h3.closest("a") || h3.parentElement?.querySelector("a") || h3.parentElement?.closest("a");
    if (!link) continue;

    const url = link.href;
    if (!url || url.includes("google.com") || url.includes("accounts.google")) continue;

    const container = h3.closest("[data-hveid]") || h3.closest("[data-ved]") || h3.parentElement?.parentElement?.parentElement;
    let snippet = "";
    if (container) {
      const spans = container.querySelectorAll("span");
      for (const span of spans) {
        if (span.textContent.length > 50 && !span.querySelector("h3")) {
          snippet = span.textContent;
          break;
        }
      }
    }

    results.push({
      title: h3.textContent || "",
      url: url,
      snippet: snippet
    });

    if (results.length >= 10) break;
  }

  return {
    page_title: document.title,
    page_url: window.location.href,
    results
  };
}

function waitForLoad(tabId) {
  return new Promise((resolve) => {
    const check = () => {
      chrome.tabs.get(tabId, (tab) => {
        if (tab?.status === "complete") {
          resolve();
        } else {
          setTimeout(check, 300);
        }
      });
    };
    check();
  });
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}
