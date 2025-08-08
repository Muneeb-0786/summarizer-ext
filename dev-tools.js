// Development utilities for testing the extension

// Console commands for testing (paste in browser console)

// Test content extraction on current page
async function testContentExtraction() {
  console.log("Testing content extraction...");

  // Simulate the message that popup sends to content script
  const result = await new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: "extractContent" }, resolve);
  });

  console.log("Extraction result:", result);
  return result;
}

// Test API call with sample content
async function testGeminiAPI(
  apiKey,
  sampleContent = "This is a test content to summarize."
) {
  console.log("Testing Gemini API...");

  const result = await new Promise((resolve) => {
    chrome.runtime.sendMessage(
      {
        action: "summarizeContent",
        content: sampleContent,
        pageType: "Test Page",
        pageTitle: "Test Content",
        apiKey: apiKey,
      },
      resolve
    );
  });

  console.log("API result:", result);
  return result;
}

// Clear stored API key
async function clearApiKey() {
  chrome.storage.sync.remove(["geminiApiKey"], function () {
    console.log("API key cleared");
  });
}

// Get stored API key
async function getApiKey() {
  chrome.storage.sync.get(["geminiApiKey"], function (result) {
    console.log(
      "Stored API key:",
      result.geminiApiKey ? "***hidden***" : "Not set"
    );
  });
}

// Log all extension storage
async function showAllStorage() {
  chrome.storage.sync.get(null, function (items) {
    console.log("All stored data:", items);
  });
}

console.log(`
🔧 Development Tools Loaded!

Available functions:
- testContentExtraction() - Test content extraction on current page
- testGeminiAPI(apiKey, content) - Test API call
- clearApiKey() - Remove stored API key
- getApiKey() - Show if API key is stored
- showAllStorage() - Display all stored data

Example usage:
  testContentExtraction()
  testGeminiAPI('your-api-key-here')
`);

// Auto-run basic tests if in development mode
if (
  window.location.hostname === "localhost" ||
  window.location.hostname.includes("dev")
) {
  console.log("🧪 Development mode detected - running basic tests...");
  setTimeout(() => {
    testContentExtraction();
  }, 1000);
}
