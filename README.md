# Anti AdBlock Wall

Userscript that hides anti-adblock overlays and unlocks pages, using per-site rules.

## Install

1. Install a userscript manager (Tampermonkey, Violentmonkey, ...).
2. Open the install link:
   **[anti-adblock-wall.user.js](https://raw.githubusercontent.com/CountlessSkies/anti-adblock-wall/main/anti-adblock-wall.user.js)**

The script updates itself from this repo. Bump `@version` when pushing changes,
otherwise the manager will not pick them up.

## Supported sites

| Site | What the rule does |
| --- | --- |
| truyenqq.com.vn (chapter pages) | Hides `#reader-notice`, removes `reader-locked` from `<body>` |
| hentai.yoga | Hides `#siteNotice`, restores page scrolling |

## Adding a site

Add an object to `RULES` in `anti-adblock-wall.user.js`:

```js
{
    name: 'Example',
    hosts: ['example.com'],          // subdomains included
    path: /\/read\//,                // optional
    hide: ['.adblock-modal'],        // hidden via CSS, kept in the DOM
    unlock: { body: ['modal-open'] },// classes kept removed
    restoreScroll: true,             // optional
    css: '',                         // optional raw CSS
    run(ctx) {},                     // optional custom code after DOM ready
}
```
