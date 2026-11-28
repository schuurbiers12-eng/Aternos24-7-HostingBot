CHESS ASSISTANT PWA — UPDATE

This update retains the existing Chess Assistant web interface and keeps its existing game modes, move rating system, profile, ELO, themes, Stockfish analysis, coach content, achievements and PWA setup.

Changes in this update:
- Filled white and black vector chess-piece artwork, drawn in SVG rather than platform-dependent Unicode symbols.
- Coach-stage setup checks that the target move is legal in the lesson position; lesson progression and wrong-move reset are hardened.
- Rook now has a beak/talking animation while coach dialogue types.
- GPT is shown as a cartoon villain and has a mouth/talking animation while dialogue types.
- Bot mode has 1,600 distinct generated names; bot names are not repeated until all 1,600 have been used on that device.
- In Bot mode, an offer draw is always accepted (100%) and ends the match as a draw.
- In GPT mode, an offer draw is always declined (0%); GPT replies with one of several playful villain taunts, including “Are you scared?”.
- In Coach mode, the same control pauses/resumes the lesson, since there is no opposing player to accept a chess draw.
- Cache version is bumped so GitHub Pages clients can load this update after deployment.

PUBLISHING:
Upload every file from this folder to the root of your GitHub Pages repository and commit directly to main. Replace the existing files when GitHub asks. The page layout itself has not been redesigned.

NOTES:
- This is still a browser/PWA port, not a native iOS app or a Python/Tkinter runtime.
- Stockfish/chess.js dependencies load from jsDelivr; internet is required to load them.
- Local profile and achievement data are stored on each device separately.
- Syntax is checked before packaging; test the live game in Safari/Chrome after publishing.
