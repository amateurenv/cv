(function () {
  'use strict';
  var root = new URL('.', document.currentScript.src);
  var header = document.createElement('header');
  header.className = 'site-header';
  var brand = document.createElement('a');
  brand.className = 'brand'; brand.href = root.href;
  var suffix = document.createElement('span');
  var nav = document.createElement('nav');
  function link(label, section) {
    var a = document.createElement('a'); a.href = root.href; a.dataset.scroll = section; a.textContent = label;
    a.addEventListener('click', function (event) {
      var local = document.getElementById(section);
      if (local) { event.preventDefault(); local.scrollIntoView({ behavior: 'smooth' }); }
      else { try { sessionStorage.setItem('portfolio-section', section); } catch (_) {} }
    });
    nav.appendChild(a);
  }
  var resume = document.createElement('a'); resume.className = 'resume-placeholder'; resume.href = new URL('resume/', root).href;
  header.append(brand, nav); document.currentScript.replaceWith(header);
  fetch(new URL('site-texts.json', root), { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
    if (!response.ok) throw new Error('Text dictionary unavailable');
    return response.json();
  }).then(function (copy) {
    brand.textContent = copy.site.brand + ' ';
    suffix.textContent = copy.site.brandSuffix;
    brand.appendChild(suffix);
    link(copy.site.navWorks, 'projects'); link(copy.site.navContacts, 'contacts');
    resume.textContent = copy.site.navResume; nav.appendChild(resume);
    if (location.pathname === root.pathname) document.title = copy.site.title;
  }).catch(function () {
    brand.textContent = 'НИКИТА МИРОНОВ ';
    suffix.textContent = '/ ПОРТФОЛИО'; brand.appendChild(suffix);
    link('Работы', 'projects'); link('Контакты', 'contacts'); resume.textContent = 'Моё резюме'; nav.appendChild(resume);
  });
  if (location.pathname === root.pathname) {
    try {
      var section = sessionStorage.getItem('portfolio-section');
      if (section) { sessionStorage.removeItem('portfolio-section'); window.addEventListener('load', function () { var target = document.getElementById(section); if (target) target.scrollIntoView(); }, { once: true }); }
    } catch (_) {}
  }
}());
