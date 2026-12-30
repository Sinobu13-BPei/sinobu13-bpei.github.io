/* Care taxi subsidy report — dependency-free page interactions. */
(() => {
  'use strict';

  function init() {
    const byId = (id) => document.getElementById(id);
    const compact = (value) => String(value || '').replace(/\s+/gu, ' ').trim();
    const normalize = (value) => compact(String(value || '').normalize('NFKC'))
      .toLocaleLowerCase('ja-JP');
    const termsFor = (value) => normalize(value).split(' ').filter(Boolean);
    const focusWithoutScroll = (element) => {
      if (!element || typeof element.focus !== 'function') return;
      try { element.focus({ preventScroll: true }); }
      catch (_) { element.focus(); }
    };
    const eventElement = (event) => event.target instanceof Element
      ? event.target : event.target && event.target.parentElement;
    const reducedMotion = () => typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const globalSearch = byId('globalSearch');
    const searchResults = byId('searchResults');
    const searchStatus = byId('searchStatus');
    const areaSearch = byId('areaSearch');
    const areaCount = byId('areaCount');
    const areaNoResults = byId('areaNoResults');
    const menuToggle = byId('menuToggle');
    const mobileMenu = byId('mobileMenu');
    const logoDialog = byId('logoDialog');
    const dialogImage = byId('dialogImage');
    const dialogTitle = byId('dialogTitle');
    const dialogCaption = byId('dialogCaption');
    const dialogClose = byId('dialogClose');
    const logoPrev = byId('logoPrev');
    const logoNext = byId('logoNext');
    const printReport = byId('printReport');
    let printState = null;

    // Index a copy so filtering, results and live counters never alter the index.
    const searchableSections = Array.from(
      document.querySelectorAll('section[data-search-section]')
    ).filter((section) => section.id).map((section, order) => {
      const heading = section.querySelector('h2');
      const title = compact(heading ? heading.textContent : section.id);
      const copy = section.cloneNode(true);
      copy.querySelectorAll(
        'script,style,noscript,.section-heading,#searchResults,#searchStatus,#areaCount,'
        + '#areaNoResults,[data-search-exclude]'
      ).forEach((element) => element.remove());
      copy.querySelectorAll(
        'h1,h2,h3,h4,h5,h6,p,li,dt,dd,th,td,figcaption,article'
      ).forEach((element) => element.append(document.createTextNode(' ')));
      const text = compact(copy.textContent);
      const keywords = section.getAttribute('data-search-keywords') || '';
      return {
        id: section.id,
        title,
        text,
        titleIndex: normalize(title),
        textIndex: normalize(title + ' ' + text + ' ' + keywords),
        order
      };
    });

    function snippetFor(text, terms) {
      const readable = compact(String(text || '').normalize('NFKC'));
      const indexed = readable.toLocaleLowerCase('ja-JP');
      const positions = terms.map((term) => indexed.indexOf(term))
        .filter((position) => position >= 0);
      const first = positions.length ? Math.min(...positions) : 0;
      // Work in code points to avoid splitting an emoji at an excerpt edge.
      const characters = Array.from(readable);
      const firstCharacter = Array.from(readable.slice(0, first)).length;
      const start = Math.max(0, firstCharacter - 32);
      const end = Math.min(characters.length, start + 145);
      return (start ? '…' : '') + characters.slice(start, end).join('')
        + (end < characters.length ? '…' : '');
    }

    function hideSearchResults() {
      if (searchResults) searchResults.hidden = true;
      if (globalSearch) globalSearch.setAttribute('aria-expanded', 'false');
    }

    function renderSearch() {
      if (!globalSearch || !searchResults) return;
      const terms = termsFor(globalSearch.value);
      searchResults.replaceChildren();
      if (!terms.length) {
        hideSearchResults();
        if (searchStatus) searchStatus.textContent = '';
        return;
      }
      const matches = searchableSections.filter((section) =>
        terms.every((term) => section.textIndex.includes(term))
      ).map((section) => ({
        ...section,
        score: terms.reduce((score, term) =>
          score + (section.titleIndex.includes(term) ? 1 : 0), 0)
      })).sort((a, b) => b.score - a.score || a.order - b.order);
      const shown = matches.slice(0, 8);
      if (!shown.length) {
        const empty = document.createElement('p');
        empty.className = 'search-empty';
        empty.textContent = '一致する項目が見つかりません。語句を減らすか、別の言葉でお試しください。';
        searchResults.append(empty);
      } else {
        const fragment = document.createDocumentFragment();
        shown.forEach((section) => {
          const link = document.createElement('a');
          link.className = 'search-result';
          link.href = '#' + encodeURIComponent(section.id);
          const title = document.createElement('strong');
          title.textContent = section.title;
          const snippet = document.createElement('span');
          snippet.textContent = snippetFor(section.text, terms);
          link.append(title, snippet);
          fragment.append(link);
        });
        searchResults.append(fragment);
      }
      searchResults.hidden = false;
      globalSearch.setAttribute('aria-expanded', 'true');
      if (searchStatus) {
        searchStatus.textContent = matches.length
          ? `${matches.length}件見つかりました。${shown.length}件を表示しています。`
          : '検索結果は0件です。';
      }
    }

    if (globalSearch && searchResults) {
      let composing = false;
      globalSearch.setAttribute('aria-controls', searchResults.id);
      globalSearch.addEventListener('compositionstart', () => { composing = true; });
      globalSearch.addEventListener('compositionend', () => {
        composing = false;
        renderSearch();
      });
      globalSearch.addEventListener('input', (event) => {
        if (!composing && !event.isComposing) renderSearch();
      });
      globalSearch.addEventListener('search', renderSearch);
      globalSearch.addEventListener('focus', () => {
        if (globalSearch.value.trim()) renderSearch();
      });
      globalSearch.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowDown' && !searchResults.hidden) {
          const first = searchResults.querySelector('a');
          if (first) {
            event.preventDefault();
            focusWithoutScroll(first);
          }
        }
      });
      renderSearch();
    }

    const municipalities = Array.from(document.querySelectorAll('[data-municipality]'))
      .map((element) => ({
        element,
        index: normalize([
          element.getAttribute('data-municipality'),
          element.getAttribute('data-search-keywords'),
          element.textContent
        ].filter(Boolean).join(' '))
      }));

    function filterMunicipalities() {
      if (printState) return;
      const terms = termsFor(areaSearch ? areaSearch.value : '');
      let visible = 0;
      municipalities.forEach(({ element, index }) => {
        element.hidden = !terms.every((term) => index.includes(term));
        if (!element.hidden) visible += 1;
      });
      if (areaCount) {
        areaCount.textContent = terms.length
          ? `${visible} / ${municipalities.length}自治体`
          : `${municipalities.length}自治体`;
      }
      if (areaNoResults) areaNoResults.hidden = visible !== 0;
    }

    if (areaSearch) {
      areaSearch.addEventListener('input', filterMunicipalities);
      areaSearch.addEventListener('search', filterMunicipalities);
    }
    if (municipalities.length) filterMunicipalities();

    function closeMenu(restoreFocus = false) {
      if (!mobileMenu || !menuToggle) return;
      const focusWasInside = mobileMenu.contains(document.activeElement);
      mobileMenu.hidden = true;
      menuToggle.setAttribute('aria-expanded', 'false');
      if (restoreFocus && focusWasInside) focusWithoutScroll(menuToggle);
    }

    if (menuToggle && mobileMenu) {
      menuToggle.setAttribute('aria-expanded', String(!mobileMenu.hidden));
      menuToggle.setAttribute('aria-controls', mobileMenu.id);
      menuToggle.addEventListener('click', (event) => {
        event.preventDefault();
        mobileMenu.hidden = !mobileMenu.hidden;
        menuToggle.setAttribute('aria-expanded', String(!mobileMenu.hidden));
      });
      mobileMenu.addEventListener('click', (event) => {
        const element = eventElement(event);
        if (element && element.closest('a[href]')) closeMenu();
      });
    }

    // Logo indices are zero-based and follow the order of the gallery buttons.
    const logoButtons = Array.from(document.querySelectorAll(
      '#logoGallery button[data-image][data-title][data-caption]'
    ));
    let logoIndex = 0;
    let logoReturnFocus = null;

    function showLogo(index) {
      if (!logoButtons.length || !logoDialog || !dialogImage) return false;
      const numeric = Number(index);
      if (!Number.isInteger(numeric)) return false;
      logoIndex = ((numeric % logoButtons.length) + logoButtons.length) % logoButtons.length;
      const button = logoButtons[logoIndex];
      const title = button.getAttribute('data-title') || `ロゴ案 ${logoIndex + 1}`;
      const caption = button.getAttribute('data-caption') || '';
      dialogImage.setAttribute('src', button.getAttribute('data-image') || '');
      dialogImage.setAttribute('alt', title);
      if (dialogTitle) dialogTitle.textContent = title;
      if (dialogCaption) dialogCaption.textContent = caption;
      logoDialog.setAttribute('data-logo-index', String(logoIndex));
      if (logoPrev) logoPrev.disabled = logoButtons.length < 2;
      if (logoNext) logoNext.disabled = logoButtons.length < 2;
      return true;
    }

    function openLogo(index, trigger) {
      if (!logoDialog || typeof logoDialog.showModal !== 'function') return false;
      if (!showLogo(index)) return false;
      if (!logoDialog.open) {
        logoReturnFocus = trigger || document.activeElement;
        logoDialog.hidden = false;
        logoDialog.showModal();
        if (document.body) document.body.classList.add('logo-dialog-open');
        if (dialogClose) focusWithoutScroll(dialogClose);
      }
      return true;
    }

    function closeLogo() {
      if (logoDialog && logoDialog.open && typeof logoDialog.close === 'function') {
        logoDialog.close();
      }
    }

    logoButtons.forEach((button, index) => {
      button.addEventListener('click', (event) => {
        if (openLogo(index, button)) event.preventDefault();
      });
    });
    if (dialogClose) dialogClose.addEventListener('click', (event) => {
      event.preventDefault();
      closeLogo();
    });
    if (logoPrev) logoPrev.addEventListener('click', (event) => {
      event.preventDefault();
      showLogo(logoIndex - 1);
    });
    if (logoNext) logoNext.addEventListener('click', (event) => {
      event.preventDefault();
      showLogo(logoIndex + 1);
    });
    if (logoDialog) {
      if (dialogTitle) logoDialog.setAttribute('aria-labelledby', dialogTitle.id);
      if (dialogCaption) logoDialog.setAttribute('aria-describedby', dialogCaption.id);
      logoDialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        closeLogo();
      });
      logoDialog.addEventListener('click', (event) => {
        if (event.target === logoDialog) closeLogo();
      });
      logoDialog.addEventListener('keydown', (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const target = eventElement(event);
        if (target && target.closest('input,textarea,select,[contenteditable="true"]')) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault();
          showLogo(logoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
        }
      });
      logoDialog.addEventListener('close', () => {
        if (document.body) document.body.classList.remove('logo-dialog-open');
        const trigger = logoReturnFocus;
        logoReturnFocus = null;
        if (trigger && trigger.isConnected && !trigger.disabled) focusWithoutScroll(trigger);
      });
    }

    function targetForHash(hash) {
      if (!hash || hash === '#') return null;
      let id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch (_) { /* Keep a literal malformed hash. */ }
      return document.getElementById(id);
    }

    function openContainingDetails(target) {
      const containers = [];
      for (let element = target; element; element = element.parentElement) {
        if (element.tagName === 'DETAILS') containers.push(element);
      }
      containers.reverse().forEach((details) => { details.open = true; });
    }

    function focusAnchorTarget(target) {
      if (typeof target.focus !== 'function') return;
      const addedTabIndex = !target.hasAttribute('tabindex');
      if (addedTabIndex) target.setAttribute('tabindex', '-1');
      focusWithoutScroll(target);
      if (addedTabIndex) {
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
    }

    function followHash(hash, options = {}) {
      const target = targetForHash(hash);
      if (!target) return false;
      openContainingDetails(target);
      document.querySelectorAll('.source-highlight')
        .forEach((element) => element.classList.remove('source-highlight'));
      if (target.id.startsWith('src-') || target.hasAttribute('data-source')) {
        target.classList.add('source-highlight');
      }
      if (options.updateHistory && window.location.hash !== hash) {
        try { window.history.pushState(window.history.state, '', hash); }
        catch (_) { window.location.hash = hash; }
      }
      // Wait for opened details and a closing mobile menu to finish layout.
      window.requestAnimationFrame(() => {
        if (!target.isConnected) return;
        if (options.focus) focusAnchorTarget(target);
        if (typeof target.scrollIntoView === 'function') {
          target.scrollIntoView({
            behavior: options.smooth && !reducedMotion() ? 'smooth' : 'auto',
            block: 'start'
          });
        }
      });
      return true;
    }

    document.addEventListener('click', (event) => {
      if (event.defaultPrevented || event.button !== 0
          || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const element = eventElement(event);
      if (!element) return;
      const opener = element.closest('.js-logo-open[data-logo-index]');
      if (opener && openLogo(opener.getAttribute('data-logo-index'), opener)) {
        event.preventDefault();
        return;
      }
      const link = element.closest('a[href^="#"]');
      if (!link || link.hasAttribute('download')
          || (link.target && link.target !== '_self')) return;
      const hash = link.getAttribute('href');
      if (!targetForHash(hash)) return;
      event.preventDefault();
      closeMenu();
      if (searchResults && searchResults.contains(link)) hideSearchResults();
      followHash(hash, { updateHistory: true, focus: true, smooth: true });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || (logoDialog && logoDialog.open)) return;
      if (mobileMenu && !mobileMenu.hidden) {
        event.preventDefault();
        closeMenu(true);
      }
      if (searchResults && !searchResults.hidden && globalSearch
          && (document.activeElement === globalSearch
          || searchResults.contains(document.activeElement))) {
        event.preventDefault();
        hideSearchResults();
        focusWithoutScroll(globalSearch);
        // The focus listener may have rendered again; keep Escape dismissed.
        hideSearchResults();
      }
    });

    // Native browser printing (including Ctrl/Cmd+P) gets the same full report.
    function beforePrint() {
      if (printState) return;
      printState = {
        details: Array.from(document.querySelectorAll('details'))
          .map((element) => ({ element, open: element.open })),
        cards: municipalities.map(({ element }) => ({ element, hidden: element.hidden })),
        areaNoResultsHidden: areaNoResults ? areaNoResults.hidden : null,
        areaValue: areaSearch ? areaSearch.value : null
      };
      printState.details.forEach(({ element }) => { element.open = true; });
      printState.cards.forEach(({ element }) => { element.hidden = false; });
      if (areaNoResults) areaNoResults.hidden = true;
    }

    function afterPrint() {
      if (!printState) return;
      const snapshot = printState;
      printState = null;
      snapshot.details.forEach(({ element, open }) => {
        if (element.isConnected) element.open = open;
      });
      snapshot.cards.forEach(({ element, hidden }) => {
        if (element.isConnected) element.hidden = hidden;
      });
      if (areaSearch && snapshot.areaValue !== null) areaSearch.value = snapshot.areaValue;
      if (areaNoResults && snapshot.areaNoResultsHidden !== null) {
        areaNoResults.hidden = snapshot.areaNoResultsHidden;
      }
    }

    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    if (typeof window.matchMedia === 'function') {
      const printMedia = window.matchMedia('print');
      const printMediaChanged = (event) => event.matches ? beforePrint() : afterPrint();
      if (typeof printMedia.addEventListener === 'function') {
        printMedia.addEventListener('change', printMediaChanged);
      } else if (typeof printMedia.addListener === 'function') {
        printMedia.addListener(printMediaChanged);
      }
    }
    if (printReport) printReport.addEventListener('click', (event) => {
      event.preventDefault();
      if (typeof window.print === 'function') window.print();
    });

    window.addEventListener('hashchange', () => {
      followHash(window.location.hash, { smooth: false });
    });
    // A restored input on browser history navigation is respected on startup.
    if (window.location.hash) followHash(window.location.hash, { smooth: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
