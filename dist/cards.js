(function () {
  'use strict';
  var root = new URL('.', document.currentScript.src);
  var validId = /^[a-z0-9-]+$/;
  var validFile = /^[a-zA-Z0-9._-]+$/;
  var validPages = /^slides\/[a-z0-9/_-]+\{page\}\.jpg$/;
  var dictionary = fetch(new URL('site-texts.json', root), { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
    if (!response.ok) throw new Error('Text dictionary unavailable');
    return response.json();
  });

  function setText(element, value) {
    if (element && typeof value === 'string') element.textContent = value;
  }
  function cardFile(id, name) {
    return validFile.test(name || '') ? new URL('cards/' + id + '/' + name, root).href : '';
  }
  function readCard(id) {
    if (!validId.test(id || '')) return Promise.reject(new Error('Invalid card id'));
    return Promise.all([
      fetch(new URL('cards/' + id + '/card.json', root), { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
        if (!response.ok) throw new Error('Card metadata unavailable');
        return response.json();
      }), dictionary
    ]).then(function (items) {
      var data = items[0], copy = items[1].cards && items[1].cards[id] || {};
      if (!data || typeof data !== 'object') throw new Error('Invalid card metadata');
      ['title', 'category', 'visualLabel', 'action', 'actionHint', 'pageTitle', 'mark', 'stat', 'statUnit', 'search', 'filterLabel', 'filterRange', 'visualType', 'visualTitle', 'visualNote'].forEach(function (key) {
        if (typeof copy[key] === 'string') data[key] = copy[key];
      });
      if (Array.isArray(copy.checklist)) data.checklist = copy.checklist;
      return data;
    });
  }
  function setRoute(card, route) {
    if (card.tagName === 'A' && typeof route === 'string' && /^(?:[a-z0-9-]+\/)+$/.test(route)) card.setAttribute('href', new URL(route, root).href);
  }
  function addPreview(card, id, data) {
    var src = cardFile(id, data.preview);
    if (!src) return;
    var visual = card.querySelector('.visual');
    if (visual) {
      var cover = document.createElement('img');
      cover.className = 'card-preview'; cover.src = src; cover.alt = '';
      cover.loading = 'lazy'; cover.decoding = 'async'; visual.appendChild(cover);
    } else if (card.classList.contains('choice')) {
      var image = document.createElement('img');
      image.className = 'choice-cover'; image.src = src; image.alt = ''; image.loading = 'lazy';
      card.insertBefore(image, card.firstChild);
    }
  }
  function setVisual(card, data) {
    setText(card.querySelector('.mark'), data.mark);
    var stat = card.querySelector('.step');
    if (stat && typeof data.stat === 'string' && stat.firstChild) stat.firstChild.textContent = data.stat;
    setText(card.querySelector('.step small'), data.statUnit);
    var search = card.querySelector('.search');
    if (search && typeof data.search === 'string' && search.firstChild) search.firstChild.textContent = data.search + ' ';
    setText(card.querySelector('.filter span'), data.filterLabel);
    setText(card.querySelector('.filter b'), data.filterRange);
    var checks = card.querySelectorAll('.checklist div');
    (data.checklist || []).forEach(function (label, index) { if (checks[index] && checks[index].lastChild) checks[index].lastChild.textContent = ' ' + label; });
    setText(card.querySelector('.research-note > span'), data.visualType);
    setText(card.querySelector('.research-note strong'), data.visualTitle);
    setText(card.querySelector('.research-note small'), data.visualNote);
  }
  function setUi(copy) {
    var ui = copy.ui || {};
    setText(document.getElementById('open'), ui.openPdf);
    setText(document.getElementById('prev'), ui.previous);
    setText(document.getElementById('next'), ui.next);
    setText(document.getElementById('zoom-page'), ui.openLarge);
    var bottom = document.querySelector('.home-bottom .home-button');
    if (bottom) setText(bottom, location.pathname.indexOf('/diploma/') !== -1 ? ui.backProject : ui.home);
  }
  dictionary.then(setUi).catch(function () {});

  document.querySelectorAll('[data-card-id]:not(header.viewer-head)').forEach(function (card) {
    var id = card.dataset.cardId;
    readCard(id).then(function (data) {
      setRoute(card, data.route);
      setText(card.querySelector('.cardbody .meta, .choice .meta'), data.category);
      setText(card.querySelector('.cardbody h3, .choice h2'), data.title);
      // Project descriptions intentionally remain in the card's own card.json.
      setText(card.querySelector('.cardbody > p:not(.meta), .choice > p:not(.meta):not(.file)'), data.description);
      setText(card.querySelector('.visual-label'), data.visualLabel);
      var action = card.querySelector('.file');
      if (action) {
        if (action.firstChild) action.firstChild.textContent = data.action || '';
        setText(action.querySelector('span'), data.actionHint);
      }
      setVisual(card, data);
      addPreview(card, id, data);
    }).catch(function () { /* Keep the static fallback if metadata is unavailable. */ });
  });

  document.querySelectorAll('header.viewer-head[data-card-id]').forEach(function (header) {
    var id = header.dataset.cardId;
    readCard(id).then(function (data) {
      setText(header.querySelector('h1'), data.pageTitle || data.title);
      document.title = data.pageTitle || data.title;
      var links = header.querySelectorAll('.viewer-actions a, .actions a');
      var pdf = cardFile(id, data.pdfFile);
      var download = cardFile(id, data.downloadFile);
      if (links[0] && pdf) links[0].href = pdf;
      if (links[1] && download) {
        links[1].href = download;
        links[1].setAttribute('download', data.downloadName || data.downloadFile);
      }
      dictionary.then(function (copy) {
        var ui = copy.ui || {}, ext = String(data.downloadFile || '').split('.').pop().toLowerCase();
        setText(links[0], ui.openPdf);
        setText(links[1], ui[ext === 'pptx' ? 'downloadPptx' : ext === 'docx' ? 'downloadDocx' : 'downloadPdf']);
        var home = document.querySelector('.home-bottom .home-button');
        if (home) setText(home, id === 'diploma' ? ui.backProject : ui.home);
        setText(document.getElementById('zoom-page'), ui.openLarge);
        setText(document.getElementById('prev'), ui.previous); setText(document.getElementById('next'), ui.next);
      }).catch(function () {});

      var isDocument = data.viewerType === 'diploma';
      var image = document.getElementById(isDocument ? 'page' : 'slide');
      var counter = document.getElementById('counter');
      var previous = document.getElementById('prev');
      var next = document.getElementById('next');
      var total = isDocument ? data.diplomaPageCount : data.slideCount;
      var template = isDocument ? data.diplomaPath : data.slidesPath;
      if (!image || !counter || !previous || !next || !Number.isInteger(total) || !validPages.test(template || '')) return;
      var page = 1;
      function updatePage() {
        var number = String(page);
        var numberWidth = isDocument ? (data.diplomaPageNumberWidth || (id === 'diploma' ? 2 : 0)) : data.slideNumberWidth;
        if (Number.isInteger(numberWidth) && numberWidth > 0 && numberWidth <= 3) number = number.padStart(numberWidth, '0');
        image.src = new URL(template.replace('{page}', number), root).href;
        image.alt = (data.pageTitle || data.title) + ' — ' + (isDocument ? 'страница ' : 'слайд ') + page;
        counter.textContent = page + ' / ' + total;
        previous.disabled = page === 1; next.disabled = page === total;
      }
      previous.onclick = function () { if (page > 1) { page -= 1; updatePage(); } };
      next.onclick = function () { if (page < total) { page += 1; updatePage(); } };
      updatePage();
    }).catch(function () { /* Keep the page's static fallback if metadata is unavailable. */ });
  });
}());
