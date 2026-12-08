/* ============================================================
   MILTON CASTAÑEDA — idioma, reloj, fondo vivo y algún gato
   ============================================================ */

(function () {
  'use strict';

  var STORAGE_KEY = 'mc_lang';
  var DEFAULT_LANG = 'es';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var currentLang = DEFAULT_LANG;

  /* ---------- Idioma ---------- */
  function getSavedLang() {
    try { return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG; } catch (e) { return DEFAULT_LANG; }
  }

  function setSavedLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* sin almacenamiento */ }
  }

  function applyLang(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang]').forEach(function (el) {
      el.style.display = el.dataset.lang === lang ? '' : 'none';
    });
    document.querySelectorAll('.lang-switcher button').forEach(function (btn) {
      var on = btn.dataset.setLang === lang;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on);
    });
    updateEdition();
    updateClock();
  }

  /* ---------- Edición del mes y reloj de Guadalajara ---------- */
  function updateEdition() {
    var now = new Date();
    document.querySelectorAll('.edition').forEach(function (el) {
      var lang = el.closest('[data-lang]') ? el.closest('[data-lang]').dataset.lang : currentLang;
      el.textContent = now.toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', {
        month: 'long', year: 'numeric', timeZone: 'America/Mexico_City'
      });
    });
  }

  function updateClock() {
    var el = document.getElementById('clock');
    if (!el) return;
    el.textContent = new Date().toLocaleTimeString('es-MX', {
      hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Mexico_City'
    });
  }

  /* ---------- Fondo: campo de caracteres en fósforo ámbar ---------- */
  function startField() {
    var canvas = document.getElementById('field');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var CELL = 18;
    var GLYPHS = ' .·:;+=*';
    var cols, rows, dpr, t = 0;
    var cat = null; // gato escondido en el campo
    var CAT = '=^.^=';

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(window.innerWidth / CELL);
      rows = Math.ceil(window.innerHeight / CELL);
      ctx.font = '12px "IBM Plex Mono", monospace';
      ctx.textBaseline = 'top';
    }

    // Ondas superpuestas: barato y suave, sin librerías
    function wave(x, y, time) {
      return (
        Math.sin(x * 0.11 + time * 0.6) +
        Math.sin(y * 0.17 - time * 0.4) +
        Math.sin((x + y) * 0.07 + time * 0.3) +
        Math.sin(Math.hypot(x - cols * 0.7, y - rows * 0.3) * 0.15 - time * 0.8)
      ) / 4;
    }

    function draw() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (var y = 0; y < rows; y++) {
        // más visible a la derecha, casi nada detrás del texto principal
        for (var x = 0; x < cols; x++) {
          var v = (wave(x, y, t) + 1) / 2;
          var fade = Math.min(1, Math.max(0.18, (x / cols) * 1.35 - 0.1));
          var idx = Math.floor(v * (GLYPHS.length - 1));
          if (idx === 0) continue;
          ctx.fillStyle = 'rgba(242,181,68,' + (0.07 + v * 0.2) * fade + ')';
          ctx.fillText(GLYPHS[idx], x * CELL, y * CELL);
        }
      }
      if (cat) {
        ctx.fillStyle = 'rgba(242,181,68,' + 0.55 * Math.sin(Math.PI * cat.life) + ')';
        ctx.fillText(CAT, cat.x * CELL, cat.y * CELL);
      }
    }

    function spawnCat() {
      cat = { x: Math.floor(cols * (0.6 + Math.random() * 0.3)), y: Math.floor(Math.random() * (rows - 2)) + 1, life: 0 };
    }

    resize();
    window.addEventListener('resize', resize);

    if (reduceMotion) { draw(); return; }

    var last = 0;
    var nextCat = 12 + Math.random() * 10;
    function loop(ms) {
      if (ms - last > 66) { // ~15 fps: suficiente para un movimiento lento
        t += 0.045;
        if (cat) {
          cat.life += 0.012;
          if (cat.life >= 1) { cat = null; nextCat = t + 20 + Math.random() * 25; }
        } else if (t > nextCat) {
          spawnCat();
        }
        draw();
        last = ms;
      }
      if (!document.hidden) requestAnimationFrame(loop);
    }
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) requestAnimationFrame(loop);
    });
    requestAnimationFrame(loop);
  }

  /* ---------- Easter eggs ---------- */
  function catWalk() {
    var walker = document.querySelector('.walker');
    if (!walker || reduceMotion || walker.classList.contains('go')) return;
    walker.classList.add('go');
    walker.addEventListener('animationend', function done(e) {
      if (e.target !== walker) return;
      walker.classList.remove('go');
      walker.removeEventListener('animationend', done);
    });
  }

  function listenForMeow() {
    var buffer = '';
    document.addEventListener('keydown', function (e) {
      if (e.key.length !== 1) return;
      buffer = (buffer + e.key.toLowerCase()).slice(-4);
      if (buffer === 'meow' || buffer === 'miau') catWalk();
    });
    window.meow = function () { catWalk(); return '=^.^='; };
  }

  function consoleNote() {
    var art = [
      ' /\\_/\\ ',
      '( o.o )   hola, colega curioso.',
      ' > ^ <    escribe "miau" en la página, o meow() aquí.',
      '',
      '          ¿hablamos? info@miltoncastaneda.com'
    ].join('\n');
    try { console.log('%c' + art, 'font-family: monospace; color: #F2B544;'); } catch (e) { /* nada */ }
  }

  /* ---------- Inicio ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    applyLang(getSavedLang());
    document.querySelectorAll('.lang-switcher button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setSavedLang(this.dataset.setLang);
        applyLang(this.dataset.setLang);
      });
    });
    setInterval(updateClock, 15000);
    startField();
    listenForMeow();
    consoleNote();
  });
})();
