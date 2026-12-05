(function () {
  'use strict';
  var root = new URL('.', document.currentScript.src);
  var configUrl = new URL('cards/resume/card.json', root);
  var copyUrl = new URL('site-texts.json', root);
  Promise.all([
    fetch(configUrl, { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
      if (!response.ok) throw new Error('Resume configuration is unavailable');
      return response.json();
    }),
    fetch(copyUrl, { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
      if (!response.ok) throw new Error('Text dictionary is unavailable');
      return response.json();
    })
  ]).then(function (results) {
    var data = results[0], copy = results[1];
    if (!data || typeof data.document !== 'string' || !/^[a-zA-Z0-9._-]+$/.test(data.document)) throw new Error('Invalid resume configuration');
    var file = new URL('cards/resume/' + data.document, root).href;
    var title = copy.resume.title;
    document.title = title;
    document.querySelector('#resume-title').textContent = copy.resume.heading;
    document.querySelector('#resume-open').href = file;
    var download = document.querySelector('#resume-download');
    download.href = file;
    download.download = typeof data.downloadName === 'string' ? data.downloadName : data.document;
    if (typeof data.pagePreview !== 'string' || !/^[a-zA-Z0-9._-]+$/.test(data.pagePreview)) throw new Error('Invalid page preview');
    var page = document.querySelector('#resume-page');
    page.src = new URL('cards/resume/' + data.pagePreview, root).href;
    page.alt = copy.resume.imageAlt;
  }).catch(function () {
    fetch(copyUrl, { credentials: 'same-origin', cache: 'no-store' }).then(function (response) { return response.json(); }).then(function (copy) {
      document.querySelector('#resume-title').textContent = copy.resume.error;
    }).catch(function () { document.querySelector('#resume-title').textContent = 'Не удалось загрузить резюме'; });
  });
}());
