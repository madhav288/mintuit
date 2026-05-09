## Credit Karma Chrome Extension (Starter)

This is a minimal Chrome extension scaffold that **only runs on `creditkarma.com` pages**.  
It currently highlights the page `<header>` element with a green outline and logs to the DevTools console when it runs.

### Load the extension in Chrome

1. **Build assets (optional)**  
   - Right now everything is plain JS/CSS, so there is no build step required.

2. **Open Chrome’s Extensions page**
   - Navigate to `chrome://extensions/` in the address bar.
   - Enable **Developer mode** (toggle in the top-right).

3. **Load the unpacked extension**
   - Click **“Load unpacked”**.
   - Select the folder: `/Users/madhav/code/mintuit`.

4. **Verify it runs on Credit Karma**
   - Open `https://www.creditkarma.com/` in a new tab.
   - Open DevTools → Console and search for logs containing `CreditKarmaHelper`.
   - You should see the header element outlined in green on supported pages.

### Where to customize behavior

- **Content script logic**: `src/content.js`  
  Add your own DOM manipulation, UI overlays, or data extraction here.

- **Styles**: `src/styles.css`  
  Add or change CSS rules for the elements you want to tweak on `creditkarma.com`.

If you tell me what functionality you want (e.g., highlighting certain numbers, injecting a dashboard, hiding sections), I can implement it in `src/content.js` and `src/styles.css`.


