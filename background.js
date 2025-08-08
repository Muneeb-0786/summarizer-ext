// Background service worker for Chrome extension

// Handle messages from popup and content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "summarizeContent") {
    handleSummarizeRequest(request)
      .then((result) => sendResponse(result))
      .catch((error) =>
        sendResponse({
          success: false,
          error: error.message,
        })
      );
    return true; // Keep message channel open for async response
  }
});

async function handleSummarizeRequest(request) {
  const { content, pageType, pageTitle, apiKey } = request;

  if (!apiKey) {
    throw new Error("API key is required");
  }

  if (!content || !content.trim()) {
    throw new Error("No content to summarize");
  }

  try {
    const summary = await callGeminiAPI(content, pageType, pageTitle, apiKey);
    return {
      success: true,
      summary: summary,
    };
  } catch (error) {
    console.error("Summarization failed:", error);
    throw new Error(`Summarization failed: ${error.message}`);
  }
}

async function callGeminiAPI(content, pageType, pageTitle, apiKey) {
  const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  // Create the summarization prompt based on content type
  const prompt = createSummarizationPrompt(content, pageType, pageTitle);

  const requestBody = {
    contents: [
      {
        parts: [
          {
            text: prompt,
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.3,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 1024,
    },
    safetySettings: [
      {
        category: "HARM_CATEGORY_HARASSMENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
      },
      {
        category: "HARM_CATEGORY_HATE_SPEECH",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
      },
      {
        category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
      },
      {
        category: "HARM_CATEGORY_DANGEROUS_CONTENT",
        threshold: "BLOCK_MEDIUM_AND_ABOVE",
      },
    ],
  };

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage =
        errorData.error?.message ||
        `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(errorMessage);
    }

    const data = await response.json();

    if (
      !data.candidates ||
      !data.candidates[0] ||
      !data.candidates[0].content
    ) {
      throw new Error("Invalid response format from Gemini API");
    }

    const summary = data.candidates[0].content.parts[0].text;

    if (!summary || !summary.trim()) {
      throw new Error("Empty summary received from Gemini API");
    }

    return summary.trim();
  } catch (error) {
    if (error.message.includes("API key")) {
      throw new Error("Invalid API key. Please check your Gemini API key.");
    } else if (error.message.includes("quota")) {
      throw new Error("API quota exceeded. Please try again later.");
    } else if (error.message.includes("Failed to fetch")) {
      throw new Error("Network error. Please check your internet connection.");
    } else {
      throw error;
    }
  }
}

function createSummarizationPrompt(content, pageType, pageTitle) {
  const basePrompt = `Please provide a comprehensive yet concise summary of the following ${pageType.toLowerCase()} content. 

Title/Subject: ${pageTitle}

Instructions:
- Create a well-structured summary with key points
- Include the most important information and main themes
- Use bullet points or paragraphs as appropriate
- Keep the summary informative but concise (aim for 150-300 words)
- Maintain objectivity and accuracy
- If it's a video transcript, focus on the main topics discussed
- If it's an email thread, summarize the conversation flow and key decisions
- If it's a webpage, highlight the main content and key takeaways

Content to summarize:
${content}

Summary:`;

  return basePrompt;
}

// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === "install") {
    console.log("AI Content Summarizer extension installed");
  } else if (details.reason === "update") {
    console.log("AI Content Summarizer extension updated");
  }
});

// Handle tab updates (optional: for future features)
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    // Extension is ready to work on this tab
    console.log("Tab loaded:", tab.url);
  }
});

// Error handler for unhandled promise rejections
self.addEventListener("unhandledrejection", (event) => {
  console.error("Unhandled promise rejection:", event.reason);
});
