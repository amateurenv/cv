(function () {
  'use strict';
  var root = new URL('.', document.currentScript.src);
  function get(obj, path) {
    return path.split('.').reduce(function (value, key) { return value && value[key]; }, obj);
  }
  fetch(new URL('site-texts.json', root), { credentials: 'same-origin', cache: 'no-store' }).then(function (response) {
    if (!response.ok) throw new Error('Text dictionary unavailable');
    return response.json();
  }).then(function (copy) {
    var path = location.pathname;
    function set(selector, key, attr) {
      var element = document.querySelector(selector), value = get(copy, key);
      if (!element || typeof value !== 'string') return;
      if (attr) element.setAttribute(attr, value); else element.textContent = value;
    }
    var isRoot = path === root.pathname || path === root.pathname + 'index.html';
    var isResume = path.indexOf('/resume/') !== -1 || (isRoot && document.querySelector('[data-resume-id="resume"]'));
    if (isResume) document.title = get(copy, 'resume.title') || document.title;
    else if (isRoot || path === root.pathname + 'portfolio/') document.title = get(copy, 'site.title') || document.title;
    else if (path.indexOf('/project/') !== -1) document.title = get(copy, 'project.title') || document.title;
    else if (path.indexOf('/map/') !== -1) document.title = copy.cards['acoustic-map'].pageTitle || document.title;
    set('.intro .eyebrow', 'home.heroEyebrow');
    set('.intro h1', 'home.heroTitle');
    var hero = document.querySelector('.intro h1');
    if (hero && copy.home.heroAccent) {
      var accent = document.createElement('em'); accent.textContent = copy.home.heroAccent;
      hero.replaceChildren(document.createTextNode(copy.home.heroTitle), document.createElement('br'), accent);
    }
    set('.intro .lead', 'home.heroLead');
    set('.intro-actions .resume-cta', 'site.navResume');
    set('.intro-actions .works-cta', 'home.heroAction');
    set('.sectionhead .eyebrow', 'home.portfolioLabel'); set('.sectionhead > p', 'home.portfolioDescription');
    var portfolioDescription = document.querySelector('.sectionhead > p'); if (portfolioDescription) portfolioDescription.style.whiteSpace = 'pre-line';
    set('.about > div:first-child .eyebrow', 'home.aboutLabel');
    var aboutTitle = document.querySelector('.about h2');
    if (aboutTitle && copy.home.aboutTitle) { aboutTitle.textContent = copy.home.aboutTitle; aboutTitle.style.whiteSpace = 'pre-line'; }
    set('.about-details > p', 'home.aboutDescription'); set('.contacts h3', 'home.contactsHeading');
    set('footer span:first-child', 'home.footerBrand'); set('footer span:last-child', 'home.footerTagline');
    set('.back-to-top', 'home.backToTop', 'aria-label');
    set('#contacts a:nth-of-type(1) span', 'contacts.emailLabel');
    set('#contacts a:nth-of-type(2) span', 'contacts.phoneLabel');
    set('#contacts a:nth-of-type(3) span', 'contacts.telegramLabel');
    set('#contacts a:nth-of-type(4) span', 'contacts.githubLabel');
    var contactValues = document.querySelectorAll('#contacts a');
    [['email',0],['phone',1],['telegram',2],['github',3]].forEach(function (item) {
      var link = contactValues[item[1]], value = copy.contacts[item[0]];
      if (link && typeof value === 'string') {
        var span = link.querySelector('span');
        if (span && span.nextSibling) span.nextSibling.textContent = value;
      }
    });
    var contactLinks = document.querySelectorAll('#contacts a');
    if (contactLinks[0] && copy.contacts.email) contactLinks[0].href = 'mailto:' + copy.contacts.email;
    if (contactLinks[1] && copy.contacts.phone) contactLinks[1].href = 'tel:' + copy.contacts.phone.replace(/[^+\d]/g, '');
    if (contactLinks[2] && copy.contacts.telegram) contactLinks[2].href = 'https://t.me/' + copy.contacts.telegram.replace(/^@/, '');
    if (contactLinks[3] && copy.contacts.github) contactLinks[3].href = 'https://github.com/' + copy.contacts.github.replace(/^@/, '');
    set('.project-intro .eyebrow', 'project.eyebrow'); set('.project-intro h1', 'project.title');
    set('.project-intro .lead', 'project.description'); set('.choices', 'project.choicesLabel', 'aria-label');
    set('#resume-title', 'resume.heading'); set('#resume-page', 'resume.imageAlt', 'alt');
    set('.map-help', 'ui.mapHelp'); set('.map-frame', 'ui.mapFrameTitle', 'title');
    set('#left', 'ui.mapMoveLeftAria', 'aria-label'); set('#left', 'ui.mapMoveLeft');
    set('#right', 'ui.mapMoveRightAria', 'aria-label'); set('#right', 'ui.mapMoveRight');
    set('.map-toolbar span', 'ui.mapMoveLabel');
    set('#open', 'ui.openPdf'); set('#prev', 'ui.previous'); set('#next', 'ui.next');
    set('#zoom-page', 'ui.openLarge');
    set('.home-bottom .home-button', path.indexOf('/diploma/') !== -1 ? 'ui.backProject' : 'ui.home');
    set('#resume-open', 'ui.openPdf'); set('#resume-download', 'ui.downloadPdf');
    set('#resume-page', 'resume.imageAlt', 'alt');
  }).catch(function () { /* Keep static fallback strings if the optional dictionary cannot load. */ });
}());
