(function () {
  'use strict';
  var prefix = 'portfolio-scroll:';
  try {
    var pending = sessionStorage.getItem(prefix + 'restore');
    if (pending === location.pathname) {
      var position = Number(sessionStorage.getItem(prefix + location.pathname));
      sessionStorage.removeItem(prefix + 'restore');
      if (Number.isFinite(position)) {
        function restore() { window.scrollTo(0, position); }
        if (document.readyState === 'complete') requestAnimationFrame(restore);
        else window.addEventListener('load', function () { requestAnimationFrame(restore); }, {once:true});
      }
    }
  } catch (e) {}
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
    var destination = new URL(link.href, location.href);
    if (destination.origin !== location.origin || destination.pathname === location.pathname) return;
    try {
      sessionStorage.setItem(prefix + location.pathname, String(window.scrollY));
      if (link.classList.contains('home-button') || link.dataset.restoreScroll === 'true')
        sessionStorage.setItem(prefix + 'restore', destination.pathname);
      else
        sessionStorage.removeItem(prefix + 'restore');
    } catch (e) {}
  });
}());
