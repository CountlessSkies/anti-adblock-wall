// ==UserScript==
// @name         Anti AdBlock Wall
// @namespace    anti-adblock-wall
// @version      1.1.0
// @description  Hides anti-adblock overlays and unlocks pages, using per-site rules.
// @match        *://*/*
// @run-at       document-start
// @noframes
// @grant        GM_addStyle
// @homepageURL  https://github.com/CountlessSkies/anti-adblock-wall
// @updateURL    https://raw.githubusercontent.com/CountlessSkies/anti-adblock-wall/main/anti-adblock-wall.user.js
// @downloadURL  https://raw.githubusercontent.com/CountlessSkies/anti-adblock-wall/main/anti-adblock-wall.user.js
// ==/UserScript==

(() => {
    'use strict';

    /*
     * Each rule:
     *   name        Label shown in logs.
     *   hosts       Hostnames the rule applies to (subdomains included).
     *   path        Optional RegExp tested against location.pathname.
     *   hide        CSS selectors to hide. Elements stay in the DOM so the
     *               page's own scripts can still find them.
     *   unlock      { [selector]: [classes] } — classes removed whenever the
     *               page adds them back (e.g. { body: ['reader-locked'] }).
     *   restoreScroll  Force overflow back on <html>/<body>.
     *   css         Extra raw CSS.
     *   run(ctx)    Optional custom code, called once the DOM is ready.
     */
    const RULES = [
        {
            name: 'TruyenQQ',
            hosts: ['truyenqq.com.vn'],
            path: /\/chapter-/,
            hide: ['#reader-notice.reader-notice'],
            unlock: { body: ['reader-locked'] },
        },
        {
            // Bait-element check injects #siteNotice (window.SITE_NOTICE_HTML)
            // and locks scrolling via body inline style; timers re-check it.
            name: 'Hentai.yoga',
            hosts: ['hentai.yoga'],
            hide: ['#siteNotice'],
            css: 'body { overflow: auto !important; }',
        },

        // Add new sites here, e.g.:
        // {
        //     name: 'Example',
        //     hosts: ['example.com'],
        //     hide: ['.adblock-modal', '.adblock-backdrop'],
        //     unlock: { html: ['no-scroll'], body: ['modal-open'] },
        //     restoreScroll: true,
        // },
    ];

    const LOG_PREFIX = '[AntiAdBlockWall]';

    // ---------- helpers ----------

    function hostMatches(hosts) {
        const host = location.hostname;
        return hosts.some((h) => host === h || host.endsWith('.' + h));
    }

    function ruleMatches(rule) {
        if (!hostMatches(rule.hosts)) return false;
        if (rule.path && !rule.path.test(location.pathname)) return false;
        return true;
    }

    function addStyle(css) {
        if (!css) return;
        if (typeof GM_addStyle === 'function') {
            GM_addStyle(css);
            return;
        }
        const style = document.createElement('style');
        style.textContent = css;
        (document.head || document.documentElement).appendChild(style);
    }

    function buildCss(rule) {
        const parts = [];
        if (rule.hide?.length) {
            parts.push(`${rule.hide.join(',\n')} { display: none !important; }`);
        }
        if (rule.restoreScroll) {
            parts.push('html, body { overflow: auto !important; position: static !important; }');
        }
        if (rule.css) parts.push(rule.css);
        return parts.join('\n');
    }

    function whenReady(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn, { once: true });
        } else {
            fn();
        }
    }

    // Strip the given classes now and every time the page re-adds them.
    function keepClassesOff(el, classes) {
        const strip = () => {
            for (const cls of classes) {
                if (el.classList.contains(cls)) el.classList.remove(cls);
            }
        };
        new MutationObserver(strip).observe(el, {
            attributes: true,
            attributeFilter: ['class'],
        });
        strip();
    }

    function applyUnlock(unlock) {
        for (const [selector, classes] of Object.entries(unlock)) {
            const el = selector === 'html'
                ? document.documentElement
                : document.querySelector(selector);
            if (el) keepClassesOff(el, classes);
        }
    }

    // ---------- main ----------

    const active = RULES.filter(ruleMatches);
    if (!active.length) return;

    for (const rule of active) {
        // CSS goes in at document-start so the overlay never flashes.
        addStyle(buildCss(rule));

        whenReady(() => {
            try {
                if (rule.unlock) applyUnlock(rule.unlock);
                if (typeof rule.run === 'function') {
                    rule.run({ addStyle, keepClassesOff, log });
                }
                log(`rule "${rule.name}" applied`);
            } catch (err) {
                console.error(LOG_PREFIX, `rule "${rule.name}" failed`, err);
            }
        });
    }

    function log(...args) {
        console.debug(LOG_PREFIX, ...args);
    }
})();
