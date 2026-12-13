(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* Mobile Navigation */
  var toggle = document.querySelector('.navtoggle');
  var nav = document.getElementById('hauptnav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        nav.classList.remove('is-open');
      }
    });
  }

  /* 3D-Tilt der Leistungskarten */
  var MAX = 9;
  document.querySelectorAll('.tilt').forEach(function (card) {
    var frame = null;
    function onMove(e) {
      if (reduceMotion.matches || !finePointer.matches) return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(function () {
        var rx = (0.5 - py) * MAX * 2;
        var ry = (px - 0.5) * MAX * 2;
        card.classList.add('is-tilting');
        card.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-6px)';
        card.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      });
    }
    function onLeave() {
      if (frame) cancelAnimationFrame(frame);
      card.classList.remove('is-tilting');
      card.style.transform = '';
    }
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
  });

  /* Ablauf-Streifen mit Pfeiltasten */
  var strip = document.querySelector('.strip');
  var arrows = document.querySelectorAll('.arrow');
  if (strip && arrows.length) {
    function stepWidth() {
      var first = strip.querySelector('.step');
      if (!first) return strip.clientWidth;
      var gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
      return first.getBoundingClientRect().width + gap;
    }
    function update() {
      var max = strip.scrollWidth - strip.clientWidth - 2;
      arrows[0].disabled = strip.scrollLeft <= 2;
      arrows[1].disabled = strip.scrollLeft >= max;
    }
    arrows.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = Number(btn.getAttribute('data-dir')) || 1;
        strip.scrollBy({ left: dir * stepWidth(), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      });
    });
    strip.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        strip.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * stepWidth(), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      }
    });
    strip.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
