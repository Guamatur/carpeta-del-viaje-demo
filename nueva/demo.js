{
const $=(s)=>document.querySelector(s),V=new URL(document.currentScript.src).search,DIR='https://tu-viaje.ejemplo',espera=(ms)=>new Promise((r)=>setTimeout(r,ms));
try{for(const[d,k]of[[localStorage,'salio '],[sessionStorage,'como ']])Object.keys(d).filter((x)=>x.startsWith(k)).forEach((x)=>d.removeItem(x));}catch{}
const{ids,claves,correos,papeles,juntos}=FOTO,{A,Buffer}=MOTOR.NODO,srv=MOTOR.arrancar({...FOTO,ahora:Date.now}),sesiones={},pases={},guardados={};let sinSenal=false,tCartel;
const cartel=(t)=>{$('#cartel').textContent=t;$('#cartel').hidden=false;clearTimeout(tCartel);tCartel=setTimeout(()=>{$('#cartel').hidden=true;},Math.max(3500,t.length*65));};
const crudo=(metodo,ruta,cuerpo,h,red)=>srv.pedir(metodo,ruta,cuerpo,{host:'tu-viaje.ejemplo',origin:DIR,'user-agent':navigator.userAgent,'cf-connecting-ip':red,...h});
async function sesion(rol){if(!sesiones[rol]){const r=await crudo('POST','/api/ingreso',JSON.stringify({credencial:correos[rol]}),{'content-type':'application/json'},'agencia');sesiones[rol]=r.h['set-cookie'][0].split(';')[0];}return sesiones[rol];}
async function pedir(rol,ruta,o={}){
const m=o.method||'GET',clave=/^\/v\/([\w-]+)/.exec(ruta)?.[1],h={};new Headers(o.headers).forEach((x,k)=>{h[k]=x;});if(clave&&sinSenal)return deLoGuardado(clave,m,ruta);
const cuerpo=typeof o.body?.arrayBuffer==='function'?new Uint8Array(await o.body.arrayBuffer()):o.body;if(m==='POST'&&/\/archivos(\?|$)/.test(ruta))await espera(1200);
const va=async()=>crudo(m,ruta,cuerpo,{...h,...(clave?pases[clave]&&{cookie:pases[clave]}:{cookie:await sesion(rol)})},clave?'telefono':'agencia');
let r=await va();if(r.s===401&&!clave){delete sesiones[rol];r=await va();}if(clave&&r.h['set-cookie'])pases[clave]=r.h['set-cookie'].split(';')[0];
const{'set-cookie':_,...enc}=r.h;if(r.s<300&&m==='POST')despues(rol,ruta,cuerpo,r);return new Response(r.b,{status:r.s,headers:enc});
}
const traer=async(rol,ruta)=>{const r=await pedir(rol,ruta),x=await r.json();if(!r.ok)throw new Error(x.error);return x;};
const idDe=(ruta)=>/\/viajes\/([^/]+)/.exec(ruta)[1],claveDe=(id)=>{const x=A.get(`/c/viajes/${id}.json`);return x&&JSON.parse(x.toString()).datos.clave;};
function despues(rol,ruta,cuerpo,r){
if(/\/entrar$/.test(ruta)&&ruta.includes(claveDe(ids.cancun))&&!guardados[claveDe(ids.cancun)])pista('pasajero','Fijate cuánto te falta pagar. Después, en «Archivos», tocá «Guardar todo».');
if(/\/enviado$/.test(ruta))setTimeout(()=>contar('Así le llega por WhatsApp',JSON.parse(cuerpo).texto,['Abrir el link como el pasajero',()=>comoPasajero(claveDe(idDe(ruta)))]),350);
const f=/\/viajes\/([^/]+)\/archivos/.exec(ruta)?.[1];if(f===ids.cancun&&/\/enlugarde$/.test(ruta))pista('vendedor','El viejo ya no le aparece a nadie, y el aviso para Julieta quedó escrito. Fijate si está bien y publicalo.');else if(f===ids.cancun&&rol==='vendedor'&&pistas.vendedor?.paso==='cambio')pista('vendedor','Bajá hasta «2. Revisá»: se dio cuenta de que es el mismo tramo.');
if(f===ids.porto&&rol==='vendedor'&&/\/archivos(\?|$)/.test(ruta))pista('vendedor','En «2. Revisá» quedó sólo lo que falta decidir. Después, «Copiar mensaje».');
if(f===ids.rio&&rol==='operaciones')pista('operaciones','Cada uno va a su carpeta. El de Río de Janeiro está mal emitido: fijate qué dice.');
if(/\/avisos$/.test(ruta)&&!JSON.parse(cuerpo).quitar)pista(actual,'Ya lo tiene en su carpeta, arriba de todo.','Ver como el pasajero',()=>comoPasajero(claveDe(idDe(ruta))));
}
const PAGINA={pasajero:'pasajero',vendedor:'vendedor',operaciones:'vendedor',respaldo:'respaldo'},TITULO={pasajero:'Lo que ve el pasajero',vendedor:'Lo que ve el vendedor',operaciones:'Lo que ve Operaciones',respaldo:'Historial y respaldo'};
const marcos={},donde={pasajero:'v/'+claves.cancun,vendedor:'',operaciones:'',respaldo:ids.cancun},deQuien={respaldo:'vendedor'},pistas={};let actual='inicio';
function marco(k){marcos[k]?.remove();const f=marcos[k]=document.createElement('iframe');f.id=k;f.title=TITULO[k];f.dataset.rol=deQuien[k]||k;f.allow='clipboard-write';f.hidden=k!==actual;f.src=`${PAGINA[k]}.html${V}#${donde[k]}`;$('#pantallas').append(f);return f;}
function refrescar(f){const w=f.contentWindow;if(!w?.document?.body)return;if(/vendedor/.test(w.location.pathname)&&!w.location.hash.slice(1))w.dispatchEvent(new w.Event('hashchange'));else w.document.dispatchEvent(new w.Event('visibilitychange'));}
function pintarPista(){const p=pistas[actual]||{};$('#pista').hidden=!p.t;$('#pista span').textContent=p.t||'';const b=$('#pista .btn');b.hidden=!p.b;b.textContent=p.b||'';b.onclick=p.fn||null;}
function pista(k,t,b,fn){pistas[k]={t,b,fn};if(k===actual)pintarPista();}
$('#pista [aria-label]').onclick=()=>{delete pistas[actual];pintarPista();};
function ir(k,nuevo,callado){
if(!callado&&k!==actual)history.pushState({k},'');actual=k;
if(k!=='inicio'){if(nuevo!==undefined){donde[k]=nuevo;marco(k);}else if(!marcos[k]||k==='respaldo')marco(k);else refrescar(marcos[k]);}
$('#inicio').hidden=k!=='inicio';for(const[n,f]of Object.entries(marcos))f.hidden=n!==k;document.querySelectorAll('nav button').forEach((b)=>b.setAttribute('aria-pressed',b.dataset.ir===k));pintarPista();
}
addEventListener('popstate',(ev)=>{document.querySelectorAll('dialog[open]').forEach((d)=>d.close());ir(ev.state?.k||'inicio',undefined,true);});
function comoPasajero(clave){$('#encima').open&&$('#encima').close();ir('pasajero','v/'+clave);}
function encima(id,rol){const f=document.createElement('iframe');f.title='Así lo ve el pasajero';f.dataset.rol=rol;f.src=`pasajero.html${V}#vista/${id}`;$('#encima .cabe').replaceChildren(f);$('#encima').showModal();}
$('#encima').onclose=()=>$('#encima .cabe').replaceChildren();
const VA={
pasajera:()=>{ir('pasajero','v/'+(claveDe(ids.cancun)||claves.cancun));pista('pasajero','Sos Julieta. Entrás con 2468, los últimos números de tu documento.');},
porto:()=>{ir('vendedor',ids.porto);pista('vendedor','Sos Andrés, el vendedor. En rojo está lo que no cierra. Con «Sumar archivos» elegís los papeles que faltan.');},
respaldo:()=>{deQuien.respaldo='vendedor';ir('respaldo',ids.cancun);},
cambio:()=>{ir('vendedor',ids.cancun);pista('vendedor','Sos Andrés. Tocá «Sumar archivos» y subí «Pasajes con horario nuevo».');pistas.vendedor.paso='cambio';},
familias:()=>{ir('vendedor',ids.buzios);encima(ids.buzios,'vendedor');},
juntos:()=>{ir('operaciones','');pista('operaciones','Sos Rosario, de Operaciones. Tocá «elegilos acá» y subí los cuatro vouchers.');},
};
document.addEventListener('click',(ev)=>{
const b=ev.target.closest('[data-ir],[data-va]');if(!b)return;if(b.dataset.va)return VA[b.dataset.va]();
if(b.dataset.ir==='operaciones'&&!marcos.operaciones)return VA.juntos();ir(b.dataset.ir);
});
const deCual=(t)=>{const m=/^%PDF-demo (\w+)\/(.+)$/.exec(t);return m&&{k:m[1],n:m[2],i:papeles[m[1]].findIndex((p)=>p.n===m[2])+1};},dibujo=(d)=>`doc/${d.k}-${d.i}.webp${V}`,elPdf=(d)=>`doc/${d.k}-${d.i}.pdf${V}`;
let viendo=null;
function ver(d,nombre){
viendo={d,nombre};const i=$('#visor img'),p=$('#visor .papel p');i.className='';i.hidden=true;i.alt=nombre;p.hidden=false;p.textContent='Abriendo el documento…';
i.onload=()=>{i.hidden=false;p.hidden=true;};i.onerror=()=>{p.textContent='No se pudo abrir. Fijate si tenés señal y probá de nuevo.';};i.src=dibujo(d);
$('#visor strong').textContent=nombre.replace(/\.pdf$/,'');if(!$('#visor').open)$('#visor').showModal();$('#visor .papel').scrollTo(0,0);
}
function bajar(d,nombre){const a=document.createElement('a');a.href=elPdf(d);a.download=nombre;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();cartel(`Se descarga «${nombre}».`);}
function bajarHecho(blob,nombre){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);cartel(`Se descarga «${nombre}».`);}
const suNombre=(r)=>decodeURIComponent(/filename\*=UTF-8''([^;]+)/.exec(r.headers.get('content-disposition')||'')?.[1]||'archivo.pdf');
$('#cerrar').onclick=()=>$('#visor').close();$('#bajar').onclick=()=>bajar(viendo.d,viendo.nombre);$('#visor img').onclick=(ev)=>ev.target.classList.toggle('grande');
for(const d of['#visor','#pasan','#encima','#elegir'])$(d).onclick=(ev)=>{if(ev.target===ev.currentTarget||ev.target.closest('[data-c]'))ev.currentTarget.close();};
async function bajarTodo(rol,id){
const eran=[...A].filter(([f])=>f.startsWith(`/c/archivos/${id}_`));cartel('Juntando los archivos…');
try{
await Promise.all(eran.map(async([f,b])=>{const d=deCual(b.toString());if(!d)return;const r=await fetch(elPdf(d));if(!r.ok)throw new Error();A.set(f,Buffer.from(new Uint8Array(await r.arrayBuffer())));}));
const r=await pedir(rol,`/api/viajes/${id}/todo`);if(!r.ok)return cartel((await r.json()).error);bajarHecho(await r.blob(),suNombre(r));
}catch{cartel('No se pudo bajar. Fijate si tenés señal y probá de nuevo.');}finally{for(const[f,b]of eran)A.set(f,b);}
}
function contar(titulo,texto,boton){$('#pasan h2').textContent=titulo;$('#pasan p').textContent=texto;const b=$('#pasan .btn.lleno');b.textContent=boton?boton[0]:'Entendido';b.onclick=boton?()=>{$('#pasan').close();boton[1]();}:()=>$('#pasan').close();$('#pasan .btn.texto').hidden=!boton;$('#pasan').showModal();}
async function abrir(rol,href){
const u=new URL(href,DIR),p=u.pathname.split('/');
if(u.protocol==='tel:')return contar('Se abre el teléfono','En la real, tocando el número se hace la llamada.');
if(u.hostname==='wa.me')return contar('Se abre WhatsApp',`En la real se abre el chat con la agencia, con este mensaje ya escrito:\n\n«${(u.searchParams.get('text')||'').trim()}»`);
if(/google\./.test(u.hostname))return contar('Se abre el mapa',`En la real, Google Maps muestra cómo llegar a ${u.searchParams.get('query')}. En la demo el lugar es inventado.`);if(u.origin!==DIR)return;
if(p[1]==='respaldo'){deQuien.respaldo=rol;return ir('respaldo',p[2]);}if(p[1]==='vista')return encima(p[2],rol);if(p[1]==='v'&&p.length===3)return comoPasajero(p[2]);
if(!p[1])return ir(rol==='operaciones'?rol:'vendedor',u.hash.slice(1));if(p[4]==='todo')return bajarTodo(rol,p[3]);
let r;try{r=await pedir(rol,u.pathname+u.search);}catch{return cartel('Sin internet se abren sólo los archivos guardados.');}if(!r.ok)return cartel((await r.json()).error||'No se pudo abrir.');
const nombre=suNombre(r),d=deCual(await r.text());if(!d?.i)return cartel('En la demo sólo se abren los papeles inventados.');return u.searchParams.has('bajar')?bajar(d,nombre):ver(d,nombre);
}
const hechos=new Map(Object.entries(papeles).flatMap(([k,l])=>l.map((p)=>[p.h,k])));
async function ofrecer(rol,id){
const estan=async(i)=>new Set((await traer(rol,'/api/viajes/'+i)).viaje.archivos.map((a)=>a.huella)),dar=(k,p)=>({nombre:p.como||p.n,contenido:`%PDF-demo ${k}/${p.n}`});
if(!id&&rol==='operaciones'){const l=[];for(const[k,n]of juntos){const p=papeles[k].find((x)=>x.n===n);if(!(await estan(ids[k])).has(p.h))l.push(dar(k,p));}return l;}
const k=Object.keys(ids).find((x)=>ids[x]===id)||'natal',hay=id?await estan(id):new Set();return papeles[k].filter((p)=>!hay.has(p.h)&&!(p.nuevo&&!id)).map((p)=>({...dar(k,p),nombre:p.n}));
}
async function elegir(rol,id,uno){
const l=await ofrecer(rol,id),q=$('#elegir'),f=q.querySelector('form');q.querySelector('h2').textContent=uno?'¿Cuál va en su lugar?':'¿Qué papeles subís?';q.querySelector('p').textContent=l.length?'En la real elegís los tuyos, en PDF o en foto. Acá hay unos inventados.':'Ya están todos en la carpeta.';
f.querySelector('div').replaceChildren(...l.map((p,i)=>{const x=document.createElement('label'),c=document.createElement('input');x.className='tilde';c.type=uno?'radio':'checkbox';c.name='p';c.value=i;x.append(c,p.nombre.replace(/\.pdf$/,''));return x;}));
q.querySelector('[value=todos]').hidden=uno||l.length<2;q.querySelector('.lleno').hidden=!l.length;q.querySelector('[data-c]').textContent=l.length?'Cancelar':'Cerrar';
return new Promise((ok)=>{let va=[];q.onclose=()=>ok(va);f.onsubmit=(ev)=>{ev.preventDefault();va=ev.submitter?.value==='todos'?l:[...f.querySelectorAll('input:checked')].map((c)=>l[c.value]);if(va.length)q.close();else cartel('Tildá al menos uno.');};q.showModal();});
}
async function guardar(clave,lista,avance=()=>{}){
const g=guardados[clave]??={papeles:new Map()};for(const id of g.papeles.keys())if(!lista.some((a)=>a.id===id))g.papeles.delete(id);let n=g.papeles.size;const nuevo=!g.m;
for(const a of lista)if(!g.papeles.has(a.id)){const[r]=await Promise.all([pedir('pasajero',`/v/${clave}/archivo/${a.id}?guardar`),espera(260)]);if(guardados[clave]!==g)return null;if(r.ok){const b=await r.arrayBuffer(),d=deCual(Buffer.from(b).toString());if(d)new Image().src=dibujo(d);g.papeles.set(a.id,{b,h:{'content-disposition':r.headers.get('content-disposition')}});}avance(++n,lista.length);}
g.datos=await(await pedir('pasajero',`/v/${clave}/datos`)).text();g.m={cuantos:g.papeles.size,de:lista.length,cuando:Date.now()};if(nuevo)pista('pasajero','Probá cómo se ve en el aeropuerto, sin señal.','Cortar internet',()=>cortar(true));return g.m;
}
function deLoGuardado(clave,m,ruta){
const g=guardados[clave],id=/\/archivo\/([\w-]+)/.exec(ruta)?.[1];if(m!=='GET'||!g?.m)throw new TypeError('sin señal');
if(/\/datos/.test(ruta))return new Response(g.datos,{headers:{'content-type':'application/json','x-guardado':String(g.m.cuando)}});const x=g.papeles.get(id);if(!x)throw new TypeError('sin señal');return new Response(x.b,{headers:x.h});
}
function cortar(si){sinSenal=si;marco('pasajero');if(si)pista('pasajero','Hacemos de cuenta que no hay internet. El viaje y los archivos siguen acá.','Volver a conectar',()=>cortar(false));else{delete pistas.pasajero;pintarPista();}}
function enPdf(l){
const T=document.createElement('canvas').getContext('2d'),hojas=[[]];let y=800;
for(const[t,tam=10,negrita,antes=0]of l){
T.font=`${negrita?'bold ':''}${tam}px Arial`;const r=[''];for(const w of String(t).split(' ')){const x=(r[r.length-1]+' '+w).trim();if(T.measureText(x).width>495&&r[r.length-1])r.push(w);else r[r.length-1]=x;}y-=antes;
for(const x of r){if(y<50){hojas.push([]);y=800;}hojas[hojas.length-1].push(`BT /${negrita?'B':'F'} ${tam} Tf 50 ${y.toFixed(1)} Td (${[...x].map((c)=>{const n={'–':150,'“':147,'”':148,'’':146,'…':133}[c]||c.charCodeAt(0);return n>126||'()\\'.includes(c)?'\\'+(n<256?n:63).toString(8).padStart(3,'0'):c;}).join('')}) Tj ET`);y-=tam*1.45;}
}
const p=[],pos=[];let n=0;const mas=(s)=>{p.push(s);n+=s.length;},obj=(i,s)=>{pos[i]=n;mas(`${i} 0 obj\n${s}\nendobj\n`);},N=hojas.length;
mas('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Kids[${hojas.map((_,i)=>5+i*2+' 0 R').join(' ')}]/Count ${N}>>`);for(const[i,f]of[[3,'Helvetica'],[4,'Helvetica-Bold']])obj(i,`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`);
hojas.forEach((h,i)=>{const s=h.join('\n');obj(5+i*2,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F 3 0 R/B 4 0 R>>>>/Contents ${6+i*2} 0 R>>`);obj(6+i*2,`<</Length ${s.length}>>\nstream\n${s}\nendstream`);});
mas(`xref\n0 ${pos.length}\n0000000000 65535 f \n${pos.slice(1).map((x)=>String(x).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${pos.length}/Root 1 0 R>>\nstartxref\n${n}\n%%EOF`);const s=p.join(''),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return new Blob([u],{type:'application/pdf'});
}
async function imprimir(rol,id){
const x=await traer(rol,`/api/viajes/${id}/respaldo`),cu=(t)=>new Date(t).toLocaleString('es-UY',{timeZone:x.zona,day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).replace(',',''),T=(t)=>[t,13,1,12],quienes=(l)=>l.map((y)=>`${y.quien} el ${cu(y.cuando)}`).join(', ');
const ac=x.archivos.flatMap((a)=>a.aceptadas.map((q)=>[a,q])),van=x.archivos.filter((a)=>a.compartir||a.abrieron.length);
bajarHecho(enPdf([[x.agencia,11],[`Historial y respaldo. Ficha ${x.ficha}, ${x.destino}`,17,1,4],[[x.fechas,x.pasajeros.join(', '),x.vendedor&&'Vendedor: '+x.vendedor].filter(Boolean).join('. ')+'.'],
T('Lo que aceptó el pasajero'),...(ac.length?ac.flatMap(([a,q])=>[[q.opcion||a.nombre,10,1,4],...q.incluye.map((i)=>['- '+i]),[`La marcó ${q.por} el ${cu(q.cuando)}.`],[q.confirmaron.length?q.confirmaron.map((c)=>`La confirmaron con los números de ${c.nombre} el ${cu(c.cuando)}${c.con?', desde '+c.con:''}.`).join(' '):'Ningún pasajero la confirmó.'],['Código del archivo: '+a.huella,8]]):[['No hay una cotización marcada como aceptada.']]),
T('Lo que recibió, y quién lo abrió'),...van.map((a)=>[`${a.nombre}: ${a.abrieron.length?quienes(a.abrieron):'nadie lo abrió todavía'}.`]),...(x.avisos.length?[T('Avisos'),...x.avisos.flatMap((a)=>[[`${cu(a.cuando)}: ${a.texto}`,10,0,3],[a.leyeron.length?'Lo leyó '+quienes(a.leyeron)+'.':'Nadie tocó «Entendido» todavía.']])]:[]),
T('Todo lo que pasó'),...x.historial.map((h)=>[`${cu(h.cuando)}   ${h.quien}: ${h.que}`,9.5,0,3]),[`Al ${cu(x.hoy)}. Demo: todo es inventado.`,9,0,14]]),`Respaldo ficha ${x.ficha}.pdf`);
}
function codigos(clave){
const v=[...A].filter(([f])=>f.startsWith('/c/viajes/')&&f.endsWith('.json')).map(([,b])=>JSON.parse(b.toString()).datos).find((x)=>x.clave===clave);if(!v)return'';
const l=[...v.pasajeros.map((n,i)=>[n,v.codigos[i],v.grupos?.[n]||0]).filter(([,c],i,t)=>c&&(t.length<4?i<2:t.findIndex((y)=>y[2]===t[i][2])===i)),...v.otros.map((o)=>[o.nombre,o.codigo])].slice(0,3);return'Para probar: '+l.map(([n,c])=>`${c} es ${n.split(' ')[0]}`).join(', ')+'.';
}
self.DEMO={pedir,abrir,papeles:elegir,codigos,guardar,guardado:(c)=>guardados[c]?.m||null,olvidar:(c)=>{delete guardados[c];},imprimir:(...a)=>imprimir(...a).catch((x)=>cartel(x.message))};
async function adelantar(){
for(const k of['pasajero','vendedor'])if(!marcos[k]){const f=marco(k);await Promise.race([new Promise((r)=>{f.onload=r;}),espera(15000)]);}
for(let i=1;i<=papeles.cancun.length;i++)await new Promise((r)=>{const x=new Image();x.onload=x.onerror=r;x.src=dibujo({k:'cancun',i});});
}
removeEventListener('click',self.temprano);$('#inicio').classList.add('lista');history.replaceState({k:'inicio'},'');if(self.PIDIO){self.PIDIO.classList.remove('espera');self.PIDIO.click();}adelantar();
}
