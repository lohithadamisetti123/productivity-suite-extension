# Productivity Suite – Chrome Extension (Manifest V3)

Productivity Suite is a production-ready Chrome extension built using Manifest V3, React, TypeScript, and Webpack.  
It is designed to improve everyday browsing productivity by combining tab session management, note-taking, a website blocker, a custom new tab dashboard, context menu integration, and keyboard shortcuts into a single extension.

This project was implemented as part of the **“Build a Production-Ready Chrome Extension Productivity Suite with Manifest V3”** task on the Partnr Global Placement Program.  
The code and project structure are designed to be testable and to satisfy all core functional requirements specified in the task instructions.

---

## Features

### 1. Tab Session Management

- Save all tabs in the current window as a named session.
- Restore a saved session in a new browser window with all its tabs reopened.
- Sessions are stored in `chrome.storage.local` to provide higher storage limits and persistent state on the same machine.
- The popup shows a clear list of all saved sessions, each with a **Restore** button.
- A keyboard shortcut (`Ctrl+Shift+S` by default) quickly saves the current window as a new “Quick session” without opening the popup.

### 2. Persistent Note-Taking

- A simple markdown-style notes area is available directly in the popup.
- Notes are stored in `chrome.storage.local` under the `notes` key.
- Notes are loaded automatically every time the popup opens.
- Notes persist across browser restarts until you edit and save them again.
- The context menu integration can append page titles and URLs to the notes for quick bookmarking.

### 3. Website Blocker with Synced Blocklist

- A dedicated options page lets you add hostnames (e.g., `facebook.com`) to a blocklist.
- The blocklist is stored in `chrome.storage.sync` to keep settings synchronized across devices using the same Google account.
- The background service worker listens to tab updates (`chrome.tabs.onUpdated`) and checks whether the destination hostname is blocked.
- When a blocked site is detected, the extension redirects to a local `blocked.html` page that displays a clear “Page Blocked” message with a `data-testid` attribute used for automated tests.
- This allows you to enforce focused browsing by preventing access to distracting websites.

### 4. Custom New Tab Dashboard

- The extension overrides the default Chrome new tab page using `chrome_url_overrides`.
- The new tab page (`newtab.html` + React UI) displays:
  - A notes widget showing the latest saved notes.
  - A sessions widget listing all saved tab sessions with basic metadata (such as session name and number of tabs).
- This turns every new tab into a quick overview of your current work context and saved browsing states.

### 5. Data Export

- From the options page, you can export all extension data as a single JSON file.
- The exported file is named `productivity_suite_export.json`.
- The JSON schema includes three top-level keys:
  - `sessions` – object mapping session names to arrays of URLs.
  - `notes` – string with the current notes content.
  - `blockedSites` – array of strings containing blocked hostnames.
- Exporting is implemented in the background service worker using `chrome.storage.local`, `chrome.storage.sync`, and `chrome.downloads.download` with a `data:` URL.

### 6. Context Menu Integration

- When you right-click on any page, you will see a custom context menu item:
  - **“Add page to notes”**
- Clicking this item appends the current page’s title and URL to the saved notes.
- This feature is implemented via the `chrome.contextMenus` API and runs fully in the background service worker.

### 7. Keyboard Shortcuts

- Two commands are declared in `manifest.json`:
  - `_execute_action` – opens the popup (default: `Ctrl+Shift+P` / `Command+Shift+P`).
  - `save-session` – saves the current window’s tabs as a session (default: `Ctrl+Shift+S`).
- Shortcuts can be customized by the user via `chrome://extensions/shortcuts`.

---

## Technologies Used

- **Manifest V3** – latest Chrome extension platform with service worker background.
- **React** – UI library for popup, options page, and new tab page.
- **TypeScript** – type safety for React components and extension logic (compiled with `ts-loader`).
- **Webpack** – module bundler used to build React entrypoints into `dist/`.
- **HTML & CSS** – basic layout and styling of UIs and the blocked page.
- **Chrome APIs**:
  - `chrome.storage.local`
  - `chrome.storage.sync`
  - `chrome.tabs`
  - `chrome.windows`
  - `chrome.scripting` (in scope for content script injection if required)
  - `chrome.contextMenus`
  - `chrome.commands`
  - `chrome.downloads`

---

## Project Structure

At the repository root:

- `manifest.json` – Manifest V3 configuration file for the extension.
- `background.js` – Service worker script handling:
  - tab session logic,
  - website blocking,
  - export data,
  - context menu integration,
  - keyboard command listeners,
  - message passing with UI components.
- `popup.html` – HTML template for the popup UI.
- `options.html` – HTML template for the options page.
- `newtab.html` – HTML template for the overridden new tab page.
- `blocked.html` – HTML file shown when access to a blocked site is prevented.
- `webpack.config.js` – Webpack configuration.
- `package.json` – npm dependencies and build scripts.
- `.env.example` – sample environment variable file for future configuration.
- `README.md` – this documentation.

Source directory:

- `src/popup.tsx` – React code for the popup interface.
- `src/options.tsx` – React code for the options/settings page.
- `src/newtab.tsx` – React code for the new tab page dashboard.
- `src/styles.css` – shared styling used by all React-based pages.
- `global.d.ts` – TypeScript declaration for importing CSS modules.

Build output:

- `dist/` – compiled and bundled files used when loading the extension in Chrome.

---

## Installation and Setup

### Prerequisites

- Node.js and npm installed on your system.
- Google Chrome browser (or any Chromium-based browser with extension support).
- Basic familiarity with using a terminal (e.g., Git Bash on Windows).

### Steps

1. **Clone or create the project**

   ```bash
   git clone <repo-url> productivity-suite-extension
   cd productivity-suite-extension
   ```

   Or create the folder manually and initialize Git.

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Build the extension**

   ```bash
   npm run build
   ```

4. **Copy root extension files into `dist`**

   After building, copy the manifest and background-related files:

   ```bash
   cp manifest.json dist/
   cp background.js dist/
   cp blocked.html dist/
   ```

5. **Load the extension in Chrome**

   - Open `chrome://extensions` in Chrome.
   - Enable **Developer mode** in the top-right corner.
   - Click **Load unpacked**.
   - Select the `dist/` directory inside your project.
   - You should now see **Productivity Suite** listed among your extensions.

---

## Usage Guide

### Popup

1. Click the extension icon to open the popup.
2. Use **Save Current Window as Session** to save all tabs in the current Chrome window.
3. Provide a session name when prompted.
4. In the list of sessions, click **Restore** to open all tabs from that session in a new window.
5. Type your notes in the textarea and click **Save Notes** to persist them.
6. Click **Open Options** to navigate to the options page.

### Options Page

1. On the options page, use the **block hostname** input to add a new site to your blocklist.
2. Click **Add to Blocklist** to store the hostname in `chrome.storage.sync`.
3. Your current blocked sites are listed below.
4. Click **Export Data** to download `productivity_suite_export.json` containing:
   - all sessions,
   - notes,
   - blocked sites.

### New Tab Page

1. Open a new tab in Chrome.
2. The default new tab page will be replaced with the Productivity Suite dashboard.
3. The notes widget displays the current notes.
4. The sessions widget lists all saved sessions.

### Website Blocking

1. Add a hostname like `example.com` or `facebook.com` to your blocklist via the options page.
2. Navigate to that domain in a normal tab.
3. The extension will intercept the navigation and redirect you to the local `blocked.html` page.
4. The blocked page clearly indicates that the site is on your blocklist.

### Context Menu

1. Right-click on any webpage.
2. Click **“Add page to notes”** from the context menu.
3. The page’s title and URL are appended to your notes in `chrome.storage.local`.
4. Open the popup to see the updated notes.

### Keyboard Shortcuts

- Press `Ctrl+Shift+P` (or `Command+Shift+P` on macOS) to open the popup using the `_execute_action` command.
- Press `Ctrl+Shift+S` to invoke the `save-session` command, which saves the current window’s tabs as a new session with a timestamped name.

You can customize these shortcuts at `chrome://extensions/shortcuts`.

---

## Development Notes

- The project uses a React + TypeScript setup compiled by Webpack.
- `tsconfig.json` is configured for modern ECMAScript targets and DOM types, with support for Chrome-specific types via `@types/chrome`.
- The Manifest V3 service worker design means:
  - `background.js` must be stateless between events.
  - All long-running tasks should be event-driven and asynchronous.
- `chrome.runtime.onMessage` is used for communication between:
  - popup ↔ background,
  - options ↔ background,
  - newtab ↔ background.

---

## Testing and Verification

The extension is structured to satisfy the automated tests in the Partnr task:

- Manifest fields and permissions are correctly declared.
- Required `data-testid` attributes are present on all UI elements specified in the requirements.
- Storage usage follows:
  - `chrome.storage.local` for sessions and notes.
  - `chrome.storage.sync` for the blocklist.
- New tab override and blocked page behavior match the expected URLs and DOM structure.
- Exported JSON file name and schema match the task specification.

You can manually verify behavior using Chrome DevTools, `chrome://extensions`, and the extension’s own UI.

---

## License

This project is provided as part of an educational task.  
You may reuse the structure, patterns, and code examples for learning purposes or as a starting point for your own Manifest V3 extensions.