/* Idioma (es/en) y un par de secretos para curiosos. */

(function () {
  'use strict';

  var STORAGE_KEY = 'mc_lang';
  var DEFAULT_LANG = 'es';

  function getSavedLang() {
    try { return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG; } catch (e) { return DEFAULT_LANG; }
  }

  function setSavedLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* sin almacenamiento */ }
  }

  function applyLang(lang) {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang]').forEach(function (el) {
      el.style.display = el.dataset.lang === lang ? '' : 'none';
    });
    document.querySelectorAll('.lang-switcher button').forEach(function (btn) {
      var on = btn.dataset.setLang === lang;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on);
    });
  }

  // Escribir "miau" o "meow" hace que el gato del árbol conteste
  function listenForMeow() {
    var buffer = '';
    document.addEventListener('keydown', function (e) {
      if (!e.key || e.key.length !== 1) return;
      buffer = (buffer + e.key.toLowerCase()).slice(-4);
      if ((buffer === 'miau' || buffer === 'meow') && window.mcScene) window.mcScene.meow();
    });
  }

  function consoleNote() {
    var art = [
      '  /\\_/\\       hola. el gato del árbol contesta si escribes "miau".',
      ' ( o.o )      Nala, Chapo y el hámster no contestan nada.',
      '  > ^ <',
      '              info@miltoncastaneda.com'
    ].join('\n');
    try { console.log('%c' + art, 'font-family: monospace; color: #416839;'); } catch (e) { /* nada */ }
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(getSavedLang());
    document.querySelectorAll('.lang-switcher button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setSavedLang(this.dataset.setLang);
        applyLang(this.dataset.setLang);
      });
    });
    listenForMeow();
    consoleNote();
  });
})();
