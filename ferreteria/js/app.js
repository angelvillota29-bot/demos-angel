/* Torre & Clavo · demostración. Todo ocurre en el navegador: no se envía ni se guarda nada. */
(() => {
  'use strict';

  /* tipo: 'f' = ferretería, 'a' = almacén. est: ok | poco | pedido. Precios de ejemplo. */
  const P = [
    ['Martillo de uña 16 oz', 'f', 'Herramientas', 'martillo', 28000, 'ok'],
    ['Juego de destornilladores x6', 'f', 'Herramientas', 'destornillador', 36000, 'ok'],
    ['Taladro percutor 600 W', 'f', 'Herramientas', 'taladro', 189000, 'poco'],
    ['Llave ajustable 10"', 'f', 'Herramientas', 'llave', 24000, 'ok'],
    ['Cinta métrica 5 m', 'f', 'Herramientas', 'cinta', 12000, 'ok'],
    ['Escalera de tijera 6 pasos', 'f', 'Herramientas', 'escalera', 245000, 'pedido'],
    ['Bombillo LED 9 W', 'f', 'Eléctrico', 'bombillo', 6500, 'ok'],
    ['Extensión 3 m con toma', 'f', 'Eléctrico', 'enchufe', 22000, 'ok'],
    ['Tubo PVC 1/2" x 6 m', 'f', 'Plomería', 'tubo', 15500, 'ok'],
    ['Grifo para lavamanos', 'f', 'Plomería', 'grifo', 48000, 'poco'],
    ['Vinilo blanco, galón', 'f', 'Pintura', 'balde', 62000, 'ok'],
    ['Brocha de 3 pulgadas', 'f', 'Pintura', 'brocha', 9500, 'ok'],
    ['Cemento gris 50 kg', 'f', 'Construcción', 'ladrillo', 31000, 'ok'],
    ['Casco de seguridad', 'f', 'Seguridad', 'casco', 18000, 'ok'],
    ['Candado de 50 mm', 'f', 'Seguridad', 'candado', 21000, 'ok'],
    ['Juego de ollas x5', 'a', 'Cocina', 'olla', 159000, 'ok'],
    ['Licuadora 600 W', 'a', 'Cocina', 'licuadora', 129000, 'poco'],
    ['Sartén antiadherente 26 cm', 'a', 'Cocina', 'sarten', 45000, 'ok'],
    ['Termo de 1 litro', 'a', 'Cocina', 'termo', 39000, 'ok'],
    ['Juego de platos x12', 'a', 'Cocina', 'platos', 110000, 'ok'],
    ['Ventilador de mesa', 'a', 'Hogar', 'ventilador', 89000, 'ok'],
    ['Lámpara de mesa', 'a', 'Hogar', 'lampara', 54000, 'ok'],
    ['Plancha a vapor', 'a', 'Hogar', 'plancha', 95000, 'pedido'],
    ['Silla plástica', 'a', 'Hogar', 'silla', 35000, 'ok'],
    ['Organizador plástico', 'a', 'Hogar', 'caja', 24000, 'ok'],
    ['Cobija doble', 'a', 'Textiles', 'cobija', 78000, 'ok'],
    ['Toalla de baño', 'a', 'Textiles', 'toalla', 28000, 'ok'],
  ].map(([n, t, c, g, p, e], i) => ({ id: i, n, t, c, g, p, e, ref: 'TC-' + String(1000 + i * 7) }));

  const EST = { ok: 'Disponible', poco: 'Pocas unidades', pedido: 'Bajo pedido' };
  const TITULO = { todo: 'Todos los productos', ferreteria: 'Ferretería', almacen: 'Almacén' };
  const COLOR_META = { todo: '#F4F2EC', ferreteria: '#F6F3EA', almacen: '#F3F5F9' };

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pesos = (n) => '$' + n.toLocaleString('es-CO');
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
    for (const k of kids) e.append(k);
    return e;
  };
  function icono(g) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true');
    const gr = document.createElementNS(NS, 'g');
    for (const [k, v] of Object.entries({ fill: 'none', stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) gr.setAttribute(k, v);
    const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#g-' + g); gr.append(u); s.append(gr); return s;
  }

  const estado = { tipo: 'todo', cat: 'Todas', q: '', lista: new Map() };
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  const delTipo = () => P.filter((p) => estado.tipo === 'todo' || (estado.tipo === 'ferreteria' ? p.t === 'f' : p.t === 'a'));

  function pintarCats() {
    const cont = $('#cats'); cont.replaceChildren();
    const cats = ['Todas', ...new Set(delTipo().map((p) => p.c))];
    if (!cats.includes(estado.cat)) estado.cat = 'Todas';
    cats.forEach((c) => cont.append(el('button', { type: 'button', class: 'cat', 'aria-pressed': String(c === estado.cat), onclick: () => { estado.cat = c; pintar(); } }, c)));
  }

  function pintarProductos() {
    const cont = $('#productos'); cont.replaceChildren();
    const q = norm(estado.q.trim());
    const lista = delTipo().filter((p) => (estado.cat === 'Todas' || p.c === estado.cat) && (!q || norm(p.n + ' ' + p.c).includes(q)));
    $('#vacio').hidden = lista.length > 0;
    $('#cuenta-res').textContent = estado.q ? `${lista.length} resultado${lista.length === 1 ? '' : 's'} para “${estado.q}”` : `${lista.length} productos`;
    lista.forEach((p, i) => {
      const en = estado.lista.has(p.id);
      cont.append(el('article', { class: 'prod', style: `animation-delay:${Math.min(i, 12) * 30}ms` },
        el('div', { class: 'foto' }, icono(p.g)),
        el('div', { class: 'cuerpo' },
          el('span', { class: 'cat-t' }, p.c), el('h3', {}, p.n), el('span', { class: 'ref' }, `Ref. ${p.ref}`),
          el('span', { class: `est ${p.e}` }, EST[p.e]),
          el('div', { class: 'fila' }, el('span', { class: 'precio' }, pesos(p.p)),
            el('button', { type: 'button', class: 'add' + (en ? ' en' : ''), onclick: () => { agregar(p.id); } }, en ? 'En tu lista ✓' : 'Agregar')))));
    });
  }

  function pintarTipo() {
    document.body.dataset.tipo = estado.tipo;
    $$('[data-tipo-btn]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tipoBtn === estado.tipo)));
    $('#cat-titulo').textContent = TITULO[estado.tipo];
    const m = $('meta[name="theme-color"]'); if (m) m.content = COLOR_META[estado.tipo];
  }

  function agregar(id) { estado.lista.set(id, (estado.lista.get(id) || 0) + 1); pintarLista(); pintarProductos(); }
  function cambiar(id, d) { const n = (estado.lista.get(id) || 0) + d; if (n <= 0) estado.lista.delete(id); else estado.lista.set(id, n); pintarLista(); pintarProductos(); }

  function pintarLista() {
    const total = [...estado.lista].reduce((s, [id, n]) => s + P[id].p * n, 0);
    const unidades = [...estado.lista.values()].reduce((a, b) => a + b, 0);
    $('#cuenta').textContent = String(unidades);
    const barra = $('#barra'); barra.hidden = unidades === 0 || !$('#panel').hidden;
    $('#barra-txt').textContent = `${unidades} producto${unidades === 1 ? '' : 's'} · ${pesos(total)}`;
    const ul = $('#items'); ul.replaceChildren();
    for (const [id, n] of estado.lista) {
      const p = P[id];
      ul.append(el('li', { class: 'item' },
        el('b', {}, p.n),
        el('span', { class: 'cant' }, el('button', { type: 'button', 'aria-label': 'Quitar uno', onclick: () => cambiar(id, -1) }, '−'), el('span', {}, String(n)), el('button', { type: 'button', 'aria-label': 'Agregar uno', onclick: () => cambiar(id, 1) }, '+')),
        el('small', {}, `${pesos(p.p)} c/u`), el('small', {}, pesos(p.p * n))));
    }
    const hay = unidades > 0;
    $('#lista-vacia').hidden = hay; $('#total-fila').hidden = !hay; $('#form').hidden = !hay;
    $('#total').textContent = pesos(total);
  }

  function abrir() { $('#velo').hidden = false; const p = $('#panel'); p.hidden = false; p.setAttribute('aria-hidden', 'false'); $('#barra').hidden = true; $('#cerrar-lista').focus(); }
  function cerrar() { $('#velo').hidden = true; const p = $('#panel'); p.hidden = true; p.setAttribute('aria-hidden', 'true'); pintarLista(); }

  function pintar() { pintarTipo(); pintarCats(); pintarProductos(); }
  function elegirTipo(t) {
    estado.tipo = t; estado.cat = 'Todas';
    try { const u = new URL(location.href); if (t === 'todo') u.searchParams.delete('tipo'); else u.searchParams.set('tipo', t); history.replaceState(null, '', u); } catch (_) { /* sin historial: no pasa nada */ }
    pintar();
  }

  $$('[data-tipo-btn]').forEach((b) => b.addEventListener('click', () => elegirTipo(b.dataset.tipoBtn)));
  $('#buscador').addEventListener('submit', (e) => { e.preventDefault(); estado.q = $('#q').value; pintarProductos(); $('#catalogo').scrollIntoView({ behavior: 'smooth' }); });
  $('#q').addEventListener('input', (e) => { estado.q = e.target.value; pintarProductos(); });
  $('#abrir-lista').addEventListener('click', abrir);
  $('#barra-ver').addEventListener('click', abrir);
  $('#cerrar-lista').addEventListener('click', cerrar);
  $('#velo').addEventListener('click', cerrar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#panel').hidden) cerrar(); });

  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = $('#nombre').value.trim(); const cel = $('#celular').value.replace(/\D/g, '');
    const err = $('#err');
    if (nombre.length < 2 || cel.length < 7) { err.textContent = 'Escribe tu nombre y un celular (puede ser inventado).'; err.hidden = false; return; }
    err.hidden = true;
    const unidades = [...estado.lista.values()].reduce((a, b) => a + b, 0);
    $('#ok-txt').textContent = `${nombre}, recibimos tu lista de ${unidades} producto${unidades === 1 ? '' : 's'}. Te respondemos con precio y disponibilidad.`;
    $('#panel-cuerpo').hidden = true; const ok = $('#ok'); ok.hidden = false; ok.focus();
  });
  $('#nueva').addEventListener('click', () => {
    estado.lista.clear(); $('#form').reset(); $('#ok').hidden = true; $('#panel-cuerpo').hidden = false; pintarLista(); pintarProductos(); cerrar();
  });

  const t = new URLSearchParams(location.search).get('tipo');
  if (t && TITULO[t]) estado.tipo = t;
  pintar(); pintarLista();
})();
