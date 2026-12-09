/* ============================================================
   Zhihao Zhou · personal homepage
   Progressive enhancement only: without JS every piece of
   content stays visible and every anchor still works.
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var nav = doc.querySelector('.site-nav');
  var progress = doc.getElementById('progress');
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav-links a'));
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- scroll progress + nav state ---------- */
  function onScroll() {
    var top = window.pageYOffset || root.scrollTop;
    if (nav) nav.classList.toggle('is-scrolled', top > 8);

    if (progress) {
      var scrollable = root.scrollHeight - window.innerHeight;
      var ratio = scrollable > 0 ? Math.min(1, Math.max(0, top / scrollable)) : 0;
      progress.style.width = (ratio * 100).toFixed(2) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- active nav item ---------- */
  if ('IntersectionObserver' in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (link) {
      var id = link.getAttribute('href').replace('#', '');
      byId[id] = link;
    });

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) { link.classList.remove('is-active'); });
        var active = byId[entry.target.id];
        if (active) active.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    Object.keys(byId).forEach(function (id) {
      var section = doc.getElementById(id);
      if (section) spy.observe(section);
    });
  }

  /* ---------- email: copy address with visible feedback ---------- */
  var toast = doc.getElementById('email-toast');
  var toastTimer;

  function showEmailToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2600);
  }

  function copyEmail(email) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(function () {
        showEmailToast('邮箱已复制：' + email);
      }).catch(function () {
        showEmailToast('邮箱：' + email);
      });
    } else {
      showEmailToast('邮箱：' + email);
    }
  }

  Array.prototype.forEach.call(doc.querySelectorAll('.js-email'), function (link) {
    link.addEventListener('click', function () {
      copyEmail(link.getAttribute('data-email') || 'zzh76@whut.edu.cn');
    });
  });

  /* ---------- reveal on scroll ---------- */
  var targets = doc.querySelectorAll(
    '.bio-section, .social-links, .edu-item, .grade-card, .project-item,' +
    ' .award-group, .skill-card, .contact-card, .site-footer'
  );

  if (reduceMotion || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('reveal', 'is-in'); });
    return;
  }

  var revealer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      revealer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

  Array.prototype.forEach.call(targets, function (el, i) {
    var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
    el.style.transitionDelay = Math.min(siblings, 4) * 55 + 'ms';
    el.classList.add('reveal');
    revealer.observe(el);
    // Anything already inside the first viewport shows immediately.
    var rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) el.classList.add('is-in');
  });
})();
