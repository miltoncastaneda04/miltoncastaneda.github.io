/* Menú del celular: una barrita abajo con un punto por bloque y el nombre del bloque actual.
   Al tocarla se abre una hoja con la lista de bloques, el mapa y los botones
   (idioma, ciudad, sonido, hora), que en la computadora viven en la orilla. */

{
  const MC = window.MC;
  const mq = matchMedia('(max-width: 700px)');
  const side = document.querySelector('.side');
  const controls = document.querySelector('.controls');
  const map = document.querySelector('.map');
  if (!side || !controls) throw new Error('sin menú');

  const links = [...side.querySelectorAll('a[href]')];
  const targets = links.map((a) => document.querySelector(a.getAttribute('href')));

  const bar = document.createElement('nav');
  bar.className = 'mbar';
  bar.setAttribute('data-es-aria', 'Bloques del CV');
  bar.setAttribute('data-en-aria', 'CV sections');
  bar.setAttribute('aria-label', MC.t ? MC.t('Bloques del CV', 'CV sections') : 'Bloques del CV');
  bar.innerHTML = '<button class="mbar-toggle" type="button" aria-expanded="false"><span class="mbar-dots"></span><span class="mbar-name"></span></button>';
  const toggle = bar.querySelector('.mbar-toggle');
  const dots = bar.querySelector('.mbar-dots');
  const name = bar.querySelector('.mbar-name');
  links.forEach((a, i) => {
    const d = document.createElement('i');
    if (a.closest('.game-link')) d.className = 'pad';
    dots.appendChild(d);
  });

  const sheet = document.createElement('div');
  sheet.className = 'msheet';
  sheet.hidden = true;
  sheet.innerHTML = '<ol class="msheet-list"></ol><div class="msheet-foot"><div class="msheet-tools"></div></div>';
  const list = sheet.querySelector('.msheet-list');
  const foot = sheet.querySelector('.msheet-foot');
  const tools = sheet.querySelector('.msheet-tools');
  links.forEach((a, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = a.innerHTML;
    if (a.closest('.game-link')) li.className = 'game';
    b.addEventListener('click', () => { close(); MC.goTo && MC.goTo(targets[i]); });
    li.appendChild(b);
    list.appendChild(li);
  });
  document.body.append(sheet, bar);

  function open() { sheet.hidden = false; toggle.setAttribute('aria-expanded', 'true'); requestAnimationFrame(() => sheet.classList.add('open')); }
  function close() { sheet.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!sheet.classList.contains('open')) sheet.hidden = true; }, 220); }
  toggle.addEventListener('click', () => (sheet.hidden ? open() : close()));
  document.addEventListener('pointerdown', (e) => { if (!sheet.hidden && !e.target.closest('.msheet, .mbar')) close(); });

  // en el celular, los botones y el mapa se mudan a la hoja; en la compu regresan a su lugar
  const tools0 = ['lang', 'city', 'sound', 'daynight'].map((id) => document.getElementById(id)).filter(Boolean);
  const mapHome = map ? { parent: map.parentNode, next: map.nextSibling } : null;
  function place() {
    if (mq.matches) {
      tools0.forEach((b) => tools.appendChild(b));
      if (map) foot.insertBefore(map, tools);
    } else {
      tools0.slice().reverse().forEach((b) => controls.insertBefore(b, controls.firstChild));
      if (map && mapHome) mapHome.parent.insertBefore(map, mapHome.next);
      close();
    }
  }
  mq.addEventListener('change', place);
  place();

  // el bloque actual, según lo que está a media pantalla
  let cur = -1;
  function track() {
    const mid = innerHeight * 0.5;
    let idx = 0;
    targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < mid) idx = i; });
    if (MC.plaza && MC.plaza.p > 0.6) idx = targets.length - 1;
    if (idx === cur) return;
    cur = idx;
    [...dots.children].forEach((d, i) => d.classList.toggle('on', i === idx));
    [...list.children].forEach((li, i) => li.classList.toggle('on', i === idx));
    name.innerHTML = links[idx].innerHTML.replace(/<svg[\s\S]*?<\/svg>/, '').replace(/<span class="dot"><\/span>/, '');
  }
  addEventListener('scroll', track, { passive: true });
  document.addEventListener('mc:lang', () => { cur = -1; track(); });
  document.addEventListener('mc:city', () => { cur = -1; track(); });
  track();
}
