/* Brasa & Sabor · demostración. Todo ocurre en el navegador: no se envía ni se guarda nada. */
(() => {
  'use strict';

  const DOMICILIO = 4000; // valor de ejemplo
  /* [nombre, categoría, icono, precio, descripción] — platos inventados, precios de ejemplo. */
  const M = [
    ['Hamburguesa clásica', 'Hamburguesas', 'hamburguesa', 18000, 'Carne de res, queso, lechuga, tomate y salsa de la casa.'],
    ['Hamburguesa doble', 'Hamburguesas', 'hamburguesa', 25000, 'Doble carne, doble queso y tocineta crocante.'],
    ['Hamburguesa de pollo', 'Hamburguesas', 'pollo', 19000, 'Pechuga apanada, lechuga y salsa de ajo.'],
    ['Perro americano', 'Perros calientes', 'perro', 12000, 'Salchicha, queso, papas trituradas y salsas.'],
    ['Perro suizo', 'Perros calientes', 'perro', 15000, 'Salchicha suiza gratinada con queso y tocineta.'],
    ['Perro ranchero', 'Perros calientes', 'perro', 16000, 'Con maíz tierno, queso fundido y salsa ranchera.'],
    ['Salchipapa sencilla', 'Salchipapas', 'papas', 14000, 'Papas fritas, salchicha, queso y dos salsas.'],
    ['Salchipapa mixta', 'Salchipapas', 'papas', 21000, 'Papas, salchicha, pollo, chorizo y queso gratinado.'],
    ['Salchipapa familiar', 'Salchipapas', 'papas', 38000, 'Para compartir entre 3 o 4 personas.'],
    ['Costillas BBQ', 'Parrilla', 'parrilla', 36000, 'Costillas en salsa BBQ con papa criolla y ensalada.'],
    ['Pechuga a la plancha', 'Parrilla', 'parrilla', 24000, 'Con arroz, papas y ensalada fresca.'],
    ['Chuzo desgranado', 'Parrilla', 'parrilla', 22000, 'Pollo, carne y chorizo con papa y maíz.'],
    ['Limonada natural', 'Bebidas', 'vaso', 6000, 'Hecha al momento, con o sin azúcar.'],
    ['Jugo en agua', 'Bebidas', 'vaso', 7000, 'Mora, lulo o maracuyá.'],
    ['Gaseosa 400 ml', 'Bebidas', 'vaso', 4500, 'Fría, de la nevera.'],
  ].map(([n, c, g, p, d], i) => ({ id: i, n, c, g, p, d }));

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

  const CATS = [...new Set(M.map((m) => m.c))];
  const estado = { cat: CATS[0], pedido: new Map(), n: 1040 + Math.floor(Math.random() * 40) };

  function pintarCats() {
    const cont = $('#cats'); cont.replaceChildren();
    CATS.forEach((c) => cont.append(el('button', { type: 'button', class: 'cat', 'aria-pressed': String(c === estado.cat), onclick: () => { estado.cat = c; pintarCats(); pintarMenu(); } }, c)));
  }

  function control(id) {
    const n = estado.pedido.get(id) || 0;
    if (!n) return el('button', { type: 'button', class: 'add', onclick: () => cambiar(id, 1) }, 'Agregar');
    return el('span', { class: 'cant' }, el('button', { type: 'button', 'aria-label': 'Quitar uno', onclick: () => cambiar(id, -1) }, '−'), el('span', {}, String(n)), el('button', { type: 'button', 'aria-label': 'Agregar uno', onclick: () => cambiar(id, 1) }, '+'));
  }

  function pintarMenu() {
    const cont = $('#menu-lista'); cont.replaceChildren();
    M.filter((m) => m.c === estado.cat).forEach((m, i) => {
      cont.append(el('article', { class: 'plat', style: `animation-delay:${i * 40}ms` },
        el('div', { class: 'ico' }, icono(m.g)),
        el('div', {}, el('h3', {}, m.n), el('p', {}, m.d), el('div', { class: 'fila' }, el('span', { class: 'precio' }, pesos(m.p)), control(m.id)))));
    });
  }

  const entrega = () => $('input[name="entrega"]:checked').value;
  const subtotal = () => [...estado.pedido].reduce((s, [id, n]) => s + M[id].p * n, 0);

  function pintarPedido() {
    const unidades = [...estado.pedido.values()].reduce((a, b) => a + b, 0);
    const sub = subtotal(); const dom = entrega() === 'domicilio' ? DOMICILIO : 0;
    $('#cuenta').textContent = String(unidades);
    $('#barra').hidden = unidades === 0 || !$('#panel').hidden;
    $('#barra-txt').textContent = `${unidades} producto${unidades === 1 ? '' : 's'} · ${pesos(sub)}`;
    const ul = $('#items'); ul.replaceChildren();
    for (const [id, n] of estado.pedido) {
      const m = M[id];
      ul.append(el('li', { class: 'item' }, el('b', {}, m.n), el('span', { class: 'cant' }, el('button', { type: 'button', 'aria-label': 'Quitar uno', onclick: () => cambiar(id, -1) }, '−'), el('span', {}, String(n)), el('button', { type: 'button', 'aria-label': 'Agregar uno', onclick: () => cambiar(id, 1) }, '+')), el('small', {}, `${pesos(m.p)} c/u`), el('small', {}, pesos(m.p * n))));
    }
    const hay = unidades > 0;
    $('#lista-vacia').hidden = hay; $('#form').hidden = !hay;
    $('#sub').textContent = pesos(sub); $('#dom').textContent = pesos(dom); $('#fila-dom').hidden = dom === 0; $('#total').textContent = pesos(sub + dom);
    $('#l-dir').hidden = entrega() !== 'domicilio';
  }

  function cambiar(id, d) {
    const n = (estado.pedido.get(id) || 0) + d;
    if (n <= 0) estado.pedido.delete(id); else estado.pedido.set(id, n);
    pintarPedido(); pintarMenu();
  }

  function abrir() { $('#velo').hidden = false; const p = $('#panel'); p.hidden = false; p.setAttribute('aria-hidden', 'false'); $('#barra').hidden = true; $('#cerrar-lista').focus(); }
  function cerrar() { $('#velo').hidden = true; const p = $('#panel'); p.hidden = true; p.setAttribute('aria-hidden', 'true'); pintarPedido(); }

  $('#abrir-lista').addEventListener('click', abrir);
  $('#barra-ver').addEventListener('click', abrir);
  $('#cerrar-lista').addEventListener('click', cerrar);
  $('#velo').addEventListener('click', cerrar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#panel').hidden) cerrar(); });
  $$('input[name="entrega"]').forEach((r) => r.addEventListener('change', pintarPedido));

  $('#form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = $('#nombre').value.trim(); const cel = $('#celular').value.replace(/\D/g, ''); const dir = $('#dir').value.trim();
    const err = $('#err'); err.hidden = true;
    if (nombre.length < 2 || cel.length < 7) { err.textContent = 'Escribe tu nombre y un celular (puede ser inventado).'; err.hidden = false; return; }
    if (entrega() === 'domicilio' && dir.length < 5) { err.textContent = 'Escribe una dirección de entrega (puede ser inventada).'; err.hidden = false; return; }
    estado.n += 1;
    const total = subtotal() + (entrega() === 'domicilio' ? DOMICILIO : 0);
    const pago = $('#pago').value === 'efectivo' ? 'pagas en efectivo al recibir' : 'pagas por transferencia';
    $('#ok-t').textContent = `¡Pedido #${estado.n} recibido!`;
    $('#ok-txt').textContent = `${nombre}, tu pedido por ${pesos(total)} ${entrega() === 'domicilio' ? 'llegará en unos 35 minutos' : 'estará listo para recoger en unos 20 minutos'}. ${pago[0].toUpperCase()}${pago.slice(1)}.`;
    $('#panel-cuerpo').hidden = true; const ok = $('#ok'); ok.hidden = false; ok.focus();
  });
  $('#nueva').addEventListener('click', () => {
    estado.pedido.clear(); $('#form').reset(); $('#ok').hidden = true; $('#panel-cuerpo').hidden = false; pintarPedido(); pintarMenu(); cerrar();
  });

  pintarCats(); pintarMenu(); pintarPedido();
})();
