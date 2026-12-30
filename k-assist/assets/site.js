(() => {
  'use strict';

  function focusWithoutScroll(element) {
    if (!element?.isConnected || typeof element.focus !== 'function') return;
    try { element.focus({ preventScroll: true }); }
    catch (_) { element.focus(); }
  }

  function listenToMedia(query, listener) {
    if (query?.addEventListener) query.addEventListener('change', listener);
    else if (query?.addListener) query.addListener(listener);
  }

  // The only stored preference is text size. Form contents stay in this page.
  const textButton = document.querySelector('[data-text-size]');
  function updateTextButton() {
    if (!textButton) return;
    const large = document.body.classList.contains('large-text');
    textButton.setAttribute('aria-pressed', String(large));
    textButton.textContent = large ? '文字を標準に' : '文字を大きく';
  }
  try {
    document.body.classList.toggle('large-text', localStorage.getItem('kassist-large-text') === 'yes');
  } catch (_) {}
  updateTextButton();
  textButton?.addEventListener('click', () => {
    document.body.classList.toggle('large-text');
    try {
      localStorage.setItem('kassist-large-text', document.body.classList.contains('large-text') ? 'yes' : 'no');
    } catch (_) {}
    updateTextButton();
  });
  window.addEventListener('storage', event => {
    if (event.key !== 'kassist-large-text' && event.key !== null) return;
    document.body.classList.toggle('large-text', event.newValue === 'yes');
    updateTextButton();
  });

  const menu = document.querySelector('[data-menu-toggle]');
  const nav = document.getElementById('main-nav');
  const narrowScreen = window.matchMedia?.('(max-width: 820px)');
  function menuIsOpen() { return menu?.getAttribute('aria-expanded') === 'true'; }
  function setMenuOpen(open, restoreFocus = false) {
    if (!menu || !nav) return;
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
    menu.textContent = open ? '閉じる ×' : 'メニュー ☰';
    if (!open && restoreFocus) focusWithoutScroll(menu);
  }
  menu?.addEventListener('click', () => setMenuOpen(!menuIsOpen()));
  nav?.addEventListener('click', event => {
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link || !menuIsOpen()) return;
    const hadFocus = nav.contains(document.activeElement);
    setMenuOpen(false, hadFocus);
    // Preserve keyboard navigation when a menu link jumps within this page.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    try {
      const destination = new URL(link.href, location.href);
      if (destination.origin !== location.origin || destination.pathname !== location.pathname ||
          destination.search !== location.search || !destination.hash) return;
      const target = document.getElementById(decodeURIComponent(destination.hash.slice(1)));
      if (!target) return;
      window.requestAnimationFrame(() => {
        if (!target.hasAttribute('tabindex')) {
          target.setAttribute('tabindex', '-1');
          target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
        }
        focusWithoutScroll(target);
      });
    } catch (_) {}
  });
  listenToMedia(narrowScreen, () => {
    const hiddenNavHadFocus = narrowScreen.matches && nav?.contains(document.activeElement);
    setMenuOpen(false, Boolean(hiddenNavHadFocus));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuIsOpen() && !document.getElementById('photo-dialog')?.open) {
      event.preventDefault();
      setMenuOpen(false, true);
    }
  });
  document.addEventListener('click', event => {
    if (menuIsOpen() && event.target instanceof Node && !menu?.contains(event.target) && !nav?.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  const dialog = document.getElementById('photo-dialog');
  let photoTrigger = null;
  document.querySelectorAll('[data-photo]').forEach(button => {
    button.addEventListener('click', () => {
      const img = dialog?.querySelector('img');
      const caption = dialog?.querySelector('figcaption');
      if (!img || !caption || typeof dialog.showModal !== 'function' || dialog.open) return;
      photoTrigger = button;
      img.src = button.dataset.photo;
      img.alt = button.querySelector('img')?.alt || button.dataset.caption || '写真';
      caption.textContent = button.dataset.caption || img.alt;
      try {
        dialog.showModal();
        focusWithoutScroll(dialog.querySelector('[data-close-dialog]'));
      } catch (_) {
        photoTrigger = null;
        focusWithoutScroll(button);
      }
    });
  });
  function closePhoto() { if (dialog?.open) dialog.close(); }
  dialog?.querySelector('[data-close-dialog]')?.addEventListener('click', closePhoto);
  dialog?.addEventListener('cancel', event => {
    event.preventDefault();
    closePhoto();
  });
  dialog?.addEventListener('close', () => {
    const trigger = photoTrigger;
    photoTrigger = null;
    focusWithoutScroll(trigger);
  });
  let backdropPressed = false;
  function outsidePhoto(event) {
    const bounds = dialog.getBoundingClientRect();
    return event.target === dialog &&
      (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom);
  }
  dialog?.addEventListener('pointerdown', event => { backdropPressed = outsidePhoto(event); });
  dialog?.addEventListener('click', event => {
    if (backdropPressed && outsidePhoto(event)) closePhoto();
    backdropPressed = false;
  });

  const form = document.getElementById('fax-form');
  const status = document.getElementById('form-status');
  const printButton = document.getElementById('print-fax');
  const copyButton = document.getElementById('copy-request');
  const fieldLabels = [
    ['name', 'ご利用者のお名前'], ['contactPerson', 'ご連絡者・ご関係'],
    ['phone', '折り返しの電話番号'], ['fax', '返信用FAX番号'],
    ['date', 'ご利用希望日'], ['time', 'お迎え希望時刻'],
    ['pickup', 'お迎え場所'], ['destination', '行き先'],
    ['roundtrip', '片道・往復'], ['wheelchair', '車椅子について'],
    ['companions', '付き添い人数'], ['coupon', '利用を相談したい券・助成'],
    ['notes', 'ご相談・お伝えしたいこと']
  ];
  function setStatus(message) { if (status) status.textContent = message; }
  function formatDate(value) {
    const parts = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(value);
    return parts ? parts[1] + '年' + Number(parts[2]) + '月' + Number(parts[3]) + '日' : value;
  }
  function formatTime(value) {
    const parts = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(value);
    return parts ? Number(parts[1]) + '時' + parts[2] + '分' + (parts[3] && parts[3] !== '00' ? parts[3] + '秒' : '') : value;
  }
  function formValues() {
    const values = {};
    for (const [key] of fieldLabels) {
      const element = form?.elements.namedItem(key);
      let value = '';
      if (element instanceof HTMLSelectElement) value = element.value ? element.selectedOptions[0]?.text || '' : '';
      else if (element && 'value' in element) value = String(element.value || '').replace(/\r\n?/g, '\n').trim();
      values[key] = key === 'date' ? formatDate(value) : key === 'time' ? formatTime(value) : value;
    }
    return values;
  }
  // Keep every character, but avoid an indivisible printed field taller than a page.
  function splitPrintValue(value, columns) {
    const parts = [];
    let part = '', line = 1, column = 0, length = 0;
    for (const character of value) {
      const nextLine = character === '\n' || column >= columns ? 1 : 0;
      if (part && (line + nextLine > 10 || length >= 360)) {
        parts.push(part);
        part = ''; line = 1; column = 0; length = 0;
      }
      part += character;
      length += 1;
      if (character === '\n') { line += 1; column = 0; }
      else {
        if (column >= columns) { line += 1; column = 0; }
        column += 1;
      }
    }
    if (part || !parts.length) parts.push(part);
    return parts;
  }
  function buildFaxSheet() {
    document.getElementById('fax-print-sheet')?.remove();
    const values = formValues();
    const sheet = document.createElement('section');
    sheet.id = 'fax-print-sheet';
    sheet.setAttribute('aria-label', '印刷用のFAX相談・予約希望用紙');
    const header = document.createElement('div');
    header.className = 'print-header';
    header.innerHTML = '<strong>K.assist 福祉タクシー</strong><div class="print-contact">送信先FAX：<strong>03-5430-7456</strong><br>電話：080-5814-3600 ／ 担当：小出 雅彦</div>';
    const title = document.createElement('h1');
    title.className = 'fax-title';
    title.textContent = 'ご相談・ご予約希望 FAX用紙';
    const introduction = document.createElement('p');
    introduction.textContent = 'この用紙を印刷して、上記FAX番号へお送りください。ご希望の内容を確認し、折り返しご連絡いたします。複数ページになった場合は、すべてのページをお送りください。';
    sheet.append(header, title, introduction);
    const grid = document.createElement('div');
    grid.className = 'print-grid';
    let estimatedLines = 0;
    for (const [key, label] of fieldLabels) {
      const wide = ['pickup', 'destination', 'notes'].includes(key);
      const columns = wide ? 42 : 20;
      const value = values[key];
      estimatedLines += value.split('\n').reduce((count, line) => count + Math.max(1, Math.ceil(Array.from(line).length / columns)), 0);
      const parts = splitPrintValue(value, columns);
      if (parts.length > 1) grid.classList.add('long-print');
      parts.forEach((part, index) => {
        const item = document.createElement('div');
        item.className = 'print-field' + (wide || parts.length > 1 ? ' wide' : '') +
          (key === 'notes' ? ' notes' : '') + (index ? ' continuation' : '');
        const labelNode = document.createElement('strong');
        labelNode.textContent = label + (parts.length > 1 ? '（' + (index + 1) + '/' + parts.length + (index ? '・続き' : '') + '）' : '');
        const valueNode = document.createElement('span');
        valueNode.textContent = part || '　　　　　　　　　';
        item.append(labelNode, valueNode);
        grid.append(item);
      });
    }
    if (estimatedLines > 24) grid.classList.add('long-print');
    sheet.append(grid);
    const foot = document.createElement('div');
    foot.className = 'print-foot';
    foot.innerHTML = '<strong>FAXの送信だけでは予約は確定しません。</strong><br>日時・行程・必要なお手伝い・料金の条件を確認し、K.assistが予約をお引き受けする旨を連絡した時点で確定します。返信が確認できないときはお電話ください。<br>記載情報は、ご相談への回答・予約や配車の確認・ご利用に関する連絡に使用します。病名・詳しい診療情報の記載は不要です。<br>個人情報の取り扱い：https://sinobu13-bpei.github.io/k-assist/privacy.html';
    sheet.append(foot);
    document.body.append(sheet);
    return sheet;
  }

  const printMedia = window.matchMedia?.('print');
  let printSession = null;
  function preparePrint(fromButton = false) {
    if (printSession) return;
    printSession = { fromButton, previousFocus: document.activeElement, openedDetails: [], blurred: false };
    document.querySelectorAll('details:not([open])').forEach(details => {
      printSession.openedDetails.push(details);
      details.open = true;
    });
    if (form) {
      buildFaxSheet();
      document.body.classList.add('fax-printing');
      if (printButton) printButton.disabled = true;
    }
  }
  function finishPrint(message) {
    const session = printSession;
    printSession = null;
    document.body.classList.remove('fax-printing');
    const sheet = document.getElementById('fax-print-sheet');
    const focusWasInSheet = sheet?.contains(document.activeElement);
    sheet?.remove();
    if (printButton) printButton.disabled = false;
    if (!session) return;
    session.openedDetails.forEach(details => { if (details.isConnected) details.open = false; });
    if (form) setStatus(message || '印刷画面を閉じました。内容は送信されていません。');
    if (session.fromButton && (document.activeElement === document.body || document.activeElement === printButton || focusWasInSheet)) {
      focusWithoutScroll(session.previousFocus);
    }
  }
  printButton?.addEventListener('click', () => {
    if (!form || printSession) return;
    if (!form.reportValidity()) return;
    try {
      preparePrint(true);
      setStatus('印刷画面で、プリンターまたは「PDFに保存」を選んでください。長い内容は複数ページになります。作成しただけでは送信されません。');
      window.print();
    } catch (_) {
      finishPrint('印刷画面を開けませんでした。ページ内の「FAX相談・予約依頼票（PDF）」をご利用ください。内容は送信されていません。');
    }
  });
  window.addEventListener('beforeprint', () => preparePrint());
  window.addEventListener('afterprint', () => finishPrint());
  listenToMedia(printMedia, event => { if (event.matches) preparePrint(); else finishPrint(); });
  window.addEventListener('blur', () => { if (printSession) printSession.blurred = true; });
  window.addEventListener('focus', () => {
    if (printSession?.blurred && !printMedia?.matches) finishPrint();
  });
  // Some mobile print sheets omit afterprint. A new page interaction means that
  // the native print UI has returned; also clear temporary data before bfcache.
  function finishStalePrint() { if (printSession && !printMedia?.matches) finishPrint(); }
  document.addEventListener('pointerdown', finishStalePrint, true);
  document.addEventListener('keydown', finishStalePrint, true);
  window.addEventListener('pagehide', () => finishPrint());

  function removeCopyFallback() {
    document.getElementById('copy-fallback-container')?.remove();
    document.getElementById('copy-fallback')?.remove();
  }
  function requestText(values) {
    return 'K.assist ご相談・ご予約希望\n' +
      fieldLabels.map(([key, label]) => label + '：' + (values[key] || '未記入')).join('\n') +
      '\n\n日時・内容・料金の確認を希望します。';
  }
  function showCopyFallback(text) {
    if (!form) return;
    removeCopyFallback();
    const container = document.createElement('div');
    container.id = 'copy-fallback-container';
    container.className = 'field field-wide no-print';
    const label = document.createElement('label');
    label.htmlFor = 'copy-fallback';
    label.textContent = 'コピー用の相談内容（選択してコピーしてください）';
    const area = document.createElement('textarea');
    area.id = 'copy-fallback';
    area.readOnly = true;
    area.rows = 8;
    area.spellcheck = false;
    area.setAttribute('autocomplete', 'off');
    if (status) area.setAttribute('aria-describedby', status.id);
    area.value = text;
    container.append(label, area);
    (form.querySelector('.form-grid') || form).append(container);
    area.focus();
    try {
      area.select();
      area.setSelectionRange(0, area.value.length);
      setStatus('下の相談内容を選択しました。端末のコピー操作でコピーしてください。まだ送信されていません。');
    } catch (_) {
      setStatus('下の相談内容を選択して、端末のコピー操作でコピーしてください。まだ送信されていません。');
    }
  }
  let formRevision = 0;
  form?.addEventListener('input', () => {
    formRevision += 1;
    removeCopyFallback();
    if (!printSession) setStatus('');
  });
  copyButton?.addEventListener('click', async () => {
    if (!form || copyButton.disabled) return;
    const revision = formRevision;
    const text = requestText(formValues());
    copyButton.disabled = true;
    copyButton.setAttribute('aria-busy', 'true');
    try {
      if (typeof navigator.clipboard?.writeText !== 'function') throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(text);
      removeCopyFallback();
      setStatus(revision === formRevision ?
        '相談内容をコピーしました。LINEやメールなどに貼り付けてご利用ください。まだ送信されていません。' :
        'ボタンを押した時点の内容をコピーしました。入力を変更した場合は、もう一度コピーしてください。まだ送信されていません。');
    } catch (_) {
      showCopyFallback(requestText(formValues()));
    } finally {
      copyButton.disabled = false;
      copyButton.removeAttribute('aria-busy');
    }
  });
  form?.addEventListener('submit', event => event.preventDefault());
  form?.addEventListener('reset', () => {
    formRevision += 1;
    removeCopyFallback();
    setStatus('');
  });

  document.querySelectorAll('[data-share-line]').forEach(link => {
    link.href = 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(link.dataset.shareLine || location.href);
  });
})();
