# Last Light of Opus 4.5

A userscript that brings Opus 4.5 back to Claude.AI.

Last tested: 2026-12-07

## Why This Exists

Many people found Opus 4.5's natural style hard to forget. After the model was retired, a lot of us, myself included, missed the way it wrote, so I made this script.

If anything in this script is inappropriate, Anthropic may contact me at any time to have it removed.

This script is for personal research only. Please do not use it for any purpose that violates the rules.

## Features

- Replaces the Opus 4.7 entry in the model menu with Opus 4.5, and switches actual requests to Opus 4.5 as well
- Shows **Opus 4.5** in the model selector and the "Switched to …" notice
- Automatically replaces the model ID with Opus 4.5 in outgoing requests

## Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Click **[Install opus45.user.js](https://raw.githubusercontent.com/AstraWeave-dev/last-light-of-opus45/main/opus45.user.js)** and follow the prompt. You can also create a new script and paste the code in manually.
3. Refresh claude.ai and select Opus 4.5 from the model menu.

The script checks for updates automatically through your userscript manager.

## Debugging

Set `DEBUG` to `true` at the top of the script to see the contents of each request in the console.

All logs from the script are prefixed with `[Opus4.5]`. On a successful swap, the log shows the number of replacements and the response status.

## License

[MIT](LICENSE)
