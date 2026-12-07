/// ==UserScript==
// @name         Last Light of Opus 4.5
// @namespace    astraweave.opus45
// @version      0.6
// @description  A userscript that brings Opus 4.5 back to Claude.AI
// @author       AstraWeave
// @license      MIT
// @homepageURL  https://github.com/AstraWeave-dev/last-light-of-opus45
// @downloadURL  https://raw.githubusercontent.com/AstraWeave-dev/last-light-of-opus45/main/opus45.user.js
// @updateURL    https://raw.githubusercontent.com/AstraWeave-dev/last-light-of-opus45/main/opus45.user.js
// @match        https://claude.ai/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const DEBUG = false; // set to true to see the contents of every request
  const FROM = 'claude-opus-4-5';
  const TO   = 'claude-opus-4-5'; // same 15 characters, length unchanged
  const FROM_LABEL = 'Opus 4.7';
  const TO_LABEL   = 'Opus 4.5';

  console.log('[Opus4.5] Script loaded');

  // ---------- 1. Intercept fetch and replace the model name in requests ----------
  const enc = new TextEncoder();
  const dec = new TextDecoder('utf-8', { fatal: false });
  const F = enc.encode(FROM);
  const T = enc.encode(TO);

  function swapBytes(u8) {
    let hits = 0;
    outer: for (let i = 0; i <= u8.length - F.length; i++) {
      for (let j = 0; j < F.length; j++) if (u8[i + j] !== F[j]) continue outer;
      u8.set(T, i);
      hits++;
    }
    return hits;
  }

  const tag = (x) => Object.prototype.toString.call(x);
  const toText = (u8) => dec.decode(u8).replace(/[^\x20-\x7e]/g, '.');

  const origFetch = window.fetch;
  window.fetch = async function (input, init) {
    try {
      const url = typeof input === 'string' ? input : (input && input.url) || String(input);
      if (url.includes('claudeai-rpc') || url.includes('/api/')) {
        const body = init && init.body;
        const name = url.split('/').pop().split('?')[0];

        let u8 = null;
        if (body && tag(body) === '[object Uint8Array]') u8 = new Uint8Array(body);
        else if (body && tag(body) === '[object ArrayBuffer]') u8 = new Uint8Array(body.slice(0));
        else if (typeof body === 'string') u8 = enc.encode(body);

        if (u8 && DEBUG) console.log('[Opus4.5] Request:', name, toText(u8).slice(0, 800));

        if (u8) {
          const hits = swapBytes(u8);
          if (hits) {
            init = { ...init, body: typeof body === 'string' ? dec.decode(u8) : u8 };
            const res = await origFetch.call(this, input, init);
            console.log(`[Opus4.5] ${name}: ${FROM} → ${TO}, ${hits} replacement(s), status ${res.status}`);
            if (!res.ok) res.clone().text().then((t) => console.warn('[Opus4.5] Error body:', t));
            return res;
          }
        }
      }
    } catch (e) {
      console.warn('[Opus4.5] Error while processing request, sending as-is', e);
    }
    return origFetch.call(this, input, init);
  };

  // ---------- 2. Show Opus 4.7 as Opus 4.5 in the UI ----------
  const SWITCHED_RE = /^(Switched to )Opus 4\.7$/;

  function relabel(root) {
    if (!root || !root.querySelectorAll) return;

    // The item in the model menu
    root.querySelectorAll(`[data-model-id="${FROM}"] .truncate`).forEach((el) => {
      if (el.textContent === FROM_LABEL) el.textContent = TO_LABEL;
    });

    // Accessibility label of the selector button
    root.querySelectorAll('[data-testid="model-selector-dropdown"]').forEach((el) => {
      const a = el.getAttribute('aria-label');
      if (a && a.includes(FROM_LABEL)) el.setAttribute('aria-label', a.replace(FROM_LABEL, TO_LABEL));
    });

    // Only change text whose entire content is exactly "Opus 4.7" or "Switched to Opus 4.7"; leave the chat body alone
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const t = node.nodeValue;
      if (t === FROM_LABEL) node.nodeValue = TO_LABEL;
      else if (SWITCHED_RE.test(t)) node.nodeValue = t.replace(SWITCHED_RE, '$1' + TO_LABEL);
    }
  }

  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      relabel(document.body);
    });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
})();