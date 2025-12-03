window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (!event.data || event.data.type !== "BROWSER_AGENT_REQUEST") return;

  const message = event.data.payload;

  if (message.action === "runSteps") {
    chrome.runtime.sendMessage(message)
      .then(res => sendToFrontend({ pending: true, message: "Operacion iniciada" }))
      .catch(err => sendToFrontend({ success: false, error: err.message }));
  }

  if (message.action === "checkResult") {
    chrome.storage.local.get(["agentStatus", "agentResult"], (data) => {
      if (data.agentStatus === "done" && data.agentResult) {
        sendToFrontend(data.agentResult);
        chrome.storage.local.set({ agentStatus: null, agentResult: null });
      } else if (data.agentStatus === "running") {
        sendToFrontend({ pending: true });
      } else {
        sendToFrontend({ pending: true, message: "No hay operacion en curso" });
      }
    });
  }
});

function sendToFrontend(response) {
  window.postMessage({ type: "BROWSER_AGENT_RESPONSE", payload: response }, "*");
}
