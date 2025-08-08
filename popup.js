document.addEventListener("DOMContentLoaded", function () {
  const apiKeyInput = document.getElementById("apiKey");
  const saveKeyBtn = document.getElementById("saveKey");
  const summarizeBtn = document.getElementById("summarizeBtn");
  const statusDiv = document.getElementById("status");
  const pageTypeDiv = document.getElementById("pageType");
  const summaryContainer = document.getElementById("summaryContainer");

  // Load saved API key
  chrome.storage.sync.get(["geminiApiKey"], function (result) {
    if (result.geminiApiKey) {
      apiKeyInput.value = result.geminiApiKey;
    }
  });

  // Save API key
  saveKeyBtn.addEventListener("click", function () {
    const apiKey = apiKeyInput.value.trim();
    if (apiKey) {
      chrome.storage.sync.set({ geminiApiKey: apiKey }, function () {
        showStatus("API key saved!", "success");
      });
    } else {
      showStatus("Please enter a valid API key", "error");
    }
  });

  // Summarize button click handler
  summarizeBtn.addEventListener("click", function () {
    const apiKey = apiKeyInput.value.trim();
    if (!apiKey) {
      showStatus("Please enter and save your Gemini API key first", "error");
      return;
    }

    summarizeBtn.disabled = true;
    showStatus("Analyzing page content...", "loading");
    summaryContainer.innerHTML = "";

    // Get current active tab
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      const currentTab = tabs[0];

      // Send message to content script to extract content
      chrome.tabs.sendMessage(
        currentTab.id,
        {
          action: "extractContent",
        },
        function (response) {
          if (chrome.runtime.lastError) {
            showStatus(
              "Error: Could not communicate with page. Try refreshing the page.",
              "error"
            );
            summarizeBtn.disabled = false;
            return;
          }

          if (response && response.success) {
            showStatus("Generating summary...", "loading");
            pageTypeDiv.textContent = `📄 ${response.pageType}`;

            // Send to background script for API call
            chrome.runtime.sendMessage(
              {
                action: "summarizeContent",
                content: response.content,
                pageType: response.pageType,
                pageTitle: response.pageTitle || currentTab.title,
                apiKey: apiKey,
              },
              function (summaryResponse) {
                summarizeBtn.disabled = false;

                if (summaryResponse && summaryResponse.success) {
                  showStatus("Summary generated successfully!", "success");
                  displaySummary(summaryResponse.summary);
                } else {
                  const errorMsg =
                    summaryResponse?.error || "Failed to generate summary";
                  showStatus(`Error: ${errorMsg}`, "error");
                }
              }
            );
          } else {
            summarizeBtn.disabled = false;
            const errorMsg =
              response?.error || "Could not extract content from this page";
            showStatus(`Error: ${errorMsg}`, "error");
          }
        }
      );
    });
  });

  function showStatus(message, type = "") {
    statusDiv.textContent = message;
    statusDiv.className = `status ${type}`;
  }

  function displaySummary(summary) {
    summaryContainer.innerHTML = `
      <div style="white-space: pre-wrap;">${escapeHtml(summary)}</div>
    `;
  }

  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  // Check if current tab is supported
  chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
    const currentTab = tabs[0];
    if (
      currentTab.url.startsWith("chrome://") ||
      currentTab.url.startsWith("chrome-extension://")
    ) {
      showStatus("This extension cannot run on Chrome internal pages", "error");
      summarizeBtn.disabled = true;
    }
  });
});
