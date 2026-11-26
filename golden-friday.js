/* ==========================================================================
   THE GOLDEN FRIDAY EXPERIENCE — campaign pop-up + announcement bar
   Load in <head> (no defer) together with golden-friday.css.

   • Runs only between START and END below. After Nov 30, 2026 at 11:59 PM
     Eastern it does nothing at all, so the site returns to normal by itself.
   • Pop-up shows once per browsing session (sessionStorage). The bar stays
     so visitors can return to the offers after closing the pop-up.
   • No email required. The site's welcome pop-up waits until this one closes.
   ========================================================================== */
(function () {
  'use strict';

  var START = Date.parse('2026-11-25T05:00:00Z');  // Nov 25, 12:00 AM Eastern
  var END   = Date.parse('2026-12-01T04:59:59Z');  // Nov 30, 11:59:59 PM Eastern
  var SHOP_URL = 'https://shopdivineintentions33.myshopify.com/collections/golden-friday';
  var SEEN_KEY = 'gfPopupSeen2026';

  var now = Date.now();
  if (!(now >= START && now <= END)) return;

  // Pages where the pop-up should never appear (intake/booking forms, event pay page).
  if (document.documentElement.hasAttribute('data-gf-no-popup')) var noPopup = true;

  function seen() {
    try { return sessionStorage.getItem(SEEN_KEY) === '1'; } catch (e) { return false; }
  }
  function markSeen() {
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch (e) { /* private mode: ignore */ }
  }

  var showPopup = !noPopup && !seen();
  // Hide the regular welcome pop-up before first paint while ours is pending.
  if (showPopup) document.documentElement.classList.add('gf-active');

  function img(base) {
    return '<picture>' +
      '<source type="image/webp" srcset="' + base + '-800.webp 800w, ' + base + '-1199.webp 1199w" sizes="(max-width: 600px) 100vw, 560px">' +
      '<img class="gf-flyer" src="' + base + '-1199.jpg" srcset="' + base + '-800.jpg 800w, ' + base + '-1199.jpg 1199w" sizes="(max-width: 600px) 100vw, 560px" width="1199" height="1312" ' +
      'alt="The Golden Friday Experience by Madame Divine, November 25 to 30. Four exclusive offerings: The Divine Gift of Clarity, $114.63 — purchase a 60-minute private reading and receive a 15-minute Reading Gift Certificate. Adorned with Intention — buy 2 waist beads, get 1 free; the lowest-priced strand is complimentary. The Sacred Reset, $103.30 — purchase the Sacred Balance Duo of Sweet and Sour spiritual baths and receive a complimentary Divine Anointing Oil. The Golden Harvest Blessing, $107.88 — purchase the Golden Harvest Box and receive a complimentary 15-minute Abundance and Alignment Reading, a $35 value.">' +
      '</picture>';
  }

  function buildBar() {
    if (document.querySelector('.gf-bar')) return;
    var a = document.createElement('a');
    a.className = 'gf-bar';
    a.href = SHOP_URL;
    a.innerHTML = 'The Golden Friday Experience<span class="gf-sep gf-hide-sm" aria-hidden="true">|</span>' +
      '<span class="gf-hide-sm">Four Exclusive Offerings</span><span class="gf-sep" aria-hidden="true">|</span>' +
      '<span class="gf-cta">Shop Now</span>';
    a.setAttribute('aria-label', 'The Golden Friday Experience: four exclusive offerings, November 25 to 30. Shop now.');
    document.body.insertBefore(a, document.body.firstChild);
  }

  function buildPopup() {
    var base = (document.documentElement.getAttribute('data-gf-root') || '') + 'images/golden-friday/golden-friday-flyer-v2';
    var lastFocus = document.activeElement;

    var overlay = document.createElement('div');
    overlay.className = 'gf-overlay';
    overlay.innerHTML =
      '<div class="gf-dialog" role="dialog" aria-modal="true" aria-labelledby="gfTitle" tabindex="-1">' +
        '<h2 id="gfTitle" class="gf-sr">The Golden Friday Experience</h2>' +
        '<button type="button" class="gf-close" aria-label="Close the Golden Friday promotion">&#x2715;</button>' +
        '<a class="gf-flyer-link" href="' + SHOP_URL + '">' + img(base) + '</a>' +
        '<div class="gf-actions">' +
          '<a class="gf-shop" href="' + SHOP_URL + '">SHOP THE GOLDEN FRIDAY EXPERIENCE</a><br>' +
          '<button type="button" class="gf-continue">Continue browsing</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    document.documentElement.classList.add('gf-lock');

    var dialog = overlay.querySelector('.gf-dialog');
    var closeBtn = overlay.querySelector('.gf-close');

    function close() {
      markSeen();
      overlay.parentNode && overlay.parentNode.removeChild(overlay);
      document.documentElement.classList.remove('gf-lock', 'gf-active');
      document.removeEventListener('keydown', onKey, true);
      if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    }
    function focusables() {
      return Array.prototype.slice.call(dialog.querySelectorAll('a[href], button'));
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(); return; }
      if (e.key === 'Tab') {
        var f = focusables(), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }

    closeBtn.addEventListener('click', close);
    overlay.querySelector('.gf-continue').addEventListener('click', close);
    // Following a shop link counts as seeing the promotion.
    Array.prototype.forEach.call(overlay.querySelectorAll('a[href]'), function (a) { a.addEventListener('click', markSeen); });
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey, true);
    closeBtn.focus();
  }

  function init() {
    buildBar();
    if (showPopup) buildPopup();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
