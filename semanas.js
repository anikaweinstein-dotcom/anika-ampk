(() => {
  const S = window.SEMANAS || [];
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const d = iso => { const [a, m, x] = iso.split('-').map(Number); return new Date(a, m - 1, x); };
  const corto = f => f.getDate() + ' ' + MESES[f.getMonth()];
  const hoyISO = (() => { const n = new Date(); return [n.getFullYear(), String(n.getMonth() + 1).padStart(2, '0'), String(n.getDate()).padStart(2, '0')].join('-'); })();

  const CUENTAS = [
    ['fl-ig', 'Farmaland', 'Instagram', 'fl'],
    ['fl-tt', 'Farmaland', 'TikTok', 'fl'],
    ['ns-ig', 'Nutrisuple', 'Instagram', 'ns'],
    ['ns-tt', 'Nutrisuple', 'TikTok', 'ns'],
  ];
  const ET = { mega: 'Mega viral', viral: 'Viral', alan: 'Video de Alan', propio: 'Edición nueva', drive: 'Del Drive' };

  const REGLAS = [
    ['Títulos y textos', [
      'Siempre nombrar la marca: «¿Ya probaste Goodskin, el colágeno bebible?», no solo «el colágeno».',
      'Títulos con pregunta o «cómo…» sobre un problema real, con número o edad: «Cómo bajar de peso después de los 40».',
      'La descripción explica qué es cada producto y para qué ayuda.',
      'Siempre «ayuda a…», nunca «cura» ni «trata».',
      'Cierre: «Conseguilo en farmacias de todo el país y en Nutrisuple» (o «en Farmaland»).',
      'Línea legal en todo: «Suplemento dietario. Suplementa dietas insuficientes. Consulte a su médico y/o farmacéutico.»',
    ]],
    ['Qué videos van', [
      'Primero los mega virales; después se intercalan con el resto.',
      'Se elige por lo que se hizo viral, no por gusto. Material hay de sobra.',
      'Los que más se buscan: Floragut B420, Creatina HCL, Metasitol y Telomerina. HCL y B420 se pueden repetir.',
      'El mismo video se puede probar con otro título, sobre todo en TikTok.',
      'Alternar videos de médicos (Lapman, Milton Dan con colaboración de @drmiltondan).',
      'La parte que explica la hacen las nutricionistas; nosotros mostramos el producto.',
    ]],
    ['Cómo se ven', [
      'Nada de IA mal usada: ni personas, ni envases, ni etiquetas hechos con IA. Mejor foto real.',
      'Foto real del producto con los datos en grande (AMPK Protein: 20 g de proteína, menos de 100 calorías).',
      'Mostrar cómo se usa cada producto, solo con manos: el polvo cayendo, la cápsula al vaso, cada sabor.',
      'Clips de tele sin zoom grande, para que no se vean pixelados.',
      'En TikTok, música viral y cosas sencillas.',
    ]],
    ['Por cuenta', [
      'Se publica de lunes a viernes. Los fines de semana no se sube nada.',
      '3 videos por día en cada red.',
      'Farmaland: los mismos 3 videos en Instagram y en TikTok. Cuando un video anda, dejarlo correr.',
      'Nutrisuple: otros 3 videos, los mismos en Instagram y en TikTok. En Instagram, además, fotos de producto.',
      'Un video que va en Farmaland no va en Nutrisuple hasta una semana después.',
      'No repetir siempre lo mismo en las dos marcas.',
    ]],
  ];

  let sem = S.length - 1;
  const semanaHoy = S.findIndex(s => s.dias.some(x => x.fecha === hoyISO) || s.grabar.some(x => x.fecha === hoyISO));
  if (semanaHoy >= 0) sem = semanaHoy;
  let filtro = 'todas';

  const rango = s => {
    const l = d(s.lunes), b = new Date(l); b.setDate(l.getDate() + 6);
    const a = s.dias.length ? d(s.dias[0].fecha) : l;
    return (a.getMonth() === b.getMonth() ? a.getDate() : corto(a)) + ' al ' + corto(b);
  };

  const portada = x => !x.img ? '' : x.vid
    ? `<button class="tapa" data-vid="${esc(x.vid)}" data-img="${esc(x.img)}" aria-label="Ver video: ${esc(x.t)}"><img loading="lazy" src="${esc(x.img)}" alt=""><span class="play" aria-hidden="true">▶</span></button>`
    : `<button class="tapa" data-big="${esc(x.img)}" aria-label="Ver portada: ${esc(x.t)}"><img loading="lazy" src="${esc(x.img)}" alt=""></button>`;

  const pieza = x => `<div class="pz">${portada(x)}<div class="pzt">
    <span class="et ${x.et}">${ET[x.et]}</span>${x.sub ? '<span class="ok">✓ Ya subido</span>' : ''}
    <span class="t">${esc(x.t)}</span>
    <span class="m">${esc(x.p)} · ${esc(x.tipo)}</span>
    ${x.desc ? `<details class="txt"><summary>Texto para publicar</summary><div>${esc(x.desc)}${x.tags ? `<p>${esc(x.tags)}</p>` : ''}${x.com ? `<p><b>Comentario fijado:</b> ${esc(x.com)}</p>` : ''}</div></details>` : ''}
  </div></div>`;

  function pintar() {
    const s = S[sem];
    if (!s) { $('dias').innerHTML = '<p class="vacio">Todavía no hay semanas compartidas.</p>'; return; }

    $('weeks').innerHTML = S.map((w, i) => `<button role="tab" aria-selected="${i === sem}" data-i="${i}">${i === semanaHoy ? 'Esta semana' : 'Semana ' + (i + 1)}<small>${rango(w)}</small></button>`).join('');

    const cs = filtro === 'todas' ? CUENTAS : CUENTAS.filter(c => c[0] === filtro);
    const todas = s.dias.flatMap(x => cs.flatMap(c => x[c[0]] || []));
    const cuenta = k => todas.filter(x => x.et === k).length;
    $('resumen').innerHTML = [
      [todas.length, 'publicaciones'],
      [cuenta('mega') + cuenta('viral'), 'virales y mega virales'],
      [cuenta('alan'), 'videos tuyos'],
      [s.grabar.length, 'para grabar'],
    ].map(([n, t]) => `<div class="num"><b>${n}</b><span>${t}</span></div>`).join('');

    $('filtros').innerHTML = [['todas', 'Todas las cuentas'], ...CUENTAS.map(c => [c[0], c[1] + ' ' + c[2]])]
      .map(([k, t]) => `<button data-f="${k}" aria-pressed="${k === filtro}">${t}</button>`).join('');

    $('dias').innerHTML = s.dias.map(x => `<section class="dia">
      <h3>${esc(x.nombre)}${x.fecha === hoyISO ? '<span class="hoy">Hoy</span>' : ''}</h3>
      <div class="cuentas">${cs.map(([k, m, red, cl]) => `<div class="cuenta ${cl}"><h4>${m} <span>· ${red}</span></h4>${(x[k] || []).length ? x[k].map(pieza).join('') : '<p class="vacio">Nada este día.</p>'}</div>`).join('')}</div>
    </section>`).join('');

    $('grabar-sec').hidden = !s.grabar.length;
    $('grabar').innerHTML = s.grabar.map(g => `<div class="grab">
      <span class="m">${esc(g.nombre)} · ${esc(g.cuenta)} · ${esc(g.p)}</span>
      <div class="t">${esc(g.t)}</div>
      <ol>${g.tomas.map(t => `<li>${esc(t)}</li>`).join('')}</ol>
      ${g.pantalla ? `<span class="pant">${esc(g.pantalla)}</span>` : ''}
    </div>`).join('');
  }

  $('reglas').innerHTML = REGLAS.map(([h, l]) => `<div class="regla"><h3>${h}</h3><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
  $('weeks').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { sem = +b.dataset.i; pintar(); } });
  $('filtros').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; pintar(); } });

  // Ver video o portada en grande. Sin botón de descarga ni menú del clic derecho.
  const dlg = $('ver'), caja = $('ver-caja');
  $('dias').addEventListener('click', e => {
    const b = e.target.closest('.tapa'); if (!b) return;
    caja.innerHTML = b.dataset.vid
      ? `<video src="${b.dataset.vid}" poster="${b.dataset.img}" controls autoplay playsinline controlslist="nodownload noplaybackrate" disablepictureinpicture></video>`
      : `<img src="${b.dataset.big}" alt="">`;
    dlg.showModal();
  });
  const cerrar = () => { dlg.close(); };
  $('ver-x').onclick = cerrar;
  dlg.addEventListener('click', e => { if (e.target === dlg) cerrar(); });
  dlg.addEventListener('close', () => { caja.innerHTML = ''; });
  dlg.addEventListener('contextmenu', e => e.preventDefault());
  $('dias').addEventListener('contextmenu', e => { if (e.target.closest('.tapa')) e.preventDefault(); });
  pintar();
})();
