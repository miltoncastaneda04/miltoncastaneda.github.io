/* Español o inglés. Se elige por el navegador la primera vez, se puede forzar con
   ?lang=en o ?lang=es, y el botón ES/EN lo cambia y lo recuerda.
   Los textos de la página van en pares: data-lang="es" y data-lang="en".
   Los atributos (aria-label, title) van como data-es-aria / data-en-aria, etc. */

{
  const MC = window.MC = window.MC || { themes: {} };
  const html = document.documentElement;
  const params = new URLSearchParams(location.search);

  let lang = params.get('lang');
  if (lang !== 'es' && lang !== 'en') {
    try { lang = localStorage.getItem('mc-lang'); } catch (e) { lang = null; }
  }
  if (lang !== 'es' && lang !== 'en') {
    const nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'es';
    lang = /^es\b/i.test(nav) ? 'es' : 'en';
  }

  function apply() {
    html.dataset.ui = lang;
    html.lang = lang === 'es' ? 'es-MX' : 'en';
    for (const el of document.querySelectorAll('[data-es-aria], [data-es-title]')) {
      const aria = el.getAttribute(`data-${lang}-aria`), title = el.getAttribute(`data-${lang}-title`);
      if (aria) el.setAttribute('aria-label', aria);
      if (title) el.title = title;
    }
    const b = document.getElementById('lang');
    if (b) {
      b.querySelector('b').textContent = lang === 'es' ? 'EN' : 'ES';
      b.setAttribute('aria-label', lang === 'es' ? 'Read in English' : 'Leer en español');
      b.title = lang === 'es' ? 'English' : 'Español';
    }
    const desc = document.querySelector('meta[name="description"]');
    if (desc && desc.dataset[lang]) desc.content = desc.dataset[lang];
    if (document.body) document.dispatchEvent(new CustomEvent('mc:lang', { detail: lang }));
  }

  MC.t = (es, en) => (lang === 'en' ? en : es);
  Object.defineProperty(MC, 'lang', { get: () => lang });
  MC.setLang = (l) => {
    lang = l;
    try { localStorage.setItem('mc-lang', l); } catch (e) { /* nada */ }
    apply();
  };

  html.dataset.ui = lang;
  const init = () => {
    const b = document.getElementById('lang');
    if (b) b.addEventListener('click', () => MC.setLang(lang === 'es' ? 'en' : 'es'));
    apply();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}
