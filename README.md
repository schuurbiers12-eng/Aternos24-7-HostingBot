# Chess Assistant — GitHub Pages / PWA

This folder is the browser-based responsive port of the Tkinter Chess Assistant. The original Python/Tkinter file cannot run directly on GitHub Pages or iOS, so the interface and game flow have been recreated in HTML, CSS and JavaScript.

## Files to upload
Upload the contents of this folder directly into the **root** of your GitHub repository:

- `index.html`
- `style.css`
- `app.js`
- `manifest.json`
- `sw.js`
- `icon.svg`
- `README.md`

Do not upload only the ZIP. Put `index.html` directly in the repository root.

## Publish with GitHub Pages
1. Open the repository and choose **Add file → Upload files**.
2. Upload all files from this folder, then **Commit changes** to the `main` branch.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, `main`, and `/(root)`.
5. Save and open the `https://USERNAME.github.io/REPOSITORY/` link when Pages reports the site is live.

## Install on iPhone
1. Open the published HTTPS website in Safari.
2. Tap **Share**.
3. Choose **Add to Home Screen**.
4. Tap **Add**.

## Mobile layout
The desktop layout keeps the original three-column desk composition: modes/settings on the left, board in the centre, and analysis/character/status on the right. On smaller screens the same panels reflow into a compact mode strip, centred board and stacked cards. The board and controls scale to the available screen width.

## Current browser-port scope
Included: legal chess moves (via chess.js), castling, en passant, promotion choices, click/tap and drag moves, board themes, profile, move list, local progress/achievements, difficulty-based local bot, GPT/Queen dialogue panels, and 20 coach positions.

Not a byte-for-byte conversion: the original Tkinter Canvas artwork, native Stockfish executable integration, exact move-evaluation pipeline, voice/audio synthesis, and live online matchmaking require separate browser or server implementations. The browser bot uses a lightweight local search so it can work on phones. The chess rules library is loaded from jsDelivr the first time the app opens, so an internet connection is required for the initial launch.
