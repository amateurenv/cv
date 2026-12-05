(function () {
  'use strict';
  var root = new URL('.', document.currentScript.src);
  var portfolio = new URL('./', root);
  var header = document.createElement('header');
  header.className = 'site-header';
  var brand = document.createElement('a');
  brand.className = 'brand'; brand.href = portfolio.href;
  var suffix = document.createElement('span');
  var nav = document.createElement('nav');
  function link(label, section) {
    var a = document.createElement('a'); a.href = portfolio.href + '#' + section; a.dataset.scroll = section; a.textContent = label;
    a.addEventListener('click', function (event) {
      var local = document.getElementById(section);
      if (local) { event.preventDefault(); local.scrollIntoView({ behavior: 'smooth' }); }
    });
    nav.appendChild(a);
  }
  header.append(brand, nav); document.currentScript.replaceWith(header);
  fetch(new URL('site-texts.json', root), { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
    if (!response.ok) throw new Error('Text dictionary unavailable');
    return response.json();
  }).then(function (copy) {
    brand.textContent = copy.site.brand + ' ';
    suffix.textContent = copy.site.brandSuffix;
    brand.appendChild(suffix);
    link(copy.site.navContacts, 'contacts');
    if (location.pathname === root.pathname && document.querySelector('[data-resume-id="resume"]')) document.title = copy.resume.title;
    else if (location.pathname === root.pathname) document.title = copy.site.title;
  }).catch(function () {
    brand.textContent = 'НИКИТА МИРОНОВ ';
    suffix.textContent = '/ ПОРТФОЛИО'; brand.appendChild(suffix);
    link('Контакты', 'contacts');
  });
}());
