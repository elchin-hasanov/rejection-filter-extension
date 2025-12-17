# Rejection Filter Extension

A minimal browser extension (Chrome-compatible) that filters or highlights content based on specified criteria.

## Project Structure

- `manifest.json` — Extension manifest and permissions
- `content.js` — Content script injected into target pages
- `styles.css` — Optional styles used by the content script

## Development

1. Edit `content.js` and `styles.css` to implement your filtering logic and UI.
2. Update `manifest.json` with the appropriate matches and permissions.

## Load in Chrome

1. Build is not required for this simple extension.
2. Open `chrome://extensions` in Chrome.
3. Turn on Developer mode.
4. Click "Load unpacked" and select the folder `rejection-filter-extension`.

## Publishing

To publish to the Chrome Web Store, follow Google's documentation for packaging and uploading. Ensure you:
- Increment `version` in `manifest.json` for each release.
- Provide icons and a clear description.

## License

MIT
