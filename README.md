# AI Content Summarizer Chrome Extension

A powerful Chrome extension that summarizes webpage content, YouTube videos, and Gmail threads using Google's Gemini Flash 2.0 API.

## 🚀 Features

- **Smart Content Detection**: Automatically detects and extracts content from:
  - Regular webpages (main content extraction)
  - YouTube videos (with transcript when available)
  - Gmail email threads
- **AI-Powered Summaries**: Uses Gemini Flash 2.0 for intelligent summarization
- **User-Friendly Interface**: Clean, modern popup interface
- **Secure API Key Storage**: Stores your Gemini API key securely in Chrome storage

## 📋 Prerequisites

1. **Gemini API Key**: Get your free API key from [Google AI Studio](https://aistudio.google.com/app/apikey)
2. **Chrome Browser**: Extension requires Chrome with Manifest V3 support

## 🛠️ Installation

### Method 1: Load as Unpacked Extension (Development)

1. **Download/Clone** this extension to your local machine
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** (toggle in top-right corner)
4. **Click "Load unpacked"** and select the extension folder
5. **Pin the extension** to your toolbar for easy access

### Method 2: Package and Install

1. **Create Extension Package**:

   - Go to `chrome://extensions/`
   - Click "Pack extension"
   - Select the extension directory
   - This creates a `.crx` file

2. **Install the Package**:
   - Drag the `.crx` file to Chrome
   - Follow the installation prompts

## ⚙️ Setup

1. **Click the extension icon** in your Chrome toolbar
2. **Enter your Gemini API Key** in the input field
3. **Click "Save"** to store your API key securely
4. **You're ready to go!**

## 🎯 Usage

1. **Navigate to any webpage, YouTube video, or Gmail thread**
2. **Click the extension icon** to open the popup
3. **Click "Summarize This Page"**
4. **Wait for the AI to analyze and summarize the content**
5. **Read your personalized summary!**

## 🌐 Supported Websites

### ✅ Webpages

- Extracts main content from articles, blogs, news sites
- Filters out navigation, ads, and sidebar content
- Works with most standard websites

### ✅ YouTube Videos

- Attempts to extract video transcripts when available
- Falls back to video description and metadata
- Summarizes video content and key topics

### ✅ Gmail

- Extracts email thread conversations
- Summarizes email chains and key decisions
- Works with both inbox and individual email views

## 🔧 Technical Details

### Manifest V3 Compliance

- Uses service worker for background processing
- Implements proper permissions and host permissions
- Follows Chrome extension security best practices

### Content Extraction Methods

- **Webpages**: DOM parsing with main content detection
- **YouTube**: Transcript extraction + video metadata
- **Gmail**: Email thread parsing from DOM structure

### API Integration

- Uses Gemini 1.5 Flash model for optimal speed and quality
- Implements proper error handling and rate limiting
- Secure API key management

## 🛡️ Privacy & Security

- **Local Processing**: Content is only sent to Google's Gemini API for summarization
- **Secure Storage**: API keys are stored in Chrome's secure storage
- **No Data Collection**: Extension doesn't collect or store user data
- **Minimal Permissions**: Only requests necessary permissions

## 🔍 Troubleshooting

### Common Issues

**"Could not communicate with page"**

- Refresh the webpage and try again
- Extension may not work on Chrome internal pages

**"Invalid API key"**

- Verify your Gemini API key is correct
- Check that the API key has proper permissions

**"No content could be extracted"**

- Some pages may have complex structures
- Try on a different page type

**Extension not working on YouTube**

- Make sure the video has loaded completely
- Some videos may not have transcripts available

### Error Messages

- **Network errors**: Check internet connection
- **API quota exceeded**: Wait or upgrade your Gemini API plan
- **Content too long**: Extension automatically truncates very long content

## 📝 API Key Setup

1. **Visit [Google AI Studio](https://aistudio.google.com/app/apikey)**
2. **Sign in** with your Google account
3. **Click "Create API Key"**
4. **Copy the generated key**
5. **Paste it into the extension**

> **Note**: Keep your API key secure and don't share it publicly.

## 🎨 Customization

### Modifying Summarization Prompts

Edit the `createSummarizationPrompt()` function in `background.js` to customize how content is summarized.

### Changing Content Extraction

Modify extraction methods in `content.js` for different content types or websites.

### UI Styling

Update `popup.html` and its embedded CSS to change the extension's appearance.

## 🔄 Updates & Maintenance

- **Check for updates** regularly for new features and bug fixes
- **Regenerate API keys** periodically for security
- **Clear storage** if experiencing persistent issues

## 📊 Performance

- **Fast Processing**: Optimized for quick content extraction
- **Efficient API Usage**: Smart content truncation to minimize API costs
- **Lightweight**: Minimal impact on browser performance

## 🤝 Contributing

Feel free to submit issues, feature requests, or contribute improvements!

## 📄 License

This project is open source. Feel free to use and modify as needed.

---

**Happy Summarizing!** 🤖✨
