// Content script for extracting content from different types of pages

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractContent") {
    extractContent()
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

async function extractContent() {
  try {
    const url = window.location.href;
    const hostname = window.location.hostname;

    // Detect page type and extract content accordingly
    if (hostname.includes("youtube.com")) {
      return await extractYouTubeContent();
    } else if (
      hostname.includes("gmail.com") ||
      hostname.includes("mail.google.com")
    ) {
      return await extractGmailContent();
    } else {
      return await extractWebpageContent();
    }
  } catch (error) {
    return {
      success: false,
      error: `Content extraction failed: ${error.message}`,
    };
  }
}

async function extractYouTubeContent() {
  try {
    let content = "";
    let pageType = "YouTube Video";

    // Get video title
    const titleElement =
      document.querySelector("h1.ytd-video-primary-info-renderer") ||
      document.querySelector("h1.title") ||
      document.querySelector("#title h1");
    const title = titleElement
      ? titleElement.textContent.trim()
      : "YouTube Video";

    // Try to get video description
    const descriptionElement =
      document.querySelector("#description-text") ||
      document.querySelector("#description") ||
      document.querySelector(".content-description");

    if (descriptionElement) {
      content += `Description: ${descriptionElement.textContent.trim()}\n\n`;
    }

    // Try to extract transcript/captions
    let transcript = await extractYouTubeTranscript();

    if (transcript) {
      content += `Transcript: ${transcript}`;
      pageType = "YouTube Video (with transcript)";
    } else {
      // Fallback: extract visible text from the page
      const videoInfo = extractVideoInfo();
      content += videoInfo;
      if (!content.trim()) {
        content = document.body.innerText.slice(0, 8000); // Limit content
      }
    }

    if (!content.trim()) {
      throw new Error("No content could be extracted from this YouTube video");
    }

    return {
      success: true,
      content: content.trim(),
      pageType: pageType,
      pageTitle: title,
    };
  } catch (error) {
    throw new Error(`YouTube extraction failed: ${error.message}`);
  }
}

async function extractYouTubeTranscript() {
  try {
    // Look for transcript button and click it
    const transcriptButtons =
      document.querySelectorAll('[aria-label*="transcript"]') ||
      document.querySelectorAll('button[aria-label*="Show transcript"]');

    if (transcriptButtons.length > 0) {
      // Click the first transcript button
      transcriptButtons[0].click();

      // Wait a bit for transcript to load
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Extract transcript text
      const transcriptElements =
        document.querySelectorAll('[data-purpose="transcript-segment"]') ||
        document.querySelectorAll(".segment-text") ||
        document.querySelectorAll("#transcript-text");

      if (transcriptElements.length > 0) {
        let transcript = "";
        transcriptElements.forEach((element) => {
          transcript += element.textContent.trim() + " ";
        });
        return transcript.trim();
      }
    }

    // Alternative: look for existing transcript in the DOM
    const existingTranscript =
      document.querySelector("#transcript") ||
      document.querySelector(".transcript-text") ||
      document.querySelector('[role="log"]');

    if (existingTranscript) {
      return existingTranscript.textContent.trim();
    }

    return null;
  } catch (error) {
    console.log("Transcript extraction failed:", error);
    return null;
  }
}

function extractVideoInfo() {
  let info = "";

  // Get video metadata
  const metadata =
    document.querySelector("#info-contents") ||
    document.querySelector("#meta-contents") ||
    document.querySelector(".video-info");

  if (metadata) {
    info += metadata.textContent.trim() + "\n\n";
  }

  // Get comments (first few)
  const comments = document.querySelectorAll("#content-text");
  if (comments.length > 0) {
    info += "Top Comments:\n";
    for (let i = 0; i < Math.min(3, comments.length); i++) {
      info += `- ${comments[i].textContent.trim()}\n`;
    }
  }

  return info;
}

async function extractGmailContent() {
  try {
    let content = "";
    let pageType = "Gmail Thread";

    // Wait for Gmail to load
    await waitForElement(".h7", 5000);

    // Extract email subject
    const subjectElement =
      document.querySelector(".hP") ||
      document.querySelector("[data-thread-perm-id] h2") ||
      document.querySelector(".bog");
    const subject = subjectElement
      ? subjectElement.textContent.trim()
      : "Gmail Thread";

    // Extract email messages in the thread
    const emailElements =
      document.querySelectorAll(".ii.gt") || // Message bodies
      document.querySelectorAll("[data-message-id]") ||
      document.querySelectorAll(".adn.ads"); // Alternative selector

    if (emailElements.length > 0) {
      content += `Subject: ${subject}\n\n`;

      emailElements.forEach((email, index) => {
        const emailText = email.textContent.trim();
        if (emailText) {
          content += `Message ${index + 1}:\n${emailText}\n\n`;
        }
      });
    } else {
      // Fallback: extract all visible text
      const contentElement =
        document.querySelector(".h7") ||
        document.querySelector('[role="main"]') ||
        document.querySelector("#\\:2"); // Gmail's main content area

      if (contentElement) {
        content = contentElement.textContent.trim();
      } else {
        content = document.body.innerText;
      }
    }

    if (!content.trim()) {
      throw new Error("No email content could be extracted");
    }

    return {
      success: true,
      content: content.trim().slice(0, 10000), // Limit content
      pageType: pageType,
      pageTitle: subject,
    };
  } catch (error) {
    throw new Error(`Gmail extraction failed: ${error.message}`);
  }
}

async function extractWebpageContent() {
  try {
    let content = "";
    let pageType = "Webpage";

    // Try to extract main content first
    const mainContent =
      document.querySelector("main") ||
      document.querySelector("article") ||
      document.querySelector('[role="main"]') ||
      document.querySelector(".content") ||
      document.querySelector("#content");

    if (mainContent) {
      content = mainContent.innerText.trim();
      pageType = "Webpage (main content)";
    } else {
      // Remove script and style elements
      const elementsToRemove = document.querySelectorAll(
        "script, style, nav, header, footer, .sidebar, .menu"
      );
      const tempDoc = document.cloneNode(true);
      elementsToRemove.forEach((el) => {
        const tempEl = tempDoc.querySelector(el.tagName.toLowerCase());
        if (tempEl) tempEl.remove();
      });

      content = document.body.innerText.trim();
    }

    // Limit content length
    if (content.length > 15000) {
      content = content.slice(0, 15000) + "...";
    }

    if (!content.trim()) {
      throw new Error("No readable content found on this webpage");
    }

    return {
      success: true,
      content: content,
      pageType: pageType,
      pageTitle: document.title,
    };
  } catch (error) {
    throw new Error(`Webpage extraction failed: ${error.message}`);
  }
}

// Utility function to wait for element
function waitForElement(selector, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const element = document.querySelector(selector);
    if (element) {
      resolve(element);
      return;
    }

    const observer = new MutationObserver((mutations, obs) => {
      const element = document.querySelector(selector);
      if (element) {
        obs.disconnect();
        resolve(element);
      }
    });

    observer.observe(document, {
      childList: true,
      subtree: true,
    });

    setTimeout(() => {
      observer.disconnect();
      reject(new Error(`Element ${selector} not found within ${timeout}ms`));
    }, timeout);
  });
}

// Auto-extract content when page loads (for testing)
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    console.log("AI Summarizer: Content script loaded");
  });
} else {
  console.log("AI Summarizer: Content script loaded");
}
