{
  const $ = (s) => document.querySelector(s), TIPO = { 'content-type': 'application/json' }, VERSION = new URL(document.currentScript.src).search, espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const { srv, poner, retocar } = MOTOR.arrancar(), pases = {}, ID = {}, CLAVE = {}, marcos = {}; let actual = 'inicio', tCartel, viendo = null, clave = '', respaldo = '', carpeta = '';
  const contenido = (v, n) => `%PDF-demo ${v}/${n}`;
  const pedir = async (metodo, ruta, cuerpo, quien) => { const c = /^\/v\/([^/]+)/.exec(ruta)?.[1], r = await srv.pedir(metodo, ruta, cuerpo && (typeof cuerpo === 'string' ? cuerpo : JSON.stringify(cuerpo)), { ...TIPO, ...(quien ? { 'x-quien': quien } : {}), ...(c && pases[c] ? { cookie: pases[c] } : {}) }); if (c && r.h['set-cookie']) pases[c] = r.h['set-cookie'].split(';')[0]; return r; };
  const cartel = (t) => { $('#cartel').textContent = t; $('#cartel').hidden = false; clearTimeout(tCartel); tCartel = setTimeout(() => { $('#cartel').hidden = true; }, 3500); };
  async function preparar() {
    const j = async (cuando, m, r, c, q) => { poner(cuando); const x = await pedir(m, r, c, q); if (x.s >= 400) throw new Error(r + ' ' + x.t); return x.t && JSON.parse(x.t); };
    async function armar(k, cuando, l) {
      const v = PAPELES[k], id = ID[k] = (await j(cuando, 'POST', '/api/viajes', { ficha: v.ficha })).id, U = '/api/viajes/' + id;
      await j(cuando, 'PUT', U, { ficha: v.ficha, destino: v.destino, desde: v.ida, hasta: v.vuelta, pasajeros: v.pasajeros.map((nombre, i) => ({ nombre, codigo: v.codigos[i] })), vendedor: v.vendedor });
      retocar(id, (w) => { w.historial = w.historial.filter((h) => !h.que.startsWith('Cambió')).map((h) => (h.quien === 'Atlas' ? h : { ...h, quien: v.vendedor.nombre + ', vendedor' })); });
      for (const [c, n, q] of l) await j(c, 'POST', U + '/archivos', { nombre: n, base64: btoa(unescape(encodeURIComponent(contenido(k, n)))), quien: q || 'vendedor' });
      return U;
    }
    const estado = (U) => j(null, 'GET', U), arch = async (U, n) => (await estado(U)).viaje.archivos.find((a) => a.nombre === n).id;
    const mandar = async (U, c) => j(c, 'POST', U + '/enviado', { texto: (await estado(U)).mensaje });
    const entrar = async (U, k, i, c, abre) => { const cl = CLAVE[k], v = PAPELES[k]; delete pases[cl]; await j(c, 'POST', `/v/${cl}/entrar`, { codigo: v.codigos[i] }); await j(c, 'GET', `/v/${cl}/datos`); for (const n of abre) { const a = await arch(U, n); poner(c); await pedir('GET', `/v/${cl}/archivo/${a}`); } };
    const anotarClave = async (U, k) => { CLAVE[k] = (await estado(U)).link.split('/').pop(); };
    const C = await armar('puntacana', '2026-07-21T15:10:00-03:00', [['2026-07-21T15:12:00-03:00', 'Cotización Punta Cana.pdf'], ['2026-07-23T11:05:00-03:00', 'Pasajes aéreos.pdf'], ['2026-07-23T11:06:00-03:00', 'Factura.pdf'], ['2026-07-28T10:20:00-03:00', 'Voucher hotel.pdf', 'operaciones'], ['2026-08-03T16:40:00-03:00', 'Traslados.pdf'], ['2026-08-03T16:41:00-03:00', 'Seguro de viaje.pdf']]); await anotarClave(C, 'puntacana');
    await j('2026-07-22T09:30:00-03:00', 'POST', C + '/aceptada', { archivo: await arch(C, 'Cotización Punta Cana.pdf'), opcion: '' }); await mandar(C, '2026-08-03T16:45:00-03:00');
    await entrar(C, 'puntacana', 0, '2026-08-03T21:14:00-03:00', ['Pasajes aéreos.pdf', 'Voucher hotel.pdf']); await j('2026-08-03T21:19:00-03:00', 'POST', `/v/${CLAVE.puntacana}/confirmar`, { id: await arch(C, 'Cotización Punta Cana.pdf') });
    await j('2026-10-07T12:02:00-03:00', 'POST', C + '/avisos', { texto: 'El sábado 17 el traslado al aeropuerto pasa a las 08:00 por la recepción. Tengan las valijas listas.' });
    await entrar(C, 'puntacana', 1, '2026-10-07T13:26:00-03:00', ['Traslados.pdf']); await j('2026-10-07T13:27:00-03:00', 'POST', `/v/${CLAVE.puntacana}/leido`, { id: (await estado(C)).avisos[0].id }); delete pases[CLAVE.puntacana];
    const A = await armar('cancun', '2026-12-14T10:12:00-03:00', [['2026-12-14T10:13:00-03:00', 'Cotización Cancún.pdf'], ['2026-12-16T17:31:00-03:00', 'Pasajes aéreos.pdf'], ['2026-12-18T09:48:00-03:00', 'Voucher hotel.pdf', 'operaciones'], ['2026-12-21T12:20:00-03:00', 'Traslados.pdf'], ['2026-12-21T12:20:30-03:00', 'Excursión Isla Mujeres.pdf'], ['2026-12-21T12:21:00-03:00', 'Seguro de viaje.pdf'], ['2026-12-21T12:22:00-03:00', 'Factura.pdf']]); await anotarClave(A, 'cancun');
    await j('2026-12-15T11:40:00-03:00', 'POST', A + '/aceptada', { archivo: await arch(A, 'Cotización Cancún.pdf'), opcion: PAPELES.cancun.opcion }); await mandar(A, '2026-12-21T12:30:00-03:00'); await j('2026-12-21T12:30:00-03:00', 'POST', A + '/visto', {});
    await entrar(A, 'cancun', 1, '2026-12-22T20:05:00-03:00', ['Pasajes aéreos.pdf']); delete pases[CLAVE.cancun];
    await j('2026-12-28T16:15:00-03:00', 'POST', A + '/avisos', { texto: 'Para la excursión del martes 9 los pasan a buscar 15 minutos antes. Estén en la recepción del hotel a las 07:45.' });
    const B = await armar('porto', '2026-12-28T17:02:00-03:00', [['2026-12-28T17:03:00-03:00', 'Cotización Porto de Galinhas.pdf'], ['2026-12-28T17:03:10-03:00', 'Pasajes aéreos.pdf'], ['2026-12-28T17:03:20-03:00', 'Factura.pdf'], ['2026-12-28T18:10:00-03:00', 'Voucher hotel.pdf', 'operaciones']]); await anotarClave(B, 'porto');
    for (const id of Object.values(ID)) retocar(id, (w) => { w.historial.sort((a, b) => Date.parse(a.cuando) - Date.parse(b.cuando)); });
    poner(null); clave = CLAVE.cancun; respaldo = ID.cancun;
  }
  const marco = (k, src) => { marcos[k]?.remove(); const f = marcos[k] = document.createElement('iframe'); f.id = k; f.title = { pasajero: 'Lo que ve el pasajero', vendedor: 'Lo que ve el vendedor', respaldo: 'Historial y respaldo' }[k]; f.allow = 'clipboard-write'; f.src = src; f.dataset.src = src; f.hidden = k !== actual; $('#pantallas').append(f); return f; };
  const direccion = (k) => ({ pasajero: `pasajero.html${VERSION}#v/${clave}`, vendedor: `vendedor.html${VERSION}${carpeta && '#' + carpeta}`, respaldo: `respaldo.html${VERSION}#${respaldo}` })[k];
  async function adelantar() {
    for (const k of ['pasajero', 'vendedor', 'respaldo']) if (!marcos[k]) { const f = marco(k, k === 'vendedor' ? 'vendedor.html' + VERSION : direccion(k)); await Promise.race([new Promise((r) => { f.onload = r; }), espera(15000)]); }
    for (const v of ['cancun', 'porto', 'puntacana']) for (const n of PAPELES[v].nombres) await dibujo(v + '/' + n).catch(() => espera(3000));
  }
  function ir(k) {
    actual = k; const src = direccion(k);
    if (src && (k === 'respaldo' || !marcos[k] || (marcos[k].dataset.src !== src && (k === 'pasajero' || carpeta)))) marco(k, src); else if (src) marcos[k].contentWindow.postMessage('recargar', '*');
    $('#inicio').hidden = k !== 'inicio'; for (const [n, f] of Object.entries(marcos)) f.hidden = n !== k;
    document.querySelectorAll('nav button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.ir === k));
  }
  document.addEventListener('click', (ev) => { const b = ev.target.closest('[data-ir]'); if (!b) return; b.classList.add('espera'); listo.then(() => { b.classList.remove('espera'); const deInicio = !!b.closest('#inicio'); if (deInicio) { clave = CLAVE.cancun; respaldo = ID.cancun; } carpeta = deInicio ? ID.porto : ''; ir(b.dataset.ir); }); });
  const bajados = {};
  const dibujo = (k) => bajados[k] ??= new Promise((ok, mal) => { const [v, n] = k.split('/'), s = document.createElement('script'); s.src = `doc-${v}-${PAPELES[v].nombres.indexOf(n) + 1}.js${VERSION}`; s.onload = () => ok(DIBUJOS[k]); s.onerror = () => { delete bajados[k]; s.remove(); mal(new Error('No bajó ' + k)); }; document.body.append(s); });
  function aPdf({ a, h, b }) {
    const img = atob(b), p = [], pos = []; let n = 0; const mas = (s) => { p.push(s); n += s.length; }, obj = (i, s) => { pos[i] = n; mas(`${i} 0 obj\n${s}\nendobj\n`); };
    mas('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, '<</Type/Pages/Kids[3 0 R]/Count 1>>'); obj(3, '<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</XObject<</I 4 0 R>>>>/Contents 5 0 R>>');
    obj(4, `<</Type/XObject/Subtype/Image/Width ${a}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${img.length}>>\nstream\n${img}\nendstream`); const c = 'q 595 0 0 842 0 0 cm /I Do Q'; obj(5, `<</Length ${c.length}>>\nstream\n${c}\nendstream`);
    return cerrarPdf(p, pos, n, mas);
  }
  function cerrarPdf(p, pos, n, mas) { mas(`xref\n0 ${pos.length}\n0000000000 65535 f \n${pos.slice(1).map((x) => String(x).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${pos.length}/Root 1 0 R>>\nstartxref\n${n}\n%%EOF`); const s = p.join(''), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return new Blob([u], { type: 'application/pdf' }); }
  function respaldoPdf(l) {
    const T = document.createElement('canvas').getContext('2d'), hojas = [[]]; let y = 800;
    for (const [t, tam = 10, negrita, antes = 0] of l) {
      T.font = `${negrita ? 'bold ' : ''}${tam}px Arial`; const r = ['']; for (const w of String(t).split(' ')) { const x = (r.at(-1) + ' ' + w).trim(); if (T.measureText(x).width > 495 && r.at(-1)) r.push(w); else r[r.length - 1] = x; } y -= antes;
      for (const x of r) { if (y < 50) { hojas.push([]); y = 800; } hojas.at(-1).push(`BT /${negrita ? 'B' : 'F'} ${tam} Tf 50 ${y} Td (${[...x].map((c) => { const n = { '–': 150, '“': 147, '”': 148, '’': 146, '…': 133 }[c] || c.charCodeAt(0); return n > 126 || '()\\'.includes(c) ? '\\' + (n < 256 ? n : 63).toString(8).padStart(3, '0') : c; }).join('')}) Tj ET`); y -= tam * 1.45; }
    }
    const p = [], pos = []; let n = 0; const mas = (s) => { p.push(s); n += s.length; }, obj = (i, s) => { pos[i] = n; mas(`${i} 0 obj\n${s}\nendobj\n`); }, N = hojas.length;
    mas('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Kids[${hojas.map((_, i) => 5 + i * 2 + ' 0 R').join(' ')}]/Count ${N}>>`); for (const [i, f] of [[3, 'Helvetica'], [4, 'Helvetica-Bold']]) obj(i, `<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`);
    hojas.forEach((h, i) => { const s = h.join('\n'); obj(5 + i * 2, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F 3 0 R/B 4 0 R>>>>/Contents ${6 + i * 2} 0 R>>`); obj(6 + i * 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream`); }); return cerrarPdf(p, pos, n, mas);
  }
  const enClaude = self.claude?.use ? self.claude.use('downloads').catch(() => null) : null;
  async function bajar(nombre, blob, k) {
    if (enClaude) { const d = await Promise.race([enClaude, espera(4000)]); try { if (!d) throw {}; await d.save({ filename: nombre, data: blob }); cartel('Se descargó ' + nombre + '.'); } catch (x) { if (x.code === 'declined') return; if (k) abrir(k, nombre); cartel(k ? 'Desde acá no se puede descargar. Mantené apretada la imagen para guardarla.' : 'Desde acá no se puede descargar.'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); cartel('Se descargó ' + nombre + '.');
  }
  function abrir(k, nombre) {
    viendo = { k, nombre }; const i = $('#visor img'), p = $('#visor .papel p'), este = viendo; i.className = ''; i.hidden = true; i.alt = nombre; p.hidden = false; p.textContent = 'Abriendo el documento…';
    dibujo(k).then((d) => { if (viendo === este) { i.src = 'data:image/jpeg;base64,' + d.b; i.hidden = false; p.hidden = true; } }, () => { p.textContent = 'No se pudo abrir. Fijate si tenés señal y probá de nuevo.'; });
    $('#visor strong').textContent = nombre.replace('.pdf', ''); if (!$('#visor').open) $('#visor').showModal(); $('#visor .papel').scrollTo(0, 0);
  }
  async function bajarPapel(k, nombre) { const t = setTimeout(() => cartel('Bajando ' + nombre + '…'), 400); let d; try { d = await dibujo(k); } catch { return cartel('No se pudo bajar. Fijate si tenés señal y probá de nuevo.'); } finally { clearTimeout(t); } return bajar(nombre, aPdf(d), k); }
  $('#cerrar').onclick = () => $('#visor').close(); $('#bajar').onclick = () => bajarPapel(viendo.k, viendo.nombre); $('#visor img').onclick = (ev) => ev.target.classList.toggle('grande');
  $('#visor').onclick = $('#pasan').onclick = (ev) => { if (ev.target === ev.currentTarget || ev.target.closest('[data-c]')) ev.currentTarget.close(); };
  function contar(titulo, texto, link) { $('#pasan h2').textContent = titulo; $('#pasan p').textContent = texto; $('#pasan .acc').innerHTML = '<button class="btn lleno" data-c>Entendido</button>'; if (link) { const a = document.createElement('a'); a.className = 'btn texto'; a.target = '_blank'; a.rel = 'noopener'; a.href = link; a.textContent = 'Abrir WhatsApp'; $('#pasan .acc').append(a); } $('#pasan').showModal(); }
  const PIDE = {
    async servidor({ ruta, metodo, cuerpo, quien }) { if (metodo === 'POST' && /\/archivos$/.test(ruta)) await espera(1300); return pedir(metodo, ruta, cuerpo, quien); },
    async papeles({ id }) { const v = JSON.parse((await pedir('GET', '/api/viajes/' + id)).t).viaje, k = Object.keys(ID).find((x) => ID[x] === id) || 'porto', hay = new Set(v.archivos.map((a) => a.nombre)); return PAPELES[k].nombres.filter((n) => !hay.has(n)).map((nombre) => ({ nombre, contenido: contenido(k, nombre) })); },
    pista({ clave: c }) { const k = Object.keys(CLAVE).find((x) => CLAVE[x] === c), v = PAPELES[k || 'porto']; return `Para probar: ${v.codigos[0]} es ${v.pasajeros[0].split(' ')[0]} y ${v.codigos[1]} es ${v.pasajeros[1].split(' ')[0]}.`; },
    respaldo({ x, lineas }) { return bajar(`Respaldo ficha ${x}.pdf`, respaldoPdf(lineas)); },
    async abrir({ ruta }) {
      const u = new URL(ruta, 'https://demo.ejemplo'), p = u.pathname.split('/');
      if (u.hostname === 'wa.me') return contar('Se abre WhatsApp', `En la real se abre el chat con la agencia o con el vendedor, con este mensaje escrito: «${u.searchParams.get('text').trim()}»`, 'https://wa.me/?text=' + encodeURIComponent(u.searchParams.get('text')));
      if (p[1] === 'respaldo') { respaldo = p[2]; return ir('respaldo'); }
      if (p[1] === 'v' && p.length === 3) { clave = p[2]; return ir('pasajero'); }
      const r = await pedir('GET', u.pathname + u.search), t = r.t, k = /^%PDF-demo (.+)$/.exec(t)?.[1]; if (!k) return cartel(r.s >= 400 ? JSON.parse(t).error : 'En la demo sólo se abren los papeles de ejemplo.');
      const n = k.split('/')[1]; return u.searchParams.has('bajar') ? bajarPapel(k, n) : abrir(k, n);
    },
  };
  addEventListener('message', async (ev) => { const d = ev.data?.carpeta, puerto = ev.ports[0]; if (!d || !puerto || !Object.values(marcos).some((f) => f.contentWindow === ev.source) || !Object.hasOwn(PIDE, d.pide)) return; let r; try { r = await PIDE[d.pide](d); } catch (x) { console.error(x); cartel('Algo falló. Probá de nuevo.'); } puerto.postMessage(r ?? null); });
  const listo = preparar(); removeEventListener('click', self.temprano); listo.then(() => { ir('inicio'); self.PIDIO?.click(); adelantar(); }, (x) => { console.error(x); cartel('No pude armar la demo. Volvé a abrirla.'); });
}
