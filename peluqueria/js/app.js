/* Maison Lumen · demostración. Todo ocurre en el navegador: no se envía ni se guarda nada. */
(() => {
  'use strict';

  const SERVICIOS = [
    { id: 'm1', para: 'mujer', n: 'Corte y estilo', d: 'Asesoría de imagen, lavado, corte y secado.', p: 55000, min: 60 },
    { id: 'm2', para: 'mujer', n: 'Cepillado', d: 'Lavado y cepillado con acabado a tu gusto.', p: 35000, min: 45 },
    { id: 'm3', para: 'mujer', n: 'Tinte de raíz', d: 'Color uniforme en raíces, con tratamiento protector.', p: 95000, min: 90 },
    { id: 'm4', para: 'mujer', n: 'Balayage', d: 'Luces suaves y naturales, con matiz a medida.', p: 260000, min: 180 },
    { id: 'm5', para: 'mujer', n: 'Keratina', d: 'Alisado nutritivo para controlar el frizz.', p: 180000, min: 150 },
    { id: 'm6', para: 'mujer', n: 'Peinado para evento', d: 'Recogidos y ondas para matrimonios y grados.', p: 90000, min: 75 },
    { id: 'h1', para: 'hombre', n: 'Corte clásico', d: 'Corte a tijera o máquina, con lavado.', p: 30000, min: 40 },
    { id: 'h2', para: 'hombre', n: 'Corte + barba', d: 'Corte completo y perfilado de barba.', p: 45000, min: 60 },
    { id: 'h3', para: 'hombre', n: 'Degradado y diseño', d: 'Degradado limpio y líneas a pedido.', p: 35000, min: 50 },
    { id: 'h4', para: 'hombre', n: 'Afeitado con toalla caliente', d: 'Afeitado tradicional con navaja y aceites.', p: 35000, min: 40 },
    { id: 'h5', para: 'hombre', n: 'Arreglo de barba', d: 'Perfilado y cuidado de barba.', p: 20000, min: 25 },
    { id: 'h6', para: 'hombre', n: 'Camuflaje de canas', d: 'Color natural para disimular canas.', p: 50000, min: 45 },
    { id: 't1', para: 'todos', n: 'Corte infantil', d: 'Corte para niños y niñas, con paciencia.', p: 25000, min: 30 },
    { id: 't2', para: 'todos', n: 'Hidratación profunda', d: 'Mascarilla nutritiva para cualquier tipo de cabello.', p: 60000, min: 45 },
  ];

  const EQUIPO = [
    { id: 'e1', n: 'Valentina', rol: 'Color y balayage', para: ['mujer', 'todos'] },
    { id: 'e2', n: 'Camila', rol: 'Corte, peinados y eventos', para: ['mujer', 'todos'] },
    { id: 'e3', n: 'Santiago', rol: 'Barbero · degradados', para: ['hombre', 'todos'] },
    { id: 'e4', n: 'Mateo', rol: 'Barbero · barba y navaja', para: ['hombre', 'todos'] },
  ];

  const TEXTOS = {
    todos: { em: 'verte como quieres', lead: 'Corte, color y cuidado para ella y para él, con cita en línea y sin esperas largas.', tit: 'Todo lo que ofrecemos' },
    mujer: { em: 'sentirte increíble', lead: 'Color, corte y tratamientos pensados para ti. Elige estilista, día y hora desde tu celular.', tit: 'Servicios para ella' },
    hombre: { em: 'salir con estilo', lead: 'Cortes, degradados y barba con navaja. Un buen barbero, tu hora y sin filas.', tit: 'Servicios para él' },
  };
  const COLOR_META = { todos: '#F6EFE9', mujer: '#FBF1EF', hombre: '#14181C' };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pesos = (n) => '$' + n.toLocaleString('es-CO');
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v);
    }
    for (const k of kids) e.append(k);
    return e;
  };

  const estado = { estilo: 'todos', servicio: '', estilista: 'cualquiera', fecha: '', hora: '' };

  /* Disponibilidad inventada pero estable: el mismo día y la misma hora siempre dan lo mismo. */
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  const HORAS = [9, 10, 11, 12, 14, 15, 16, 17];
  const libre = (fecha, h, est) => hash(`${fecha}|${h}|${est}`) > 0.28;
  const horaTxt = (h) => `${h > 12 ? h - 12 : h}:00 ${h >= 12 ? 'p. m.' : 'a. m.'}`;
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  function dias() {
    const out = [];
    const d = new Date(); d.setHours(12, 0, 0, 0);
    while (out.length < 14) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) out.push(new Date(d)); }
    return out;
  }
  const DIAS = dias();
  const fechaLarga = (f) => new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(f + 'T12:00:00'));

  function visibles() { return SERVICIOS.filter((s) => estado.estilo === 'todos' || s.para === estado.estilo || s.para === 'todos'); }
  function estilistasVisibles() { return EQUIPO.filter((e) => e.para.includes(estado.estilo)); }

  function pintarServicios() {
    const cont = $('#lista-servicios'); cont.replaceChildren();
    const lista = visibles();
    lista.forEach((s, i) => {
      const etq = s.para === 'mujer' ? 'Ella' : s.para === 'hombre' ? 'Él' : 'Para todos';
      const card = el('article', { class: 'serv', style: `animation-delay:${i * 40}ms` },
        el('span', { class: 'etq' }, etq),
        el('h3', {}, s.n),
        el('p', {}, s.d),
        el('div', { class: 'pie-s' },
          el('span', { class: 'precio' }, pesos(s.p), el('span', { class: 'dur' }, `${s.min} min`)),
          el('button', { type: 'button', onclick: () => { estado.servicio = s.id; sincronizar(); $('#reserva').scrollIntoView({ behavior: 'smooth' }); } }, 'Reservar')));
      cont.append(card);
    });
  }

  function pintarEquipo() {
    const cont = $('#lista-equipo'); cont.replaceChildren();
    EQUIPO.filter((e) => estado.estilo === 'todos' || e.para.includes(estado.estilo)).forEach((e, i) => {
      cont.append(el('article', { class: 'pers', style: `animation-delay:${i * 50}ms` },
        el('div', { class: 'mono' }, e.n[0]), el('h3', {}, e.n), el('p', {}, e.rol)));
    });
  }

  function pintarSelect() {
    const sel = $('#sel-servicio'); sel.replaceChildren(el('option', { value: '' }, 'Elige un servicio…'));
    visibles().forEach((s) => sel.append(el('option', { value: s.id }, `${s.n} · ${pesos(s.p)}`)));
    if (!visibles().some((s) => s.id === estado.servicio)) estado.servicio = '';
    sel.value = estado.servicio;
  }

  function pintarEstilistas() {
    const cont = $('#opts-estilista'); cont.replaceChildren();
    const lista = [{ id: 'cualquiera', n: 'Cualquiera disponible', rol: 'El primero que esté libre' }, ...estilistasVisibles()];
    if (!lista.some((e) => e.id === estado.estilista)) estado.estilista = 'cualquiera';
    lista.forEach((e) => {
      const b = el('button', { type: 'button', class: 'opt', role: 'radio', 'aria-checked': String(e.id === estado.estilista), onclick: () => { estado.estilista = e.id; estado.hora = ''; sincronizar(); } },
        el('span', { class: 'mono' }, e.id === 'cualquiera' ? '★' : e.n[0]),
        el('span', {}, e.n, el('small', {}, e.rol)));
      cont.append(b);
    });
  }

  function pintarDias() {
    const cont = $('#dias'); cont.replaceChildren();
    if (!estado.fecha) estado.fecha = iso(DIAS[0]);
    DIAS.forEach((d) => {
      const f = iso(d);
      const nom = new Intl.DateTimeFormat('es-CO', { weekday: 'short' }).format(d).replace('.', '');
      cont.append(el('button', { type: 'button', class: 'dia', role: 'radio', 'aria-checked': String(f === estado.fecha), onclick: () => { estado.fecha = f; estado.hora = ''; sincronizar(); } },
        nom, el('b', {}, String(d.getDate()))));
    });
  }

  function pintarHoras() {
    const cont = $('#horas'); cont.replaceChildren();
    if (estado.hora && !libre(estado.fecha, +estado.hora, estado.estilista)) estado.hora = '';
    const dispo = HORAS.filter((h) => !(new Date(estado.fecha + 'T12:00:00').getDay() === 6 && h >= 17));
    dispo.forEach((h) => {
      const ok = libre(estado.fecha, h, estado.estilista);
      const b = el('button', { type: 'button', class: 'hora', role: 'radio', 'aria-checked': String(estado.hora === String(h)),
        onclick: () => { estado.hora = String(h); sincronizar(); } }, horaTxt(h));
      if (!ok) b.disabled = true;
      cont.append(b);
    });
  }

  function pintarResumen() {
    const dl = $('#resumen'); dl.replaceChildren();
    const s = SERVICIOS.find((x) => x.id === estado.servicio);
    const e = EQUIPO.find((x) => x.id === estado.estilista);
    const fila = (t, v) => { dl.append(el('div', {}, el('dt', {}, t), el('dd', {}, v))); };
    fila('Servicio', s ? s.n : '—');
    fila('Estilista', e ? e.n : 'Cualquiera disponible');
    fila('Día', estado.fecha ? fechaLarga(estado.fecha) : '—');
    fila('Hora', estado.hora ? horaTxt(+estado.hora) : '—');
    fila('Precio de ejemplo', s ? pesos(s.p) : '—');
  }

  function pintarEstilo() {
    document.body.dataset.estilo = estado.estilo;
    $$('[data-estilo-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.estiloBtn === estado.estilo)));
    const t = TEXTOS[estado.estilo];
    $('#hero-em').textContent = t.em; $('#hero-lead').textContent = t.lead; $('#serv-titulo').textContent = t.tit;
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = COLOR_META[estado.estilo];
  }

  function sincronizar() { pintarEstilo(); pintarServicios(); pintarEquipo(); pintarSelect(); pintarEstilistas(); pintarDias(); pintarHoras(); pintarResumen(); }

  function elegirEstilo(e) {
    estado.estilo = e; estado.estilista = 'cualquiera'; estado.hora = '';
    try { const u = new URL(location.href); if (e === 'todos') u.searchParams.delete('estilo'); else u.searchParams.set('estilo', e); history.replaceState(null, '', u); } catch (_) { /* sin historial: no pasa nada */ }
    sincronizar();
  }

  function error(cual, msg) { const p = $(`[data-err="${cual}"]`); p.textContent = msg; p.hidden = false; }
  function limpiarErrores() { $$('.err').forEach((p) => { p.hidden = true; }); }

  $$('[data-estilo-btn]').forEach((b) => b.addEventListener('click', () => elegirEstilo(b.dataset.estiloBtn)));
  $('#sel-servicio').addEventListener('change', (ev) => { estado.servicio = ev.target.value; pintarResumen(); });

  $('#form').addEventListener('submit', (ev) => {
    ev.preventDefault(); limpiarErrores();
    const nombre = $('#nombre').value.trim(); const cel = $('#celular').value.replace(/\D/g, '');
    let bien = true;
    if (!estado.servicio) { error('servicio', 'Elige un servicio.'); bien = false; }
    if (!estado.hora) { error('hora', 'Elige una hora disponible.'); bien = false; }
    if (nombre.length < 2 || cel.length < 7) { error('datos', 'Escribe tu nombre y un celular (puede ser inventado).'); bien = false; }
    if (!bien) return;
    const s = SERVICIOS.find((x) => x.id === estado.servicio);
    const e = EQUIPO.find((x) => x.id === estado.estilista);
    $('#ok-txt').textContent = `${nombre}, te esperamos el ${fechaLarga(estado.fecha)} a las ${horaTxt(+estado.hora)} para “${s.n}” con ${e ? e.n : 'el primer estilista libre'}.`;
    $('#form').hidden = true; const ok = $('#ok'); ok.hidden = false; ok.focus();
  });
  $('#otra').addEventListener('click', () => {
    $('#ok').hidden = true; $('#form').hidden = false; $('#form').reset(); estado.servicio = ''; estado.hora = ''; sincronizar();
  });

  const inicial = new URLSearchParams(location.search).get('estilo');
  if (inicial && TEXTOS[inicial]) estado.estilo = inicial;
  sincronizar();
})();
