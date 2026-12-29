const MOTOR = (() => {
const enc = new TextEncoder(), dec = new TextDecoder();
class Buffer extends Uint8Array {
  static from(x, c) { if (typeof x !== 'string') return new Buffer(x); if (c === 'base64') { const s = atob(x), b = new Buffer(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; } return new Buffer(enc.encode(x)); }
  static concat(l) { const b = new Buffer(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { b.set(x, i); i += x.length; } return b; }
  toString(c, a = 0, z = this.length) { const b = this.subarray(a, z); if (c === 'hex') return Array.from(b, (n) => n.toString(16).padStart(2, '0')).join(''); if (c === 'latin1' || /^base64/.test(c)) { let s = ''; for (const n of b) s += String.fromCharCode(n); if (c === 'latin1') return s; s = btoa(s); return c === 'base64' ? s : s.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''); } return dec.decode(b); }
  includes(x) { return typeof x === 'string' ? this.toString('latin1').includes(x) : super.includes(x); }
  equals(x) { return this.length === x.length && this.every((n, i) => n === x[i]); }
}
const K = [], H0 = []; for (let n = 2; K.length < 64; n++) { let p = true; for (let i = 2; i * i <= n; i++) if (n % i === 0) { p = false; break; } if (p) { if (H0.length < 8) H0.push((Math.sqrt(n) % 1) * 2 ** 32 | 0); K.push((Math.cbrt(n) % 1) * 2 ** 32 | 0); } }
function sha256(m) {
  const n = m.length, b = new Uint8Array(((n + 9 + 63) >> 6) << 6), H = [...H0], w = new Int32Array(64), v = new DataView(b.buffer), r = (x, k) => (x >>> k) | (x << (32 - k));
  b.set(m); b[n] = 128; v.setUint32(b.length - 8, Math.floor(n / 2 ** 29)); v.setUint32(b.length - 4, (n << 3) >>> 0);
  for (let o = 0; o < b.length; o += 64) {
    for (let i = 0; i < 64; i++) w[i] = i < 16 ? v.getInt32(o + i * 4) : (w[i - 16] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
    let [a, c, d, e, f, g, h, k] = H;
    for (let i = 0; i < 64; i++) { const t = (k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + ((f & g) ^ (~f & h)) + K[i] + w[i]) | 0, u = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t) | 0; e = d; d = c; c = a; a = (t + u) | 0; }
    [a, c, d, e, f, g, h, k].forEach((x, i) => { H[i] = (H[i] + x) | 0; });
  }
  const s = new Buffer(32), z = new DataView(s.buffer); H.forEach((x, i) => z.setInt32(i * 4, x)); return s;
}
const bytes = (x) => (typeof x === 'string' ? Buffer.from(x) : x);
const crypto = {
  randomBytes: (n) => { const b = new Buffer(n); self.crypto.getRandomValues(b); return b; },
  createHash: () => { const p = []; return { update(x) { p.push(bytes(x)); return this; }, digest: (c) => { const s = sha256(Buffer.concat(p)); return c ? s.toString(c) : s; } }; },
  createHmac: (_, k) => { const q = new Uint8Array(64), p = []; k = bytes(k); q.set(k.length > 64 ? sha256(k) : k); const mas = (x) => q.map((n) => n ^ x); return { update(x) { p.push(bytes(x)); return this; }, digest: (c) => sha256(Buffer.concat([mas(0x5c), sha256(Buffer.concat([mas(0x36), ...p]))])).toString(c) }; },
  timingSafeEqual: (a, b) => a.equals(b),
};
const A = new Map(), no = (f) => { throw Object.assign(new Error('No existe ' + f), { code: 'ENOENT' }); };
const fs = {
  mkdirSync() {}, existsSync: (f) => A.has(f), writeFileSync: (f, x) => void A.set(f, bytes(x)), rmSync: (f) => void A.delete(f),
  readFileSync: (f, c) => { const x = A.get(f) || no(f); return c ? dec.decode(x) : x; }, renameSync: (a, b) => { A.set(b, A.get(a) || no(a)); A.delete(a); },
  readdirSync: (d) => [...A.keys()].filter((f) => f.startsWith(d + '/')).map((f) => f.slice(d.length + 1)), createReadStream: (f) => ({ pipe: (r) => r.end(A.get(f)) }),
};
const path = { join: (...p) => p.join('/'), resolve: (x) => x }, os = { homedir: () => '/casa' };
const http = { createServer: (atender) => ({
  listen() {}, on() {}, address: () => ({ port: 3300 }),
  pedir: (method, url, body, headers = {}) => new Promise((listo) => {
    const oye = {}, req = { method, url, headers: { host: 'localhost:3300', ...headers }, on(n, fn) { oye[n] = fn; if (n === 'end') queueMicrotask(() => { if (body) oye.data?.(bytes(body)); fn(); }); return this; } };
    const res = { headersSent: false, writeHead(s, h = {}) { this.s = s; this.h = h; this.headersSent = true; }, end(x = '') { listo({ s: this.s, h: this.h, t: typeof x === 'string' ? x : dec.decode(x) }); }, destroy() { listo({ s: 500, h: {}, t: '{}' }); } };
    atender(req, res);
  }),
}) };
const controles = (() => {
const CLASES = { vuelo: 'Vuelo', hotel: 'Hotel', traslado: 'Traslado', seguro: 'Seguro de viaje', excursion: 'Excursión', entrada: 'Entrada o tren', auto: 'Auto', barco: 'Barco', bus: 'Bus', cotizacion: 'Cotización', factura: 'Factura', otro: 'Otro' };
const DEL_BOK = { CIA: 'vuelo', HTL: 'hotel', TSL: 'traslado', ASE: 'seguro', PAE: 'excursion', POT: 'entrada', REN: 'auto', MAR: 'barco', FER: 'barco', CIT: 'bus' };
const masDias = (f, n) => new Date(Date.parse(f + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const enLetras = (f, op) => new Intl.DateTimeFormat('es-UY', { timeZone: 'UTC', ...op }).format(new Date(f + 'T00:00:00Z')).replace(',', '');
const diaLargo = (f) => enLetras(f, { weekday: 'long', day: 'numeric', month: 'long' });
const diaCorto = (f) => enLetras(f, { day: 'numeric', month: 'long' });
function rango(a, b) {
  if (!a) return '';
  if (!b || a === b) return diaCorto(a) + ' de ' + a.slice(0, 4);
  if (a.slice(0, 7) === b.slice(0, 7)) return Number(a.slice(8)) + ' al ' + diaCorto(b) + ' de ' + b.slice(0, 4);
  return diaCorto(a) + (a.slice(0, 4) !== b.slice(0, 4) ? ' de ' + a.slice(0, 4) : '') + ' al ' + diaCorto(b) + ' de ' + b.slice(0, 4);
}
const TITULOS = new Set(['MR', 'MRS', 'MS', 'MSTR', 'MISS', 'SR', 'SRA', 'ADT', 'CHD', 'INF']);
const partes = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z]+/g, ' ').trim().split(' ').filter((x) => x.length > 1 && !TITULOS.has(x));
const conUniones = (p) => new Set([...p, ...p.flatMap((a) => p.filter((b) => b !== a).map((b) => a + b))]);
const sinTitulo = (x) => x.replace(/(MSTR|MISS|MRS|MR|MS)$/, '');
function mismoNombre(a, b) {
  let [x, y] = [partes(a), partes(b)];
  if (!x.length || !y.length) return false;
  if (x.length > y.length) [x, y] = [y, x];
  const ux = conUniones(x), uy = conUniones(y);
  return x.every((t) => uy.has(t) || uy.has(sinTitulo(t))) || y.every((t) => ux.has(t) || ux.has(sinTitulo(t)));
}
function letrasDistintas(a, b) {
  let f = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const g = [i]; for (let j = 1; j <= b.length; j++) g[j] = Math.min(f[j] + 1, g[j - 1] + 1, f[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); f = g; }
  return f[b.length];
}
function casiIgual(nombre, lista) {
  const p = partes(nombre);
  let mejor = null;
  for (const n of lista) {
    const q = partes(n), [x, y] = p.length <= q.length ? [p, q] : [q, p];
    if (!x.length) continue;
    const d = x.map((t) => Math.min(...y.map((u) => { const n = letrasDistintas(t, u); return n <= Math.floor(Math.max(t.length, u.length) / 3) ? n : 9; }))), total = d.reduce((s, v) => s + v, 0);
    if (total <= 2 && d.includes(0) && (!mejor || total < mejor.total)) mejor = { nombre: n, total };
  }
  return mejor && mejor.nombre;
}
function nombreLindo(s) {
  const [ape, nom] = String(s).split(/[/,]/), t = nom === undefined ? partes(s) : [...partes(nom), ...partes(ape)];
  return t.map((x, i) => (nom !== undefined && i === partes(nom).length - 1 ? sinTitulo(x) || x : x)).map((x) => x[0] + x.slice(1).toLowerCase()).join(' ');
}
const leidos = (v, ...clases) => v.archivos.filter((a) => a.datos && (!clases.length || clases.includes(a.datos.clase)));
const momentos = (v, ...clases) => leidos(v, ...clases).flatMap((a) => a.datos.momentos.map((m) => ({ ...m, archivo: a }))).filter((m) => m.fecha).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
const fin = (m) => m.hasta_fecha || m.fecha;
const SERVICIOS = ['vuelo', 'hotel', 'barco', 'bus', 'auto', 'traslado', 'excursion'];
function delViaje(v) {
  const l = leidos(v, ...SERVICIOS).map((a) => ({ a, dias: a.datos.momentos.filter((m) => m.fecha).flatMap((m) => [m.fecha, fin(m)]).sort() })).filter((x) => x.dias.length);
  if (!l.length) return [];
  let [desde, hasta] = [l[0].dias[0], l[0].dias.at(-1)], van = [];
  for (let antes = -1; antes !== van.length;) {
    antes = van.length;
    van = l.filter((x) => x.dias[0] <= masDias(hasta, 20) && x.dias.at(-1) >= masDias(desde, -20));
    for (const x of van) { if (x.dias[0] < desde) desde = x.dias[0]; if (x.dias.at(-1) > hasta) hasta = x.dias.at(-1); }
  }
  return van.map((x) => x.a);
}
/** Completa destino, fechas y pasajeros con lo que dicen los archivos, y lo recalcula con cada uno que llega (el orden no importa).
 *  «puso» guarda lo último que completó el sistema: si el valor es otro, lo escribió el vendedor y no se toca. */
function completar(v) {
  const puso = v.puso || {}, w = { archivos: delViaje(v) };
  const poner = (campo, valor) => { if (!v[campo] || v[campo] === puso[campo]) v[campo] = puso[campo] = valor || ''; };
  const vuelos = momentos(w, 'vuelo'), hoteles = momentos(w, 'hotel'), todo = vuelos.length ? vuelos : momentos(w);
  const ultimo = [...todo, ...hoteles].map(fin).sort().at(-1), cot = incluido(v).flatMap((x) => [x.fecha, x.hasta_fecha]).filter(Boolean).sort();
  poner('desde', todo[0]?.fecha || cot[0]);
  poner('hasta', todo.length && (!vuelos.length || hoteles.length || ultimo > masDias(vuelos[0].fecha, 1)) ? ultimo : !todo.length && cot.length > 1 ? cot.at(-1) : '');
  poner('destino', [...leidos(v, 'cotizacion').filter((a) => a.aceptada), ...leidos(w, 'hotel'), ...leidos(v, 'cotizacion'), ...leidos(w, 'vuelo'), ...leidos(v)].map((a) => a.datos.destino).find(Boolean));
  if (!v.pasajeros.length || v.nombresDe === 'pasaje') {
    const lista = [], numeros = Object.fromEntries(v.pasajeros.map((p, i) => [p, v.codigos?.[i] || '']));
    for (const a of leidos(w, 'vuelo')) {
      const deOtros = [...lista];
      for (const n of a.datos.nombres) if (!lista.some((p) => mismoNombre(p, n)) && !casiIgual(n, deOtros)) lista.push(nombreLindo(n));
    }
    v.pasajeros = lista; v.codigos = lista.map((p) => numeros[p] || ''); v.nombresDe = lista.length ? 'pasaje' : '';
  }
  v.puso = puso;
  return v;
}
const igualado = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]|\(.*?\)/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const COMUNES = new Set('HOTEL HOTELES POUSADA POSADA RESORT SUITES SUITE APART HOSTEL BEACH CLUB PASEO PASEOS EXCURSION EXCURSIONES ENTRADA ENTRADAS VISITA TICKET TICKETS DESAYUNO INCLUIDO MEDIA PENSION TODO CON POR PARA LOS LAS DEL UNA DIA OPCION PUNTO ENCUENTRO RECEPCION SALIDA'.split(' '));
const claves = (s) => [...new Set(igualado(s).split(' ').filter((w) => w.length > 3 && !COMUNES.has(w)))];
function seParecen(a, b) { const [x, y] = [claves(a), claves(b)].sort((p, q) => p.length - q.length); return x.length > 0 && x.filter((w) => y.includes(w)).length / x.length > 0.5; }
function cotizacionesDe(v) { const l = leidos(v, 'cotizacion'), si = l.filter((a) => a.aceptada); return si.length ? si : l.slice(-1); }
function cotizacionPara(v, quienes) { const l = leidos(v, 'cotizacion').filter((a) => a.aceptada && a.compartir); return l.findLast((a) => a.para && quienes.includes(a.para)) || l.findLast((a) => !a.para); }
const incluido = (v) => cotizacionesDe(v).flatMap((a) => a.datos.incluye);
const MISMA_CLASE = { traslado: ['traslado', 'bus'], excursion: ['excursion', 'entrada'], entrada: ['entrada', 'excursion'], barco: ['barco', 'bus'] };
function esperados(v) {
  const usados = new Set(), vistos = new Set(), l = incluido(v).filter((x) => { const k = x.clase + igualado(x.detalle); return !vistos.has(k) && vistos.add(k); });
  return l.map((x) => {
    const deEsta = leidos(v, ...(x.clase === 'otro' ? Object.keys(CLASES).filter((c) => !['cotizacion', 'factura'].includes(c)) : MISMA_CLASE[x.clase] || [x.clase]));
    const suelta = ['excursion', 'entrada', 'otro'].includes(x.clase), unDia = !x.hasta_fecha || x.hasta_fecha === x.fecha;
    let esta = deEsta.length > 0;
    if (suelta || l.filter((y) => y.clase === x.clase).length > 1) {
      const suyo = (y) => y.datos.momentos.map((m) => [m.detalle, m.desde, m.hasta].join(' ')).join(' '), libre = (y) => !(suelta && usados.has(y.id));
      const a = deEsta.find((y) => libre(y) && (seParecen(x.detalle, y.datos.empresa + ' ' + suyo(y)) && (x.clase !== 'vuelo' || !x.fecha) || (x.fecha && x.clase !== 'otro' && (!suelta || unDia) && y.datos.momentos.some((m) => m.fecha === x.fecha))))
        || (suelta && !(x.fecha && unDia) && deEsta.find((y) => libre(y) && !claves(suyo(y)).length));
      esta = !!a; if (a) usados.add(a.id);
    }
    return { k: `cot:${x.clase}:${igualado(x.detalle)}`, clase: x.clase, detalle: x.detalle, esta, no: x.clase === 'seguro' ? 'El cliente no lo quiso' : x.clase === 'traslado' ? 'Van por su cuenta' : 'Se dio de baja' };
  });
}
function ofertas(v, guia, hoy, bok = null) {
  if (v.hasta && hoy > v.hasta) return { seguro: false, paseos: [] };
  const tiene = [...leidos(v, 'excursion', 'entrada').map((a) => a.datos.empresa + ' ' + a.datos.momentos.map((m) => m.detalle).join(' ')), ...esperados(v).map((x) => x.detalle), ...v.vendido];
  return {
    seguro: leidos(v, ...SERVICIOS).some((a) => a.compartir) && !bok?.fichas[v.ficha]?.tipos?.ASE && !leidos(v, 'seguro').length && !v.descartes.some((k) => k === 'seguro' || k.startsWith('cot:seguro')) && !esperados(v).some((x) => x.clase === 'seguro') && !(v.desde && hoy >= v.desde),
    paseos: (guia?.paseos || []).filter((p) => !tiene.some((t) => seParecen(t, p.nombre))),
  };
}
function nochesSinHotel(v) {
  const camas = momentos(v, 'hotel', 'barco').filter((m) => m.hasta_fecha), tramos = momentos(v, 'vuelo', 'bus', 'barco');
  if (!camas.length || !v.desde || !v.hasta) return [];
  const horas = (a, b) => (Date.parse(b + 'Z') - Date.parse(a + 'Z')) / 36e5;
  const enViaje = (d) => tramos.some((m, i) => (m.fecha <= d && fin(m) > d)
    || (tramos[i + 1] && fin(m) <= d && tramos[i + 1].fecha > d && horas(fin(m) + 'T' + (m.hasta_hora || m.hora || '12:00'), tramos[i + 1].fecha + 'T' + (tramos[i + 1].hora || '12:00')) < 12));
  const sin = [];
  for (let d = v.desde, n = 0; d < v.hasta && n < 120; d = masDias(d, 1), n++) if (!camas.some((m) => m.fecha <= d && m.hasta_fecha > d) && !enViaje(d)) sin.push(d);
  return sin;
}
function marcas(v, bok = null, hoy = '') {
  const m = [], poner = (k, grave, t, d, no, hacer = 'subir') => m.push({ k, grave, t, d, no, hacer });
  for (const p of v.pedidos || []) if (!p.no) poner('pedido:' + p.id, false, `${p.quien} pidió información`, p.que + '.', 'Ya le contesté', '');
  if (!v.archivos.length) return m;
  const entraron = Object.keys(v.visitas?.con || {}).length;
  if (hoy && v.desde && !entraron && v.desde >= hoy && v.desde <= masDias(hoy, 15)) poner('sinentrar:' + v.desde, true, 'Viajan pronto y nadie abrió la carpeta', `Salen el ${diaLargo(v.desde)}. ${v.enviado ? 'El link ya se mandó.' : 'El link todavía no se mandó.'}`, 'Ya tienen todo', 'link');
  for (const a of v.avisos || []) if (hoy && a.activo && !Object.keys(a.leyeron).length && a.cuando.slice(0, 10) < hoy) poner('aviso:' + a.id, false, 'Nadie leyó el último aviso', `«${a.texto.slice(0, 90)}${a.texto.length > 90 ? '…' : ''}»`, 'Ya le avisé por otro lado', 'avisos');
  const hay = (...c) => leidos(v, ...c).length > 0, nombreDe = (a) => CLASES[a.datos.clase].toLowerCase();
  for (const a of v.archivos) if (!a.datos) poner('leer:' + a.id, true, 'Falta completar un archivo', a.nombre + '. ' + (a.motivo || 'No se leyó.'), '', 'archivo:' + a.id);
  if (v.pasajeros.length) {
    for (const a of leidos(v)) for (const n of a.datos.clase === 'cotizacion' ? [] : a.datos.nombres) {
      if (v.pasajeros.some((p) => mismoNombre(p, n))) continue;
      const casi = casiIgual(n, v.pasajeros), c = nombreDe(a);
      if (casi) poner(`nombre:${a.id}:${partes(n).join('')}`, a.datos.clase !== 'factura', 'Un nombre no coincide', `En el archivo de ${c} dice ${nombreLindo(n)} y en la ${v.nombresDe === 'atlas' ? 'ficha' : 'lista de pasajeros'} dice ${casi}.`, 'Está bien así', 'archivo:' + a.id);
      else if (a.datos.clase !== 'factura') poner(`nombre:${a.id}:${partes(n).join('')}`, true, 'Hay alguien que no está en la lista', `En el archivo de ${c} figura ${nombreLindo(n)}. Fijate que sea de este viaje.`, 'Está bien así', 'archivo:' + a.id);
    }
    if (v.nombresDe === 'pasaje') poner('comparar:' + v.pasajeros.join('|'), false, 'Compará los nombres con los documentos', 'La lista de pasajeros salió del pasaje, así que un error ahí no se nota.', 'Ya los comparé', 'datos');
    const conNombre = leidos(v, 'vuelo');
    if (conNombre.length && conNombre.every((a) => a.datos.nombres.length)) {
      const nombres = conNombre.flatMap((a) => a.datos.nombres), sueltos = nombres.filter((n) => !v.pasajeros.some((p) => mismoNombre(p, n)));
      const sin = v.pasajeros.filter((p) => !nombres.some((n) => mismoNombre(p, n)) && !sueltos.some((n) => casiIgual(n, [p])));
      if (sin.length) poner('sinpasaje:' + sin.join('|'), true, sin.length > 1 ? 'Hay pasajeros sin pasaje' : 'Hay un pasajero sin pasaje', sin.join(', ') + (sin.length > 1 ? ' no figuran' : ' no figura') + ' en ningún vuelo.', sin.length > 1 ? 'Viajan aparte' : 'Viaja aparte');
    }
    for (const c of ['hotel', 'traslado', 'seguro', 'cotizacion']) {
      const l = c === 'cotizacion' ? cotizacionesDe(v) : leidos(v, c);
      if (l.length === 1 && l[0].datos.cantidad > 0 && l[0].datos.cantidad !== v.pasajeros.length && !(l[0].datos.cantidad < v.pasajeros.length && l[0].datos.cantidad >= v.pasajeros.length - (v.infantes || 0))) poner(`cantidad:${l[0].id}:${l[0].datos.cantidad}:${v.pasajeros.length}`, true, 'No coincide la cantidad de pasajeros', `El archivo de ${nombreDe(l[0])} es para ${l[0].datos.cantidad} y viajan ${v.pasajeros.length}.`, 'Está bien así', 'archivo:' + l[0].id);
    }
  }
  if (v.desde && v.hasta) for (const a of leidos(v)) {
    if (['factura', 'seguro', 'cotizacion'].includes(a.datos.clase)) continue;
    const f = a.datos.momentos.filter((x) => x.fecha), fuera = f.find((x) => x.fecha < masDias(v.desde, -1) || fin(x) > masDias(v.hasta, 1));
    if (fuera) poner(`fecha:${a.id}:${fuera.fecha}:${v.desde}:${v.hasta}`, true, 'Las fechas no son las del viaje', `El archivo de ${nombreDe(a)} es del ${rango(fuera.fecha, fin(fuera))} y el viaje es del ${rango(v.desde, v.hasta)}.`, 'Está bien así', 'archivo:' + a.id);
  }
  const cots = cotizacionesDe(v), cot = cots.at(-1), pide = esperados(v), aciegas = !pide.length;
  if (cot && !cot.aceptada) poner('aceptar:' + cot.id, false, 'Confirmá la cotización', 'Si es la que aceptó el pasajero, queda guardada como respaldo y él también la ve.', 'No es la que aceptó', 'aceptar:' + cot.id);
  const elegido = cots.length > 1 ? '' : cot?.aceptada?.opcion || (cot?.datos.opciones.length === 1 ? cot.datos.opciones[0] : ''), otroHotel = elegido && leidos(v, 'hotel').find((a) => a.datos.empresa && claves(elegido).length && claves(a.datos.empresa).length && !claves(a.datos.empresa).some((w) => claves(elegido).includes(w)));
  if (otroHotel) poner(`hotel-cot:${igualado(otroHotel.datos.empresa)}`, true, 'El hotel no es el de la cotización', `En la cotización es ${elegido} y el voucher es de ${otroHotel.datos.empresa}.`, 'Se cambió con el cliente', 'archivo:' + otroHotel.id);
  const fc = incluido(v).flatMap((x) => [x.fecha, x.hasta_fecha]).filter(Boolean).sort();
  if (cot?.aceptada && fc.length > 1 && v.desde && v.hasta && leidos(v, ...SERVICIOS).length && (fc[0] !== v.desde || fc.at(-1) !== v.hasta)) poner(`fecha-cot:${v.desde}:${v.hasta}`, true, 'Las fechas no son las de la cotización', `Se cotizó del ${rango(fc[0], fc.at(-1))} y las reservas son del ${rango(v.desde, v.hasta)}.`, 'Se cambió con el cliente', 'archivo:' + cot.id);
  const noches = nochesSinHotel(v);
  if (noches.length) poner('noches:' + noches.join(','), true, noches.length > 1 ? `Hay ${noches.length} noches sin hotel` : `La noche del ${diaLargo(noches[0])} no tiene hotel`, noches.length > 1 ? 'Son las del ' + noches.slice(0, 6).map(diaCorto).join(', ') + (noches.length > 6 ? ' y más' : '') + '.' : 'Ningún voucher la cubre y el viaje sigue.', 'Está bien así');
  if (leidos(v).length && aciegas) {
    if (!hay('vuelo', 'bus', 'barco')) poner('sinvuelo', true, 'No hay pasajes', 'Todavía no hay vuelo, bus ni barco en la carpeta.', 'Los tiene el cliente');
    if (!hay('hotel', 'barco')) poner('sinhotel', true, 'No hay hotel', 'Operaciones todavía no cargó el voucher.', 'No lleva hotel');
  }
  if (hay('vuelo') && hay('hotel') && !hay('auto')) {
    const camas = momentos(v, 'hotel'), van = momentos(v, 'traslado', 'bus', 'barco'), sinFecha = leidos(v, 'traslado').some((a) => !a.datos.momentos.some((x) => x.fecha));
    const cerca = (f) => van.some((x) => x.fecha >= masDias(f, -1) && x.fecha <= masDias(f, 1));
    if (!hay('traslado', 'bus', 'barco')) aciegas && poner('traslado', false, 'Falta el traslado', 'Hay vuelo y hotel, y nada que los una.', 'Van por su cuenta');
    else if (camas.length && !sinFecha) {
      if (!cerca(camas[0].fecha)) poner('traslado-ida:' + camas[0].fecha, false, 'Falta el traslado de llegada', `Entran al hotel el ${diaLargo(camas[0].fecha)}.`, 'Van por su cuenta');
      const s = camas.map(fin).sort().at(-1);
      if (!cerca(s)) poner('traslado-vuelta:' + s, false, 'Falta el traslado de vuelta', `Salen del hotel el ${diaLargo(s)}.`, 'Van por su cuenta');
    }
  }
  const seg = leidos(v, 'seguro'), ficha = bok && v.ficha ? bok.fichas[v.ficha] : null;
  const enBok = Object.entries(ficha ? ficha.tipos : {}).map(([t, n]) => [DEL_BOK[t], n]).filter(([c]) => c);
  if (!seg.length) pide.some((x) => x.clase === 'seguro') || poner('seguro', false, 'No figura seguro de viaje', enBok.some(([c]) => c === 'seguro') ? 'En el BOK está cargado y acá falta la póliza.' : 'No está en esta carpeta' + (ficha ? ' ni en el BOK.' : '.'), 'El cliente no lo quiso');
  else if (v.desde && v.hasta) {
    const f = momentos(v, 'seguro'), a = f[0]?.fecha, b = f.map(fin).sort().at(-1);
    if (a && (a > v.desde || b < v.hasta)) poner(`seguro-fechas:${a}:${b}`, true, 'El seguro no cubre todo el viaje', `Cubre del ${rango(a, b)} y el viaje es del ${rango(v.desde, v.hasta)}.`, 'Está bien así', 'archivo:' + seg[0].id);
  }
  for (const c of new Set(enBok.map(([x]) => x))) if (!['vuelo', 'hotel', 'traslado', 'seguro'].includes(c) && !hay(c)) poner('bok:' + c, false, 'En el BOK hay algo que acá falta', `Está cargado: ${CLASES[c].toLowerCase()}. Sale del reporte del ${diaCorto(bok.fecha)}.`, 'No lleva comprobante');
  if (ficha && ficha.facturas > 0 && !hay('factura')) poner('bok:factura', false, 'Falta subir la factura', `En el BOK ${ficha.facturas > 1 ? `hay ${ficha.facturas} comprobantes` : 'hay un comprobante'} para esta ficha.`, 'Ya se la mandé');
  for (const x of v.vendido) poner('vendido:' + x, false, 'Falta mandar: ' + x, 'Lo anotaste como vendido.', 'Ya está en la carpeta');
  return m;
}
function revisar(v, bok, hoy) {
  const todas = marcas(v, bok, hoy), orden = (x) => (x.k.startsWith('pedido:') ? 2 : x.grave ? 1 : 0);
  return {
    activas: todas.filter((x) => !v.descartes.includes(x.k)).sort((a, b) => orden(b) - orden(a)), descartadas: todas.filter((x) => v.descartes.includes(x.k)),
    pide: esperados(v).map((x) => ({ ...x, descartado: !x.esta && v.descartes.includes(x.k) })),
  };
}
const cuandoEs = (d) => { const f = d.momentos.filter((m) => m.fecha).flatMap((m) => [m.fecha, fin(m)]).sort(); return f.length && d.clase !== 'factura' ? rango(f[0], f.at(-1)).replace(/ de \d{4}/g, '') : ''; };
const deQuien = (v, d) => (v.pasajeros.length > 1 && d.nombres.length === 1 && d.cantidad <= 1 && ['vuelo', 'bus', 'barco', 'seguro', 'entrada'].includes(d.clase) ? v.pasajeros.find((p) => mismoNombre(p, d.nombres[0])) || nombreLindo(d.nombres[0]) : '');
const enFrase = (l) => l.filter(Boolean).map((x) => String(x).replace(/\.+$/, '')).join('. ') + (l.some(Boolean) ? '.' : '');
const loVe = (a, quienes) => !a.para || quienes.includes(a.para);
/** Lo ÚNICO que sale hacia el pasajero. No lleva marcas, ficha, motivos ni nombres de archivos que no se comparten.
 *  Si varios archivos cuentan lo mismo (un pasaje por persona, el voucher y la confirmación del hotel), va un solo renglón. */
function paraElPasajero(v, quienes = v.pasajeros.slice(0, 1)) {
  const dias = {}, seguros = [], cot = cotizacionPara(v, quienes);
  const poner = (f, h, t, s, a, conf = '', empresa = '') => {
    const clase = a.datos?.clase, enVuelo = ['vuelo', 'bus', 'barco'].includes(clase), l = dias[f] ??= [];
    const x = l.find((y) => igualado(y.t) === igualado(t) && (enVuelo ? y.h === h : (y.h === h || !y.h || !h) && igualado(y.empresa) === igualado(empresa) && (!conf || !y.confs.length || y.confs.includes(conf))));
    if (!x) { l.push({ h: h || '', t, s, de: a.id, empresa, enVuelo, confs: conf ? [conf] : [], as: a.compartir ? [a.id] : [] }); return; }
    if (a.id && x.de === a.id && !enVuelo) x.s = [...new Set([...x.s, ...s])];
    else if (enFrase(s).length > enFrase(x.s).length) x.s = s;
    x.h ||= h; if (conf && !x.confs.includes(conf)) x.confs.push(conf); if (a.compartir && !x.as.includes(a.id)) x.as.push(a.id);
  };
  for (const a of leidos(v)) {
    const d = a.datos, conf = d.confirmacion, sinArchivo = { compartir: false };
    if (['factura', 'cotizacion'].includes(d.clase) || (d.clase === 'otro' && !a.compartir)) continue;
    if (d.clase === 'seguro') {
      const detalle = d.momentos.map((m) => m.detalle).filter(Boolean).join('. '), x = seguros.find((y) => igualado(y.empresa) === igualado(d.empresa));
      if (!x) seguros.push({ empresa: d.empresa, numeros: conf ? [conf] : [], detalle, as: a.compartir ? [a.id] : [] });
      else { if (conf && !x.numeros.includes(conf)) x.numeros.push(conf); if (detalle.length > x.detalle.length) x.detalle = detalle; if (a.compartir) x.as.push(a.id); }
      continue;
    }
    for (const m of d.momentos) {
      if (!m.fecha) continue;
      const llega = m.hasta_hora && 'Llega ' + m.hasta_hora + (fin(m) > m.fecha ? ' del ' + diaLargo(fin(m)) : '');
      if (['vuelo', 'bus', 'barco'].includes(d.clase)) poner(m.fecha, m.hora, CLASES[d.clase] + (m.hasta ? ' a ' + m.hasta : ''), [[m.desde && 'Sale de ' + m.desde, d.empresa, m.detalle].filter(Boolean).join(', '), llega], a, conf);
      else if (d.clase === 'hotel') { poner(m.fecha, m.hora, 'Entrada al hotel', [d.empresa, m.detalle], a, conf, d.empresa); if (m.hasta_fecha) poner(m.hasta_fecha, m.hasta_hora, 'Salida del hotel', [d.empresa], sinArchivo, '', d.empresa); }
      else if (d.clase === 'auto') { poner(m.fecha, m.hora, 'Retiro del auto', [d.empresa, m.desde, m.detalle], a, conf, d.empresa); if (m.hasta_fecha) poner(m.hasta_fecha, m.hasta_hora, 'Devolución del auto', [d.empresa, m.hasta], sinArchivo, '', d.empresa); }
      else if (d.clase === 'traslado') poner(m.fecha, m.hora, 'Traslado' + (m.hasta ? ' a ' + m.hasta : ''), [m.desde && 'Desde ' + m.desde, d.empresa, m.detalle], a, '', d.empresa);
      else poner(m.fecha, m.hora, m.detalle || CLASES[d.clase], [d.empresa, m.desde], a, conf, d.empresa);
    }
  }
  return {
    destino: v.destino, fechas: rango(v.desde, v.hasta), desde: v.desde, nombres: v.pasajeros.map((p) => p.split(' ')[0]),
    dias: Object.keys(dias).sort().map((f) => ({ dia: diaLargo(f), cosas: dias[f].sort((x, y) => (x.h || '99').localeCompare(y.h || '99')).map((x) => ({ h: x.h, t: x.t, s: enFrase([...x.s, x.confs.length && (x.enVuelo ? 'Reserva ' : 'Confirmación ') + x.confs.join(' y ')]), a: x.as[0] || '', cuantos: x.as.length })) })),
    cotizacion: cot ? { id: cot.id, opcion: cot.aceptada.opcion, incluye: cot.datos.incluye.map((x) => ({ clase: x.clase, t: x.detalle || CLASES[x.clase] })) } : null,
    archivos: v.archivos.filter((a) => a.compartir && a.datos && a.datos.clase !== 'cotizacion' && loVe(a, quienes)).map((a) => ({ id: a.id, clase: a.datos.clase, t: CLASES[a.datos.clase], s: [a.datos.empresa, deQuien(v, a.datos), cuandoEs(a.datos)].filter(Boolean).join('. ') })),
    seguros: seguros.map((x) => ({ empresa: x.empresa, numero: x.numeros.join(', '), detalle: x.detalle, a: x.as[0] || '', cuantos: x.as.length })),
    vendedor: { nombre: v.vendedor.nombre, celular: v.vendedor.celular },
  };
}
return { CLASES, masDias, diaLargo, diaCorto, rango, mismoNombre, casiIgual, nombreLindo, leidos, completar, igualado, seParecen, cotizacionesDe, cotizacionPara, esperados, ofertas, marcas, revisar, loVe, paraElPasajero };
})();
const { CLASES, igualado, seParecen, completar, revisar, paraElPasajero, rango, ofertas, loVe, cotizacionPara, masDias } = controles;
const { buscarGuia, limpiarGuia } = (() => {

const txt = (x, n) => String(x ?? '').replace(/[ \t]+/g, ' ').trim().slice(0, n);
const renglones = (x, n, largo) => (Array.isArray(x) ? x : []).map((y) => txt(y, largo)).filter(Boolean).slice(0, n);
const numero = (x, tope) => { const n = Number(x); return x !== '' && x != null && Number.isFinite(n) && Math.abs(n) <= tope ? n : null; };
function limpiarGuia(g = {}) {
  return {
    nombre: txt(g.nombre, 60), otros: renglones(g.otros, 10, 60), llegada: txt(g.llegada, 900), clima: txt(g.clima, 500), consejos: renglones(g.consejos, 12, 260),
    paseos: (Array.isArray(g.paseos) ? g.paseos : []).map((p) => ({ nombre: txt(p?.nombre, 80), detalle: txt(p?.detalle, 220) })).filter((p) => p.nombre).slice(0, 15),
    lat: numero(g.lat, 90), lon: numero(g.lon, 180), lista: g.lista === true,
  };
}
function buscarGuia(guias, destino) {
  const d = ` ${igualado(destino)} `;
  return guias.flatMap((g) => [g.nombre, ...g.otros].map((n) => ({ g, n: igualado(n) }))).filter((x) => x.n && d.includes(` ${x.n} `)).sort((a, b) => b.n.length - a.n.length)[0]?.g || null;
}
return { limpiarGuia, buscarGuia };
})();
const { limpiar } = (() => {
const FECHA = /^\d{4}-\d{2}-\d{2}$/, HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const txt = (x, n) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
const fecha = (x) => { const f = txt(x, 10); return FECHA.test(f) && !Number.isNaN(Date.parse(f)) && new Date(f).toISOString().slice(0, 10) === f ? f : ''; };
const hora = (x) => { const h = txt(x, 5).padStart(5, '0'); return HORA.test(h) ? h : ''; };
function noSonParaElegir(d) { const h = (Array.isArray(d.incluye) ? d.incluye : []).filter((x) => x?.clase === 'hotel'), o = Array.isArray(d.opciones) ? d.opciones : []; return h.length > 1 && o.length > 1 && o.every((x) => h.some((y) => seParecen(x, y.detalle))); }
function limpiar(d = {}) {
  const lugar = (x) => { const l = txt(x, 80); return d.clase === 'vuelo' ? l.replace(/^aeropuerto\s+(internacional\s+)?(de\s+|do\s+)?(?=\S)/i, '') : l; };
  return {
    clase: Object.hasOwn(CLASES, d.clase) ? d.clase : 'otro', empresa: txt(d.empresa, 120), confirmacion: txt(d.confirmacion, 60), destino: txt(d.destino, 80),
    nombres: (Array.isArray(d.nombres) ? d.nombres : []).map((x) => txt(x, 80)).filter(Boolean).slice(0, 60),
    cantidad: Math.min(500, Math.max(0, Math.round(Number(d.cantidad) || 0))),
    momentos: (Array.isArray(d.momentos) ? d.momentos : []).slice(0, 40).map((m) => ({ fecha: fecha(m?.fecha), hora: hora(m?.hora), hasta_fecha: fecha(m?.hasta_fecha), hasta_hora: hora(m?.hasta_hora), desde: lugar(m?.desde), hasta: lugar(m?.hasta), detalle: txt(m?.detalle, 240) }))
      .filter((m) => Object.values(m).some(Boolean)).map((m) => (m.fecha && m.hasta_fecha && m.hasta_fecha < m.fecha ? { ...m, hasta_fecha: '' } : m)),
    muestra_precio: d.muestra_precio === true,
    opciones: noSonParaElegir(d) ? [] : (Array.isArray(d.opciones) ? d.opciones : []).map((x) => txt(x, 120)).filter(Boolean).slice(0, 12),
    incluye: (Array.isArray(d.incluye) ? d.incluye : []).slice(0, 40).map((x) => ({ clase: Object.hasOwn(CLASES, x?.clase) && !['cotizacion', 'factura'].includes(x.clase) ? x.clase : 'otro', detalle: txt(x?.detalle, 200).replace(/,?\s*en el hotel que elijas/i, ''), fecha: fecha(x?.fecha), hasta_fecha: fecha(x?.hasta_fecha) })).filter((x) => x.detalle || x.clase !== 'otro'),
  };
}
return { limpiar };
})();
class ErrorDeLectura extends Error {} class ErrorDeAtlas extends Error {}
const claveIA = () => 'demo', leer = async () => { throw new ErrorDeLectura('En la demo sólo se leen los papeles de ejemplo.'); }, leerReporte = () => { throw new Error(); }, pronostico = async () => [], PAX = {"103877":[{"nombre":"Rocío Nadal","codigo":"3141"},{"nombre":"Bruno Ibarra","codigo":"2718"}],"106201":[{"nombre":"Julieta Vidal","codigo":"2468"},{"nombre":"Esteban Medina","codigo":"1357"},{"nombre":"Emma Medina","codigo":"8024"}],"106344":[{"nombre":"Martina Sosa","codigo":"4821"},{"nombre":"Ramiro Ferreira","codigo":"7350"},{"nombre":"Olivia Ferreira","codigo":"1946"},{"nombre":"Tomás Ferreira","codigo":"6093"}]}, traerFicha = async (f) => PAX[f] || PAX["106344"];
A.set('/app/marca/marca.json', Buffer.from("{\"agencia\":\"Guamatur Viajes\",\"color\":\"#cd0039\",\"colorOscuro\":\"#981632\",\"fondo\":\"#fcf6eb\",\"whatsapp\":\"\",\"ofrecerPaseos\":false,\"guardia\":{\"texto\":\"\",\"telefono\":\"\"},\"clima\":{\"contacto\":\"\"}}")); A.set('/app/destinos.json', Buffer.from("[{\"nombre\":\"Porto de Galinhas\",\"otros\":[],\"lat\":-8.5,\"lon\":-35,\"llegada\":\"Se llega por el aeropuerto de Recife. Hasta Porto de Galinhas hay algo más de 50 km: calculá entre una hora y una hora y cuarto de ruta, y más en hora pico.\",\"clima\":\"Calor todo el año, con máximas cerca de los 30 grados. Las lluvias se concentran entre marzo y julio.\",\"consejos\":[\"Las piscinas naturales se visitan con marea baja: mirá la tabla de mareas antes de elegir el día.\",\"La moneda es el real.\",\"La corriente es de 220 V y el enchufe es el brasileño de tres patas redondas: llevá adaptador.\",\"Usá protector solar y remera para el agua: en las piscinas el sol pega fuerte.\",\"Emergencias en Brasil: 192 ambulancia, 190 policía.\"],\"paseos\":[{\"nombre\":\"Piscinas naturales en jangada\",\"detalle\":\"En balsa a vela hasta los arrecifes, con marea baja.\"},{\"nombre\":\"Buggy de punta a punta\",\"detalle\":\"De Muro Alto a Maracaípe, con paradas para bañarse.\"},{\"nombre\":\"Praia dos Carneiros\",\"detalle\":\"Día completo, con la capilla frente al mar.\"},{\"nombre\":\"Recife y Olinda\",\"detalle\":\"Los dos cascos históricos en un día.\"}],\"lista\":true},{\"nombre\":\"Natal\",\"otros\":[\"Ponta Negra\"],\"lat\":-5.88,\"lon\":-35.17,\"llegada\":\"El aeropuerto queda fuera de la ciudad, a algo más de 30 km de Ponta Negra: calculá entre 40 y 50 minutos.\",\"clima\":\"Calor todo el año y viento constante. Llueve más entre marzo y julio.\",\"consejos\":[\"La moneda es el real.\",\"La corriente es de 220 V y el enchufe es el brasileño de tres patas redondas: llevá adaptador.\",\"Emergencias en Brasil: 192 ambulancia, 190 policía.\"],\"paseos\":[{\"nombre\":\"Dunas de Genipabu en buggy\",\"detalle\":\"El clásico de Natal, por las dunas y las lagunas.\"},{\"nombre\":\"Maracajaú\",\"detalle\":\"Snorkel en los arrecifes, con marea baja.\"},{\"nombre\":\"Praia da Pipa\",\"detalle\":\"Día completo, con acantilados y delfines si hay suerte.\"}],\"lista\":false},{\"nombre\":\"Maceió\",\"otros\":[],\"lat\":-9.66,\"lon\":-35.7,\"llegada\":\"El aeropuerto está a unos 25 km de la zona hotelera: calculá entre 40 minutos y una hora, según el tránsito.\",\"clima\":\"Calor todo el año. Llueve más entre abril y julio.\",\"consejos\":[\"Las piscinas naturales dependen de la marea: mirá la tabla antes de elegir el día.\",\"La moneda es el real.\",\"La corriente es de 220 V y el enchufe es el brasileño de tres patas redondas: llevá adaptador.\",\"Emergencias en Brasil: 192 ambulancia, 190 policía.\"],\"paseos\":[{\"nombre\":\"Piscinas naturales de Pajuçara\",\"detalle\":\"En jangada, saliendo desde la playa de la ciudad.\"},{\"nombre\":\"Maragogi\",\"detalle\":\"Día completo a las piscinas naturales más conocidas de la zona.\"},{\"nombre\":\"Praia do Gunga\",\"detalle\":\"Playa entre el mar y la laguna, con mirador.\"}],\"lista\":false},{\"nombre\":\"Búzios\",\"otros\":[\"Armação dos Búzios\"],\"lat\":-22.75,\"lon\":-41.88,\"llegada\":\"Desde el aeropuerto del Galeão, en Río de Janeiro, hay unos 180 km: calculá alrededor de tres horas de ruta, y más en fin de semana o feriado.\",\"clima\":\"Verano caluroso, con alguna lluvia corta. El agua es más fresca que en el nordeste.\",\"consejos\":[\"La moneda es el real.\",\"Preguntá en el alojamiento si la corriente es de 110 o de 220 V antes de enchufar.\",\"Emergencias en Brasil: 192 ambulancia, 190 policía.\"],\"paseos\":[{\"nombre\":\"Barco por las playas de Búzios\",\"detalle\":\"Unas horas de navegación, con paradas para nadar.\"},{\"nombre\":\"Arraial do Cabo\",\"detalle\":\"Día completo, en barco por playas de agua transparente.\"},{\"nombre\":\"Río de Janeiro en el día\",\"detalle\":\"Cristo Redentor y Pan de Azúcar.\"}],\"lista\":false},{\"nombre\":\"Cancún\",\"otros\":[\"Cancun\",\"Riviera Maya\",\"Playa del Carmen\"],\"lat\":21.1,\"lon\":-86.77,\"llegada\":\"El aeropuerto está a unos 20 km de la zona hotelera de Cancún. Hasta Playa del Carmen hay entre 55 y 65 km: calculá cerca de una hora.\",\"clima\":\"Calor todo el año. La temporada de huracanes va de junio a noviembre.\",\"consejos\":[\"Son dos horas menos que en Uruguay.\",\"La moneda es el peso mexicano; en la zona turística también aceptan dólares.\",\"La corriente es de 110 V y el enchufe es de patas planas: llevá adaptador.\",\"Emergencias: 911.\"],\"paseos\":[{\"nombre\":\"Chichén Itzá\",\"detalle\":\"Día completo, con cenote.\"},{\"nombre\":\"Isla Mujeres\",\"detalle\":\"En catamarán, con tiempo de playa.\"},{\"nombre\":\"Tulum\",\"detalle\":\"Las ruinas frente al mar.\"}],\"lista\":true},{\"nombre\":\"Punta Cana\",\"otros\":[\"Bávaro\",\"Bavaro\"],\"lat\":18.58,\"lon\":-68.4,\"llegada\":\"El aeropuerto queda cerca: a los hoteles de Bávaro se llega en 20 a 40 minutos.\",\"clima\":\"Calor todo el año. La temporada de huracanes va de junio a noviembre.\",\"consejos\":[\"Es una hora menos que en Uruguay.\",\"La moneda es el peso dominicano; en los hoteles también aceptan dólares.\",\"La corriente es de 110 V y el enchufe es de patas planas: llevá adaptador.\",\"Emergencias: 911.\"],\"paseos\":[{\"nombre\":\"Isla Saona\",\"detalle\":\"Día completo en catamarán y lancha.\"},{\"nombre\":\"Santo Domingo\",\"detalle\":\"La zona colonial, en el día.\"},{\"nombre\":\"Buggies\",\"detalle\":\"Por caminos rurales, con parada en una cueva.\"}],\"lista\":true}]")); A.set('/app/ejemplos/lecturas.json', Buffer.from("{\"52048b3462fc654b37a9f852b91f0160697e94b4cdc851f3d4e2f9295f3133e5\":{\"clase\":\"cotizacion\",\"empresa\":\"\",\"confirmacion\":\"\",\"destino\":\"Cancún\",\"nombres\":[\"Julieta Vidal\"],\"cantidad\":3,\"momentos\":[],\"muestra_precio\":true,\"opciones\":[\"Resort Arena Ejemplo, todo incluido\",\"Hotel Laguna Ejemplo, desayuno\"],\"incluye\":[{\"clase\":\"vuelo\",\"detalle\":\"Aéreo Montevideo – Cancún ida y vuelta, con valija de 23 kg\",\"fecha\":\"2027-03-06\",\"hasta_fecha\":\"2027-03-14\"},{\"clase\":\"hotel\",\"detalle\":\"7 noches de alojamiento en el hotel que elijas\",\"fecha\":\"2027-03-06\",\"hasta_fecha\":\"2027-03-13\"},{\"clase\":\"traslado\",\"detalle\":\"Traslados aeropuerto – hotel – aeropuerto\",\"fecha\":\"\",\"hasta_fecha\":\"\"},{\"clase\":\"excursion\",\"detalle\":\"Isla Mujeres en catamarán\",\"fecha\":\"\",\"hasta_fecha\":\"\"},{\"clase\":\"seguro\",\"detalle\":\"Seguro de viaje para los tres\",\"fecha\":\"\",\"hasta_fecha\":\"\"}]},\"3f1eda63ef637b5a7272767ce7dbaf5e47bb6b882b244a2d4e1ec67bd3ced22a\":{\"clase\":\"vuelo\",\"empresa\":\"Aérea Sur\",\"confirmacion\":\"K7RMZ2\",\"destino\":\"Cancún\",\"nombres\":[\"VIDAL/JULIETA MRS\",\"MEDINA/ESTEBAN MR\",\"MEDINA/EMMA MISS\"],\"cantidad\":3,\"momentos\":[{\"fecha\":\"2027-03-06\",\"hora\":\"07:15\",\"hasta_fecha\":\"2027-03-06\",\"hasta_hora\":\"14:05\",\"desde\":\"Montevideo\",\"hasta\":\"Cancún\",\"detalle\":\"Vuelo AS 1180. Una valija de 23 kg por persona\"},{\"fecha\":\"2027-03-13\",\"hora\":\"15:40\",\"hasta_fecha\":\"2027-03-14\",\"hasta_hora\":\"02:20\",\"desde\":\"Cancún\",\"hasta\":\"Montevideo\",\"detalle\":\"Vuelo AS 1181. Una valija de 23 kg por persona\"}],\"muestra_precio\":false},\"4eaf65745373544c14befd8dcd874c40493c74915e047e1d19c2c85805bd9af7\":{\"clase\":\"hotel\",\"empresa\":\"Resort Arena Ejemplo\",\"confirmacion\":\"74120\",\"destino\":\"Cancún\",\"nombres\":[\"Julieta Vidal\"],\"cantidad\":3,\"momentos\":[{\"fecha\":\"2027-03-06\",\"hora\":\"15:00\",\"hasta_fecha\":\"2027-03-13\",\"hasta_hora\":\"11:00\",\"desde\":\"\",\"hasta\":\"\",\"detalle\":\"Junior suite con vista al mar, todo incluido\"}],\"muestra_precio\":false},\"d6399b9cfc055b847a13cb0ca417701de5838e85920c306081478531b2e4d83f\":{\"clase\":\"traslado\",\"empresa\":\"Receptivo Caribe\",\"confirmacion\":\"TR-8841\",\"destino\":\"Cancún\",\"nombres\":[\"Julieta Vidal\"],\"cantidad\":3,\"momentos\":[{\"fecha\":\"2027-03-06\",\"hora\":\"14:45\",\"hasta_fecha\":\"\",\"hasta_hora\":\"\",\"desde\":\"Aeropuerto de Cancún\",\"hasta\":\"Resort Arena Ejemplo\",\"detalle\":\"El chofer espera a la salida con un cartel con el nombre\"},{\"fecha\":\"2027-03-13\",\"hora\":\"12:00\",\"hasta_fecha\":\"\",\"hasta_hora\":\"\",\"desde\":\"Resort Arena Ejemplo\",\"hasta\":\"Aeropuerto de Cancún\",\"detalle\":\"Pasan por la recepción del hotel\"}],\"muestra_precio\":false},\"a3ce78578e2d86420d4d43a01bea6bfe199112fd533b3e4fa78b07e89d97aa95\":{\"clase\":\"excursion\",\"empresa\":\"Marina Ejemplo\",\"confirmacion\":\"EX-330\",\"destino\":\"Cancún\",\"nombres\":[\"Julieta Vidal\"],\"cantidad\":3,\"momentos\":[{\"fecha\":\"2027-03-09\",\"hora\":\"08:00\",\"hasta_fecha\":\"\",\"hasta_hora\":\"\",\"desde\":\"Recepción del hotel\",\"hasta\":\"\",\"detalle\":\"Isla Mujeres en catamarán\"}],\"muestra_precio\":false},\"66688fd153cfd02a917a431fb3f45f2e67ee2cec0ff6a60eec5387be6f68db68\":{\"clase\":\"seguro\",\"empresa\":\"Asistencia Ejemplo\",\"confirmacion\":\"AE-512880\",\"destino\":\"\",\"nombres\":[\"Julieta Vidal\",\"Esteban Medina\",\"Emma Medina\"],\"cantidad\":3,\"momentos\":[{\"fecha\":\"2027-03-06\",\"hora\":\"\",\"hasta_fecha\":\"2027-03-14\",\"hasta_hora\":\"\",\"desde\":\"\",\"hasta\":\"\",\"detalle\":\"Plan Internacional 60. Asistencia las 24 horas: +000 555 0100\"}],\"muestra_precio\":false},\"724807a56e886424cc4bb0a1c321c87d8f7c30804210f74023501a71c9162250\":{\"clase\":\"factura\",\"empresa\":\"\",\"confirmacion\":\"\",\"destino\":\"\",\"nombres\":[\"Julieta Vidal\"],\"cantidad\":0,\"momentos\":[],\"muestra_precio\":false},\"41dc60edd8acf17b3c940111c30ab146aad1e4a38886a8ccab95393a15f2191b\":{\"clase\":\"cotizacion\",\"empresa\":\"\",\"confirmacion\":\"\",\"destino\":\"Porto de Galinhas\",\"nombres\":[\"Martina Sosa\"],\"cantidad\":4,\"momentos\":[],\"muestra_precio\":true,\"opciones\":[\"Hotel Praia Modelo, desayuno\",\"Pousada Exemplo, desayuno\"],\"incluye\":[{\"clase\":\"vuelo\",\"detalle\":\"Aéreo Montevideo – Recife ida y vuelta, con valija de 23 kg\",\"fecha\":\"2027-04-10\",\"hasta_fecha\":\"2027-04-17\"},{\"clase\":\"hotel\",\"detalle\":\"7 noches de alojamiento en el hotel que elijas, con desayuno\",\"fecha\":\"2027-04-10\",\"hasta_fecha\":\"2027-04-17\"},{\"clase\":\"traslado\",\"detalle\":\"Traslados aeropuerto – hotel – aeropuerto\",\"fecha\":\"\",\"hasta_fecha\":\"\"},{\"clase\":\"excursion\",\"detalle\":\"Paseo a las piscinas naturales\",\"fecha\":\"\",\"hasta_fecha\":\"\"}]},\"9cb85db27c3df7ae7c1da5a2a2a1f3e7d6190b095c3067f3833b2b14063d0170\":{\"clase\":\"vuelo\",\"empresa\":\"Aérea Sur\",\"confirmacion\":\"QX7PLM\",\"destino\":\"Recife\",\"nombres\":[\"SOSA/MARTINA MRS\",\"FERREIRA/RAMIRO MR\",\"FERREIRA/OLIVIA MISS\",\"FERREYRA/TOMAS MSTR\"],\"cantidad\":4,\"momentos\":[{\"fecha\":\"2027-04-10\",\"hora\":\"09:40\",\"hasta_fecha\":\"2027-04-10\",\"hasta_hora\":\"14:50\",\"desde\":\"Montevideo\",\"hasta\":\"Recife\",\"detalle\":\"Vuelo AS 2410. Una valija de 23 kg por persona\"},{\"fecha\":\"2027-04-17\",\"hora\":\"18:20\",\"hasta_fecha\":\"2027-04-17\",\"hasta_hora\":\"23:30\",\"desde\":\"Recife\",\"hasta\":\"Montevideo\",\"detalle\":\"Vuelo AS 2411. Una valija de 23 kg por persona\"}],\"muestra_precio\":false},\"b3481e02890d12bb94e1e5c242b14c842e5c3982fffacd10531183ce9f929c01\":{\"clase\":\"vuelo\",\"empresa\":\"Aérea Sur\",\"confirmacion\":\"QX7PLM\",\"destino\":\"Recife\",\"nombres\":[\"SOSA/MARTINA MRS\",\"FERREIRA/RAMIRO MR\",\"FERREIRA/OLIVIA MISS\",\"FERREIRA/TOMAS MSTR\"],\"cantidad\":4,\"momentos\":[{\"fecha\":\"2027-04-10\",\"hora\":\"09:40\",\"hasta_fecha\":\"2027-04-10\",\"hasta_hora\":\"14:50\",\"desde\":\"Montevideo\",\"hasta\":\"Recife\",\"detalle\":\"Vuelo AS 2410. Una valija de 23 kg por persona\"},{\"fecha\":\"2027-04-17\",\"hora\":\"18:20\",\"hasta_fecha\":\"2027-04-17\",\"hasta_hora\":\"23:30\",\"desde\":\"Recife\",\"hasta\":\"Montevideo\",\"detalle\":\"Vuelo AS 2411. Una valija de 23 kg por persona\"}],\"muestra_precio\":false},\"522b616f1b852200e8bfacd9b8e0128e0f0c122fe6d5444d051f2e2dd211249a\":{\"clase\":\"hotel\",\"empresa\":\"Hotel Praia Modelo\",\"confirmacion\":\"88213\",\"destino\":\"Porto de Galinhas\",\"nombres\":[\"Martina Sosa\"],\"cantidad\":4,\"momentos\":[{\"fecha\":\"2027-04-10\",\"hora\":\"15:00\",\"hasta_fecha\":\"2027-04-16\",\"hasta_hora\":\"10:00\",\"desde\":\"\",\"hasta\":\"\",\"detalle\":\"Suite familiar, desayuno\"}],\"muestra_precio\":false},\"d7f3f3d1da5b42a79754b66df15fa12b9c120737bd72df3f9640d02b6d1d45da\":{\"clase\":\"hotel\",\"empresa\":\"Hotel Praia Modelo\",\"confirmacion\":\"88240\",\"destino\":\"Porto de Galinhas\",\"nombres\":[\"Martina Sosa\"],\"cantidad\":4,\"momentos\":[{\"fecha\":\"2027-04-16\",\"hora\":\"15:00\",\"hasta_fecha\":\"2027-04-17\",\"hasta_hora\":\"10:00\",\"desde\":\"\",\"hasta\":\"\",\"detalle\":\"Suite familiar, desayuno\"}],\"muestra_precio\":false},\"965641f70fee5e392ca10cd3aebf1226936f8112efac44f8132e4d55ec75cee6\":{\"clase\":\"traslado\",\"empresa\":\"Receptivo Nordeste\",\"confirmacion\":\"TR-5519\",\"destino\":\"Porto de Galinhas\",\"nombres\":[\"Martina Sosa\"],\"cantidad\":4,\"momentos\":[{\"fecha\":\"2027-04-10\",\"hora\":\"15:30\",\"hasta_fecha\":\"\",\"hasta_hora\":\"\",\"desde\":\"Aeropuerto de Recife\",\"hasta\":\"Hotel Praia Modelo\",\"detalle\":\"El chofer espera a la salida con un cartel con el nombre\"},{\"fecha\":\"2027-04-17\",\"hora\":\"14:30\",\"hasta_fecha\":\"\",\"hasta_hora\":\"\",\"desde\":\"Hotel Praia Modelo\",\"hasta\":\"Aeropuerto de Recife\",\"detalle\":\"Pasan por la recepción del hotel\"}],\"muestra_precio\":false},\"44849020fd8485b8b953a919c6c7c338be23ab5ae52b28701b630de53003e278\":{\"clase\":\"excursion\",\"empresa\":\"Jangadas Exemplo\",\"confirmacion\":\"J-204\",\"destino\":\"Porto de Galinhas\",\"nombres\":[\"Martina Sosa\"],\"cantidad\":4,\"momentos\":[{\"fecha\":\"2027-04-14\",\"hora\":\"08:30\",\"hasta_fecha\":\"\",\"hasta_hora\":\"\",\"desde\":\"Recepción del hotel\",\"hasta\":\"\",\"detalle\":\"Piscinas naturales en jangada\"}],\"muestra_precio\":false},\"95e49ea907ccbe6bc35f07b7b5055e22b0afd21139360034c03801e42e3dd875\":{\"clase\":\"seguro\",\"empresa\":\"Asistencia Ejemplo\",\"confirmacion\":\"AE-300417\",\"destino\":\"\",\"nombres\":[\"Martina Sosa\",\"Ramiro Ferreira\",\"Olivia Ferreira\",\"Tomás Ferreira\"],\"cantidad\":4,\"momentos\":[{\"fecha\":\"2027-04-10\",\"hora\":\"\",\"hasta_fecha\":\"2027-04-17\",\"hasta_hora\":\"\",\"desde\":\"\",\"hasta\":\"\",\"detalle\":\"Plan Regional 40. Asistencia las 24 horas: +000 555 0100\"}],\"muestra_precio\":false},\"3e4d07a0fb7252fb199fab293fd35a2cfb1b0baf7896b8e9266311985809d0c5\":{\"clase\":\"hotel\",\"empresa\":\"Hotel Praia Modelo\",\"confirmacion\":\"88213\",\"destino\":\"Porto de Galinhas\",\"nombres\":[\"Martina Sosa\"],\"cantidad\":0,\"momentos\":[{\"fecha\":\"2027-04-10\",\"hora\":\"\",\"hasta_fecha\":\"2027-04-16\",\"hasta_hora\":\"\",\"desde\":\"\",\"hasta\":\"\",\"detalle\":\"\"}],\"muestra_precio\":true},\"b28ab8c408770c3d8f22f86efbcea58c19f51401fbbbe948b9e217ae2ecf3c93\":{\"clase\":\"factura\",\"empresa\":\"\",\"confirmacion\":\"\",\"destino\":\"\",\"nombres\":[\"Martina Sosa\"],\"cantidad\":0,\"momentos\":[],\"muestra_precio\":false},\"ba9d8f8c339fa4d1ab20631114c6c3361c8a43db5ef1b05f640d50412ded4e22\":{\"clase\":\"cotizacion\",\"empresa\":\"\",\"confirmacion\":\"\",\"destino\":\"Punta Cana\",\"nombres\":[\"Rocío Nadal\"],\"cantidad\":2,\"momentos\":[],\"muestra_precio\":true,\"opciones\":[\"Hotel Palmar Ejemplo, todo incluido\"],\"incluye\":[{\"clase\":\"vuelo\",\"detalle\":\"Aéreo Montevideo – Punta Cana ida y vuelta, con valija de 23 kg\",\"fecha\":\"2026-10-10\",\"hasta_fecha\":\"2026-10-17\"},{\"clase\":\"hotel\",\"detalle\":\"7 noches con todo incluido\",\"fecha\":\"2026-10-10\",\"hasta_fecha\":\"2026-10-17\"},{\"clase\":\"traslado\",\"detalle\":\"Traslados aeropuerto – hotel – aeropuerto\",\"fecha\":\"\",\"hasta_fecha\":\"\"},{\"clase\":\"seguro\",\"detalle\":\"Seguro de viaje para los dos\",\"fecha\":\"\",\"hasta_fecha\":\"\"}]},\"0431de7687af7f16dcfb2d3aacb87ef2739e43964c94b8adfc200fc7e3d025da\":{\"clase\":\"vuelo\",\"empresa\":\"Aérea Sur\",\"confirmacion\":\"T4WQ9B\",\"destino\":\"Punta Cana\",\"nombres\":[\"NADAL/ROCIO MRS\",\"IBARRA/BRUNO MR\"],\"cantidad\":2,\"momentos\":[{\"fecha\":\"2026-10-10\",\"hora\":\"08:30\",\"hasta_fecha\":\"2026-10-10\",\"hasta_hora\":\"16:10\",\"desde\":\"Montevideo\",\"hasta\":\"Punta Cana\",\"detalle\":\"Vuelo AS 1320. Una valija de 23 kg por persona\"},{\"fecha\":\"2026-10-17\",\"hora\":\"11:20\",\"hasta_fecha\":\"2026-10-17\",\"hasta_hora\":\"20:50\",\"desde\":\"Punta Cana\",\"hasta\":\"Montevideo\",\"detalle\":\"Vuelo AS 1321. Una valija de 23 kg por persona\"}],\"muestra_precio\":false},\"74659fb1e44c35a246dc3c771940e0e64802d5b49a2f4330ec931f4cc2589496\":{\"clase\":\"hotel\",\"empresa\":\"Hotel Palmar Ejemplo\",\"confirmacion\":\"51907\",\"destino\":\"Punta Cana\",\"nombres\":[\"Rocío Nadal\"],\"cantidad\":2,\"momentos\":[{\"fecha\":\"2026-10-10\",\"hora\":\"15:00\",\"hasta_fecha\":\"2026-10-17\",\"hasta_hora\":\"10:00\",\"desde\":\"\",\"hasta\":\"\",\"detalle\":\"Doble superior, todo incluido\"}],\"muestra_precio\":false},\"d77a59dee0304863cc72595adf22ade9905b596324fcc331cc219186213a932a\":{\"clase\":\"traslado\",\"empresa\":\"Receptivo Caribe\",\"confirmacion\":\"TR-7702\",\"destino\":\"Punta Cana\",\"nombres\":[\"Rocío Nadal\"],\"cantidad\":2,\"momentos\":[{\"fecha\":\"2026-10-10\",\"hora\":\"16:50\",\"hasta_fecha\":\"\",\"hasta_hora\":\"\",\"desde\":\"Aeropuerto de Punta Cana\",\"hasta\":\"Hotel Palmar Ejemplo\",\"detalle\":\"El chofer espera a la salida con un cartel con el nombre\"},{\"fecha\":\"2026-10-17\",\"hora\":\"08:00\",\"hasta_fecha\":\"\",\"hasta_hora\":\"\",\"desde\":\"Hotel Palmar Ejemplo\",\"hasta\":\"Aeropuerto de Punta Cana\",\"detalle\":\"Pasan por la recepción del hotel\"}],\"muestra_precio\":false},\"066dfb56f08ec931c01f014e264824062eb16eb25d9ce2f173680815438a4ea5\":{\"clase\":\"seguro\",\"empresa\":\"Asistencia Ejemplo\",\"confirmacion\":\"AE-498015\",\"destino\":\"\",\"nombres\":[\"Rocío Nadal\",\"Bruno Ibarra\"],\"cantidad\":2,\"momentos\":[{\"fecha\":\"2026-10-10\",\"hora\":\"\",\"hasta_fecha\":\"2026-10-17\",\"hasta_hora\":\"\",\"desde\":\"\",\"hasta\":\"\",\"detalle\":\"Plan Internacional 60. Asistencia las 24 horas: +000 555 0100\"}],\"muestra_precio\":false},\"7803f8433ca52e85bb20649980968d33698799b2608a4e25ae2506bc2a5bfb13\":{\"clase\":\"factura\",\"empresa\":\"\",\"confirmacion\":\"\",\"destino\":\"\",\"nombres\":[\"Rocío Nadal\"],\"cantidad\":0,\"momentos\":[],\"muestra_precio\":false}}"));
const { crearServidor } = (() => {











const AQUI = '/app', MB = 1048576;
const TOPE_LECTURAS_POR_DIA = 300, INTENTOS = 5, ESPERA_MIN = 15, DIAS_PASE = 120, FICHA_EJEMPLO = '000000';
const EXT = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
const TIPO_WEB = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', woff2: 'font/woff2', svg: 'image/svg+xml' };
class NoSePuede extends Error { constructor(m, codigo = 400) { super(m); this.codigo = codigo; } }
const hoyUY = (ms = Date.now()) => new Date(ms - 3 * 3600e3).toISOString().slice(0, 10);
const alAzar = (n) => crypto.randomBytes(n).toString('base64url');
const texto = (x, n) => String(x ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
const lineas = (x, n = 40) => [...new Set((Array.isArray(x) ? x : []).map((y) => texto(y, 80)).filter(Boolean))].slice(0, n);
function tipoReal(b) {
  if (b.subarray(0, 1024).includes('%PDF-')) return 'application/pdf';
  if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return '';
}
function crearServidor({ puerto = 3300, datos = path.join(os.homedir(), '.guamatur', 'carpeta-del-viaje'), clave = claveIA(), lector = leer, reporte = leerReporte, atlas = traerFicha, clima = pronostico, ahora = Date.now, config = {} } = {}) {
  const D = { viajes: path.join(datos, 'viajes'), archivos: path.join(datos, 'archivos') };
  for (const d of Object.values(D)) fs.mkdirSync(d, { recursive: true });
  const leerJson = (f, def) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return def; } };
  const guardar = (f, x) => { fs.writeFileSync(f + '.tmp', JSON.stringify(x)); fs.renameSync(f + '.tmp', f); };
  const marca = { ...leerJson(path.join(AQUI, 'marca', 'marca.json'), {}), ...config }, ejemplos = leerJson(path.join(AQUI, 'ejemplos', 'lecturas.json'), {});
  const F = (n) => path.join(datos, n), hoy = () => hoyUY(ahora()), cuando = () => new Date(ahora()).toISOString();
  if (!fs.existsSync(F('secreto'))) fs.writeFileSync(F('secreto'), alAzar(32));
  const secreto = fs.readFileSync(F('secreto'), 'utf8');
  const huella = (b) => crypto.createHash('sha256').update(b).digest('hex');
  const fv = (id) => path.join(D.viajes, id + '.json');
  const traer = (id) => { const v = /^[\w-]{12}$/.test(id) && leerJson(fv(id), null); if (!v) throw new NoSePuede('Ese viaje no existe.', 404); return { ...NUEVO(), ...v }; };
  const NUEVO = () => ({ historial: [], avisos: [], pedidos: [], quitados: [] });
  const todos = () => fs.readdirSync(D.viajes).filter((f) => f.endsWith('.json')).map((f) => leerJson(path.join(D.viajes, f), null)).filter(Boolean).map((v) => ({ ...NUEVO(), ...v }));
  const cambiar = (id, fn) => { const v = traer(id); const r = fn(v); guardar(fv(id), completar(v)); return r ?? v; };
  const anotar = (v, quien, que) => { v.historial.push({ cuando: cuando(), quien: quien === 'Vendedor' && v.vendedor.nombre ? v.vendedor.nombre + ', vendedor' : quien, que }); };
  const nombreDe = (a) => `«${a.nombre}»` + (a.datos ? ` (${CLASES[a.datos.clase].toLowerCase()})` : '');
  const entregada = (v) => !!(v.enviado || v.visitas.n) && v.ficha !== FICHA_EJEMPLO;
  const conCodigo = (v, codigo) => v.pasajeros.filter((_, i) => v.codigos[i] === codigo);
  const deFicha = (ficha) => todos().find((v) => v.ficha === ficha);
  const fichaBien = (x) => { const f = texto(x, 12).replace(/\D/g, '').replace(/^0+(?=\d{4})/, ''); if (!/^\d{4,7}$/.test(f) || !Number(f)) throw new NoSePuede('Poné el número de ficha: la carpeta siempre va con una ficha.'); return f; };
  const nuevo = (ficha, quien = 'Vendedor') => {
    const ult = todos().filter((v) => v.ficha !== FICHA_EJEMPLO).sort((a, b) => b.creado.localeCompare(a.creado))[0];
    const v = { id: alAzar(9), clave: alAzar(16), creado: cuando(), destino: '', desde: '', hasta: '', ficha, atlas: { cuando: '', motivo: '' }, pasajeros: [], codigos: [], infantes: 0, nombresDe: '', vendedor: ult?.vendedor || { nombre: '', celular: '' }, vendido: [], archivos: [], descartes: [], enviado: '', visitas: { n: 0, ultima: '', con: {} }, ...NUEVO() };
    anotar(v, quien, 'Abrió la carpeta de la ficha ' + ficha); guardar(fv(v.id), v); return v;
  };
  async function traerDeAtlas(id) {
    const { ficha } = traer(id);
    try {
      const p = await atlas(ficha);
      return cambiar(id, (v) => { if (v.ficha === ficha) Object.assign(v, { atlas: { cuando: cuando(), motivo: '' }, pasajeros: p.map((x) => x.nombre), codigos: p.map((x) => x.codigo), infantes: p.filter((x) => x.infante).length, nombresDe: 'atlas' }); if (v.ficha === ficha) anotar(v, 'Atlas', 'Trajo los pasajeros: ' + v.pasajeros.join(', ')); });
    } catch (e) { if (!(e instanceof ErrorDeAtlas)) throw e; return cambiar(id, (v) => { v.atlas = { cuando: '', motivo: 'Atlas ' + e.message }; }); }
  }
  const archivoDe = (v, id) => { const a = v.archivos.find((x) => x.id === id); if (!a) throw new NoSePuede('Ese archivo no está en la carpeta.', 404); return a; };
  const rutaArchivo = (v, a) => path.join(D.archivos, v.id + '_' + a.id + '.' + EXT[a.tipo]);
  const link = (v) => `https://tu-viaje.ejemplo/v/${v.clave}`;
  const bok = () => leerJson(F('bok.json'), null);
  const deOperaciones = (v) => v.archivos.filter((a) => a.quien === 'operaciones' && a.cuando > (v.visto || '')).map((a) => a.id);
  const guias = () => leerJson(F('destinos.json'), null) || leerJson(path.join(AQUI, 'destinos.json'), []).map(limpiarGuia);
  const guiaDe = (v) => buscarGuia(guias(), v.destino), guiaVisible = (v) => { const g = guiaDe(v); return g && (g.lista || v.ficha === FICHA_EJEMPLO) ? { ...g, paseos: marca.ofrecerPaseos ? g.paseos : [] } : null; };
  async function paraVer(v, codigo) {
    const quienes = conCodigo(v, codigo), g = guiaVisible(v), o = ofertas(v, g, hoy(), bok()), suyos = v.pedidos.filter((p) => p.codigo === codigo), p = paraElPasajero(v, quienes), cot = cotizacionPara(v, quienes), yo = quienes[0] || '';
    const cerca = v.desde && v.desde <= masDias(hoy(), 8) && (v.hasta || v.desde) >= hoy(), numero = (marca.whatsapp || v.vendedor.celular || '').replace(/\D/g, '').replace(/^0(9\d{7})$/, '598$1');
    return {
      ...p, yo, cotizacion: p.cotizacion && { ...p.cotizacion, confirmada: cot.aceptada.confirmaron[codigo]?.cuando || '' },
      avisos: v.avisos.filter((a) => a.activo).map((a) => ({ id: a.id, texto: a.texto, cuando: a.cuando, leido: a.leyeron[codigo] || '' })).reverse(),
      guia: g && { nombre: g.nombre, llegada: g.llegada, clima: g.clima, consejos: g.consejos, paseos: o.paseos.map((x) => ({ ...x, pedido: suyos.some((y) => y.que === 'Paseo: ' + x.nombre) })) },
      pronostico: g && cerca ? (await clima(g, { contacto: marca.clima?.contacto, ahora })).filter((d) => d.fecha >= hoy() && d.fecha <= v.hasta).map((d) => ({ ...d, dia: rango(d.fecha).replace(/ de \d{4}$/, '') })) : [],
      seguro: !o.seguro ? '' : suyos.some((y) => y.que === SEGURO && y.no) ? '' : suyos.some((y) => y.que === SEGURO) ? 'pedido' : 'ofrecer',
      escribir: numero ? { a: marca.whatsapp ? marca.agencia : '', link: `https://wa.me/${numero}?text=${encodeURIComponent(`Hola, soy ${yo}, de la ficha ${v.ficha}. `)}` } : null,
      marca: { agencia: marca.agencia, guardia: marca.guardia },
    };
  }
  const SEGURO = 'Seguro de viaje';
  const estado = (v) => {
    const r = revisar(v, bok(), hoy()), g = guiaDe(v);
    const accesos = v.pasajeros.map((nombre, i) => { const codigo = v.codigos[i] || '', entro = (codigo && v.visitas.con[codigo]) || ''; return { nombre, codigo, entro, sinVer: entro ? v.archivos.filter((a) => a.compartir && a.cuando > entro && loVe(a, [nombre])).length : 0, repetido: !!codigo && v.codigos.filter((c) => c === codigo).length > 1 }; });
    const primer = (v.pasajeros[0] || '').split(' ')[0];
    const mensaje = `Hola${primer ? ' ' + primer : ''}, acá tenés todo tu viaje${v.destino ? ' a ' + v.destino : ''}, con los archivos para descargar.\n\n${link(v)}\n\n${v.pasajeros.length > 1 ? 'Es el mismo link para todos los que viajan: cada uno entra con los últimos 4 números de su documento. Guárdenlo, sirve hasta que vuelvan.' : 'Para entrar te pide los últimos 4 números de tu documento. Guardalo: es el mismo link hasta que vuelvas.'}`;
    const avisos = v.avisos.filter((a) => a.activo).map((a) => ({ id: a.id, texto: a.texto, cuando: a.cuando, leyeron: v.codigos.map((k, i) => k && a.leyeron[k] && v.pasajeros[i]).filter(Boolean) })).reverse();
    return { viaje: { ...v, clave: undefined, puso: undefined, historial: undefined, quitados: undefined, fechas: rango(v.desde, v.hasta) }, ...r, accesos, avisos, entregada: entregada(v), guia: v.destino ? { nombre: g?.nombre || '', lista: !!g?.lista } : null, nuevos: deOperaciones(v), link: link(v), mensaje, enBok: v.ficha && bok() ? !!bok().fichas[v.ficha] : null };
  };
  const paraEnviar = (v) => { if (!v.archivos.some((a) => a.compartir)) throw new NoSePuede('Todavía no hay ningún archivo para que el pasajero descargue.'); if (!v.codigos.some(Boolean)) throw new NoSePuede('Falta el número de documento de al menos un pasajero: es lo que pone para entrar.'); };
  function sumarArchivo(id, { nombre, bytes, quien }) {
    const tipo = tipoReal(bytes);
    if (!tipo) throw new NoSePuede('Se pueden subir PDF, JPG, PNG o WEBP.');
    const h = huella(bytes);
    return cambiar(id, (v) => {
      if (v.archivos.some((a) => a.huella === h)) throw new NoSePuede('Ese archivo ya está en la carpeta.');
      if (v.archivos.length >= 60) throw new NoSePuede('La carpeta llegó a 60 archivos.');
      const a = { id: alAzar(6), nombre: texto(nombre, 120) || 'archivo.' + EXT[tipo], tipo, huella: h, quien: quien === 'operaciones' ? 'operaciones' : 'vendedor', cuando: cuando(), compartir: false, datos: null, leyo: '', motivo: 'No se leyó.' };
      fs.writeFileSync(rutaArchivo(v, a), bytes); v.archivos.push(a); anotar(v, a.quien === 'operaciones' ? 'Operaciones' : 'Vendedor', 'Subió ' + nombreDe(a)); return a;
    });
  }
  const seComparte = (d) => !d.muestra_precio && d.clase !== 'cotizacion';
  const conDatos = (a, d, leyo) => { a.datos = d; a.leyo = leyo; a.motivo = ''; a.compartir = seComparte(d); };
  async function leerArchivo(id, aid) {
    const v = traer(id), a = archivoDe(v, aid), bytes = fs.readFileSync(rutaArchivo(v, a));
    if (ejemplos[a.huella]) return cambiar(id, (x) => conDatos(archivoDe(x, aid), limpiar(ejemplos[a.huella]), 'ejemplo'));
    try {
      const uso = leerJson(F('uso.json'), {}), h = hoy(), u = (uso[h] ??= { lecturas: 0, entrada: 0, salida: 0 });
      if (clave && u.lecturas >= TOPE_LECTURAS_POR_DIA) throw new ErrorDeLectura('Se llegó al tope de lecturas de hoy.');
      if (clave) { u.lecturas++; guardar(F('uso.json'), uso); }
      const r = await lector({ tipo: a.tipo, base64: bytes.toString('base64') }, { hoy: h, clave });
      const u2 = leerJson(F('uso.json'), {}); if (u2[h]) { u2[h].entrada += r.tokens.entrada; u2[h].salida += r.tokens.salida; guardar(F('uso.json'), u2); }
      return cambiar(id, (x) => conDatos(archivoDe(x, aid), r.datos, 'ia'));
    } catch (e) {
      if (!(e instanceof ErrorDeLectura)) throw e;
      return cambiar(id, (x) => { archivoDe(x, aid).motivo = e.message + ' Completalo a mano.'; });
    }
  }
  const firmar = (c, vence, codigo) => crypto.createHmac('sha256', secreto).update([c, vence, codigo].join('.')).digest('base64url');
  const iguales = (a, b) => { const x = Buffer.from(huella(String(a))), y = Buffer.from(huella(String(b))); return crypto.timingSafeEqual(x, y); };
  const intentos = new Map();
  function conPase(req, v) {
    const m = new RegExp('(?:^|; )pase=(\\d+)\\.([\\w-]+)').exec(req.headers.cookie || '');
    if (!m || Number(m[1]) < ahora()) return '';
    return v.codigos.find((k) => k && iguales(m[2], firmar(v.clave, m[1], k))) || '';
  }
  const porClave = (c) => { const v = todos().find((x) => x.clave === c); if (!v) throw new NoSePuede('Este link no existe o ya no está disponible.', 404); return v; };
  const SIEMPRE = { 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow' };
  const json = (res, x, codigo = 200, mas = {}) => { res.writeHead(codigo, { ...SIEMPRE, 'content-type': 'application/json; charset=utf-8', ...mas }); res.end(JSON.stringify(x)); };
  const mandarArchivo = (res, v, a, bajar) => {
    const n = a.nombre.replace(/\.[^.]*$/, '') + '.' + EXT[a.tipo];
    res.writeHead(200, { ...SIEMPRE, 'content-type': a.tipo, 'content-disposition': `${bajar ? 'attachment' : 'inline'}; filename="archivo.${EXT[a.tipo]}"; filename*=UTF-8''${encodeURIComponent(n)}` });
    fs.createReadStream(rutaArchivo(v, a)).pipe(res);
  };
  const pagina = (res, n) => {
    res.writeHead(200, { ...SIEMPRE, 'content-type': TIPO_WEB.html, 'content-security-policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'; object-src 'none'; base-uri 'none'; form-action 'self'" });
    res.end(fs.readFileSync(path.join(AQUI, 'publico', n), 'utf8').replaceAll('{{AGENCIA}}', marca.agencia).replace('{{COLORES}}', `:root{--marca:${marca.color};--marca2:${marca.colorOscuro};--fondo:${marca.fondo}}`));
  };
  const cuerpo = (req, tope = 14 * MB) => new Promise((ok, mal) => {
    const p = []; let n = 0, pasado = false;
    req.on('data', (c) => { n += c.length; if (n > tope) { pasado = true; p.length = 0; } else if (!pasado) p.push(c); });
    req.on('end', () => { if (pasado) return mal(new NoSePuede('El archivo es muy pesado (máximo 10 MB).', 413)); try { ok(JSON.parse(Buffer.concat(p).toString('utf8') || '{}')); } catch { mal(new NoSePuede('No entendí el pedido.')); } });
    req.on('error', mal);
  });
  const bytesDe = (x) => { if (typeof x !== 'string' || !/^[A-Za-z0-9+/]+=*$/.test(x)) throw new NoSePuede('No pude abrir el archivo.'); return Buffer.from(x, 'base64'); };
  async function atender(req, res) {
    const host = String(req.headers.host || ''), p = srv.address().port, M = req.method;
    if (host !== 'localhost:' + p && host !== '127.0.0.1:' + p) { res.writeHead(403); return res.end('Sólo desde esta computadora.'); }
    if (M !== 'GET' && req.headers.origin && req.headers.origin !== 'http://' + host) throw new NoSePuede('Pedido de otra página.', 403);
    const u = new URL(req.url, 'http://' + host), r = u.pathname.split('/').slice(1);
    if (M === 'GET' && u.pathname === '/') return pagina(res, 'vendedor.html');
    if (M === 'GET' && r[0] === 'vista' && r.length === 2) return pagina(res, 'pasajero.html');
    if (M === 'GET' && r[0] === 'respaldo' && r.length === 2) return pagina(res, 'respaldo.html');
    if (M === 'GET' && u.pathname === '/destinos') return pagina(res, 'destinos.html');
    const suelto = /^\/(publico|marca)\/([a-z0-9-]+\.(js|css|woff2|svg))$/.exec(u.pathname);
    if (M === 'GET' && suelto && fs.existsSync(path.join(AQUI, suelto[1], suelto[2]))) { res.writeHead(200, { ...SIEMPRE, 'content-type': TIPO_WEB[suelto[3]] }); return res.end(fs.readFileSync(path.join(AQUI, suelto[1], suelto[2]))); }
    if (r[0] === 'v' && r[1]) {
      const c = r[1];
      if (M === 'GET' && r.length === 2) return pagina(res, 'pasajero.html');
      const v = porClave(c);
      if (M === 'POST' && r[2] === 'entrar') {
        const i = intentos.get(c) || { n: 0, hasta: 0 };
        if (i.hasta > ahora()) throw new NoSePuede(`Demasiados intentos. Probá de nuevo en ${Math.ceil((i.hasta - ahora()) / 6e4)} minutos.`, 429);
        const x = await cuerpo(req, 1000), codigo = v.codigos.filter((k) => k && iguales(k, x.codigo))[0];
        if (!codigo) {
          i.n++; if (i.n >= INTENTOS) { i.n = 0; i.hasta = ahora() + ESPERA_MIN * 6e4; } intentos.set(c, i);
          throw new NoSePuede('No coincide. Probá con los de tu cédula y con los de tu pasaporte, o escribile a tu vendedor.', 401);
        }
        intentos.delete(c);
        cambiar(v.id, (w) => anotar(w, conCodigo(w, codigo).join(' o '), 'Entró a la carpeta'));
        const vence = ahora() + DIAS_PASE * 864e5;
        return json(res, { ok: true }, 200, { 'set-cookie': `pase=${vence}.${firmar(c, vence, codigo)}; Path=/v/${c}; Max-Age=${DIAS_PASE * 86400}; HttpOnly; SameSite=Lax` });
      }
      const codigo = conPase(req, v); if (!codigo) throw new NoSePuede('Hay que poner el código.', 401);
      const quienes = conCodigo(v, codigo), yo = quienes.join(' o ');
      if (M === 'GET' && r[2] === 'datos') { cambiar(v.id, (x) => { x.visitas.n++; x.visitas.ultima = x.visitas.con[codigo] = cuando(); }); return json(res, await paraVer(v, codigo)); }
      if (M === 'GET' && r[2] === 'archivo') { const a = archivoDe(v, r[3]); if (!a.compartir || !a.datos || !loVe(a, quienes)) throw new NoSePuede('Ese archivo no está disponible.', 404); const que = 'Abrió ' + nombreDe(a); if (!v.historial.some((h) => h.quien === yo && h.que === que)) cambiar(v.id, (x) => anotar(x, yo, que)); return mandarArchivo(res, v, a, u.searchParams.has('bajar')); }
      if (M === 'POST') {
        const x = await cuerpo(req, 2000);
        if (r[2] === 'leido') cambiar(v.id, (w) => { const a = w.avisos.find((y) => y.id === x.id && y.activo); if (!a) throw new NoSePuede('Ese aviso ya no está.', 404); if (!a.leyeron[codigo]) { a.leyeron[codigo] = cuando(); anotar(w, yo, `Leyó el aviso «${a.texto}»`); } });
        else if (r[2] === 'confirmar') cambiar(v.id, (w) => { const a = cotizacionPara(w, quienes); if (!a || a.id !== x.id) throw new NoSePuede('Esa cotización cambió. Volvé a abrir la carpeta.', 409); if (!a.aceptada.confirmaron[codigo]) { a.aceptada.confirmaron[codigo] = { nombre: yo, cuando: cuando(), huella: a.huella }; anotar(w, yo, 'Confirmó que es lo que contrató: ' + nombreDe(a) + (a.aceptada.opcion ? ', ' + a.aceptada.opcion : '')); } });
        else if (r[2] === 'pedido') cambiar(v.id, (w) => {
          const o = ofertas(w, guiaVisible(w), hoy(), bok()), que = x.que === 'seguro' ? o.seguro && SEGURO : o.paseos.some((y) => y.nombre === x.que) && 'Paseo: ' + x.que; if (!que) throw new NoSePuede('Eso ya no está disponible.', 409);
          if (w.pedidos.some((y) => y.codigo === codigo && y.que === que)) return; w.pedidos.push({ id: alAzar(6), que, codigo, quien: yo, cuando: cuando(), no: x.no === true }); anotar(w, yo, x.no === true ? 'Avisó que ya tiene seguro' : 'Pidió información. ' + que);
        });
        else throw new NoSePuede('No existe.', 404);
        return json(res, await paraVer(traer(v.id), codigo));
      }
      throw new NoSePuede('No existe.', 404);
    }
    if (r[0] !== 'api') throw new NoSePuede('No existe.', 404);
    const quien = req.headers['x-quien'] === 'operaciones' ? 'Operaciones' : 'Vendedor';
    if (M === 'GET' && r[1] === 'inicio') {
      const b = bok(), l = todos().map((v) => ({ id: v.id, ficha: v.ficha, destino: v.destino, titular: v.pasajeros[0] || '', cuantos: v.pasajeros.length, fechas: rango(v.desde, v.hasta), desde: v.desde, ...((x) => ({ revisar: x.activas.filter((m) => !m.k.startsWith('pedido:')).length, pedidos: x.activas.filter((m) => m.k.startsWith('pedido:')).length, faltan: x.pide.filter((m) => !m.esta && !m.descartado).length }))(revisar(v, b, hoy())), vendedor: v.vendedor.nombre, yaViajo: !!v.hasta && v.hasta < hoy(), archivos: v.archivos.length, nuevos: deOperaciones(v).length, enviado: !!v.enviado, entraron: v.codigos.filter((k) => k && v.visitas.con[k]).length, creado: v.creado }));
      return json(res, { hoy: hoy(), clases: CLASES, agencia: marca.agencia, lee: !!clave, bok: b && { fecha: b.fecha, fichas: Object.keys(b.fichas).length }, viajes: l.sort((a, c) => (a.desde || '0').localeCompare(c.desde || '0') || c.creado.localeCompare(a.creado)) });
    }
    if (M === 'POST' && r[1] === 'bok') {
      const pdf = bytesDe((await cuerpo(req)).base64);
      if (tipoReal(pdf) !== 'application/pdf') throw new NoSePuede('Tiene que ser el PDF del «Listado de Comisiones» del BOK.');
      let b; try { b = reporte(pdf, datos, hoy()); } catch (e) { console.error('BOK', e.message); throw new NoSePuede('No pude leer ese reporte. Tiene que ser el «Listado de Comisiones» exportado como PDF, no impreso ni escaneado.'); }
      guardar(F('bok.json'), b); return json(res, { fecha: b.fecha, fichas: Object.keys(b.fichas).length });
    }
    if (M === 'POST' && r[1] === 'viajes' && r.length === 2) {
      const ficha = fichaBien((await cuerpo(req, 1000)).ficha), ya = deFicha(ficha); if (ya) return json(res, { id: ya.id, ya: true });
      const v = nuevo(ficha, quien); await traerDeAtlas(v.id); return json(res, { id: v.id, ya: false });
    }
    if (M === 'POST' && r[1] === 'ejemplo') {
      const ya = deFicha(FICHA_EJEMPLO); if (ya) return json(res, { id: ya.id });
      const v = nuevo(FICHA_EJEMPLO), de = (n) => ({ nombre: n, bytes: fs.readFileSync(path.join(AQUI, 'ejemplos', n)), quien: n.startsWith('voucher-hotel') ? 'operaciones' : 'vendedor' });
      cambiar(v.id, (x) => Object.assign(x, { destino: 'Porto de Galinhas', desde: '2027-01-16', hasta: '2027-01-23', pasajeros: ['Martina Suárez', 'Diego Ferreira', 'Olivia Ferreira', 'Tomás Ferreira'], codigos: ['4821', '7350', '1946', '6093'], nombresDe: 'atlas', vendedor: { nombre: 'Andrés (ejemplo)', celular: '' } }));
      for (const n of ['cotizacion.pdf', 'pasajes.pdf', 'voucher-hotel.pdf', 'factura.pdf']) await leerArchivo(v.id, sumarArchivo(v.id, de(n)).id);
      return json(res, { id: v.id });
    }
    if (r[1] === 'destinos') {
      if (M === 'GET') return json(res, { guias: guias(), paseos: !!marca.ofrecerPaseos });
      if (M === 'POST') {
        const x = await cuerpo(req, 5e4), g = limpiarGuia(x.guia), l = guias().filter((y) => y.nombre !== x.antes); if (!g.nombre) throw new NoSePuede('Falta el nombre del destino.');
        if (l.some((y) => y.nombre.toLowerCase() === g.nombre.toLowerCase())) throw new NoSePuede('Ese destino ya tiene su guía.');
        guardar(F('destinos.json'), [...l, g].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))); return json(res, { guias: guias() });
      }
    }
    if (r[1] !== 'viajes' || !r[2]) throw new NoSePuede('No existe.', 404);
    const id = r[2], aid = r[4];
    if (r.length === 3) {
      if (M === 'GET') return json(res, estado(traer(id)));
      if (M === 'DELETE') { const v = traer(id); if (entregada(v)) throw new NoSePuede('Esta carpeta ya la tiene el pasajero: queda guardada como respaldo.', 409); for (const a of v.archivos) fs.rmSync(rutaArchivo(v, a), { force: true }); fs.rmSync(fv(id)); return json(res, { ok: true }); }
      if (M === 'PUT') {
        const x = await cuerpo(req, 1e5), f = (y) => (/^\d{4}-\d{2}-\d{2}$/.test(y || '') ? y : '');
        const filas = (Array.isArray(x.pasajeros) ? x.pasajeros : []).map((p) => ({ nombre: texto(p?.nombre, 80), codigo: texto(p?.codigo, 10) })).filter((p) => p.nombre).slice(0, 120), pas = filas.map((p) => p.nombre);
        const mal = filas.find((p) => p.codigo && !/^\d{4}$/.test(p.codigo)); if (mal) throw new NoSePuede(`Para ${mal.nombre} van 4 números: los últimos del documento.`);
        const antes = traer(id), ficha = antes.ficha === FICHA_EJEMPLO ? FICHA_EJEMPLO : fichaBien(x.ficha), otra = ficha !== antes.ficha;
        if (otra && deFicha(ficha)) throw new NoSePuede(`La ficha ${ficha} ya tiene su carpeta.`);
        if (f(x.desde) && f(x.hasta) && f(x.hasta) < f(x.desde)) throw new NoSePuede('La vuelta no puede ser antes que la ida.');
        const v2 = cambiar(id, (v) => {
          const cambio = (que, a, b) => { if ((a || '') !== (b || '')) anotar(v, quien, `Cambió ${que}: ${a || 'vacío'} por ${b || 'vacío'}`); };
          cambio('el destino', v.destino, texto(x.destino, 80)); cambio('las fechas', rango(v.desde, v.hasta), rango(f(x.desde), f(x.hasta))); cambio('la ficha', v.ficha, ficha); cambio('los pasajeros', v.pasajeros.join(', '), pas.join(', ')); cambio('el vendedor', v.vendedor.nombre, texto(x.vendedor?.nombre, 60));
          for (const a of v.archivos) if (a.para && !pas.includes(a.para)) { const i = v.pasajeros.indexOf(a.para), n = pas.length === v.pasajeros.length ? pas[i] : ''; a.para = n || ''; if (!n) a.compartir = false; }
          if (pas.join('|') !== v.pasajeros.join('|')) { v.nombresDe = ''; v.infantes = 0; }
          Object.assign(v, { destino: texto(x.destino, 80), desde: f(x.desde), hasta: f(x.hasta), ficha, pasajeros: pas, codigos: filas.map((p) => p.codigo), vendido: lineas(x.vendido), vendedor: { nombre: texto(x.vendedor?.nombre, 60), celular: texto(x.vendedor?.celular, 20).replace(/[^\d+]/g, '') } });
        });
        return json(res, estado(otra ? await traerDeAtlas(id) : v2));
      }
    }
    if (M === 'POST' && r[3] === 'atlas') { if (traer(id).ficha === FICHA_EJEMPLO) throw new NoSePuede('El viaje de ejemplo no está en Atlas.'); return json(res, estado(await traerDeAtlas(id))); }
    if (M === 'GET' && r[3] === 'vista') { const v = traer(id); return json(res, await paraVer(v, v.codigos.find(Boolean) || '')); }
    if (M === 'GET' && r[3] === 'respaldo') { const v = traer(id), corto = (a) => ({ id: a.id, nombre: a.nombre, clase: a.datos ? CLASES[a.datos.clase] : '', cuando: a.cuando, quien: a.quien, compartir: a.compartir, para: a.para || '', quitado: a.quitado || '', huella: a.huella, aceptada: a.aceptada ? { ...a.aceptada, confirmaron: Object.values(a.aceptada.confirmaron) } : null, incluye: a.aceptada ? a.datos.incluye.map((y) => y.detalle || CLASES[y.clase]) : [] }); return json(res, { id: v.id, agencia: marca.agencia, hoy: cuando(), destino: v.destino, ficha: v.ficha, fechas: rango(v.desde, v.hasta), pasajeros: v.pasajeros, vendedor: v.vendedor.nombre, archivos: [...v.archivos, ...v.quitados].map(corto), historial: v.historial }); }
    if (M === 'POST' && r[3] === 'descartes') { const x = await cuerpo(req, 5000), k = String(x.k || '').slice(0, 600); return json(res, estado(cambiar(id, (v) => { const m = revisar(v, bok(), hoy()), a = [...m.activas, ...m.descartadas].find((y) => y.k === k), p = m.pide.find((y) => y.k === k); v.descartes = v.descartes.filter((y) => y !== k); if (x.si) v.descartes.push(k); const t = a ? `${a.t}: ${a.d}` : p ? CLASES[p.clase] + (p.detalle ? ': ' + p.detalle : '') : ''; if (t) anotar(v, quien, x.si ? `${t.replace(/\.$/, '')}. Marcó «${(a || p).no}»` : 'Volvió a marcar: ' + t); }))); }
    if (M === 'POST' && r[3] === 'aceptada') {
      const x = await cuerpo(req, 5000);
      return json(res, estado(cambiar(id, (v) => {
        const a = archivoDe(v, x.archivo); if (a.datos?.clase !== 'cotizacion') throw new NoSePuede('Ese archivo no es una cotización.');
        if (x.si === false) { delete a.aceptada; a.compartir = false; return void anotar(v, quien, 'Desmarcó como aceptada ' + nombreDe(a)); }
        const opcion = texto(x.opcion, 120); if (a.datos.opciones.length > 1 && !a.datos.opciones.includes(opcion)) throw new NoSePuede('Elegí cuál de las opciones aceptó.');
        for (const b of v.archivos) if (b !== a && b.aceptada && (b.para || '') === (a.para || '')) { delete b.aceptada; b.compartir = false; }
        a.aceptada = { cuando: cuando(), opcion: opcion || a.datos.opciones[0] || '', por: v.vendedor.nombre || quien, confirmaron: {} }; a.compartir = true; anotar(v, quien, 'Marcó como aceptada por el pasajero ' + nombreDe(a) + (a.aceptada.opcion ? ', ' + a.aceptada.opcion : ''));
      })));
    }
    if (M === 'POST' && r[3] === 'avisos') {
      const x = await cuerpo(req, 5000);
      return json(res, estado(cambiar(id, (v) => {
        if (x.quitar) { const a = v.avisos.find((y) => y.id === x.quitar && y.activo); if (!a) throw new NoSePuede('Ese aviso ya no está.', 404); a.activo = false; return void anotar(v, quien, `Dejó de mostrar el aviso «${a.texto}»`); }
        const t = texto(x.texto, 600); if (!t) throw new NoSePuede('Escribí el aviso.'); if (!v.codigos.some(Boolean)) throw new NoSePuede('Todavía no puede entrar ningún pasajero: falta su número de documento.');
        v.avisos.push({ id: alAzar(6), texto: t, cuando: cuando(), activo: true, leyeron: {} }); anotar(v, quien, `Avisó a los pasajeros: «${t}»`);
      })));
    }
    if (M === 'POST' && r[3] === 'visto') { cambiar(id, (v) => { v.visto = cuando(); }); return json(res, { ok: true }); }
    if (M === 'POST' && r[3] === 'enviado') { paraEnviar(traer(id)); const x = await cuerpo(req, 2e4); return json(res, estado(cambiar(id, (v) => { v.enviado = cuando(); anotar(v, quien, 'Copió el mensaje para mandar: ' + texto(String(x.texto || '').replaceAll(link(v), '(link de la carpeta)'), 1500)); }))); }
    if (r[3] === 'archivos') {
      if (M === 'POST' && !aid) { const x = await cuerpo(req), a = sumarArchivo(id, { nombre: x.nombre, bytes: bytesDe(x.base64), quien: x.quien || quien.toLowerCase() }); await leerArchivo(id, a.id); return json(res, estado(traer(id))); }
      const v = traer(id), quitado = M === 'GET' && v.quitados.find((y) => y.id === aid); if (quitado) return mandarArchivo(res, v, quitado, false);
      const a = archivoDe(v, aid);
      if (M === 'GET') return mandarArchivo(res, v, a, false);
      if (M === 'POST' && r[5] === 'leer') { await leerArchivo(id, aid); return json(res, estado(traer(id))); }
      if (M === 'PUT') {
        const x = await cuerpo(req, 2e5);
        return json(res, estado(cambiar(id, (w) => { const b = archivoDe(w, aid); if (x.datos) { const antes = b.datos; b.datos = limpiar({ ...x.datos, muestra_precio: antes?.muestra_precio || false }); b.leyo = 'mano'; b.motivo = ''; if (antes && (antes.clase === 'cotizacion') !== (b.datos.clase === 'cotizacion')) { delete b.aceptada; b.compartir = seComparte(b.datos); } anotar(w, quien, 'Corrigió los datos de ' + nombreDe(b)); }
          if (typeof x.para === 'string') { if (x.para && !w.pasajeros.includes(x.para)) throw new NoSePuede('Ese pasajero no está en la lista.'); if ((b.para || '') !== x.para) { b.para = x.para; anotar(w, quien, `${nombreDe(b)} lo ve ${x.para ? 'sólo ' + x.para : 'todo el grupo'}`); } }
          if (typeof x.compartir === 'boolean') { if (x.compartir && !b.datos) throw new NoSePuede('Primero completá qué es este archivo.'); if (b.datos?.clase === 'cotizacion') throw new NoSePuede('La cotización se muestra cuando marcás que es la que aceptó el pasajero.'); if (b.compartir !== x.compartir) anotar(w, quien, (x.compartir ? 'Compartió ' : 'Dejó de compartir ') + nombreDe(b)); b.compartir = x.compartir; } })));
      }
      if (M === 'DELETE') { const queda = entregada(v); if (!queda) fs.rmSync(rutaArchivo(v, a), { force: true }); return json(res, estado(cambiar(id, (w) => { w.archivos = w.archivos.filter((y) => y.id !== aid); if (queda) w.quitados.push({ ...a, compartir: false, quitado: cuando() }); anotar(w, quien, 'Quitó ' + nombreDe(a) + (queda ? '. Queda guardado en el respaldo' : '')); }))); }
    }
    throw new NoSePuede('No existe.', 404);
  }
  const srv = http.createServer((req, res) => atender(req, res).catch((e) => {
    if (!(e instanceof NoSePuede)) console.error(e);
    if (res.headersSent) return res.destroy();
    json(res, { error: e instanceof NoSePuede ? e.message : 'Algo falló. Probá de nuevo.' }, e.codigo || 500);
  }));
  srv.listen(puerto, '127.0.0.1');
  return srv;
}

return { hoyUY, tipoReal, crearServidor };
})();
let reloj = null; return { arrancar: () => ({ srv: crearServidor({ datos: '/casa/c', ahora: () => reloj ?? Date.now() }), poner: (c) => { reloj = c ? Date.parse(c) : null; }, retocar: (id, fn) => { const f = '/casa/c/viajes/' + id + '.json', v = JSON.parse(A.get(f).toString()); fn(v); A.set(f, Buffer.from(JSON.stringify(v))); } }) };
})();
