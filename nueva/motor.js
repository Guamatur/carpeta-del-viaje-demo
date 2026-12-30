if(!Array.prototype.at){const at=function(i){i=Math.trunc(i)||0;return this[i<0?this.length+i:i];};for(const c of[Array,String])Object.defineProperty(c.prototype,'at',{value:at,configurable:true,writable:true});}
if(!Array.prototype.findLast)Object.defineProperty(Array.prototype,'findLast',{value(fn){for(let i=this.length-1;i>=0;i--)if(fn(this[i],i,this))return this[i];return undefined;},configurable:true,writable:true});
if(!Object.hasOwn)Object.hasOwn=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
if(!String.prototype.toWellFormed)Object.defineProperty(String.prototype,'toWellFormed',{value(){return Array.from(this,(c)=>(c.length===1&&c>='\ud800'&&c<='\udfff'?'\ufffd':c)).join('');},configurable:true,writable:true});
if(!globalThis.structuredClone)globalThis.structuredClone=(x)=>(x===undefined?x:JSON.parse(JSON.stringify(x)));
const NODO=(()=>{
const enc=new TextEncoder(),dec=new TextDecoder();
class Buffer extends Uint8Array{
static alloc(n){return new Buffer(n);}
static from(x,c){
if(typeof x!=='string')return new Buffer(x);if(!c||c==='utf8')return new Buffer(enc.encode(x));
const s=c==='latin1'?x:atob(x.replaceAll('-','+').replaceAll('_','/')),b=new Buffer(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b;
}
static concat(l){const b=new Buffer(l.reduce((n,x)=>n+x.length,0));let i=0;for(const x of l){b.set(x,i);i+=x.length;}return b;}
toString(c,a=0,z=this.length){
const b=this.subarray(a,z);if(c==='hex')return Array.from(b,(n)=>n.toString(16).padStart(2,'0')).join('');if(!c||c==='utf8')return dec.decode(b);
let s='';for(const n of b)s+=String.fromCharCode(n);if(c==='latin1')return s;s=btoa(s);return c==='base64'?s:s.replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}
includes(x){return typeof x==='string'?this.toString('latin1').includes(x):super.includes(x);}
equals(x){return this.length===x.length&&this.every((n,i)=>n===x[i]);}
writeUInt16LE(n,i){this[i]=n&255;this[i+1]=(n>>>8)&255;}
writeUInt32LE(n,i){for(let k=0;k<4;k++)this[i+k]=(n>>>(8*k))&255;}
}
const bytes=(x)=>(typeof x==='string'?Buffer.from(x):x);
const K=[],H0=[];for(let n=2;K.length<64;n++){let p=true;for(let i=2;i*i<=n;i++)if(n%i===0){p=false;break;}if(p){if(H0.length<8)H0.push((Math.sqrt(n)%1)*2**32|0);K.push((Math.cbrt(n)%1)*2**32|0);}}
function sha256(m){
const n=m.length,b=new Uint8Array(((n+9+63)>>6)<<6),H=[...H0],w=new Int32Array(64),v=new DataView(b.buffer),r=(x,k)=>(x>>>k)|(x<<(32-k));
b.set(m);b[n]=128;v.setUint32(b.length-8,Math.floor(n/2**29));v.setUint32(b.length-4,(n<<3)>>>0);
for(let o=0;o<b.length;o+=64){
for(let i=0;i<64;i++)w[i]=i<16?v.getInt32(o+i*4):(w[i-16]+(r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3))+w[i-7]+(r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10)))|0;
let[a,c,d,e,f,g,h,k]=H;
for(let i=0;i<64;i++){const t=(k+(r(f,6)^r(f,11)^r(f,25))+((f&g)^(~f&h))+K[i]+w[i])|0,u=((r(a,2)^r(a,13)^r(a,22))+((a&c)^(a&d)^(c&d)))|0;k=h;h=g;g=f;f=(e+t)|0;e=d;d=c;c=a;a=(t+u)|0;}
[a,c,d,e,f,g,h,k].forEach((x,i)=>{H[i]=(H[i]+x)|0;});
}
const s=new Buffer(32),z=new DataView(s.buffer);H.forEach((x,i)=>z.setInt32(i*4,x));return s;
}
const alAzar=(n)=>{const b=new Buffer(n);globalThis.crypto.getRandomValues(b);return b;},enTexto=(s,c)=>(c?s.toString(c):s);
const crypto={
randomBytes:alAzar,randomInt:(n)=>Math.floor(Math.random()*n),randomUUID:()=>alAzar(16).toString('hex'),
createHash:()=>{const p=[];return{update(x){p.push(bytes(x));return this;},digest:(c)=>enTexto(sha256(Buffer.concat(p)),c)};},
createHmac:(_,k)=>{const q=new Uint8Array(64),p=[];k=bytes(k);q.set(k.length>64?sha256(k):k);const mas=(x)=>q.map((n)=>n^x);return{update(x){p.push(bytes(x));return this;},digest:(c)=>enTexto(sha256(Buffer.concat([mas(0x5c),sha256(Buffer.concat([mas(0x36),...p]))])),c)};},
timingSafeEqual:(a,b)=>a.equals(b),
};
const A=new Map(),no=(f)=>{throw Object.assign(new Error('No existe '+f),{code:'ENOENT'});};
const fs={
mkdirSync(){},existsSync:(f)=>A.has(f),writeFileSync:(f,x)=>void A.set(f,bytes(x)),rmSync:(f)=>void A.delete(f),appendFileSync:(f,x)=>void A.set(f,Buffer.concat([A.get(f)||new Buffer(0),bytes(x)])),
readFileSync:(f,c)=>{const x=A.get(f)||no(f);return c?dec.decode(x):x;},renameSync:(a,b)=>{A.set(b,A.get(a)||no(a));A.delete(a);},linkSync:(a,b)=>void A.set(b,A.get(a)||no(a)),
readdirSync:(d)=>[...A.keys()].filter((f)=>f.startsWith(d+'/')).map((f)=>f.slice(d.length+1)).filter((f)=>!f.includes('/')),statSync:(f)=>({mtimeMs:Date.now(),size:(A.get(f)||no(f)).length}),
};
const path={join:(...p)=>p.join('/'),resolve:(x)=>x,basename:(x)=>x.split('/').pop()};
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;}),zlib={gzipSync:()=>null,crc32:(b)=>{let c=0xffffffff;for(const n of b)c=CRC[(c^n)&255]^(c>>>8);return(c^0xffffffff)>>>0;}};
const http={createServer:(atender)=>({
listen(){},on(){},address:()=>({port:443}),
pedir:(method,url,body,headers={})=>new Promise((listo)=>{
const oye={},req={method,url,headers,socket:{},destroy(){},on(n,fn){oye[n]=fn;if(n==='end')queueMicrotask(()=>{if(body!=null&&body!=='')oye.data?.(Buffer.from(body));fn();});return this;}};
const van=[],alCerrar=[],res={headersSent:false,destroyed:false,setTimeout(){},once(n,fn){if(n==='close')alCerrar.push(fn);},writeHead(s,h={}){this.s=s;this.h=h;this.headersSent=true;},write(x){van.push(bytes(x));},end(x){if(x!=null)van.push(bytes(x));alCerrar.forEach((fn)=>fn());listo({s:this.s,h:this.h,b:Buffer.concat(van)});},destroy(){if(this.destroyed)return;this.destroyed=true;alCerrar.forEach((fn)=>fn());listo({s:500,h:{},b:Buffer.from('{}')});}};
atender(req,res);
}),
})};
const Readable={from:(x)=>x},pipeline=async(pedazos,res)=>{for await(const p of pedazos)res.write(p);res.end();};
const reloj=(fn,ms)=>{const t=globalThis.setTimeout(fn,ms);return{t,unref(){return this;}};};
return{Buffer,A,fs,path,crypto,http,zlib,Readable,pipeline,setTimeout:reloj,clearTimeout:(x)=>globalThis.clearTimeout(x?.t??x),process:{argv:[],env:{}}};
})();
const MOTOR=(()=>{
const{Buffer,process,setTimeout,clearTimeout}=NODO,noHay=async()=>{throw new Error('En la demo no se sale a internet.');};
const M_controles=(()=>{
const CLASES={vuelo:'Vuelo',hotel:'Hotel',traslado:'Traslado',seguro:'Seguro de viaje',excursion:'Excursión',entrada:'Entrada o tren',auto:'Auto',barco:'Barco',bus:'Bus',cotizacion:'Cotización',factura:'Factura',documento:'Documento de identidad',otro:'Otro'};
const PAPELES=['cotizacion','factura','documento'];
const DEL_BOK={CIA:'vuelo',HTL:'hotel',TSL:'traslado',ASE:'seguro',PAE:'excursion',POT:'entrada',REN:'auto',MAR:'barco',FER:'barco',CIT:'bus'};
const masDias=(f,n)=>(f?new Date(Date.parse(f+'T00:00:00Z')+n*864e5).toISOString().slice(0,10):'');
const enLetras=(f,op)=>new Intl.DateTimeFormat('es-UY',{timeZone:'UTC',...op}).format(new Date(f+'T00:00:00Z')).replace(',','');
const diaLargo=(f)=>enLetras(f,{weekday:'long',day:'numeric',month:'long'});
const diaCorto=(f)=>enLetras(f,{day:'numeric',month:'long'});
function rango(a,b){
if(!a)return'';
if(!b||a===b)return diaCorto(a)+' de '+a.slice(0,4);
if(a.slice(0,7)===b.slice(0,7))return Number(a.slice(8))+' al '+diaCorto(b)+' de '+b.slice(0,4);
return diaCorto(a)+(a.slice(0,4)!==b.slice(0,4)?' de '+a.slice(0,4):'')+' al '+diaCorto(b)+' de '+b.slice(0,4);
}
const TITULOS=new Set('MR MRS MS MSTR MISS SR SRA SRTA DR DRA ADT CHD INF PAX TITULAR ADULTO ADULTOS MENOR MENORES FAM FLIA FAMILIA ADULT CHILD INFANT CRIANCA MSTRCHD MSTRINF MISSCHD MISSINF'.split(' '));
const pelar=(s)=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const crudas=(s)=>pelar(s).toUpperCase().replace(/[^A-Z]+/g,' ').trim().split(' ').filter((x)=>x&&!TITULOS.has(x));
const partes=(s)=>crudas(s).filter((x)=>x.length>1);
const partesDe=partes;
const comoVienen=(s)=>String(s||'').normalize('NFC').toUpperCase().replace(/[’´`]/g,"'").split(/[^\p{L}']+/u).map((x)=>x.replace(/^'+|'+$/g,'')).filter((x)=>x.length>1&&!TITULOS.has(x));
const conUniones=(p,c=p)=>{const r=new Set([...p,...p.flatMap((a)=>p.filter((b)=>b!==a).map((b)=>a+b))]);for(let i=0;i<c.length;i++)for(let j=i+2;j<=Math.min(c.length,i+5);j++)r.add(c.slice(i,j).join(''));return r;};
const sinTitulo=(x)=>x.replace(/(CHD|INF|ADT)$/,'').replace(/(MSTR|MISS|MRS|MR|MS)$/,'');
const YA=new Map(),palabras=(s)=>{let r=YA.get(s);if(!r){const c=crudas(s),p=c.filter((x)=>x.length>1);if(YA.size>=4000)YA.clear();YA.set(s,r={p,u:conUniones(p,c),t:p.map((x)=>[x,sinTitulo(x)]),k:p.length===c.length?p.map(sinTitulo).sort().join(' '):''});}return r;};
function mismoNombre(a,b){
const x=palabras(a),y=palabras(b);if(!x.p.length||!y.p.length)return false;
const entra=(q,w)=>q.t.every(([t,s])=>w.u.has(t)||w.u.has(s));return entra(x,y)||entra(y,x);
}
function letrasDistintas(a,b){
let f=Array.from({length:b.length+1},(_,i)=>i);
for(let i=1;i<=a.length;i++){const g=[i];for(let j=1;j<=b.length;j++)g[j]=Math.min(f[j]+1,g[j-1]+1,f[j-1]+(a[i-1]===b[j-1]?0:1));f=g;}
return f[b.length];
}
const despegar=(p,q)=>p.flatMap((t)=>{for(let i=0;i<q.length;i++)for(let j=i+1;j<=q.length;j++)if([t,sinTitulo(t)].includes(q.slice(i,j).join('')))return q.slice(i,j);return[t];});
const trozo=(nombre,n)=>{const w=palabras(n),[c='',...mas]=palabras(nombre).t.filter(([t,s])=>!w.u.has(t)&&!w.u.has(s)).map(([,s])=>s);return!mas.length&&c&&w.p.some((t)=>t.startsWith(c))?c:'';};
const cortado=(nombre,n)=>{const c=trozo(nombre,n);return c.length>2&&palabras(nombre).p.join('').length>21&&c!==sinTitulo(partes(nombre.split('/').at(-1))[0]||'');};
function parecidos(nombre,lista){
const pp=palabras(nombre).p;let l=[],menos=3;
for(const n of lista){
const q=palabras(n).p,p=despegar(pp,q),[x,y]=p.length<=q.length?[p,q]:[q,p];if(!x.length)continue;
const d=cortado(nombre,n)?[0,1]:x.map((t)=>Math.min(...y.map((u)=>{const n=letrasDistintas(t,u);return n<=Math.floor(Math.max(t.length,u.length)/3)?n:9;}))),total=d.reduce((s,v)=>s+v,0);
if(total>2||!d.includes(0)||total>menos)continue;if(total<menos)l=[];menos=total;l.push(n);
}
return l;
}
const casiIgual=(nombre,lista)=>parecidos(nombre,lista)[0]||null;
function cuales(l,n){
const{k,t}=palabras(n),x=k?l.filter((p)=>palabras(p).k===k):[];if(x.length)return x;
const y=l.filter((p)=>mismoNombre(p,n));if(y.some((p)=>{const{u}=palabras(p);return t.every(([a,b])=>u.has(a)||u.has(b));}))return y;
const z=y.length?y:parecidos(n,l);return z.length?l.filter((p)=>z.includes(p)||trozo(n,p)):[];
}
const casiSinDudas=(n,lista)=>{const c=casiIgual(n,lista);if(!c)return null;const[p,q]=[partes(n),partes(c)],x=p.filter((t)=>!q.includes(t)),y=q.filter((t)=>!p.includes(t));return x.some((s)=>y.some((t)=>s.startsWith(t)||t.startsWith(s)||(s.slice(0,-1)===t.slice(0,-1)&&/[AO]$/.test(s)&&/[AO]$/.test(t))))?null:c;};
function quienEsHoy(antes,ahora){
const estan=new Set(ahora.map((y)=>y.nombre)),m=new Map(antes.filter((x)=>estan.has(x.nombre)).map((x)=>[x.nombre,x.nombre]));let a=antes.filter((x)=>!m.has(x.nombre)),b=ahora.filter((y)=>!m.has(y.nombre));
for(const es of[(x,y)=>!!x.codigo&&x.codigo===y.codigo,(x,y)=>mismoNombre(x.nombre,y.nombre)||!!casiSinDudas(y.nombre,[x.nombre])]){
for(const[x,l]of a.map((x)=>[x,b.filter((y)=>es(x,y))]))if(l.length===1&&a.filter((z)=>es(z,l[0])).length===1)m.set(x.nombre,l[0].nombre);
const ya=new Set(m.values());a=a.filter((x)=>!m.has(x.nombre));b=b.filter((y)=>!ya.has(y.nombre));
}
return m;
}
function quienesSon(estan,seFueron,ahora){
const m=quienEsHoy(estan,ahora),ya=new Set(m.values());for(const[a,b]of quienEsHoy(seFueron.filter((x,i,l)=>!estan.some((y)=>y.nombre===x.nombre)&&l.findIndex((y)=>y.nombre===x.nombre)===i),ahora.filter((y)=>!ya.has(y.nombre))))m.set(a,b);return m;
}
const algunos=(l)=>l.slice(0,5).join(', ')+(l.length>5?` y ${l.length-5} más`:'');
const duenosDe=(v)=>{const m=new Map(leidos(v,'vuelo','bus','barco','seguro').map((a)=>[a.id,new Set(a.datos.nombres.flatMap((n)=>cuales(v.pasajeros,n)))]));return(a,p)=>!a.datos.nombres.length||m.get(a.id).has(p);};
function nombreLindo(s){
const[ape,nom]=String(s).split(/[/,]/),t=nom===undefined?comoVienen(s):[...comoVienen(nom),...comoVienen(ape)];
const suelto=nom!==undefined&&pelar(nom).toUpperCase().split(/[^A-Z]+/).some((x)=>TITULOS.has(x));
return(t.map((x,i)=>(nom!==undefined&&!suelto&&i===comoVienen(nom).length-1?x.replace(/(CHD|INF|ADT)$/,'').replace(/(MSTR|MISS|MRS|MR)$/,'')||x:x)).map((x)=>x[0]+x.slice(1).toLowerCase().replace(/'\p{L}/u,(y)=>y.toUpperCase())).join(' '))||String(s).trim();
}
const TODOS='*';
const grupoDe=(v,p)=>(v.grupos&&Object.hasOwn(v.grupos,p)?v.grupos[p]:0);
function familias(v){
const m=new Map();for(const p of v.pasajeros){const k=grupoDe(v,p)||'solo '+p;m.set(k,[...(m.get(k)||[]),p]);}
return m.size>1&&[...m.keys()].some(Number)?[...m.values()]:[];
}
const losDe=(v,p,fs=familias(v))=>fs.find((f)=>f.includes(p))||[p];
const enLista=(l)=>(l.length>3?`${l[0]} y ${l.length-1} más`:[l[0],...l.slice(1).map((p)=>p.split(' ')[0])].join(', ').replace(/, ([^,]*)$/,' y $1'));
function deQuienes(v,a,l){
if(a.para)return a.para===TODOS?null:losDe(v,a.para,l);
const de=segunElPapel(v,a.datos,l);return de!==undefined?de:l.length&&['factura','cotizacion'].includes(a.datos?.clase)?[]:segunElPapel(v,a.datos,l,true)??null;
}
function segunElPapel(v,d,l,puedeSer=false){
if(!l.length||!d?.nombres.length||d.clase==='cotizacion'||(!d.cantidad&&!['vuelo','bus','barco','seguro','factura'].includes(d.clase)))return undefined;
const son=new Set();for(const n of d.nombres){const q=new Set(cuales(v.pasajeros,n).map((p)=>l.find((f)=>f.includes(p))));if(!q.size||(q.size>1&&!puedeSer))return undefined;for(const f of q)son.add(f);}
const de=l.filter((f)=>son.has(f)).flat();return d.cantidad>de.length?undefined:son.size===l.length?null:de;
}
const entreQuienes=(v,a,l)=>(a.para||segunElPapel(v,a.datos,l)!==undefined||segunElPapel(v,a.datos,l,true)===undefined?[]:[...new Set(a.datos.nombres.map((n)=>cuales(v.pasajeros,n)).filter((c)=>new Set(c.map((p)=>l.find((f)=>f.includes(p)))).size>1).flat())]);
function quienVe(v){
const l=familias(v),m=new Map(),de=(a)=>{if(!m.has(a))m.set(a,deQuienes(v,a,l));return m.get(a);};
const suyo=(a,quienes)=>(quienes.includes(TODOS)&&['factura','cotizacion'].includes(a.datos?.clase)?quienes.filter((p)=>!v.pasajeros.includes(p)):quienes);
const ve=(a,quienes)=>{const q=de(a);return!q||suyo(a,quienes).some((p)=>q.includes(p));};
return{familias:l,de,ve,toca:(a,quienes)=>de(a)?.length===0||ve(a,quienes),dice:(a)=>segunElPapel(v,a.datos,l)!==undefined};
}
function cuidarLoDeCadaUno(v,sigue,cambia=true){
const fs=familias(v),suyo=(n)=>(!n||n===TODOS?n:[n,...(fs.length?losDe(v,n,fs):[])].map(sigue).find(Boolean)||''),cada=v.pasajeros.map((p)=>[p]),nombra=(a)=>{const de=a.datos?.clase==='factura'?undefined:segunElPapel(v,a.datos,cada);return de===null?v.pasajeros:de;};
const eran=cambia?v.archivos.filter((a)=>!a.para).map((a)=>[a,fs.length?deQuienes(v,a,fs):nombra(a)]):[];
for(const a of v.archivos){a.para=suyo(a.para)||a.para;if(a.fue)a.fue=sigue(a.fue)||a.fue;}
return{suyo,sinDueno:eran.filter(([,de])=>de?.length===0).map(([a])=>a),fijar(){
const l=familias(v);
for(const[a,de]of eran){
if(!de?.length||segunElPapel(v,a.datos,l.length?l:[v.pasajeros])!==undefined)continue;const quedan=de.map(sigue).filter(Boolean);
if(!quedan.length){a.para=de.find((p)=>a.datos.nombres.some((n)=>mismoNombre(p,n)))||de[0];if(!fs.length)a.fue='';}else if(l.length&&quedan.every((p)=>losDe(v,quedan[0],l).includes(p)))a.para=quedan[0];
}
if(!l.length)for(const a of v.archivos)if(a.fue===''&&v.pasajeros.includes(a.para)){a.para='';delete a.fue;}
}};
}
function deLosQueSeFueron(v){if(!v.archivos.some((a)=>a.para&&a.para!==TODOS))return[];const l=new Set(personas(v).map((p)=>p.nombre));return v.archivos.filter((a)=>a.datos&&a.para&&a.para!==TODOS&&!l.has(a.para));}
const sinEllos=(v)=>{const l=deLosQueSeFueron(v);return l.length?{...v,archivos:v.archivos.filter((a)=>!l.includes(a))}:v;};
function paraAlgunos(v,a,l=v.pasajeros){
const d=a.datos,son=[...new Set(d.nombres.flatMap((n)=>cuales(l,n)))],n=Math.max(d.nombres.length,son.length,d.cantidad||(['vuelo','bus','barco','seguro','entrada'].includes(d.clase)?0:l.length));
return son.length&&n<l.length-(v.infantes||0)?{son,n}:null;
}
const loCubre=(v,a,quienes)=>{const x=paraAlgunos(v,a);return!x||x.n>x.son.length||x.son.some((p)=>quienes.includes(p));};
function enCorto(v,l,n=l.length){
const c=l.map((p)=>{const x=p.split(' ')[0];return v.pasajeros.filter((q)=>q.split(' ')[0]===x).length>1?p:x;}),ver=c.length>3?c.slice(0,1):c,mas=n-ver.length;
return mas>0?`${ver.join(', ')} y ${mas} más`:ver.join(', ').replace(/, ([^,]*)$/,' y $1');
}
const esPara=(v,para,quienes)=>!para||para===TODOS||losDe(v,para).some((p)=>quienes.includes(p));
const miraAAlguien=(v,o)=>o.con===TODOS||v.pasajeros.includes(o.con);
function personas(v){
const l=familias(v),los=(o)=>(o.con===TODOS?[TODOS,...v.pasajeros]:miraAAlguien(v,o)?losDe(v,o.con,l):[]);
return[...v.pasajeros.map((nombre,i)=>({nombre,codigo:v.codigos?.[i]||'',viaja:true,quienes:[nombre]})),...(v.otros||[]).map((o)=>({nombre:o.nombre,codigo:(miraAAlguien(v,o)&&o.codigo)||'',viaja:false,quienes:[o.nombre,...los(o)]}))];
}
const DE_PILA=new Set('MARIA JOSE JUAN ANA LUIS CARLOS PABLO JESUS SOL LUZ DEL DE LA LAS LOS DA DOS VAN VON SAN BELEN NOEL INES LAURA ELENA BEATRIZ ALEJANDRO ALEJANDRA FERNANDO FERNANDA GABRIEL GABRIELA DANIEL DANIELA ANDRES ANDREA EDUARDO ALBERTO ENRIQUE ANTONIO MIGUEL ANGEL IGNACIO NICOLAS SEBASTIAN RICARDO ROBERTO JORGE RAUL HUGO OSCAR CRISTINA ISABEL TERESA ROSA SOFIA VALENTINA LUCIA AGUSTIN AGUSTINA FRANCISCO FRANCISCA FEDERICO GONZALO JAVIER DIEGO MATIAS MARCELO MARCELA PATRICIA ADRIANA SILVIA GRACIELA SUSANA VERONICA CAROLINA PAULA EMILIA JULIETA MARTINA CATALINA FLORENCIA VICENTE MANUEL FELIPE'.split(' '));
function sugerirFamilias(l){
let g=[];for(const n of l){const p=partes(n),a=(p.length>1?p.slice(1):p).filter((x)=>!DE_PILA.has(x)),suyos=g.filter((x)=>x.a.some((y)=>a.includes(y)));g=[...g.filter((x)=>!suyos.includes(x)),{a:[...suyos.flatMap((x)=>x.a),...a],van:[...suyos.flatMap((x)=>x.van),n]}];}
return Object.fromEntries(g.sort((x,y)=>l.indexOf(x.van[0])-l.indexOf(y.van[0])).flatMap((x,i)=>x.van.map((n)=>[n,i+1])));
}
const leidos=(v,...clases)=>v.archivos.filter((a)=>a.datos&&(!clases.length||clases.includes(a.datos.clase)));
function porReloj(l){
const sale=(m)=>m.fecha+m.hora,llega=(m)=>(m.hasta_fecha&&m.hasta_hora?m.hasta_fecha+m.hasta_hora:''),cruza=(a)=>a.hora&&llega(a)&&llega(a)<sale(a)&&l.some((b)=>b.hora&&sale(b)>=llega(a)&&sale(b)<sale(a)&&igualado(b.desde)===igualado(a.hasta));
const va=new Map(l.map((m)=>[m,cruza(m)?llega(m):sale(m)]));return l.sort((a,b)=>va.get(a).localeCompare(va.get(b)));
}
const momentos=(v,...clases)=>porReloj(leidos(v,...clases).flatMap((a)=>a.datos.momentos.map((m)=>({...m,archivo:a}))).filter((m)=>m.fecha));
const fin=(m)=>m.hasta_fecha||m.fecha;
const esPlazo=(v,m)=>['excursion','entrada'].includes(m.archivo.datos.clase)&&!!v.hasta&&m.fecha<=v.desde&&fin(m)>=v.hasta&&(m.fecha<masDias(v.desde,-1)||fin(m)>masDias(v.hasta,1));
const SERVICIOS=['vuelo','hotel','barco','bus','auto','traslado','excursion'];
const DIAS_CERCA=15;
function delViaje(v){
const l=leidos(v.pasajeros.length&&v.nombresDe!=='pasaje'?sinEllos(v):v,...SERVICIOS).map((a)=>({a,dias:a.datos.momentos.filter((m)=>m.fecha).flatMap((m)=>[m.fecha,fin(m)]).sort()})).filter((x)=>x.dias.length);
if(!l.length)return[];
const grupos=[];let tope='';
for(const x of l.sort((p,q)=>p.dias[0].localeCompare(q.dias[0]))){if(!grupos.length||x.dias[0]>masDias(tope,20))grupos.push([]);grupos.at(-1).push(x);if(x.dias.at(-1)>tope)tope=x.dias.at(-1);}
const vu=(g)=>tramosDe({archivos:g.map((x)=>x.a)},'vuelo','barco','bus');
for(let i=0;i<grupos.length-1;i++){const p=vu(grupos[i]),q=vu(grupos[i+1]);if(p.length&&q.length&&!cierra(p)&&cierra([p[0],q.at(-1)]))grupos.splice(i,2,[...grupos[i],...grupos[i+1]]);}
const nuestro=({a})=>!a.datos.nombres.length||!v.pasajeros.length||a.datos.nombres.some((n)=>v.pasajeros.some((p)=>mismoNombre(p,n)||casiIgual(n,[p])));
const peso=(g)=>{const l=g.filter(nuestro);return g.length+(vu(l).length?1e3:0)+(vu(l.filter((x)=>x.a.cambio)).length?1e3:0);},van=new Set(grupos.reduce((m,g)=>(peso(g)>peso(m)?g:m)).map((x)=>x.a));
return leidos(v).filter((a)=>van.has(a));
}
const tramosDe=(v,...c)=>momentos(v,...c);
const cierra=(t)=>t.length>1&&!!t[0].desde&&igualado(t[0].desde)===igualado(t.at(-1).hasta);
const deCorrido=(t)=>t.every((m,i)=>!i||Date.parse(m.fecha+'T'+(m.hora||'12:00')+'Z')-Date.parse(fin(t[i-1])+'T'+(t[i-1].hasta_hora||t[i-1].hora||'12:00')+'Z')<864e5);
function completar(v){
const puso=v.puso||{},w={archivos:delViaje(v)};
const poner=(campo,valor)=>{if(campo==='destino'&&!valor&&v.archivos.length)return;if(!v[campo]||v[campo]===puso[campo])v[campo]=puso[campo]=valor||'';};
const vuelos=momentos(w,'vuelo','barco','bus'),hoteles=momentos(w,'hotel'),todo=vuelos.length?vuelos:momentos(w),vuelve=cierra(vuelos);
const ultimo=(vuelve?vuelos:[...todo,...hoteles]).map(fin).sort().at(-1),crucero=vuelos.some((m)=>m.archivo.datos.clase==='barco'&&fin(m)>masDias(m.fecha,1)),cot=incluido(v).flatMap((x)=>[x.fecha,x.hasta_fecha]).filter(Boolean).sort();
poner('desde',todo[0]?.fecha||cot[0]);
poner('hasta',todo.length&&(!vuelos.length||vuelve||hoteles.length||crucero||!deCorrido(vuelos))?ultimo:!todo.length&&cot.length>1?cot.at(-1):'');
poner('destino',[...leidos(v,'cotizacion').filter((a)=>a.aceptada),...leidos(w,'hotel').map((a)=>({a,n:a.datos.momentos.reduce((s,m)=>s+(m.fecha&&m.hasta_fecha?Date.parse(m.hasta_fecha)-Date.parse(m.fecha):0),0),d:a.datos.momentos[0]?.fecha||''})).sort((p,q)=>q.n-p.n||p.d.localeCompare(q.d)).map((x)=>x.a),...leidos(v,'cotizacion'),...leidos(w,'vuelo').sort((p,q)=>(p.datos.momentos[0]?.fecha||'').localeCompare(q.datos.momentos[0]?.fecha||'')),...leidos(v)].map((a)=>a.datos.destino).find(Boolean));
if(!v.pasajeros.length||v.nombresDe==='pasaje'){
const lista=[],numeros=(v.numeros??={});v.pasajeros.forEach((p,i)=>{if(v.codigos?.[i])numeros[p]=v.codigos[i];else if(numeros[p])delete numeros[p];});
for(const a of leidos(w,'vuelo').sort((p,q)=>q.datos.nombres.length-p.datos.nombres.length)){
const libres=[...lista],igual=(p,n)=>partes(p).sort().join()===partes(n).sort().join(),saca=(p)=>p&&libres.splice(libres.indexOf(p),1),faltan=a.datos.nombres.filter((n)=>!saca(libres.find((p)=>igual(p,n))));
for(const n of faltan)if(!saca(libres.find((p)=>mismoNombre(p,n)))&&!saca(casiSinDudas(n,libres)))lista.push(nombreLindo(n));
}
const otros=v.otros||[],noViajan=otros.map((o)=>o.nombre),cosas=[v.archivos,v.saldos||[],v.avisos||[],v.sugeridos||[]],de=(n)=>n&&n!==TODOS&&!noViajan.includes(n),ellos=(l)=>l.filter(de).map((nombre)=>({nombre}));
const hoy=quienesSon(ellos(v.pasajeros),ellos([...Object.keys(v.grupos||{}),...cosas.flat().map((x)=>x.para),...otros.map((o)=>o.con),...(v.pasajeros.length?[]:puso.lista||[])]),lista.map((nombre)=>({nombre}))),sigue=(n)=>(de(n)?hoy.get(n)||'':n),cuida=cuidarLoDeCadaUno(v,sigue,lista.join('|')!==v.pasajeros.join('|'));
for(const s of v.saldos||[])s.para=sigue(s.para);
for(const x of[...cosas[2],...cosas[3]])x.para=cuida.suyo(x.para)||x.para;
for(const o of otros)o.con=cuida.suyo(o.con)||o.con;
if(v.grupos)for(const[a,b]of hoy)if(a!==b&&v.grupos[a]&&!grupoDe(v,b)){v.grupos[b]=v.grupos[a];delete v.grupos[a];}
const era=new Map([...hoy].map(([a,b])=>[b,a])),quedaron=(p)=>[...new Set(Object.keys(numeros).filter((q)=>!lista.includes(q)&&(mismoNombre(p,q)||casiSinDudas(p,[q]))).map((q)=>numeros[q]))];
const suNumero=(p)=>{if(p in numeros||v.pasajeros.includes(p))return numeros[p];const l=era.get(p)in numeros?[numeros[era.get(p)]]:quedaron(p);return l.length===1?l[0]:undefined;},codigos=lista.map((p)=>{const n=suNumero(p);if(n==='')numeros[p]='';return n||'';});
const bebes=new Set(leidos(w,'vuelo').flatMap((a)=>a.datos.nombres).filter((n)=>/INF(?:ANT)?\b/i.test(n)).map((n)=>partes(nombreLindo(n)).sort().join()));
if(lista.length)puso.lista=lista;
v.pasajeros=lista;v.codigos=codigos;v.nombresDe=lista.length?'pasaje':'';v.infantes=lista.filter((p)=>bebes.has(partes(p).sort().join())).length;cuida.fijar();
}
if(v.desde&&v.hasta&&v.hasta<v.desde&&v.hasta===puso.hasta)v.hasta=puso.hasta='';
v.puso=puso;
return v;
}
const igualado=(s)=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]|\(.*?\)/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
const COMUNES=new Set('HOTEL HOTELES POUSADA POSADA RESORT SUITES SUITE APART HOSTEL BEACH CLUB PASEO PASEOS EXCURSION EXCURSIONES ENTRADA ENTRADAS VISITA TICKET TICKETS DESAYUNO INCLUIDO MEDIA PENSION TODO CON POR PARA LOS LAS DEL UNA DIA OPCION PUNTO ENCUENTRO RECEPCION SALIDA'.split(' '));
const claves=(s)=>[...new Set(igualado(s).split(' ').filter((w)=>w.length>3&&!COMUNES.has(w)))];
function seParecen(a,b){const[x,y]=[claves(a),claves(b)].sort((p,q)=>p.length-q.length);return x.length>0&&x.filter((w)=>y.includes(w)).length/x.length>0.5;}
const mismoHotel=(a,b,lugar)=>{const de=(s)=>[...new Set(igualado(s).split(' ').filter((w)=>w.length>2&&!COMUNES.has(w)))],ciudad=igualado(lugar).split(' '),[x,y]=[de(a),de(b)].sort((p,q)=>p.length-q.length);return[x,y].some((l)=>l.every((w)=>ciudad.includes(w)))||x.filter((w)=>y.includes(w)).length/x.length>0.5;};
function cotizacionesDe(v){const l=leidos(v,'cotizacion'),si=l.filter((a)=>a.aceptada);return si.length?si:l.slice(-1);}
function cotizacionPara(v,quienes,Q=quienVe(v)){const l=leidos(v,'cotizacion').filter((a)=>a.aceptada&&a.compartir),suyas=l.filter((a)=>Q.de(a)&&Q.ve(a,quienes));return(suyas.every((a)=>String(Q.de(a))===String(Q.de(suyas[0])))&&suyas.at(-1))||l.findLast((a)=>!Q.de(a));}
const incluido=(v)=>cotizacionesDe(v).flatMap((a)=>a.datos.incluye);
const MISMA_CLASE={traslado:['traslado','bus'],excursion:['excursion','entrada'],entrada:['entrada','excursion'],barco:['barco','bus']};
function esperados(v){
const cupo=new Map(),vistos=new Set(),l=incluido(v).filter((x)=>{const k=x.clase+igualado(x.detalle)+x.fecha;return!vistos.has(k)&&vistos.add(k);});
const parecido=(x,y)=>{const[p,q]=[claves(x),claves(y)];return q.filter((w)=>p.includes(w)).length;};
const todos=l.map((x)=>{
const deEsta=leidos(v,...(x.clase==='otro'?Object.keys(CLASES).filter((c)=>!PAPELES.includes(c)):MISMA_CLASE[x.clase]||[x.clase]));
const suelta=['excursion','entrada','otro'].includes(x.clase),unDia=!x.hasta_fecha||x.hasta_fecha===x.fecha;
let esta=deEsta.length>0,posibles=null;
if(suelta||l.filter((y)=>y.clase===x.clase).length>1){
const suyo=(y)=>y.datos.momentos.map((m)=>[m.detalle,m.desde,m.hasta].join(' ')).join(' '),libre=()=>true;
const a=deEsta.filter((y)=>libre(y)&&(seParecen(x.detalle,y.datos.empresa+' '+suyo(y))&&(x.clase!=='vuelo'||!x.fecha)||(x.fecha&&x.clase!=='otro'&&(!suelta||unDia)&&y.datos.momentos.some((m)=>m.fecha===x.fecha)))).map((y)=>({y,n:1+parecido(x.detalle,y.datos.empresa+' '+suyo(y))+(x.fecha&&y.datos.momentos.some((m)=>m.fecha===x.fecha)?1.5:0)}));
posibles=[...a,...(suelta&&!(x.fecha&&unDia)?deEsta.filter((y)=>!claves(suyo(y)).length).map((y)=>({y,n:0})):[])];esta=false;
}
return{posibles,k:`cot:${x.clase}:${igualado(x.detalle)}`,clase:x.clase,detalle:x.detalle,esta,no:x.clase==='seguro'?'El cliente no lo quiso':x.clase==='traslado'?'Van por su cuenta':'Se dio de baja'};
});
for(const{x,y}of todos.flatMap((x)=>(x.posibles||[]).map((p)=>({x,...p}))).sort((p,q)=>q.n-p.n)){const c=cupo.get(y.id)??Math.max(1,y.datos.momentos.length);if(x.esta||!c)continue;x.esta=true;cupo.set(y.id,c-1);}
const rep=new Map();for(const x of todos){const n=(rep.get(x.k)||0)+1;rep.set(x.k,n);if(n>1)x.k+=':'+n;delete x.posibles;}
return todos;
}
function ofertas(v0,guia,hoy,bok=null,quienes=v0.pasajeros){
if(v0.hasta&&hoy>v0.hasta)return{seguro:false,paseos:[]};const Q=quienVe(v0),v={...v0,archivos:v0.archivos.filter((a)=>Q.toca(a,quienes.filter((p)=>p!==TODOS)))};
const noQuiso=v.descartes.some((k)=>{const[q,de]=k.split('@');const es=(l)=>l.split('|').some((p)=>quienes.includes(p));return q.startsWith('sinseguro:')?es(q.slice(10)):(q==='seguro'||q.startsWith('cot:seguro'))&&(!de||es(de));});
const tiene=[...leidos(v,'excursion','entrada').map((a)=>a.datos.empresa+' '+a.datos.momentos.map((m)=>m.detalle).join(' ')),...esperados(v).map((x)=>x.detalle),...v.vendido];
return{
seguro:leidos(v,...SERVICIOS).some((a)=>a.compartir)&&!bok?.fichas[v.ficha]?.tipos?.ASE&&!leidos(v,'seguro').some((a)=>loCubre(v0,a,quienes))&&!noQuiso&&!esperados(v).some((x)=>x.clase==='seguro')&&!(v.desde&&hoy>=v.desde),
paseos:(guia?.paseos||[]).filter((p)=>!tiene.some((t)=>seParecen(t,p.nombre))),
};
}
function nochesSinHotel(v){
const tramos=momentos(v,'vuelo','bus','barco'),crucero=leidos(v,'barco').map((a)=>momentos({archivos:[a]},'barco')).filter((l)=>l.some((m)=>fin(m)>m.fecha)).map((l)=>({...l[0],hasta_fecha:fin(l.at(-1))}));
const camas=[...momentos(v,'hotel','entrada','excursion').filter((m)=>(m.hasta_fecha>m.fecha&&!esPlazo(v,m))||(m.hasta_fecha&&m.archivo.datos.clase==='hotel')),...crucero];
if(!camas.length||!v.desde||!v.hasta)return[];
const horas=(a,b)=>(Date.parse(b+'Z')-Date.parse(a+'Z'))/36e5;
const nocturno=(m)=>!m.hasta_fecha&&(m.hasta_hora?m.hasta_hora<m.hora:m.hora>='21:00');
const enViaje=(d)=>tramos.some((m,i)=>(m.fecha<=d&&fin(m)>d)||(m.fecha===d&&nocturno(m))||(i>0&&m.fecha===masDias(d,1)&&m.hora&&m.hora<'05:00')
||(tramos[i+1]&&fin(m)<=d&&tramos[i+1].fecha>d&&horas(fin(m)+'T'+(m.hasta_hora||m.hora||'12:00'),tramos[i+1].fecha+'T'+(tramos[i+1].hora||'12:00'))<12));
const enCasa=(d)=>{const u=tramos.findLast((m)=>fin(m)<=d);return!!u&&igualado(u.hasta)===igualado(tramos[0].desde);},sin=[];
for(let d=v.desde,n=0;d<v.hasta&&n<400;d=masDias(d,1),n++)if(!camas.some((m)=>m.fecha<=d&&m.hasta_fecha>d)&&!enViaje(d)&&!enCasa(d))sin.push(d);
return sin;
}
const enHoras=(f,h)=>Date.parse(`${f}T${h}Z`)/36e5;
const PUERTAS=[[/aeropuerto|aeroporto|airport/i,['vuelo']],[/\bpuerto de/i,['barco']],[/terminal|estaci[oó]n/i,['bus','barco','entrada']]],puerta=(s)=>PUERTAS.find(([re])=>re.test(s))?.[1];
const mismoLugar=(a,b)=>{const[x,y]=[a,b].map((s)=>igualado(s).split(' ').filter((w)=>w.length>2)).sort((p,q)=>p.length-q.length);return x.length>0&&x.every((w)=>y.includes(w));};
function tramosDeCadaUno(v,esDe){
const l=momentos(v,'vuelo','bus','barco','entrada').filter((m)=>m.desde&&m.hasta&&m.hora&&m.hasta_hora).map((m)=>({...m,sale:enHoras(m.fecha,m.hora),llega:enHoras(fin(m),m.hasta_hora)+(!m.hasta_fecha&&m.hasta_hora<m.hora?24:0)})),grupos=new Map();
for(const p of v.pasajeros.length?v.pasajeros:['']){const suyos=new Map(l.filter((m)=>!p||m.archivo.datos.clase!=='vuelo'||esDe(m.archivo,p)).map((m)=>[m.sale+m.hasta,m]));grupos.set([...suyos.keys()].join('|'),[...suyos.values()]);}
return[...grupos.values()];
}
function marcasDeHora(v,poner,esDe){
const grupos=tramosDeCadaUno(v,esDe),todos=[...new Set(grupos.flat())],dicho=new Set(),cu=(f,h)=>`el ${diaLargo(f)} a las ${h}`,sale=(x)=>cu(x.fecha,x.hora),llega=(x)=>cu(fin(x),x.hasta_hora);
const marca=(m,x,grave,t,d)=>{const k=`hora:${m.archivo.id}:${m.fecha}${m.hora}:${x.fecha}${x.hora}${x.hasta_hora}`;if(!dicho.has(k))poner(k,grave,t,d,'Está bien así','archivo:'+m.archivo.id);dicho.add(k);};
for(const l of grupos)for(const y of l){
const ahi=l.filter((x)=>x!==y&&mismoLugar(x.hasta,y.desde)),x=ahi.find((z)=>y.sale<z.llega&&(z.sale<y.sale||(z.llega-y.sale<36&&!mismoLugar(z.desde,y.hasta)&&!ahi.some((w)=>w.llega<=y.sale))));
if(x)marca(y,x,true,'No llegan a tiempo',`Llegan a ${x.hasta} ${llega(x)}, y de ahí salen ${sale(y)}.`);
}
const escala=(x,y)=>mismoLugar(x.hasta,y.desde)&&y.sale>=x.llega&&y.sale-x.llega<6;
for(const m of momentos(v,'traslado','auto')){
const auto=m.archivo.datos.clase==='auto',p=puerta(m.desde),q=puerta(m.hasta),de=p&&(auto||!q);if(!m.hora||(!de&&(auto||p||!q)))continue;
const t=enHoras(m.fecha,m.hora),falta=(x)=>(de?t-x.llega:x.sale-t),l=todos.filter((x)=>(de?p:q).includes(x.archivo.datos.clase)),ahi=l.filter((x)=>mismoLugar(de?x.hasta:x.desde,de?m.desde:m.hasta));
const cerca=(ahi.length?ahi:l.filter((x)=>!l.some((y)=>(de?escala(x,y):escala(y,x))))).filter((x)=>Math.abs(falta(x))<=36).sort((x,y)=>Math.abs(falta(x))-Math.abs(falta(y)));
if(!cerca.length||cerca.some((x)=>falta(x)>=(de?-1:x.archivo.datos.clase==='vuelo'?1:0)&&falta(x)<=12))continue;
if(!de&&falta(cerca[0])===0){marca(m,cerca[0],true,'Falta a qué hora pasan a buscarlos',`El traslado dice las ${m.hora}, que es la hora en que sale el ${CLASES[cerca[0].archivo.datos.clase].toLowerCase()}. Poné la hora en que pasan, o dejala vacía.`);continue;}
marca(m,cerca[0],!auto,auto?'El auto no coincide con la llegada':`El traslado no coincide con la ${de?'llegada':'salida'}`,`${auto?'Lo retiran':'Los buscan'} ${cu(m.fecha,m.hora)}, y ${de?'llegan '+llega(cerca[0]):'salen '+sale(cerca[0])}.`);
}
const camas=momentos(v,'hotel','barco').filter((h)=>h.hasta_fecha);
for(const l of grupos)l.forEach((x,i)=>{
const f=x.hasta_fecha||masDias(x.fecha,x.hasta_hora<x.hora?1:0),h=x.hasta_hora<'05:00'&&camas.find((c)=>c.fecha===f&&c.archivo.datos.clase==='hotel');if(!h||camas.some((c)=>c.fecha<f&&c.hasta_fecha>=f)||(l[i+1]&&l[i+1].sale-x.llega<12))return;
marca(h,x,false,'Llegan de madrugada y el hotel es desde ese día',`Llegan a ${x.hasta} ${cu(f,x.hasta_hora)}, y entran al hotel ese día${h.hora?' desde las '+h.hora:''}. Fijate si hay que reservar la noche anterior.`);
});
for(const m of momentos(v,'excursion','entrada')){
if(!m.hora||(m.desde&&m.hasta))continue;const t=enHoras(m.fecha,m.hora),viajan=(l)=>l.find((x)=>t>x.sale-1&&t<x.llega&&x.llega-x.sale<40),x=viajan(todos);
if(x&&grupos.every(viajan))marca(m,x,true,'A esa hora están viajando',`${enDos(m.detalle)[0]||CLASES[m.archivo.datos.clase]}, ${cu(m.fecha,m.hora)}. A ${x.hasta} salen ${sale(x)}.`);
}
}
const SIGLA='USD|UYU|ARS|BRL|EUR|GBP|CLP|COP|MXN|PEN|PYG|CHF|CAD|AUD',MONEDA=String.raw`(?:\b(?:${SIGLA}|Gs\.?)|U\$[SD]?|US\$|R\$|€|£|₲|\$)`;
const IMPORTE=new RegExp(`${MONEDA}\\s*\\d(?!\\d?:\\d)|\\d\\s*(?:${SIGLA}|U\\$S|€|£|₲|d[oó]lares|reales|reais|pesos|euros|guaran[ií]es)(?![A-Za-z])|\\d\\d\\s*soles(?![A-Za-z])|\\bS\\/\\.?\\s?\\d{1,3}(?:[.,]\\d{3}){0,3}[.,]\\d\\d(?!\\d)|(?:tarifa|precio|pre[cç]o|valor) (?:net[oa]?|l[ií]quid[oa])(?![a-z])|(?:comisi[oó]n|comiss[aã]o|commission)(?:\\s+(?:del?|da|la|ag[eê]ncia|agente|agency|vendedor))*\\W{0,4}\\d`,'i');
const CUESTA='precio|pre[cç]o|price|tarifa|fare|rate|costo|coste|custo|cost|net[oa]?|l[ií]quid[oa]|subtotal|comisi[oó]n|comiss[aã]o|commission|a pagar|pagad[oa]|pago|abonad[oa]|paid',TAL_VEZ='total|valor|monto|importe|amount';
const SIN_MONEDA=new RegExp(`\\b(?:${CUESTA}|${TAL_VEZ}|saldo|tasas?|taxas?|tax(?:es)?|impuestos?|fee)\\b[^\\n\\d]{0,40}\\d{1,7}(?:[.,]\\d{3}){0,3}[.,]\\d\\d(?![.,:]?\\d|\\s*(?:kg|kilos|km|m2|h(?:s|oras?)?|min)\\b)`,'i');
const sinHuecos=(t)=>String(t||'').replace(/[ \t\u00a0]{2,}/g,' ');
const tieneImporte=(texto)=>{const t=sinHuecos(texto);return IMPORTE.test(t)||SIN_MONEDA.test(t);};
const ES_POLIZA=/p[oó]liza|ap[oó]lice|policy|asegurad|segurad[oa]|insured|cobertura|coverage|asist[eê]ncia|assistance|gastos m[eé]dicos|medical/i,COSTO=new RegExp(`\\b(?:${CUESTA}|prima|premio)\\b|\\bpremium\\s*:`,'i'),QUIZAS=new RegExp(`\\b(?:${TAL_VEZ})\\b`,'i');
const COBERTURA=/cobertura|coverage|m[aá]xim|l[ií]mite|limit|\bhasta\b|\bat[eé]\b|up to|segurad|insured|capital|\btope|asist|assist|m[eé]dic|gastos|despesas|expenses|reembols|indemn|equipaje|bagag|baggage|fallec|muerte|morte|death|cancel|prestaci|benefici|riesgo|risco|franquicia|deducible|odonto|dental|medicament|farmac|regreso|demora|delay|preexist|enfermedad|accident|sanitari|legal|repatri|invalid|responsab/i;
const diceCosto=(r)=>COSTO.test(r.replace(/diferen[cç]a de tarifa|diferencia (?:de|en la) tarifa/gi,' '))||(QUIZAS.test(r)&&!COBERTURA.test(r)),esTitulo=(r)=>!!r&&!/\d|[.;]$/.test(r)&&r.split(' ').length<=12;
const TOTAL=/^\W*total\b|\btotal\W*$|\b(?:importe|monto|valor|amount|total)\s+(?:total|final|general|(?:del?|do|da|of)\s+(?:la\s+|the\s+)?(?:plan|plano|seguro|p[oó]liza|ap[oó]lice|policy|servicio|producto|voucher))(?![a-z])/i;
const DEL_SEGURO=/^\W*(?:importe|monto|valor|amount)\W*$|\b(?:plan|plano|seguro|insurance|viajero|d[ií]as?|dias?|days?|pax|adult[oa]s?|menor(?:es)?)\b/i,DESPUES=/^\W{0,3}(?:en |no |in )?(?:total|final)\b/i;
const CIFRA=String.raw`\d{1,7}(?:[.,]\d{3}){0,3}(?:[.,]\d\d)?(?!\d)`,CADA_UNO=new RegExp(`${MONEDA}\\s*(${CIFRA})|\\b(${CIFRA})\\s*(?:${SIGLA}|U\\$S|€|£|₲|d[oó]lares|reales|reais|pesos|euros|guaran[ií]es)(?![A-Za-z])`,'gi'),SUELTOS=new RegExp(SIN_MONEDA,'gi');
const frase=(t)=>String(t||'').split(/[.;|]\s+|·/).map((x)=>x.trim()).filter(Boolean).at(-1)||'',cuanto=(n)=>Number(n.replace(/[.,]\d\d$/,'').replace(/[.,]/g,'')),loQueCuesta=(antes,n,despues='')=>{const t=antes.replace(/asist[eê]ncia (?:al? viaje(?:ro)?|en viajes?|em viagem)|travel assistance/gi,'viajero');return!COBERTURA.test(t)&&(TOTAL.test(t)||(n<1000&&(DEL_SEGURO.test(t)||DESPUES.test(despues))));};
function totalSuelto(r){
const l=[...r.matchAll(CADA_UNO)],fin=(m)=>m.index+m[0].length;
return l.some((m,i)=>loQueCuesta(frase(r.slice(i?fin(l[i-1]):0,m.index)),cuanto(m[1]||m[2]),r.slice(fin(m),fin(m)+20)))||(r.match(SUELTOS)||[]).some((t)=>{const n=t.match(/[\d.,]+$/)[0];return loQueCuesta(t.slice(0,-n.length),cuanto(n));});
}
function costoEnPoliza(texto){
const l=sinHuecos(texto).split('\n').map((r)=>r.trim()).filter(Boolean),importe=(r)=>tieneImporte(r)||/\d[.,]\d\d(?![.,\d])/.test(r),titulo=l.map((r)=>(esTitulo(r)?r:frase(r))).map((r)=>esTitulo(r)&&(diceCosto(r)||TOTAL.test(r)));
return l.some((r,i)=>(tieneImporte(r)&&(diceCosto(r)||totalSuelto(r)))||(titulo[i-1]&&importe(r)))||String(texto).replace(/[ \t\u00a0]{3,}/g,' · ').split('\n').some(totalSuelto);
}
const muestraCosto=(texto,clase)=>(!texto?null:clase==='seguro'&&ES_POLIZA.test(texto)?costoEnPoliza(texto):tieneImporte(texto)||null);
const llano=(t)=>String(t||'').normalize('NFD').replace(/\p{M}/gu,'');
const INOCENTE=/\b(?:ten|tien|tom|lev)\w* e[nm] (?:cuenta|conta)\b|\binto account\b|\bpor (?:su |tu |sua )?(?:cuenta|conta)\b|\bcuentan? con\b|\b(?:cuenta|conta|account) (?:de )?(?:latam pass|smiles|connect ?miles|aadvantage|(?:viajero|pasajero) frecuente)\b|\bfrequent flyer account\b|\bsuzuki swift\b|\bswift (?:o|ou|or) similar\b/gi;
const COBRA='cuenta|conta|cajas? de ahorros?|brou|mercado ?pago|red ?pagos|abitab|western union',BANCO=`(?:${COBRA}|banco|itau|santander|bbva|scotiabank|bradesco|giro|pay ?pal|zelle|prex|cripto\\w*|(?:por|al?|pelo) whatsapp)`;
const PLATA=new RegExp(`\\btransf(?:er(?:i|ir)|i(?:er|r)(?:a|e|an|en|alo))\\b|\\btransferencias?\\b(?!\\W{1,3}(?:\\w{1,6}\\W){0,2}(?:aero|hotel|terminal|equipaje|bagag|priva[dt]|compartid|regular))|\\bdeposit(?:a|e|ar|en|alo|elo)\\b(?!\\s+(?:(?:la|el|las|los|sus?|tus?)\\s+)?(?:llave|tarjeta|equipaje|valija|toalla))|\\b(?:depositos?|consignacion|pag(?:a|os?|ue|ar)(?:l[oa])?|abon(?:a|e|ar)(?:l[oa])?)\\b[^.\\n]{0,60}\\b${BANCO}\\b|\\bgir(?:a|e|o|ar|alo)\\b[^.\\n]{0,60}\\b(?:${COBRA})\\b|\\b(?:hace|haga|hacer|realiza|realice|realizar)\\s+(?:el|un)\\s+(?:deposito|giro)\\b(?!\\s+(?:(?:de\\s+)?(?:garantia|equipaje|valijas|reembols)|por\\s+(?:el|la|los|las)\\b))|\\b(?:mand|envi)\\w{1,6}\\b[^.\\n]{0,20}\\bcompro[bv]ante\\b(?!\\s+de\\s+(?!pag(?:o|amento)\\b|deposito|transf|giro))|\\balias:?\\s?[\\w-]{1,30}\\.[\\w-]|\\b(?:cuenta|conta) (?:bancaria|corr[ie]\\w*|numero|nro|nueva|nova)\\b|\\b(?:nueva|numero de) cuenta\\b|\\bdatos banc|\\b(?:datos|numero|foto) de (?:tu|su) tarjeta\\b(?! de (?:embar|asis))|\\bbank (?:account|details|transfer)\\b|\\b(?:cbu|cvu|iban|pix|swift|boleto bancario)\\b`,'i'),pidePlata=(t)=>PLATA.test(llano(t).replace(INOCENTE,' '));
const LINK=/https?:|www\.|\b[a-z0-9-]+\.(?:com|net|org|info|ly|me|link|app|site|online|xyz|top|shop|page|gd|co)\b|\b[a-z0-9-]+\.[a-z]{2}\/\w/i,SITIO=/\b(?:booking|despegar|decolar|expedia|hoteles|hotels|airbnb|civitatis|viator|rentalcars|trip)\.com(?:\.[a-z]{2})?\b(?![\/\w-])/gi,traeLink=(t)=>LINK.test(llano(t).replace(/[\w.+-]+@[\w.-]+/g,' ').replace(SITIO,' '));
const CUENTA=/\b(?:cuenta|cta|conta|account)\b\.?(?: (?:cte\.|[^\s\d.]{1,12})){0,6}(?: n(?:ro|um|o)?\.?[°º]?)?:? ?(?!(?:0?[1-9]|[12]\d|3[01])[\/.-](?:0?[1-9]|1[0-2])[\/.-](?:20)?\d\d(?!\d))\d(?:[ ./-]?\d){4}|\b(?:cbu|cvu|iban|pix)\b[^\f]{0,20}\d|\balias:? ?[\w-]{1,30}\.[\w-]/i;
const traeCuenta=(t)=>CUENTA.test(llano(t).replace(INOCENTE,' '));
const SENSIBLE=/silla de ruedas|wheelchair|cadeira de rodas|discapacid|movilidad reducida|mobilidade reduzida|reduced mobility|\bcom defici[eê]ncia|diab[eé]t|cel[ií]ac|sin gluten|gluten[- ]free|sem gl[uú]ten|\bal[eé]rgic[oa]\b|\balergia|ox[ií]geno|di[aá]lisis|epilep|marcapaso|pacemaker|oncol[oó]g|quimioterap|\b(VIH|HIV)\b|kosher|halal/i;
const CODIGO_PEDIDO=/\b(?:WCH[RSC]|MEDA|DBML|GFML|KSML|MOML|HNML|DPNA|OXYG|STCR)\b/;
const CONDICION=/\bno (?:es |son |se )?(?:apt|recom|aconsej|accesib|permit|pueden)|\bn[aã]o (?:[eé] |se )?(?:recom|indicad|permit|acess)|\bnot (?:suitable|recommended|allowed|permitted|accessible|wheelchair)/i;
const esSensible=(t)=>SENSIBLE.test(t||'')||CODIGO_PEDIDO.test((t||'').toUpperCase()),textoSensible=(d)=>d.momentos.map((m)=>m.detalle).find((t)=>t.split(/[.;]\s+/).some((f)=>!CONDICION.test(f)&&(esSensible(f)||(d.clase!=='seguro'&&/\bembaraz|\bpregnan|\bgestante/i.test(f)))))||'';
const tienePedido=(d,texto)=>CODIGO_PEDIDO.test(texto||'')||(!!d&&(d.momentos.some((m)=>/pedido especial/i.test(m.detalle))||!!textoSensible(d)));
const textoRaro=(d)=>[/^[\w-]+\.com(\.[a-z]{2})?$/i.test(d.empresa)?'':d.empresa,d.confirmacion,d.destino,...d.momentos.flatMap((m)=>[m.detalle,m.desde,m.hasta])].find((t)=>pidePlata(t)||traeLink(t)||(!['seguro',...PAPELES].includes(d.clase)&&tieneImporte(t)))||textoSensible(d);
const DUDAS=/^(nombre:[^:]+:[^:]*:ajeno|fecha:|texto:)/;
function dudosos(v){return new Set(marcas(v).filter((m)=>DUDAS.test(m.k)&&!v.descartes.includes(m.k)).map((m)=>m.k.split(':')[1]));}
function retener(v,entregada){
const d=dudosos(v),fuera=deLosQueSeFueron(v);
for(const a of v.archivos)if(a.datos&&!fuera.includes(a))a.retenido=d.has(a.id)&&(!entregada||a.retenido!==false);
}
function repetidos(v){
const r=[],Q=quienVe(v),l=v.archivos.map((a,i)=>({a,i})).filter(({a})=>a.datos&&!a.retenido),van=(a)=>a.datos.nombres,dias=(m)=>m.fecha+' '+m.hora;
const otraGente=(a,b,p=Q.de(a),q=Q.de(b))=>(p&&q&&!p.some((x)=>q.includes(x)))||(van(a).length>0&&van(b).length>0&&!van(a).some((n)=>van(b).some((o)=>mismoNombre(n,o))));
const mismaRuta=(x,y)=>!!x.hasta&&igualado(x.hasta)===igualado(y.hasta)&&igualado(x.desde)===igualado(y.desde),de=(a)=>a.datos.momentos.filter((m)=>m.fecha);
const poner=(clase,p,q,x,y)=>{const[viejo,nuevo]=p.a.cuando<q.a.cuando||(p.a.cuando===q.a.cuando&&p.i<q.i)?[p,q]:[q,p],[a,b]=viejo===p?[x,y]:[y,x];
r.push({clase,viejo:viejo.a,nuevo:nuevo.a,a,b,cubre:viejo.a.datos.clase===nuevo.a.datos.clase&&van(viejo.a).every((n)=>!van(nuevo.a).length||van(nuevo.a).some((o)=>mismoNombre(n,o)))&&(clase==='hotel'||de(viejo.a).every((m)=>de(nuevo.a).some((n)=>mismaRuta(m,n))))});};
const pasajes=l.filter(({a})=>['vuelo','bus','barco'].includes(a.datos.clase)),tramos=pasajes.flatMap(({a})=>de(a));
for(const[i,p]of pasajes.entries())for(const q of pasajes.slice(i+1)){
if(otraGente(p.a,q.a))continue;let par=null;
for(const x of de(p.a))for(const y of de(q.a)){if(par||!mismaRuta(x,y)||dias(x)===dias(y))continue;const[d,h]=[dias(x),dias(y)].sort();if(h.slice(0,10)<=masDias(d.slice(0,10),10)&&!tramos.some((m)=>dias(m)>d&&dias(m)<h&&igualado(m.desde)===igualado(x.hasta)))par=[x,y];}
if(par)poner('pasaje',p,q,...par);
}
const hoteles=l.filter(({a})=>a.datos.clase==='hotel'),pares=[];
for(const[i,p]of hoteles.entries())for(const q of hoteles.slice(i+1)){
const c=[p.a.datos.cantidad,q.a.datos.cantidad],conf=[p.a.datos.confirmacion,q.a.datos.confirmacion].map(igualado);if(otraGente(p.a,q.a)||(c[0]&&c[1]&&c[0]+c[1]<=v.pasajeros.length))continue;
for(const x of de(p.a))for(const y of de(q.a))if(x.hasta_fecha&&y.hasta_fecha&&x.fecha<y.hasta_fecha&&y.fecha<x.hasta_fecha&&!pares.some(([a,b])=>a===p&&b===q)&&(igualado(p.a.datos.empresa)!==igualado(q.a.datos.empresa)?!mismoHotel(p.a.datos.empresa,q.a.datos.empresa,v.destino+' '+p.a.datos.destino)||x.fecha!==y.fecha||x.hasta_fecha!==y.hasta_fecha:x.fecha!==y.fecha||x.hasta_fecha!==y.hasta_fecha||(conf[0]&&conf[1]&&conf[0]!==conf[1])))pares.push([p,q,x,y]);
}
if(pares.length<4)for(const[p,q,x,y]of pares)poner('hotel',p,q,x,y);
const vans=l.filter(({a})=>a.datos.clase==='traslado'),idas=[];
for(const[i,p]of vans.entries())for(const q of vans.slice(i+1)){
const c=[p.a.datos.cantidad,q.a.datos.cantidad];if(otraGente(p.a,q.a)||(c[0]&&c[1]&&c[0]+c[1]<=v.pasajeros.length))continue;
const par=de(p.a).flatMap((x)=>de(q.a).filter((y)=>mismaRuta(x,y)&&x.fecha===y.fecha&&x.hora&&y.hora&&x.hora!==y.hora).map((y)=>[x,y]))[0];if(par)idas.push([p,q,...par]);
}
if(idas.length<4)for(const[p,q,x,y]of idas)poner('traslado',p,q,x,y);
return r;
}
const elCorregido=(v,a)=>{
const son=(x)=>x.datos.momentos.map((m)=>[m.fecha,m.hora,igualado(m.desde),igualado(m.hasta)].join()).sort().join('|'),i=v.archivos.indexOf(a),esta=(p,b)=>b.datos.nombres.some((n)=>mismoNombre(p,n));
return son(a)&&v.archivos.find((b,j)=>b.datos?.clase===a.datos.clase&&!b.retenido&&(b.cuando===a.cuando?j>i:b.cuando>a.cuando)&&son(b)===son(a)&&b.datos.nombres.length>0
&&b.datos.nombres.every((n)=>v.pasajeros.some((p)=>mismoNombre(p,n)))&&v.pasajeros.every((p)=>esta(p,b)||!a.datos.nombres.some((n)=>mismoNombre(p,n)||casiIgual(n,[p]))));
};
const anotador=()=>{const m=[];return[m,(k,grave,t,d,no,hacer='subir',boton='')=>m.push({k,grave,t,d,no,hacer,...(boton?{boton}:{})})];};
function porFamilia(fs,listas,igual,deEllas){
if(!fs.length)return listas[0];const r=new Map();listas.forEach((l,i)=>l.forEach((x)=>{const y=r.get(igual(x))||{x,de:new Set()};y.de.add(i);r.set(igual(x),y);}));
return[...r.values()].map(({x,de})=>(de.size===fs.length?x:deEllas(x,[...de].flatMap((i)=>fs[i]))));
}
function soloDe(v,f,Q){
const van=(a)=>!['vuelo','bus','barco'].includes(a.datos?.clase)||!a.datos.nombres.length||a.datos.nombres.some((n)=>f.some((p)=>mismoNombre(p,n)||casiIgual(n,[p])));
const w={...v,pasajeros:f,codigos:f.map((p)=>v.codigos?.[v.pasajeros.indexOf(p)]||''),grupos:null,ajenos:v.pasajeros.filter((p)=>!f.includes(p)),archivos:v.archivos.filter((a)=>Q.toca(a,f)&&van(a))},t=momentos(w,'vuelo','barco','bus');
return t.length?{...w,desde:t[0].fecha,hasta:cierra(t)?fin(t.at(-1)):momentos(w,...SERVICIOS).map(fin).sort().at(-1)}:w;
}
function conSusFechas(v,grupo,Q){
if(!Q.familias.length)return v;const t=momentos(soloDe({...v,archivos:v.archivos.filter((a)=>!a.retenido)},grupo,Q),'vuelo','barco','bus');
return cierra(t)?{...v,desde:t[0].fecha,hasta:fin(t.at(-1))}:v;
}
const enElBok=(v,bok)=>{const ficha=bok&&v.ficha?bok.fichas[v.ficha]:null;return[ficha,Object.entries(ficha?ficha.tipos:{}).map(([t,n])=>[DEL_BOK[t],n]).filter(([c])=>c)];};
function esperadosDe(v,Q=quienVe(v)){
if(!Q.familias.length)return esperados(v);
return porFamilia(Q.familias,Q.familias.map((f)=>esperados(soloDe(v,f,Q))),(x)=>x.k+x.esta,(x,f)=>({...x,k:`${x.k}@${f.join('|')}`,detalle:`${x.detalle||CLASES[x.clase]} (${enLista(f)})`}));
}
function delItinerario(v,bok,todo,hoy,conOperaciones){
const[m,poner]=anotador(),hay=(...c)=>leidos(v,...c).length>0,[ficha,enBok]=enElBok(v,bok),esDe=duenosDe(v);
const viajes=momentos({archivos:delViaje(v)},'vuelo','barco','bus'),durmio=momentos({archivos:delViaje(v)},'hotel').filter((x)=>x.hasta_fecha&&!(viajes[0]?.desde&&mismoLugar(x.archivo.datos.destino,viajes[0].desde))),salen=durmio.map(fin).sort().at(-1);
const noSeVendio=(...c)=>enBok.length>0&&!ficha.tipos.PAQ&&!enBok.some(([x])=>c.includes(x));
const nombraATodos=({datos:d})=>d.nombres.length>0&&(d.clase==='vuelo'||(d.nombres.length>1?d.nombres.length>=d.cantidad:d.cantidad===1));
const conNombre=['vuelo','barco','bus'].flatMap((c)=>{const l=leidos(v,c);return l.every(nombraATodos)?l:[];}),medios=[...new Set(conNombre.map((a)=>CLASES[a.datos.clase].toLowerCase()))],ajeno=(n)=>v.ajenos?.some((p)=>mismoNombre(p,n))&&!v.pasajeros.some((p)=>mismoNombre(p,n));
if(v!==todo&&!hay('vuelo')&&!conNombre.length&&leidos(todo,'vuelo').length)poner('sinpasaje:'+v.pasajeros.join('|'),true,v.pasajeros.length>1?'Hay pasajeros sin pasaje':'Hay un pasajero sin pasaje',v.pasajeros.join(', ')+(v.pasajeros.length>1?' no figuran':' no figura')+' en ningún vuelo.',v.pasajeros.length>1?'Viajan aparte':'Viaja aparte');
if(conNombre.length){
const nombres=conNombre.flatMap((a)=>a.datos.nombres).filter((n)=>!ajeno(n)),sueltos=nombres.filter((n)=>!v.pasajeros.some((p)=>mismoNombre(p,n)));
const sin=v.pasajeros.filter((p)=>!nombres.some((n)=>mismoNombre(p,n))&&!sueltos.some((n)=>casiIgual(n,[p])));
const tramos=momentos({archivos:conNombre},'vuelo','barco','bus'),es=(x,f,c)=>x.fecha===f&&x.archivo.datos.clase===c,van=v.pasajeros.filter((p)=>!sin.includes(p)),dicho=new Set();
const llegaPorOtroLado=(p,f,c)=>{const ir=igualado(tramos.filter((x)=>es(x,f,c)).at(-1).hasta);return!!ir&&tramos.some((x)=>!es(x,f,c)&&igualado(x.hasta)===ir&&esDe(x.archivo,p));};
for(const[f,c]of[...new Set(tramos.map((x)=>x.fecha+x.archivo.datos.clase))].sort().map((x)=>[x.slice(0,10),x.slice(10)])){
const deEse=conNombre.filter((a)=>a.datos.clase===c&&a.datos.momentos.some((x)=>x.fecha===f)).flatMap((a)=>a.datos.nombres).filter((n)=>!ajeno(n)),usados=new Set(),toma=(p,fn)=>{const i=deEse.findIndex((n,j)=>!usados.has(j)&&fn(n,p));if(i>=0)usados.add(i);return i>=0;};
const quedan=van.filter((p)=>!toma(p,(n)=>partes(n).sort().join()===partes(p).sort().join())).filter((p)=>!toma(p,mismoNombre)).filter((p)=>!toma(p,(n)=>casiIgual(n,[p]))).filter((p)=>!llegaPorOtroLado(p,f,c)),k=quedan.join('|');
if(quedan.length&&quedan.length<van.length&&!dicho.has(k)){dicho.add(k);poner(`sinpasaje:${f}:${k}`,true,quedan.length>1?'Hay pasajeros sin pasaje':'Hay un pasajero sin pasaje',`${algunos(quedan)}: no ${quedan.length>1?'figuran':'figura'} en el ${CLASES[c].toLowerCase()} del ${diaLargo(f)}.`,'Viaja aparte');}
}
if(sin.length)poner('sinpasaje:'+sin.join('|'),true,sin.length>1?'Hay pasajeros sin pasaje':'Hay un pasajero sin pasaje',algunos(sin)+(sin.length>1?' no figuran':' no figura')+` en ningún ${medios.length>1?'pasaje':medios[0]}.`,sin.length>1?'Viajan aparte':'Viaja aparte');
}
const ultimos=new Map();for(const a of leidos(v,'vuelo'))if(a.datos.confirmacion&&!a.retenido)ultimos.set(igualado(a.datos.confirmacion),a);
for(const a of leidos(v,'vuelo')){
const b=ultimos.get(igualado(a.datos.confirmacion)),solo=(p,q)=>p.datos.momentos.filter((x)=>x.fecha&&x.hasta&&!q.datos.momentos.some((y)=>y.hasta===x.hasta&&y.fecha===x.fecha&&y.hora===x.hora));if(!b||b===a||!a.datos.nombres.length||a.datos.nombres.some((n)=>b.datos.nombres.some((o)=>mismoNombre(n,o))))continue;
const x=solo(a,b).find((p)=>solo(b,a).some((q)=>igualado(q.hasta)===igualado(p.hasta))),y=x&&solo(b,a).find((q)=>igualado(q.hasta)===igualado(x.hasta));if(!y)continue;
poner(`reemitido:${a.id}:${b.id}:${x.fecha}${x.hora}:${y.fecha}${y.hora}`,true,'La misma reserva tiene dos horarios',`${a.datos.nombres.map(nombreLindo).join(' y ')} a ${x.hasta} el ${diaLargo(x.fecha)} a las ${x.hora}, y ${b.datos.nombres.map(nombreLindo).join(' y ')} el ${diaLargo(y.fecha)} a las ${y.hora}. Si cambió el vuelo, falta reemplazar el pasaje viejo.`,'Está bien así','archivo:'+a.id);break;
}
if(viajes.length&&salen&&!cierra(viajes)&&viajes.at(-1).fecha<masDias(salen,-1))poner('sinvuelta:'+salen,true,'No está la vuelta',`Salen del hotel el ${diaLargo(salen)} y no hay ningún pasaje para volver.`,'La tiene el cliente');
const vuelven=viajes.map((x)=>x.fecha).sort().at(-1);if(cierra(viajes)&&salen>vuelven)poner(`hotel-pasa:${salen}:${vuelven}`,true,'El hotel termina después de la vuelta',`Vuelven el ${diaLargo(vuelven)} y el hotel es hasta el ${diaLargo(salen)}.`,'Está bien así','archivo:'+durmio.find((x)=>fin(x)===salen).archivo.id);
const patas=porReloj(momentos({archivos:delViaje(v)},'vuelo','barco','bus').concat(momentos(v,'entrada').filter((x)=>x.desde&&x.hasta)));
const antes=durmio.map((h,i)=>{const d=h.archivo.datos.destino,x=patas.find((y)=>mismoLugar(y.hasta,d)&&fin(y)<=masDias(h.fecha,2))||(!i&&patas[0]);return x&&h.fecha<fin(x)&&(x.hasta_hora||'12:00')>'09:00'&&{h,x};}).find(Boolean);
if(antes)poner(`hotel-antes:${antes.h.fecha}:${fin(antes.x)}`,true,'El hotel empieza antes de que lleguen',`Entran${antes.h.archivo.datos.empresa?' a '+antes.h.archivo.datos.empresa:''} el ${diaLargo(antes.h.fecha)} y llegan el ${diaLargo(fin(antes.x))}${antes.x.hasta_hora?' a las '+antes.x.hasta_hora:''}.`,'Está bien así','archivo:'+antes.h.archivo.id);
marcasDeHora(v,poner,esDe);
const cots=cotizacionesDe(v),cot=cots.at(-1),pide=esperados(v),aciegas=!pide.length;
if(cot&&!cot.aceptada)poner('aceptar:'+cot.id,false,'Confirmá la cotización','Si es la que aceptó el pasajero, queda guardada como respaldo y él también la ve.','No es la que aceptó','aceptar:'+cot.id);
if(viajes.length&&!m.some((x)=>x.k.startsWith('sinvuelta'))&&!cierra(viajes)&&deCorrido(viajes)&&incluido(v).some((x)=>x.clase==='vuelo'&&(/ida y (vuelta|regreso)/i.test(x.detalle)||(x.hasta_fecha&&x.hasta_fecha>masDias(x.fecha,1)))&&!(x.hasta_fecha&&viajes.some((t)=>t.fecha>=masDias(x.hasta_fecha,-1)))))poner('sinvuelta:cot',true,'No está la vuelta','La cotización dice ida y vuelta, y en la carpeta está sólo la ida.','La tiene el cliente');
const elegido=cots.length>1?'':cot?.aceptada?.opcion||(cot?.datos.opciones.length===1?cot.datos.opciones[0]:''),otroHotel=elegido&&leidos(v,'hotel').find((a)=>a.datos.empresa&&claves(elegido).length&&claves(a.datos.empresa).length&&!mismoHotel(elegido,a.datos.empresa,v.destino+' '+a.datos.destino));
if(otroHotel)poner(`hotel-cot:${igualado(otroHotel.datos.empresa)}:${igualado(elegido)}`,true,'El hotel no es el de la cotización',`En la cotización es ${elegido} y el voucher es de ${otroHotel.datos.empresa}.`,'Se cambió con el cliente','archivo:'+otroHotel.id);
const fc=incluido(v).flatMap((x)=>[x.fecha,x.hasta_fecha]).filter(Boolean).sort();
if(cot?.aceptada&&fc.length>1&&v.desde&&v.hasta&&leidos(v,...SERVICIOS).length&&((fc[0]!==v.desde&&!(viajes[0]&&fc[0]===fin(viajes[0])&&!incluido(v).some((x)=>x.clase==='vuelo'&&x.fecha===fc[0])))||(fc.at(-1)!==v.hasta&&fc.at(-1)!==viajes.at(-1)?.fecha)))poner(`fecha-cot:${fc[0]}:${fc.at(-1)}:${v.desde}:${v.hasta}`,true,'Las fechas no son las de la cotización',`Se cotizó del ${rango(fc[0],fc.at(-1))} y las reservas son del ${rango(v.desde,v.hasta)}.`,'Se cambió con el cliente','archivo:'+cot.id);
const llega=igualado(viajes.at(-1)?.hasta);if(salen&&!cot&&llega&&!cierra(viajes)&&!m.some((x)=>x.k.startsWith('sinvuelta'))&&viajes.slice(0,-1).some((x)=>igualado(x.hasta)===llega))poner('sinvuelta:lejos',false,'No hay pasaje de vuelta',`El último pasaje llega a ${viajes.at(-1).hasta}, y el viaje empezó en ${viajes[0].desde}.`,'Vuelven por otro lado');
if(viajes.length&&!salen&&!cot&&!m.some((x)=>x.k.startsWith('sinvuelta'))&&viajes.every((x)=>x.desde&&x.hasta&&x.archivo.datos.clase!=='barco')&&!cierra(viajes)&&deCorrido(viajes))poner('sinvuelta:ida',false,'No hay pasaje de vuelta','En la carpeta está sólo la ida.','Es sólo de ida');
const noches=nochesSinHotel(v),tandas=[];for(const d of noches)if(tandas.length&&masDias(tandas.at(-1)[1],1)===d)tandas.at(-1)[1]=d;else tandas.push([d,d]);
if(noches.length)poner('noches:'+noches.join(','),true,noches.length>1?`Hay ${noches.length} noches sin hotel`:`La noche del ${diaLargo(noches[0])} no tiene hotel`,noches.length>1?`Son las del ${tandas.slice(0,4).map(([a,b])=>(a===b?diaCorto(a):`${diaCorto(a)} al ${diaCorto(b)}`)).join(', ')}${tandas.length>4?' y más':''}.`:'Ningún voucher la cubre y el viaje sigue.','Está bien así');
if(leidos(todo).length&&aciegas){
const cerca=!hoy||(!!v.desde&&v.desde<=masDias(hoy,DIAS_CERCA));
if(!hay('vuelo','bus','barco')&&!m.some((x)=>x.k.startsWith('sinpasaje'))&&!noSeVendio('vuelo','bus','barco'))poner('sinvuelo',cerca,'No hay pasajes','Todavía no hay vuelo, bus ni barco en la carpeta.','Los tiene el cliente');
const enElDia=!!v.desde&&v.desde===v.hasta&&(cierra(viajes)||v.hasta!==v.puso?.hasta);
if(!enElDia&&!hay('hotel','barco')&&!momentos(v,'excursion').some((x)=>fin(x)>x.fecha&&!esPlazo(v,x))&&!noSeVendio('hotel'))poner('sinhotel',cerca,'No hay hotel',conOperaciones?'Operaciones todavía no cargó el voucher.':'Falta el voucher.','No lleva hotel');
}
if(hay('vuelo')&&hay('hotel')&&!hay('auto')){
const camas=momentos(v,'hotel'),van=momentos(v,'traslado','bus','barco'),sinFecha=leidos(v,'traslado').some((a)=>!a.datos.momentos.some((x)=>x.fecha));
const cerca=(f)=>van.some((x)=>x.fecha>=masDias(f,-1)&&x.fecha<=masDias(f,1));
if(!hay('traslado','bus','barco'))aciegas&&!noSeVendio('traslado')&&poner('traslado',false,'Falta el traslado','Hay vuelo y hotel, y nada que los una.','Van por su cuenta');
else if(camas.length&&!sinFecha&&(aciegas||pide.some((x)=>x.clase==='traslado'&&!/llegada|\bida\b/i.test(x.detalle)))){
if(!cerca(camas[0].fecha))poner('traslado-ida:'+camas[0].fecha,false,'Falta el traslado de llegada',`Entran al hotel el ${diaLargo(camas[0].fecha)}.`,'Van por su cuenta');
const s=camas.map(fin).sort().at(-1);
if(!cerca(s))poner('traslado-vuelta:'+s,false,'Falta el traslado de vuelta',`Salen del hotel el ${diaLargo(s)}.`,'Van por su cuenta');
}
}
const suyo=(l)=>{const q=personas(v).filter((p)=>p.codigo&&p.quienes.some((n)=>l.includes(n))&&(v.pedidos||[]).some((x)=>x.no&&x.codigo===p.codigo)).map((p)=>p.nombre);return q.length?[` ${enLista(q)} ${q.length>1?'avisaron que ya tienen':'avisó que ya tiene'} uno.`,'Tiene el suyo']:['','El cliente no lo quiso'];};
const seg=leidos(v,'seguro'),[tiene,yaSabe]=suyo(v.pasajeros);
if(!seg.length)pide.some((x)=>x.clase==='seguro')||poner('seguro',false,'No figura seguro de viaje',(enBok.some(([c])=>c==='seguro')?'En el BOK está cargado y acá falta la póliza.':'No está en esta carpeta'+(ficha?' ni en el BOK.':'.'))+tiene,yaSabe);
else if(v.desde&&v.hasta){
const periodo=(s)=>{const f=s.datos.momentos.filter((x)=>x.fecha);return f.length?[f.map((x)=>x.fecha).sort()[0],f.map(fin).sort().at(-1),s]:null;};
const corta=(v.pasajeros.length?v.pasajeros:['']).map((p)=>{
const l=seg.filter((s)=>!p||esDe(s,p)).map(periodo).filter(Boolean).sort((x,y)=>x[0].localeCompare(y[0]));if(!l.length)return null;
const c=l.reduce((r,x)=>(x[0]<=masDias(r[1],1)&&x[1]>r[1]?[r[0],x[1],x[2]]:r)),t=momentos({archivos:leidos(v,'vuelo','bus','barco').filter((a)=>a.datos.nombres.length&&p&&esDe(a,p))}),d=cierra(t)?[t[0].fecha,t.map(fin).sort().at(-1)]:[v.desde,v.hasta];
return c[0]>d[0]||c[1]<d[1]?{p,c,d}:null;
}).find(Boolean);
if(seg.every((s)=>s.datos.nombres.length&&s.datos.cantidad<=s.datos.nombres.length)){const faltan=v.pasajeros.filter((p)=>!seg.some((s)=>esDe(s,p)));if(faltan.length)poner('sinseguro:'+faltan.join('|'),true,'Falta un seguro',`${algunos(faltan)}: no ${faltan.length>1?'figuran':'figura'} en ninguna póliza.`+suyo(faltan)[0],suyo(faltan)[1]);}
if(corta)poner(`seguro-fechas:${corta.c.slice(0,2).join(':')}:${corta.d.join(':')}`,true,'El seguro no cubre todo el viaje',`${seg.length>1?`El de ${corta.p} cubre`:'Cubre'} del ${rango(corta.c[0],corta.c[1])} y el viaje es del ${rango(...corta.d)}.`,'Está bien así','archivo:'+corta.c[2].id);
}
return m;
}
function noEntraron(v,fs=familias(v)){const si=personas(v).filter((p)=>p.codigo&&v.visitas?.con?.[p.codigo]);return(fs.length?fs:[v.pasajeros]).filter((f)=>!si.some((p)=>!fs.length||p.quienes.some((q)=>f.includes(q))));}
function loVio(v,a){const pueden=personas(v).filter((p)=>p.codigo&&esPara(v,a.para,p.quienes)),les=pueden.filter((p)=>a.de?.some((n)=>p.quienes.includes(n)));return(les.length?les:pueden).some((p)=>a.leyeron?.[p.codigo]||a.vieron?.[p.codigo]);}
function marcas(entera,bok=null,hoy='',contacto=true,conOperaciones=true){
const v=sinEllos(entera),[m,poner]=anotador(),Q=quienVe(v),fs=Q.familias;
if(v.trabado)poner('trabado:'+v.trabado,true,'El link se trabó por seguridad','Alguien probó muchas veces números que no son. Los que ya habían entrado siguen entrando. Si no fue un pasajero confundido, cambiá el link.','Fue un pasajero','cambiarlink');
if(!contacto)poner('contacto',true,'El pasajero no tiene a quién escribirle',v.vendedor.nombre?`Falta el celular de ${v.vendedor.nombre}. Lo carga un administrador, en «Usuarios».`:'La carpeta no tiene vendedor.','','vendedor');
for(const p of v.pedidos||[])if(!p.no)poner('pedido:'+p.id,false,`${p.quien} pidió información`,p.que+'.','Ya le contesté','');
if(v.hasta&&v.creado&&!v.de&&v.hasta<v.creado.slice(0,10))poner('pasadas:'+v.hasta,true,'Las fechas del viaje ya pasaron',`La vuelta figura el ${rango(v.hasta)}, antes de que se abriera esta carpeta. Fijate el año.`,'Está bien así','datos');
for(const s of v.sugeridos||[]){const t=avisoSugerido(v,s);if(t)poner(`avisar:${s.cuando}:${s.para}`,true,'Falta avisarle al pasajero',(s.para?`Para ${enLista(losDe(v,s.para,fs))}. `:'')+t,'Ya le avisé','avisos','Ver el aviso que te dejé escrito');}
marcasDeSaldo(v,bok,hoy,poner);
const suyosDe=v===entera?[]:deLosQueSeFueron(entera),y=(l)=>l.join(', ').replace(/, ([^,]*)$/,' y $1');
if(suyosDe.length){
const l=suyosDe.flatMap((a)=>[a.para,...a.datos.nombres.filter((x)=>!cuales(v.pasajeros,x).length).map(nombreLindo)]).filter((x,i,t)=>t.findIndex((z)=>mismoNombre(z,x))===i),n=suyosDe.length>1,van=l.length>1;
poner('sefue:'+suyosDe.map((a)=>a.id).join('|'),true,`${enLista(l)} ya no está${van?'n':''} en la lista`,`${n?'Quedaron papeles':'Quedó un papel'} ${van?'de ellos':'de esa persona'}: ${y([...new Set(suyosDe.map((a)=>CLASES[a.datos.clase].toLowerCase()))])}. No ${n?'los':'lo'} ve nadie. Si se baj${van?'aron':'ó'} del viaje, quita${n?'los':'lo'}. Si ${n?'son':'es'} de otro, elegí quién ${n?'los':'lo'} ve.`,n?'Dejarlos así':'Dejarlo así','quitar:'+suyosDe.map((a)=>a.id).join(','),n?'Quitarlos':'Quitarlo');
}
const sinDueno=v.archivos.filter((a)=>a.compartir&&Q.de(a)?.length===0),hayDe=(c,una,varias)=>{const n=sinDueno.filter((a)=>a.datos.clase===c).length;return n?[n>1?varias:una]:[];},cuantas=sinDueno.length>1;
if(sinDueno.length)poner('dequien:'+sinDueno.map((a)=>a.id).join('|'),true,`Falta decir de quién ${cuantas?'son':'es'} ${y([...hayDe('cotizacion','la cotización','las cotizaciones'),...hayDe('factura','la factura','las facturas')])}`,`Las familias están separadas y no dice${cuantas?'n':''} de cuál ${cuantas?'son. Hasta que elijas no las':'es. Hasta que elijas no la'} ve nadie.`,'','ir:'+sinDueno[0].id,'Elegir quién la ve');
const deDos=leidos(v).filter((a)=>!['factura','cotizacion','documento'].includes(a.datos.clase)).map((a)=>[a,entreQuienes(v,a,fs)]).filter(([,l])=>l.length),dosO=(l)=>l.join(', ').replace(/, ([^,]*)$/,' o $1');
if(deDos.length){const n=deDos.length>1;poner('dedos:'+deDos.map(([a])=>a.id).join('|'),false,n?`Hay ${deDos.length} papeles que pueden ser de dos personas`:'Un papel puede ser de dos personas',`${n?'Los archivos':'El archivo'} de ${y([...new Set(deDos.map(([a])=>CLASES[a.datos.clase].toLowerCase()))])} puede${n?'n':''} ser de ${dosO([...new Set(deDos.flatMap(([,l])=>l))])}, que están en familias distintas. Hasta que elijas, ${n?'los':'lo'} ven esas familias.`,'Está bien así','ir:'+deDos[0][0].id,`Elegir quién ${n?'los':'lo'} ve`);}
if(!v.archivos.length)return m;
const sinEntrar=hoy&&v.desde&&v.desde>=hoy&&v.desde<=masDias(hoy,DIAS_CERCA)?noEntraron(v,fs):[];
if(sinEntrar.length){const una=fs.length>sinEntrar.length;poner('sinentrar:'+v.desde+(una?'@'+sinEntrar.flat().join('|'):''),true,una?`Viajan pronto y ${sinEntrar.length>1?`${sinEntrar.length} familias no abrieron`:'una familia no abrió'} la carpeta`:'Viajan pronto y nadie abrió la carpeta',`Salen el ${diaLargo(v.desde)}. ${una?`No entró nadie de: ${sinEntrar.map(enLista).join('; ')}. `:''}${v.enviado?'El link ya se mandó.':'El link todavía no se mandó.'}`,'Ya tienen todo','link');}
for(const a of v.avisos||[])if(hoy&&a.activo&&a.cuando.slice(0,10)<hoy&&!loVio(v,a))poner('aviso:'+a.id,false,a.de?.length?`${enLista(a.de)} no ${a.de.length>1?'vieron':'vio'} el último aviso`:'Nadie vio el último aviso',`«${a.texto.slice(0,90)}${a.texto.length>90?'…':''}»`,'Ya le avisé por otro lado','avisos');
const hay=(...c)=>leidos(v,...c).length>0,nombreDe=(a)=>CLASES[a.datos.clase].toLowerCase();
const suyas=v.archivos.filter((a)=>a.datos?.clase==='factura'&&!a.compartir&&a.mirar!=='plata'&&!v.descartes.includes('decidir:'+a.id)&&aNombreDe(v,a)),juntas=suyas.length>1?suyas:[],duenos=[...new Set(juntas.map((a)=>aNombreDe(v,a)))];
if(juntas.length)poner('facturas:'+juntas.map((a)=>a.id).join('|'),false,`Hay ${juntas.length} facturas a nombre de ${duenos.length>1?'los pasajeros':duenos[0]}`,`No se comparten solas, porque podrían ser del proveedor. Fijate que sean ${duenos.length>1?'las de ellos':'las suyas'}.`,'Son internas','compartir:'+juntas.map((a)=>a.id).join(','),duenos.length>1?'Compartir cada una sólo con su dueño':`Compartirlas sólo con ${enLista(losDe(v,duenos[0],fs))}`);
for(const a of v.archivos){
if(!a.datos){poner('leer:'+a.id,true,'Falta completar un archivo',a.nombre+'. '+(a.motivo||'No se leyó.'),'','archivo:'+a.id);continue;}
const raro=textoRaro(a.datos),c=nombreDe(a);
if(a.falta)poner('falta:'+a.id+a.falta,true,'Un archivo no se puede abrir',`El pasajero quiso abrir «${a.nombre}» y no está guardado. Volvé a subirlo: tocá «Cambiar» y «Reemplazar por otro archivo».`,'Ya se abre','archivo:'+a.id);
if(a.datos.clase==='documento')poner('documento:'+a.id,true,'Hay un documento de identidad',`«${a.nombre}» parece un pasaporte u otro documento de una persona. Acá no se guardan: quitalo y ${a.salio?'queda sólo en el respaldo, porque el pasajero ya lo pudo ver. Un administrador lo puede eliminar.':'se borra del todo.'}`,'','archivo:'+a.id);
const deSalud=raro&&raro===textoSensible(a.datos);
if(raro)poner(`texto:${a.id}:${igualado(raro).slice(0,200)}`,true,deSalud?'Fijate si dice algo de la salud o la religión de alguien':'Un texto que el pasajero no debería ver',`El archivo de ${c} dice «${raro.slice(0,160)}»${deSalud?'':traeLink(raro)?', que manda a otra página':pidePlata(raro)?', que parece pedir plata':', que muestra un importe'}. ${deSalud?'Lo lee todo el que entre a la carpeta. Si no hace falta, sacalo de los datos. No se muestra hasta que lo confirmes.':'No se le muestra hasta que lo confirmes.'}`,'Está bien así','archivo:'+a.id);
if(['factura','otro'].includes(a.datos.clase)&&!a.compartir&&!juntas.includes(a)){const de=aNombreDe(v,a),suya=!de&&Q.de(a)?.length?Q.de(a):null,elegir=a.datos.clase==='factura'&&fs.length&&!de&&!suya&&!a.para,el=a.datos.clase==='factura'?'la':'lo';poner('decidir:'+a.id,false,a.datos.clase==='factura'?'¿La factura es para el pasajero?':'¿Este archivo es para el pasajero?',`«${a.nombre}» no se comparte solo, porque puede ser del proveedor.${a.mirar==='plata'?' Trae un número de cuenta.':''}${de?` Está a nombre de ${de}.`:''}`,'Es interno',(elegir?'archivo:':'compartir:')+a.id,elegir?'Elegir quién la ve':de||suya?`Compartir${el} sólo con ${de?enLista(losDe(v,de,fs)):enLista(suya)}`:v.pasajeros.length+(v.otros||[]).length>1?`Sí, que ${el} vean todos`:'');}
if(a.mirar&&!(a.mirar==='salud'&&deSalud)&&!a.compartir&&!a.datos.muestra_precio&&seCompartiria(a))poner('mirar:'+a.id,['plata','clave','salud'].includes(a.mirar),...(a.mirar==='clave'?['Un archivo pide contraseña',`El archivo de ${c} pide una contraseña para abrirse, y el pasajero no va a poder. Abrilo, elegí «Imprimir» y «Guardar como PDF», y subí ése en su lugar.`,'El pasajero tiene la contraseña, compartir']:a.mirar==='plata'?['Un archivo trae una cuenta para pagar',`El archivo de ${c} trae un número de cuenta. Si no lo esperabas, llamá al proveedor antes de compartirlo: puede ser un engaño.`,'Lo revisé, compartir']:a.mirar==='salud'?['Un archivo trae un pedido especial de alguien',`El archivo de ${c} dice algo de la salud, la religión o la dieta de una persona, y lo puede bajar todo el que lo vea. Abrilo, y fijate también que no muestre un precio.${v.pasajeros.length+(v.otros||[]).length>1?' Si es de uno solo, elegilo en «Lo ve» antes de compartirlo.':''}`,'Está bien, compartir']:[a.mirar==='largo'?'Mirá el archivo antes de compartirlo':'Mirá la imagen antes de compartirla',`El archivo de ${c} ${a.mirar==='largo'?'es muy largo':'es una foto o un escaneo'} y no puedo comprobar que no muestre un precio.`,'No muestra precios, compartir']),'ver:'+a.id);
}
const susDias=(a)=>a.datos.momentos.filter((x)=>x.fecha).flatMap((x)=>[x.fecha,fin(x)]).sort(),sePisan=(a,b)=>{const[p,q]=[susDias(a),susDias(b)];return!p.length||!q.length||(p[0]<=q.at(-1)&&q[0]<=p.at(-1));};
for(const a of leidos(v,...SERVICIOS,'entrada','seguro'))if(!a.compartir&&!(a.mirar&&!a.datos.muestra_precio)&&!leidos(v,a.datos.clase).some((b)=>b.compartir&&sePisan(a,b)))poner('sincompartir:'+a.id,false,`El pasajero no puede bajar: ${nombreDe(a)}`,`El archivo${a.datos.empresa?' de '+a.datos.empresa:''} no está compartido${a.datos.muestra_precio?' porque muestra un precio'+(a.mirar==='plata'?' y trae un número de cuenta':''):''}. Ve los datos en su viaje, pero no el comprobante.`,'Está bien así','archivo:'+a.id);
if(v.pasajeros.length){
const todos=personas(v),iguales=todos.filter((p)=>p.codigo&&todos.some((q)=>q!==p&&q.codigo===p.codigo)).map((p)=>p.nombre),sin4=v.pasajeros.filter((_,i)=>!v.codigos[i]);
if(iguales.length)poner('repetido:'+iguales.join('|'),true,'Dos personas entran con los mismos números',`${iguales.join(' y ')}. Agregales más números del documento, los de atrás, hasta que sean distintos: entran poniendo el documento entero.`,'','datos');
if(sin4.length>(v.infantes||0))poner('sincodigo:'+sin4.join('|'),sin4.length===v.pasajeros.length,sin4.length===v.pasajeros.length?'Todavía no puede entrar nadie':`${sin4.length>1?'Hay pasajeros que no pueden':'Hay un pasajero que no puede'} entrar`,`Faltan los números del documento: ${algunos(sin4)}.`,sin4.length===v.pasajeros.length?'':'Lo ve con otro pasajero','numeros');
for(const a of leidos(v))for(const n of['cotizacion','documento'].includes(a.datos.clase)?[]:enElPapel(a)){
if(v.pasajeros.some((p)=>mismoNombre(p,n)))continue;
const casi=casiIgual(n,v.pasajeros),c=nombreDe(a),bien=casi&&elCorregido(v,a);
if(casi)poner(`nombre:${a.id}:${partes(n).join('')}`,a.datos.clase!=='factura','Un nombre no coincide',`En el archivo de ${c} dice ${nombreLindo(n)} y en la ${v.nombresDe==='atlas'?'ficha':'lista de pasajeros'} dice ${y(cuales(v.pasajeros,n))}.${bien?` «${bien.nombre}» es de lo mismo y lo tiene bien.`:['factura','otro'].includes(a.datos.clase)?'':` Si está mal, pedí que lo corrijan y reemplazalo: escribirlo bien acá no cambia el ${a.datos.clase==='vuelo'?'pasaje':'papel'}.`}`,'Está bien así',bien?`usar:${bien.id}:${a.id}`:'ver:'+a.id);
else if(a.datos.clase!=='factura')poner(`nombre:${a.id}:${partes(n).join('')}:ajeno`,true,'Hay alguien que no está en la lista',`En el archivo de ${c} figura ${nombreLindo(n)}. Fijate que sea de este viaje.`,'Está bien así','ver:'+a.id);
}
const grupo=fs.length?{}:sugerirFamilias(v.pasajeros),juntos=Object.values(grupo).filter((n,i,l)=>l.indexOf(n)!==i);
const pagan=fs.length||v.pasajeros.length<3?[]:[...new Set([...v.archivos.filter((a)=>['factura','cotizacion'].includes(a.datos?.clase)),...(v.saldos||[])].map((x)=>x.para))].filter((p)=>grupo[p]).filter((p,i,l)=>l.findIndex((q)=>grupo[q]===grupo[p])===i);
if(!fs.length&&v.pasajeros.length>=10)poner('familias:grupo',true,`Son ${v.pasajeros.length} y cada uno ve los pasajes de todos`,'Cualquiera puede bajar el pasaje de otro, con su número de reserva. Si no son todos de la misma familia, separalos.','Que todos vean todo','familias','Separarlos');
else if(new Set(juntos).size>1)poner('familias:'+v.pasajeros.join('|'),false,'¿Son varias familias?','Hay más de un apellido que se repite. Hoy todos ven los pasajes, los hoteles y lo demás de los otros.','Que todos vean todo','familias','Separarlas');
else if(pagan.length>1)poner('familias:'+v.pasajeros.join('|'),false,'¿Viajan por separado?',`${y(pagan)} tienen cada uno su cuenta. Hoy todos ven los pasajes, los hoteles y lo demás de los otros.`,'Que todos vean todo','familias','Separarlos');
const sueltos=fs.length?v.pasajeros.filter((p)=>!grupoDe(v,p)):[];if(sueltos.length)poner('sinfamilia:'+sueltos.join('|'),false,sueltos.length>1?'Hay pasajeros sin familia':'Hay un pasajero sin familia',`${sueltos.join(', ')}: ${sueltos.length>1?'ven':'ve'} sólo lo suyo y lo que es de todos.`,'Está bien así','familias','Ver las familias');
const dobles=[...new Set(v.pasajeros.filter((p,i)=>v.pasajeros.indexOf(p)!==i))];if(dobles.length)poner('dobles:'+dobles.join('|'),fs.length>0,'Dos pasajeros se llaman igual',`${dobles.join(', ')}. Agregale algo al nombre de uno, por ejemplo «hijo»: si no, no se puede saber de quién es cada papel.`,'Está bien así','datos');
for(const o of v.otros||[])if(!miraAAlguien(v,o))poner('otro:'+o.nombre,true,`${o.nombre} no viaja y ya no puede entrar`,`Miraba el viaje de alguien que no está más en la lista. ${fs.length?'Poné qué familia mira ahora, o sacá su nombre de la lista.':'Si tiene que ver el de los que quedan, tocá el botón. Si no, sacá su nombre en «Datos del viaje».'}`,'',fs.length?'familias':'vetodo:'+o.nombre,fs.length?'Ver la lista':'Que vea todo');
if(v.nombresDe==='pasaje')poner('comparar:'+v.pasajeros.join('|'),false,'Compará los nombres con los documentos','La lista de pasajeros salió del pasaje, así que un error ahí no se nota.','Ya los comparé','datos');
const esDe=duenosDe(v),sigue=(x)=>(x.hasta_fecha>x.fecha?x.hasta_fecha:x.fecha+'z'),aLaVez=(l,a,x)=>[a,...l.filter((b)=>b!==a&&b.datos.momentos.some((y)=>x.fecha<sigue(y)&&y.fecha<sigue(x)))];
for(const de of[null,...fs]){
const son=de||v.pasajeros,n=son.length,dif=new Map(),juntos=new Set(son.map((p)=>leidos(v,'vuelo').filter((a)=>esDe(a,p)).flatMap((a)=>a.datos.momentos.map((x)=>x.fecha)).sort().join())).size===1;
for(const c of['hotel','traslado','barco','bus','seguro','cotizacion']){
const l=(c==='cotizacion'?cotizacionesDe(v):leidos(v,c)).filter((a)=>!fs.length||String(Q.de(a)?.length?Q.de(a):null)===String(de));if(l.length>1&&!(juntos&&!['seguro','cotizacion'].includes(c)))continue;
for(const g of l.length>1?l.flatMap((a)=>a.datos.momentos.map((x)=>aLaVez(l,a,x))):l.map((a)=>[a])){
const x=g.every((b)=>b.datos.cantidad)?g.reduce((s,b)=>s+b.datos.cantidad,0):0;
if(!x||x===n||(l.length>1&&x>n)||(x<n&&x>=n-(v.infantes||0))||(['seguro','barco','bus'].includes(c)&&g.every((b)=>b.datos.nombres.length===b.datos.cantidad)))continue;
dif.set(x,(dif.get(x)||new Set()).add(g[0]));
}
}
for(const[x,l]of[...dif].map(([k,s])=>[k,[...s]]))poner(`cantidad:${l.map((a)=>a.id).join(',')}:${x}:${n}`,true,'No coincide la cantidad de pasajeros',`${l.length>1?'Los archivos':'El archivo'} de ${[...new Set(l.map((a)=>(leidos(v,a.datos.clase).length>1&&a.datos.empresa)||nombreDe(a)))].join(', ')} ${l.length>1?'son':'es'} para ${x} y ${de?`en la familia de ${de[0]} son`:'viajan'} ${n}.`,'Está bien así','archivo:'+l[0].id);
}
}
if(v.desde&&v.hasta)for(const a of leidos(v)){
if(['factura','seguro','cotizacion','documento'].includes(a.datos.clase))continue;
const dia=['excursion','entrada'].includes(a.datos.clase)?0:1,f=momentos({archivos:[a]},a.datos.clase),fuera=f.find((x)=>!esPlazo(v,x)&&(x.fecha<masDias(v.desde,-dia)||fin(x)>masDias(v.hasta,dia)));
if(fuera)poner(`fecha:${a.id}:${fuera.fecha}:${v.desde}:${v.hasta}`,true,'Las fechas no son las del viaje',`El archivo de ${nombreDe(a)} es del ${rango(fuera.fecha,fin(fuera))} y el viaje es del ${rango(v.desde,v.hasta)}.`,'Está bien así','archivo:'+a.id);
}
for(const a of leidos(v,...SERVICIOS,'entrada','seguro'))if(!a.datos.momentos.some((x)=>x.fecha))poner('sinfecha:'+a.id,!['excursion','entrada'].includes(a.datos.clase),'Falta la fecha',`El archivo de ${nombreDe(a)}${a.datos.empresa?' de '+a.datos.empresa:''} no tiene fecha: el pasajero no lo ve en su viaje y no se puede controlar.`,'Está bien así','archivo:'+a.id);
for(const{clase,viejo,nuevo,a,b,cubre}of repetidos(v)){
const cu=(x)=>`el ${diaLargo(x.fecha)}${x.hora?' a las '+x.hora:''}`,esHotel=clase==='hotel',otroNombre=igualado(viejo.datos.empresa)!==igualado(nuevo.datos.empresa);
poner(`dos${esHotel?'hoteles':clase+'s'}:${viejo.id}:${nuevo.id}:${a.fecha}${a.hora}:${b.fecha}${b.hora}`,true,esHotel?(otroNombre?'Hay dos hoteles para las mismas noches':'Hay dos vouchers para las mismas noches'):`Hay dos ${clase}s para el mismo tramo`,
(esHotel?`${[viejo,nuevo].map((x,i)=>`${x.datos.empresa||'Uno'}, del ${rango([a,b][i].fecha,[a,b][i].hasta_fecha)}`).join(', y ')}. `:`A ${b.hasta}: uno para ${cu(a)} y el último que se subió para ${cu(b)}. `)+(cubre?'El pasajero ve los dos.':'El pasajero ve los dos. El último no trae todo lo que trae el otro: si es un cambio, corregí o quitá el viejo.'),
esHotel?'Son dos habitaciones':'Son dos de verdad',cubre?`usar:${nuevo.id}:${viejo.id}`:'ir:'+viejo.id);
}
m.push(...porFamilia(fs,fs.length?fs.map((f)=>delItinerario(soloDe(v,f,Q),bok,v,hoy,conOperaciones)):[delItinerario(v,bok,v,hoy,conOperaciones)],(x)=>x.k+x.d,(x,f)=>({...x,k:`${x.k}@${f.join('|')}`,d:f.some((p)=>x.d.startsWith(p))?x.d:`Para ${enLista(f)}. ${x.d}`})));
const pide=esperados(v),aciegas=!pide.length,[ficha,enBok]=enElBok(v,bok);
for(const c of new Set(enBok.map(([x])=>x)))if((!['vuelo','hotel','traslado','seguro'].includes(c)||(!aciegas&&c!=='seguro'&&!pide.some((x)=>x.clase===c)))&&!hay(...(MISMA_CLASE[c]||[c])))poner('bok:'+c,false,'En el BOK hay algo que acá falta',`Está cargado: ${CLASES[c].toLowerCase()}. Sale del reporte del ${diaCorto(bok.fecha)}.`,'No lleva comprobante');
if(ficha&&ficha.facturas>0&&!hay('factura'))poner('bok:factura',false,'Falta subir la factura',`En el BOK ${ficha.facturas>1?`hay ${ficha.facturas} comprobantes`:'hay un comprobante'} para esta ficha.`,'Ya se la mandé');
for(const x of v.vendido)poner('vendido:'+x,false,'Falta mandar: '+x,'Lo anotaste como vendido.','Ya está en la carpeta');
const falta=(k,c)=>m.filter((x)=>x.k.startsWith(k)&&!v.descartes.includes(x.k)).map((x)=>v.archivos.find((a)=>a.id===x.k.split(':')[1])).filter((a)=>a?.datos&&c.includes(a.datos.clase));
const tapa=[[falta('fecha:',['vuelo','barco','bus','hotel']),/^(noches|hotel-pasa|hotel-antes|traslado-ida|traslado-vuelta|seguro-fechas|sinvuelta):/],[falta('dospasajes:',['vuelo','barco','bus']),/^(reemitido|hora|seguro-fechas):/]];
const vanes=falta('dostraslados:',['traslado']).map((a)=>`hora:${a.id}:`);
return m.filter((x)=>!vanes.some((k)=>x.k.startsWith(k))&&!tapa.some(([l,re])=>re.test(x.k)&&l.some((a)=>!x.k.includes('@')||Q.ve(a,x.k.split('@').at(-1).split('|')))));
}
const RECORDAR=5;
const SIGNO={UYU:'$',ARS:'$',CLP:'$',COP:'$',MXN:'$',BRL:'R$',PEN:'S/',PYG:'Gs.',EUR:'€'};
const TOPE_SALDO=(moneda)=>(['ARS','CLP','COP','PYG'].includes(moneda)?1e10:1e7);
const plata=(n,moneda)=>{const[e,d]=n.toFixed(2).split('.');return`${SIGNO[moneda]||moneda} ${e.replace(/\B(?=(\d{3})+$)/g,'.')}${d==='00'?'':','+d}`;};
const ANTES=new RegExp(`^\\s*(${SIGLA}|U\\$[SD]|US\\$|R\\$|S\\/|Gs\\.?|₲|€|£|\\$U?)`,'i');
const recienPuesto=(s)=>!!s.cuando&&s.vence<=masDias(s.cuando.slice(0,10),RECORDAR);
function leerImporte(x){
const m=/^(\d{1,3}([.,])\d{3}(?:\2\d{3})*|\d+)(?:([.,])(\d{1,2}))?$/.exec(String(x??'').replace(ANTES,'').replace(/\s/g,''));
return!m||(m[2]&&m[2]===m[3])?0:Number(m[1].replace(/[.,]/g,'')+'.'+(m[4]||0));
}
function monedaEscrita(x,usan){
const s=(ANTES.exec(String(x??''))?.[1]||'').toUpperCase();if(!s)return'';if(/^U\$[SD]$|^US\$$/.test(s))return'USD';if(s==='$U')return'UYU';
return{'₲':'PYG',GS:'PYG','£':'GBP'}[s]||(/^[A-Z]{3}$/.test(s)?s:[...usan,...Object.keys(SIGNO)].find((k)=>(SIGNO[k]||'').toUpperCase()===s)||'');
}
const vencePorDefecto=(desde,dias,hoy)=>{const f=desde&&dias?masDias(desde,-dias):'';return f>=hoy?f:'';};
const contarSaldo=(s)=>`${plata(s.importe,s.moneda)}, ${s.vence?'vence el '+rango(s.vence):'sin vencimiento'}`;
const finDe=(v)=>v.hasta||(v.desde?masDias(v.desde,20):'');
const susSaldos=(v,nombres,hoy)=>((finDe(v)||hoy)<hoy?[]:v.saldos.filter((s)=>nombres.includes(s.para)&&!(v.desde&&v.desde<hoy&&s.vence&&s.vence<hoy)));
const saldosParaVer=(v,nombres,hoy)=>(susSaldos(v,nombres,hoy).sort((a,b)=>(a.vence||'9').localeCompare(b.vence||'9'))
.map((s)=>({monto:plata(s.importe,s.moneda),vence:s.vence>=hoy?diaLargo(s.vence)+(s.vence>masDias(hoy,300)?' de '+s.vence.slice(0,4):''):'',paso:!!s.vence&&s.vence<hoy})));
const llaveDeSaldo=(s)=>[s.vence,s.moneda,s.importe,s.id].join(':');
function marcasDeSaldo(v,bok,hoy,poner){
const l=(v.saldos||[]).filter((s)=>s.moneda==='USD'),b=l.length&&l.every((s)=>bok?.fecha>=s.cuando.slice(0,10))&&bok.fichas[v.ficha]?.saldo,suma=l.reduce((t,s)=>t+s.importe,0),k0=`saldo-bok:${suma}:0`,nada=b&&b.every((x)=>x<=5);
if(nada&&l.length===v.saldos.length&&bok.fichas[v.ficha].facturas){poner(k0,false,'En el BOK ya no debe nada',`Acá ${l.length>1?'suman':'dice'} ${plata(suma,'USD')}. Si pagó, marcalo y el pasajero deja de verlo. Es del reporte del ${diaCorto(bok.fecha)}.`,'Todavía no pagó',(l.length>1?'saldo:':'pagado:')+l[0].id);if(!v.descartes.includes(k0))return;}
for(const s of v.saldos||[]){
const k=llaveDeSaldo(s),monto=plata(s.importe,s.moneda)+(v.saldos.length>1&&s.para?' de '+s.para:'');
if(!s.para)poner('saldo-quien:'+k,true,'El saldo no lo ve nadie',`${monto}. Quien lo veía ya no está en la lista: elegí quién lo ve.`,'','saldo:'+s.id);
if(!s.vence)poner('saldo-sinfecha:'+k,true,'Falta el vencimiento del saldo',`${monto}. Cambió la salida, y con la fecha nueva el vencimiento de siempre ya pasó. Poné hasta cuándo tiene para pagar.`,'','saldo:'+s.id);
else if(hoy&&s.vence<hoy)poner('saldo-vencio:'+k,true,'Pasó el vencimiento del saldo',`${monto}, vencía el ${diaLargo(s.vence)}. Al pasajero no le dice que venció, por si ya pagó.`,'Todavía no pagó','pagado:'+s.id);
else if(hoy&&s.vence<=masDias(hoy,RECORDAR))poner('saldo-cerca:'+k,false,'El saldo está por vencer',`${monto}, vence el ${diaLargo(s.vence)}. Recordáselo.`,'Ya se lo recordé','saldo:'+s.id);
if(s.vence>=hoy&&v.desde&&s.vence>v.desde)poner(`saldo-tarde:${k}:${v.desde}`,false,'El saldo vence después de que viajan',`Vence el ${rango(s.vence)} y salen el ${rango(v.desde)}.`,'Está bien así','saldo:'+s.id);
}
if(b&&!nada&&!b.some((x)=>Math.abs(x-suma)<=5))poner(`saldo-bok:${suma}:${b.join('/')}`,false,'El saldo no es el del BOK',`Acá ${l.length>1?'suman':'dice'} ${plata(suma,'USD')}. En el BOK, ${Math.abs(b[0]-b[1])<=5?'el pendiente es '+plata(b[0],'USD'):`el estimado menos lo facturado da ${plata(b[0],'USD')}, y lo cargado menos lo facturado, ${plata(b[1],'USD')}`}. Puede ser un recibo sin asignar o un estimado viejo. Es del reporte del ${diaCorto(bok.fecha)}.`,'El de acá está bien','saldo:'+l[0].id);
}
const tocaAvisar=(s,hoy)=>{if(!s?.vence||s.vence>masDias(hoy,RECORDAR)||(s.vence>=hoy&&recienPuesto(s)))return'';const k=`${s.vence<hoy?'vencio':'cerca'}:${s.vence}`;return s.aviso===k?'':k;};
function avisoDeSaldo(v,s,hoy){
const k=tocaAvisar(s,hoy);if(!k||v.descartes.includes(`saldo-${k.split(':')[0]}:${llaveDeSaldo(s)}`))return null;const paso=s.vence<hoy;
return{k,texto:`${paso?'Pasó el vencimiento del saldo':'Está por vencer el saldo'}${v.saldos.length>1&&s.para?' de '+s.para:''}: ${plata(s.importe,s.moneda)}, ${paso?'vencía':'vence'} el ${diaLargo(s.vence)}. ${paso?'Si ya pagó, marcalo en la carpeta':'Recordáselo al pasajero'}.`};
}
function revisar(v,bok,hoy,contacto=true,conOperaciones=true){
const todas=marcas(v,bok,hoy,contacto,conOperaciones),orden=(x)=>(x.k.startsWith('pedido:')?2:x.grave?1:0);
return{
activas:todas.filter((x)=>!v.descartes.includes(x.k)).sort((a,b)=>orden(b)-orden(a)),descartadas:todas.filter((x)=>v.descartes.includes(x.k)),
pide:esperadosDe(sinEllos(v)).map((x)=>({...x,descartado:!x.esta&&v.descartes.includes(x.k)})),
};
}
const cuandoEs=(d)=>{const f=d.momentos.filter((m)=>m.fecha).flatMap((m)=>[m.fecha,fin(m)]).sort();if(!f.length||d.clase==='factura')return'';const r=rango(f[0],f.at(-1));return f.at(-1)>masDias(f[0],300)?r:r.replace(/ de \d{4}/g,'');};
const enElPapel=(a)=>(a.impresos?[...a.impresos,...a.datos.nombres.filter((n)=>!a.impresos.some((p)=>mismoNombre(p,n)||casiIgual(n,[p])))]:a.datos.nombres);
const elUnico=(l,n)=>{const x=cuales(l,n);return x.length===1?x[0]:'';};
function aNombreDe(v,a){const l=personas(v);return(a.datos?.clase==='factura'&&!a.para&&l.length>1&&a.datos.nombres.length===1&&elUnico(l.map((p)=>p.nombre).filter((p)=>mismoNombre(p,a.datos.nombres[0])),a.datos.nombres[0]))||'';}
const deQuien=(v,d)=>(v.pasajeros.length>1&&d.nombres.length===1&&d.cantidad<=1&&['vuelo','bus','barco','seguro','entrada'].includes(d.clase)?elUnico(v.pasajeros.filter((p)=>mismoNombre(p,d.nombres[0])),d.nombres[0])||nombreLindo(d.nombres[0]):'');
const nombreParaBajar=(v,a,Q=quienVe(v))=>[CLASES[a.datos.clase],a.datos.empresa,deQuien(v,a.datos)||(Q.familias.length&&Q.de(a)?.length&&enLista(Q.de(a))),cuandoEs(a.datos)].filter(Boolean).join(', ').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').slice(0,110).toWellFormed().trim();
const comoEra=(d)=>({clase:d.clase,empresa:d.empresa,destino:d.destino,confirmacion:d.confirmacion,momentos:d.momentos.map((m)=>({fecha:m.fecha,hora:m.hora,desde:m.desde,hasta:m.hasta,hasta_fecha:m.hasta_fecha,sale:deDonde(m)}))});
const deDonde=(m)=>m.sale??(/\bsale (?:del?|desde) (?:la |el )?(?:aeropuerto (?:internacional )?(?:de )?)?([^,.;(]{3,40})/i.exec(m.detalle||'')?.[1]||'').trim();
function queCambia(antes,ahora){
const f=(d)=>d.momentos.filter((m)=>m.fecha),cuando=(m)=>`el ${diaLargo(m.fecha)}${m.hora?' a las '+m.hora:''}`,propio=(m)=>{const[t]=enDos(m.detalle);return t&&t.length<60&&!esSensible(t)&&`«${t}»`;};
const que=(d,m)=>(['vuelo','bus','barco'].includes(d.clase)?`el ${d.clase}${m.hasta?' a '+m.hasta:''}`:{hotel:'la entrada al hotel',traslado:'el traslado',seguro:'el seguro',auto:'el auto',excursion:propio(m)||'la excursión',entrada:propio(m)||'la entrada o el tren'}[d.clase]||'algo de tu viaje');
if(!antes||!ahora||antes.clase!==ahora.clase)return[];
if(ahora.clase==='hotel'&&ahora.empresa&&antes.empresa&&!mismoHotel(antes.empresa,ahora.empresa,ahora.destino)){const d=f(ahora).flatMap((m)=>[m.fecha,fin(m)]).sort();return[{que:'el hotel',ahora:`${ahora.empresa}${d.length?`, ${d[0]===d.at(-1)?'el':'del'} ${rango(d[0],d.at(-1)).replace(/ de \d{4}/g,'')}`:''}`,antes:antes.empresa}];}
const porDia=(d)=>f(d).sort((x,y)=>(x.fecha+x.hora).localeCompare(y.fecha+y.hora)),libres=porDia(antes),par=new Map(),igual=(m,x,...k)=>k.every((c)=>igualado(m[c])===igualado(x[c]));
for(const es of[(m,x)=>igual(m,x,'hasta','fecha','hora'),(m,x)=>!!m.hasta&&igual(m,x,'desde','hasta'),(m,x)=>!!m.hasta&&igual(m,x,'hasta'),()=>true])
for(const m of porDia(ahora)){const i=par.has(m)?-1:libres.findIndex((x)=>es(m,x));if(i>=0)par.set(m,libres.splice(i,1)[0]);}
const l=f(ahora).flatMap((m)=>{const x=par.get(m);return!x||(x.fecha===m.fecha&&x.hora===m.hora)?[]:[{que:que(ahora,m),ahora:cuando(m),antes:cuando(x)}];});
if(ahora.clase==='vuelo')for(const[m,x]of par)if(deDonde(m)&&deDonde(x)&&igual(m,x,'desde')&&!mismoLugar(deDonde(m),deDonde(x)))l.push({que:`de dónde sale el vuelo${m.hasta?' a '+m.hasta:''}`,ahora:deDonde(m),antes:deDonde(x)});
if(ahora.clase==='hotel')f(ahora).forEach((m)=>{const x=par.get(m);if(x?.hasta_fecha&&m.hasta_fecha&&x.hasta_fecha!==m.hasta_fecha)l.push({que:'la salida del hotel',ahora:'el '+diaLargo(m.hasta_fecha),antes:'el '+diaLargo(x.hasta_fecha)});});
const[p,q]=[antes,ahora].map((d)=>igualado(d.confirmacion).replaceAll(' ',''));if(!l.length&&p&&q&&p!==q&&!PAPELES.includes(ahora.clase))l.push({que:`el número de reserva (${CLASES[ahora.clase].toLowerCase()})`,ahora:ahora.confirmacion,antes:antes.confirmacion});
return l;
}
function porDecir(v,s){
const grupo=s.para?losDe(v,s.para):v.pasajeros,l=[];if(s.para&&!personas(v).some((p)=>p.nombre===s.para))return l;
for(const{a:id,era}of s.cambios||[]){
const a=v.archivos.find((x)=>x.id===id);if(!a?.datos||a.retenido)continue;const de=paraAlgunos(v,a,grupo);
for(const x of queCambia(era,a.datos)){
const y=l.find((z)=>z.que===x.que&&z.ahora===x.ahora&&z.antes===x.antes);if(!y){l.push({...x,son:de?.son||[],n:de?.n||0});continue;}
if(!y.son.length||!de){y.son=[];continue;}y.n=de.son.some((p)=>y.son.includes(p))?Math.max(y.n,de.n):y.n+de.n;y.son=[...new Set([...y.son,...de.son])];if(y.n>=grupo.length-(v.infantes||0))y.son=[];
}
}
return l;
}
function avisoSugerido(v,s){
const l=porDecir(v,s).map((x)=>`Cambió ${x.que}${x.son.length?' de '+enCorto(v,x.son,x.n):''}. Ahora es ${x.ahora}. Antes era ${x.antes}.`);if(!l.length)return'';
let t='';for(const[i,x]of l.entries()){if(t.length+x.length>500){t+=` Y ${l.length-i>1?`hay ${l.length-i} cambios más`:'hay un cambio más'}: miralo${l.length-i>1?'s':''} en tu carpeta.`;break;}t+=(t&&' ')+x;}
return t+(s.cambios.every((c)=>v.archivos.find((x)=>x.id===c.a)?.compartir)?' El comprobante nuevo ya está en tu carpeta.':'');
}
function seguirCambios(v){
const l=[];
for(const s of v.sugeridos){
s.cambios=(s.cambios||[]).filter((c)=>{const a=v.archivos.find((x)=>x.id===c.a);return a?.datos&&(a.retenido||queCambia(c.era,a.datos).length>0);});if(!s.cambios.length)continue;if(s.para)[s.para]=losDe(v,s.para);
const ya=l.find((x)=>x.para===s.para);if(!ya)l.push(s);else{ya.cambios.push(...s.cambios);if(s.cuando>ya.cuando)ya.cuando=s.cuando;}
}
v.sugeridos=l;
}
const seCompartiria=(a)=>!PAPELES.includes(a.datos.clase)&&a.datos.clase!=='otro';
const enDos=(t='')=>{for(const m of t.matchAll(/\.\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/g)){const a=t.slice(0,m.index);if(a.length>3&&!/(^|[\s,(])(av|avda|dra?|sra?|srta|prof|sta?|sto|san|hnos|cía|cia|nro|pza|tel|incl|aprox|mr|mrs|ms|mt|ft|[a-z])$/i.test(a))return[a,t.slice(m.index+m[0].length)];}return[t,''];};
const enFrase=(l)=>l.filter(Boolean).map((x)=>String(x).replace(/\.+$/,'')).join('. ')+(l.some(Boolean)?'.':'');
const puedeBajar=(v,a,quienes,Q=quienVe(v))=>!!(a.compartir&&a.datos&&!a.retenido&&a.datos.clase!=='documento'&&Q.ve(a,quienes));
function enOrden(l){
const v=l.filter((x)=>(x.enVuelo||x.enTren)&&x.h),tr=l.filter((x)=>x.esTraslado&&x.h).map((x)=>x.h).sort(),mas=(h,n)=>String(Math.max(0,Math.min(23,Number(h.slice(0,2))+n))).padStart(2,'0')+h.slice(2);
let llegan=v.filter((x)=>!x.otroDia).map((x)=>x.llega||x.h).sort().at(-1)||(v.length?'':tr.at(-1))||'',salen=v.map((x)=>x.h).sort()[0]||tr[0]||'';
const alAvion=l.filter((x)=>x.esTraslado&&x.alAeropuerto&&x.h).map((x)=>x.h).sort();
if(v.length){llegan=(llegan&&tr.filter((h)=>h>=llegan&&h<=mas(llegan,3)).at(-1))||llegan;salen=[...tr.filter((h)=>h<salen&&h>=mas(salen,-5)),...alAvion.filter((h)=>h<salen&&h>=mas(salen,-9))].sort()[0]||salen;}
const sinHora=(x)=>(x.alAeropuerto?(salen||'98')+'b':(llegan||l.find((y)=>y.t==='Salida del hotel')?.h||'00')+'n');
const va=(x)=>(x.primero&&!x.h?'00':x.t==='Salida del hotel'?(x.h&&salen&&salen<x.h?salen:x.h||'00')+'a':x.t==='Entrada al hotel'?(x.h&&llegan>x.h?llegan:x.h||'99')+'z':x.esTraslado&&!x.h?sinHora(x):(x.h||'99')+'m');
const sigue=(x,y)=>!!x.hacia&&igualado(x.hacia)===igualado(y.desde)&&igualado(y.hacia)!==igualado(x.desde);
return l.sort((x,y)=>(sigue(x,y)?-1:sigue(y,x)?1:va(x).localeCompare(va(y))));
}
function paraElPasajero(v,quienes=v.pasajeros.slice(0,1)){
const dias={},seguros=[],Q=quienVe(v),cot=cotizacionPara(v,quienes,Q),baja=(a)=>puedeBajar(v,a,quienes,Q);
const grupo=Q.familias.length?Q.familias.filter((f)=>f.some((p)=>quienes.includes(p))).flat():v.pasajeros,w=conSusFechas(v,grupo,Q),mira=v.pasajeros.filter((p)=>quienes.includes(p)),deEllos=(l)=>{const q=l?mira.filter((p)=>l.includes(p)):[];return mira.length>1&&q.length>0&&q.length<mira.length?'Para '+enLista(q):'';};
const lista=[...new Set([...v.pasajeros,...quienes])],ya=new Map(),quien=(n)=>{if(!ya.has(n))ya.set(n,cuales(lista,n));return ya.get(n);},loNombra=(x)=>x.van.some((n)=>quien(n).some((q)=>quienes.includes(q)));
const suyos=(l)=>{const c=l.filter(loNombra);return c.length?c:l;},reservas=(l)=>{const s=suyos(l);return s.length>3?[]:s.map((x)=>x.id);};
const muchas=(e)=>leidos(v,'hotel').filter((a)=>igualado(a.datos.empresa)===igualado(e)).length>3;
const poner=(f,h,t,s,a,conf='',empresa='',mas={})=>{
const clase=a.datos?.clase,van=(a.de||a).datos.nombres,enVuelo=['vuelo','bus','barco'].includes(clase),l=dias[f]??=[],de=Q.de(a.de||a),es=paraAlgunos(v,a.de||a,grupo.length?grupo:v.pasajeros);
const tr=clase==='traslado',x=l.find((y)=>igualado(y.t)===igualado(t)&&(enVuelo?y.h===h:(y.h===h||!y.h||!h||(conf&&!tr&&y.confs.some((c)=>c.id===conf)))&&igualado(y.empresa)===igualado(empresa)&&(!conf||tr||!y.confs.length||y.confs.some((c)=>c.id===conf)||(clase==='hotel'&&muchas(empresa)))));
const mio=van.some((n)=>quien(n).some((q)=>quienes.includes(q)));
if(!x){l.push({mio,h:h||'',t,s,de:a.id,empresa,enVuelo,clase,confs:conf?[{id:conf,van:[...van]}]:[],as:baja(a)?[{id:a.id,van}]:[],van:[...van],todos:!van.length,grupo:de,unos:es,...mas});return;}
x.unos=x.unos&&es?{son:[...new Set([...x.unos.son,...es.son])],n:es.son.some((p)=>x.unos.son.includes(p))?Math.max(x.unos.n,es.n):x.unos.n+es.n}:null;
x.van.push(...van);x.todos||=!van.length;x.grupo=x.grupo&&de?[...x.grupo,...de]:null;for(const k in mas)x[k]||=mas[k];
if(a.id&&x.de===a.id&&!enVuelo)x.s=[...new Set([...x.s,...s])];
else if(mio&&!x.mio?!enVuelo:mio===x.mio&&enFrase(s).length>enFrase(x.s).length)x.s=s;
x.mio||=mio;x.h||=h;const c=x.confs.find((y)=>y.id===conf);if(c)c.van.push(...van);else if(conf)x.confs.push({id:conf,van:[...van]});if(baja(a)&&!x.as.some((y)=>y.id===a.id))x.as.push({id:a.id,van});
};
const deOtro=(x)=>{
const van=v.pasajeros.filter((p)=>x.van.some((n)=>quien(n).includes(p)));if(mira.length>1)return deEllos(x.enVuelo&&!x.todos?van:x.grupo);if(x.todos||!van.length||loNombra(x))return'';
if(x.enVuelo)return`Viaja${van.length>1?'n':''} ${enCorto(v,van)}`;if(!x.unos||x.unos.n>=grupo.length-(v.infantes||0))return'';
return x.unos.n>x.unos.son.length?`A nombre de ${enCorto(v,x.unos.son)}, para ${x.unos.n}`:'Es de '+enCorto(v,x.unos.son);
};
const ajeno=(a)=>{const x=mira.length>1?null:paraAlgunos(v,a,grupo.length?grupo:v.pasajeros);return!x||x.son.some((p)=>quienes.includes(p))?'':(x.n>x.son.length?'A nombre de ':'De ')+enCorto(v,x.son);};
const viaja=momentos(v,'vuelo','barco','bus').filter(({archivo:a})=>!a.retenido&&Q.ve(a,quienes)&&(!a.datos.nombres.length||a.datos.nombres.some((n)=>quien(n).some((q)=>quienes.includes(q))))),ida=viaja.filter((_,i,l)=>deCorrido(l.slice(0,i+1))).at(-1);
const alLlegar=(m)=>(ida?.hasta_hora&&ida.hasta_hora<'09:00'&&m.fecha===masDias(fin(ida),-1)&&m.hasta_fecha>fin(ida)?{...m,fecha:fin(ida),hora:ida.hasta_hora}:m);
const espera=(m)=>viaja.map((x)=>(x.hasta_hora&&m.hora&&mismoLugar(x.hasta,m.desde)&&!mismoLugar(x.desde,m.hasta)?enHoras(m.fecha,m.hora)-enHoras(fin(x),x.hasta_hora):0)).find((n)=>n>0&&n<14)||0;
const laEscala=(m)=>{const min=Math.round(espera(m)*60),h=Math.floor(min/60);return min?'Escala de '+(h?`${h} h${min%60?' '+String(min%60).padStart(2,'0'):''}`:min+' minutos'):'';};
for(const a of leidos(v)){
const d=a.datos,conf=d.confirmacion,sinArchivo={compartir:false,de:a};
if(a.retenido||PAPELES.includes(d.clase)||(d.clase==='otro'&&!a.compartir)||!Q.ve(a,quienes))continue;
if(d.clase==='seguro'){
if(!loCubre(v,a,quienes))continue;
const detalle=d.momentos.map((m)=>m.detalle).filter(Boolean).join('. '),x=seguros.find((y)=>igualado(y.empresa)===igualado(d.empresa));
if(!x)seguros.push({empresa:d.empresa,numeros:conf?[{id:conf,van:d.nombres}]:[],detalle,as:baja(a)?[{id:a.id,van:d.nombres}]:[]});
else{if(conf&&!x.numeros.some((y)=>y.id===conf))x.numeros.push({id:conf,van:d.nombres});if(detalle.length>x.detalle.length)x.detalle=detalle;if(baja(a))x.as.push({id:a.id,van:d.nombres});}
continue;
}
for(const m of d.momentos){
if(!m.fecha||esPlazo(v,{...m,archivo:a}))continue;
const llega=m.hasta_hora&&'Llega '+m.hasta_hora+(fin(m)!==m.fecha?' del '+diaLargo(fin(m)):'');
const crucero=d.clase==='barco'&&d.momentos.length===1&&fin(m)>masDias(m.fecha,1);if(crucero)poner(fin(m),m.hasta_hora,'Llegada del crucero',[d.empresa,m.hasta&&'A '+m.hasta],sinArchivo,'',d.empresa);
if(['vuelo','bus','barco'].includes(d.clase))poner(m.fecha,m.hora,crucero?'Embarque del crucero':CLASES[d.clase]+(m.hasta?' a '+m.hasta:''),[laEscala(m),[m.desde&&'Sale de '+m.desde,d.empresa,m.detalle].filter(Boolean).join(', '),llega],a,conf,'',{desde:m.desde,hacia:m.hasta,llega:fin(m)===m.fecha?m.hasta_hora:'',otroDia:fin(m)>m.fecha,donde:espera(m)?'':{vuelo:'en el aeropuerto',bus:'en la terminal',barco:'en el puerto'}[d.clase],sale:crucero?fin(m):''});
else if(d.clase==='hotel'){const e=alLlegar(m);poner(e.fecha,e.hora,'Entrada al hotel',[d.empresa,m.detalle,m.desde,e!==m&&`La noche del ${diaLargo(m.fecha)} ya está reservada`],a,conf,d.empresa,{mapa:m.desde&&d.empresa+', '+m.desde,sale:m.hasta_fecha});if(m.hasta_fecha)poner(m.hasta_fecha,m.hasta_hora,'Salida del hotel',[d.empresa],sinArchivo,'',d.empresa);}
else if(d.clase==='auto'){poner(m.fecha,m.hora,'Retiro del auto',[d.empresa,m.desde,m.detalle],a,conf,d.empresa);if(m.hasta_fecha)poner(m.hasta_fecha,m.hasta_hora,'Devolución del auto',[d.empresa,m.hasta],sinArchivo,'',d.empresa);}
else if(d.clase==='traslado')poner(m.fecha,m.hora,'Traslado'+(m.hasta?' a '+m.hasta:''),[m.desde&&'Desde '+m.desde,d.empresa,m.detalle],a,conf,d.empresa,{esTraslado:true,alAeropuerto:!!puerta(m.hasta)});
else{
const[t,mas]=enDos(m.detalle),largo=fin(m)>masDias(m.fecha,1);if(largo&&t&&d.clase==='excursion')poner(fin(m),m.hasta_hora,'Último día: '+t,[d.empresa,m.hasta&&'En '+m.hasta],sinArchivo,'',d.empresa,{primero:true});
poner(m.fecha,m.hora,t||CLASES[d.clase],[d.empresa,m.hasta&&m.desde?`De ${m.desde} a ${m.hasta}`:m.desde||m.hasta,d.clase==='entrada'&&m.hasta&&llega,largo&&'Hasta el '+diaLargo(fin(m)),mas],a,conf,d.empresa,d.clase==='entrada'&&m.desde&&m.hasta?{enTren:true,llega:fin(m)===m.fecha?m.hasta_hora:'',otroDia:fin(m)>m.fecha}:{});
}
}
}
return{
destino:v.destino,fechas:(w.desde&&!w.hasta?'Desde el ':'')+rango(w.desde,w.hasta),desde:w.desde,hasta:w.hasta,fin:finDe(w),nombres:grupo.map((p)=>p.split(' ')[0]),
dias:Object.keys(dias).sort().map((f)=>({fecha:f,dia:diaLargo(f),cosas:enOrden(dias[f]).map((x)=>({...(x.t.endsWith('al hotel')||x.t==='Salida del hotel'?{h:'',t:x.t+(x.h?(x.t[0]==='E'?', desde las ':', hasta las ')+x.h:'')}:{h:x.h,t:x.t}),...(x.mapa?{mapa:x.mapa}:{}),...(x.sale&&!deOtro(x)?{sale:x.sale}:{}),...(x.clase?{clase:x.clase}:{}),...(x.donde&&x.h&&x.h<'05:00'?{ojo:`Sale de madrugada: tenés que estar ${x.donde} la noche del ${diaLargo(masDias(f,-1))}.`}:{}),s:enFrase([deOtro(x),...x.s,reservas(x.confs).length&&(x.enVuelo?'Reserva ':'Confirmación ')+reservas(x.confs).join(' y ')]),a:suyos(x.as)[0]?.id||'',cuantos:suyos(x.as).length}))})),
cotizacion:cot?{id:cot.id,opcion:cot.aceptada.opcion,incluye:cot.datos.incluye.map((x)=>({clase:x.clase,t:x.detalle||CLASES[x.clase]}))}:null,
archivos:v.archivos.filter((a)=>a.datos?.clase!=='cotizacion'&&baja(a)).map((a)=>{const q=deQuien(v,a.datos),otro=q?'':ajeno(a);return{id:a.id,clase:a.datos.clase,t:CLASES[a.datos.clase],s:[a.datos.empresa,q||deEllos(Q.de(a))||otro,cuandoEs(a.datos)].filter(Boolean).join('. '),mio:q&&quienes.includes(q)?0:q||otro.startsWith('De ')?2:1};}).sort((x,y)=>x.mio-y.mio),
seguros:seguros.map((x)=>({empresa:x.empresa,numero:reservas(x.numeros).join(', '),detalle:x.detalle,a:suyos(x.as)[0]?.id||'',cuantos:suyos(x.as).length})),
vendedor:{nombre:v.vendedor.nombre,celular:v.vendedor.celular},
};
}
return{CLASES,PAPELES,masDias,diaLargo,diaCorto,rango,partesDe,mismoNombre,casiIgual,cuales,casiSinDudas,quienEsHoy,quienesSon,nombreLindo,TODOS,familias,losDe,enLista,quienVe,cuidarLoDeCadaUno,deLosQueSeFueron,paraAlgunos,enCorto,esPara,miraAAlguien,personas,sugerirFamilias,leidos,DIAS_CERCA,completar,igualado,seParecen,cotizacionesDe,cotizacionPara,esperados,ofertas,tieneImporte,muestraCosto,traeCuenta,esSensible,textoSensible,tienePedido,textoRaro,dudosos,retener,repetidos,esperadosDe,noEntraron,marcas,SIGNO,TOPE_SALDO,plata,leerImporte,monedaEscrita,vencePorDefecto,contarSaldo,finDe,susSaldos,saldosParaVer,tocaAvisar,avisoDeSaldo,revisar,elUnico,aNombreDe,deQuien,nombreParaBajar,comoEra,queCambia,porDecir,avisoSugerido,seguirCambios,seCompartiria,enDos,puedeBajar,paraElPasajero};
})();
const M_lector=(()=>{
const{CLASES,PAPELES,diaCorto,seParecen}=M_controles;
const paraLeer=(x)=>{const t=txt(x,2000).replace(/\b20\d\d-\d\d-\d\d\b/g,(f)=>(fecha(f)?diaCorto(f):f));return t.length<=400?t:t.slice(0,399).toWellFormed().replace(/\s+\S*$/,'')+'…';};
const FECHA=/^\d{4}-\d{2}-\d{2}$/,HORA=/^([01]\d|2[0-3]):[0-5]\d$/;
const txt=(x,n)=>String(x??'').replace(/[\s\u0000-\u001f]+/g,' ').trim().slice(0,n).toWellFormed().replace(/\uFFFD$/,'').trim();
const fecha=(x)=>{const f=txt(x,10);return FECHA.test(f)&&f>='2020'&&f<'2100'&&!Number.isNaN(Date.parse(f))&&new Date(f).toISOString().slice(0,10)===f?f:'';};
const hora=(x)=>{const m=/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(?:hs?\.?|([ap])\.?\s*m\.?)?$/i.exec(txt(x,20));if(!m)return'';const n=m[3]?(Number(m[1])%12)+(/p/i.test(m[3])?12:0):Number(m[1]),h=String(n).padStart(2,'0')+':'+m[2];return HORA.test(h)?h:'';};
function noSonParaElegir(d){const h=(Array.isArray(d.incluye)?d.incluye:[]).filter((x)=>x?.clase==='hotel'),o=Array.isArray(d.opciones)?d.opciones:[];return h.length>1&&o.length>1&&o.every((x)=>h.some((y)=>seParecen(x,y.detalle)));}
const EN_ESPANOL=[['s[ãa]o paulo','San Pablo'],['new york(?: city)?','Nueva York'],['london','Londres'],['milano','Milán'],['rome','Roma'],['venice|venezia','Venecia'],['florence|firenze','Florencia'],['lisbon','Lisboa'],['istanbul','Estambul'],['athens','Atenas'],['mexico city','Ciudad de México'],['panama city','Ciudad de Panamá']].map(([de,a])=>[new RegExp(`\\b(?:${de})\\b`,'gi'),a]);
function limpiar(d={}){
if(d.clase==='documento')d={clase:'documento'};
const lugar=(x)=>{const l=txt(x,80),y=d.clase==='hotel'?l:EN_ESPANOL.reduce((s,[de,a])=>s.replace(de,a),l.normalize('NFC'));return d.clase==='vuelo'?y.replace(/^aeropuerto\s+(internacional\s+)?(de\s+|do\s+)?(?=\S)/i,''):y;};
return{
clase:Object.hasOwn(CLASES,d.clase)?d.clase:'otro',empresa:txt(d.empresa,120),confirmacion:txt(d.confirmacion,60),destino:txt(d.destino,80),
nombres:(Array.isArray(d.nombres)?d.nombres:[]).map((x)=>txt(x,80)).filter((x)=>x&&!/^(grupo|group)\b/i.test(x)).slice(0,120),
cantidad:Math.min(500,Math.max(0,Math.round(Number(d.cantidad)||0))),
momentos:(Array.isArray(d.momentos)?d.momentos:[]).slice(0,40).map((m)=>({fecha:fecha(m?.fecha),hora:hora(m?.hora),hasta_fecha:fecha(m?.hasta_fecha),hasta_hora:hora(m?.hasta_hora),desde:lugar(m?.desde),hasta:lugar(m?.hasta),detalle:paraLeer(m?.detalle)}))
.filter((m)=>Object.values(m).some(Boolean)).map((m)=>(m.fecha&&m.hasta_fecha&&m.hasta_fecha<m.fecha&&!(d.clase==='vuelo'&&Date.parse(m.fecha)-Date.parse(m.hasta_fecha)===864e5)?{...m,hasta_fecha:''}:m)),
muestra_precio:d.muestra_precio!==false,
opciones:noSonParaElegir(d)?[]:(Array.isArray(d.opciones)?d.opciones:[]).map((x)=>txt(x,120)).filter(Boolean).slice(0,12),
incluye:(Array.isArray(d.incluye)?d.incluye:[]).slice(0,40).map((x)=>({clase:Object.hasOwn(CLASES,x?.clase)&&!PAPELES.includes(x.clase)?x.clase:'otro',detalle:txt(x?.detalle,200).replace(/,?\s*en el hotel que elijas/i,''),fecha:fecha(x?.fecha),hasta_fecha:fecha(x?.hasta_fecha)})).filter((x)=>x.detalle||x.clase!=='otro'),
};
}
class ErrorDeLectura extends Error{constructor(m,mas={}){super(m);Object.assign(this,mas);}}
const leer=async()=>{throw new ErrorDeLectura('En la demo sólo se leen los papeles inventados.',{delArchivo:true});};
return{limpiar,ErrorDeLectura,leer};
})();
const M_destinos=(()=>{
const{igualado}=M_controles;
const txt=(x,n)=>String(x??'').replace(/[ \t]+/g,' ').replace(/[\u0000-\u0008\u000b-\u001f]+/g,' ').trim().slice(0,n).toWellFormed().replace(/\uFFFD$/,'');
const renglones=(x,n,largo)=>(Array.isArray(x)?x:[]).map((y)=>txt(y,largo)).filter(Boolean).slice(0,n);
const numero=(x,tope)=>{const n=Number(x);return x!==''&&x!=null&&Number.isFinite(n)&&Math.abs(n)<=tope?n:null;};
function limpiarGuia(g={}){
return{
nombre:txt(g.nombre,60),otros:renglones(g.otros,10,60),llegada:txt(g.llegada,900),clima:txt(g.clima,500),consejos:renglones(g.consejos,12,260),
paseos:(Array.isArray(g.paseos)?g.paseos:[]).map((p)=>({nombre:txt(p?.nombre,80),detalle:txt(p?.detalle,220)})).filter((p)=>p.nombre).slice(0,15),
lat:numero(g.lat,90),lon:numero(g.lon,180),lista:g.lista===true,
};
}
function buscarGuia(guias,destino){
const lugares=String(destino||'').split(/[,;/()]|\s-\s|\s(?:y|e)\s/i).map(igualado).filter(Boolean);
return guias.flatMap((g)=>[g.nombre,...g.otros].map((n)=>({g,n:igualado(n)}))).filter((x)=>x.n&&lugares.some((l)=>l===x.n||(x.n.includes(' ')&&` ${l} `.includes(` ${x.n} `)))).sort((a,b)=>b.n.length-a.n.length)[0]?.g||null;
}
return{limpiarGuia,buscarGuia};
})();
const M_pdf=(()=>{
const HOJAS=100,hayPdf=async()=>true,textoDe=async()=>'';
return{HOJAS,hayPdf,textoDe};
})();
const M_bok=(()=>{
const leerReporte=async()=>{throw new Error('demo');};
return{leerReporte};
})();
const M_atlas=(()=>{
class ErrorDeAtlas extends Error{constructor(m,despues=false){super(m);this.despues=despues;}}
const enEstaPC=()=>null,enElServidor=()=>null,sinAtlas=async()=>{throw new ErrorDeAtlas('no está conectado.');};
return{ErrorDeAtlas,enEstaPC,enElServidor,sinAtlas};
})();
const M_clima=(()=>{
const pronostico=async()=>[];
return{pronostico};
})();
const M_configuracion=(()=>{
const DIAS_COPIA=35,faltaPrivacidad=()=>[],configurar=()=>{throw new Error();};
return{DIAS_COPIA,faltaPrivacidad,configurar};
})();
const M_almacen=(()=>{
const fs=NODO.fs;
const path=NODO.path;
class Choque extends Error{constructor(que){super('choque de '+que);this.que=que;}}
class SinAlmacen extends Error{}
const pelado=(t)=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const ID=/^[\w-]{12}$/,copia=(x)=>(x==null?x:structuredClone(x)),DE_A=100;
const RESUMEN=2;
const resumir=(v)=>({r:RESUMEN,ficha:v.ficha,de:v.de||'',creo:v.creo||'',creado:v.creado||'',destino:v.destino||'',desde:v.desde||'',hasta:v.hasta||'',pasajeros:v.pasajeros||[],otros:(v.otros||[]).map((o)=>o.nombre),eran:v.eran||[],vendedor:{email:v.vendedor?.email||'',nombre:v.vendedor?.nombre||''},pasan:v.pasan||[],presto:Object.values(v.presto||{}).sort()[0]||'',
cerrada:v.cerrada?.motivo||'',constancia:!!v.constancia,recordado:v.recordado||'',enviado:!!v.enviado,entraron:(v.codigos||[]).filter((k)=>k&&v.visitas?.con?.[k]).length,archivos:v.archivos?.length||0,guardar:!!v.guardar,atlas:!!v.atlas?.pendiente,saldos:(v.saldos||[]).map((s)=>({vence:s.vence,aviso:s.aviso||''})),avisar:!!v.porAvisar?.length});
const resumirBien=(v)=>{try{return resumir(v);}catch(e){console.error('CARPETA con datos incompletos',v.id,e.message);return resumir({ficha:v.ficha,de:v.de,creo:v.creo,creado:v.creado,vendedor:v.vendedor});}};
const BASE=1;
function enDisco(carpeta,ahora=Date.now){
const D={viajes:path.join(carpeta,'viajes'),historial:path.join(carpeta,'historial'),archivos:path.join(carpeta,'archivos'),ajustes:path.join(carpeta,'ajustes')};
for(const d of Object.values(D))fs.mkdirSync(d,{recursive:true});
const leer=(f)=>{let t;try{t=fs.readFileSync(f,'utf8');}catch{return null;}try{return JSON.parse(t);}catch{throw new SinAlmacen(`El archivo ${f} está dañado. Recuperalo del respaldo, o sacalo de ahí, y volvé a abrir.`);}};
const escribir=(f,x)=>{fs.writeFileSync(f+'.tmp',JSON.stringify(x));fs.renameSync(f+'.tmp',f);};
const fv=(id)=>path.join(D.viajes,id+'.json'),fa=(k)=>path.join(D.ajustes,k+'.json'),freg=path.join(carpeta,'registro.jsonl'),contadores=new Map(),V=new Map();
for(const f of fs.readdirSync(D.viajes))if(f.endsWith('.json')){const x=leer(path.join(D.viajes,f));if(x?.datos?.id)V.set(x.datos.id,x);}
const anotar=(id,l)=>{if(l.length)fs.appendFileSync(path.join(D.historial,id+'.jsonl'),l.map((x)=>JSON.stringify(x)+'\n').join(''));};
const igual=(v)=>(x)=>x.datos.ficha===v.ficha&&(x.datos.de||'')===(v.de||'');
const camino=(ruta)=>path.join(D.archivos,ruta.replace('/','_'));
const renglones=(f)=>{try{return fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map((l)=>JSON.parse(l));}catch{return[];}};
const vivo=(k)=>{const c=contadores.get(k);return c&&c.hasta>ahora()?c:null;},decir=(c)=>c&&{n:c.n,faltan:Math.ceil((c.hasta-ahora())/1000)};
return{
donde:'disco',
async crear(v,lineas){const ya=[...V.values()].find(igual(v));if(ya)return{id:ya.datos.id,ya:true};const x={version:1,datos:copia(v)};escribir(fv(v.id),x);V.set(v.id,x);anotar(v.id,lineas);return{id:v.id,ya:false};},
async guardar(v,version,lineas){
const x=V.get(v.id);if(!x||x.version!==version)throw new Choque('version');
if([...V.values()].some((y)=>y.datos.id!==v.id&&igual(v)(y)))throw new Choque('ficha');
const n={version:version+1,datos:copia(v)};escribir(fv(v.id),n);V.set(v.id,n);anotar(v.id,lineas);return n.version;
},
async buscar(por,valor,de=''){return copia(por==='id'?V.get(valor)||null:[...V.values()].find((x)=>x.datos[por]===valor&&(por!=='ficha'||(x.datos.de||'')===de))||null);},
async indice(){return[...V.values()].map((x)=>({id:x.datos.id,version:x.version,resumen:(x.resumen??=resumirBien(x.datos))}));},
async varias(ids){return ids.map((id)=>V.get(id)).filter(Boolean);},
async historial(id){let t,cuando='1970-01-01T00:00:00.000Z';try{t=fs.readFileSync(path.join(D.historial,id+'.jsonl'),'utf8');}catch{return[];}return t.split('\n').filter(Boolean).map((l)=>{try{const x=JSON.parse(l);cuando=x.cuando;return x;}catch{return{cuando,quien:'Sistema',que:'Acá había un renglón del historial que se dañó y no se puede leer'};}});},
async registrar(lineas){fs.appendFileSync(freg,lineas.map((x)=>JSON.stringify(x)+'\n').join(''));},
async registro(antes=0,tope=100,{busca='',todo=false}={}){const b=pelado(busca);return renglones(freg).map((x,i)=>({n:i+1,...x})).filter((x)=>(!antes||x.n<antes)&&(b?pelado(x.quien+' '+x.que).includes(b):todo||!x.mira)).slice(-tope).reverse();},
async limpiarRegistro(antes,mira=antes){const l=renglones(freg),quedan=l.filter((x)=>x.cuando>=(x.mira?mira:antes));if(quedan.length<l.length){fs.writeFileSync(freg+'.tmp',quedan.map((x)=>JSON.stringify(x)+'\n').join(''));fs.renameSync(freg+'.tmp',freg);}},
async borrar(id,version,fila=null){
if(!ID.test(id)||V.get(id)?.version!==version)return false;V.delete(id);fs.rmSync(fv(id),{force:true});fs.rmSync(path.join(D.historial,id+'.jsonl'),{force:true});
if(fila){const x=leer(fa('borradas'));escribir(fa('borradas'),{version:(x?.version||0)+1,valor:[...(x?.valor||[]),fila]});}return true;
},
async ajuste(k){return leer(fa(k));},
async ponerAjuste(k,version,valor){if((leer(fa(k))?.version||0)!==version)return false;escribir(fa(k),{version:version+1,valor});return true;},
async contar(k,segundos){let c=vivo(k);if(!c)contadores.set(k,c={n:0,hasta:ahora()+segundos*1000});c.n++;return decir(c);},
async cuenta(k){return decir(vivo(k));},
async olvidar(k){if(k)contadores.delete(k);else for(const[q,c]of contadores)if(c.hasta<=ahora())contadores.delete(q);},
async subir(ruta,bytes){const f=camino(ruta);fs.writeFileSync(f+'.tmp',bytes);fs.renameSync(f+'.tmp',f);},
async bajar(ruta){try{return fs.readFileSync(camino(ruta));}catch{throw Object.assign(new SinAlmacen('Ese archivo no está guardado.'),{noEsta:true});}},
camino,
enlazar(ruta,otro){try{fs.linkSync(otro.camino(ruta),camino(ruta));return true;}catch{return false;}},
async quitar(rutas){for(const r of rutas)fs.rmSync(camino(r),{force:true});},
async archivosDe(id){return ID.test(id)?fs.readdirSync(D.archivos).filter((f)=>f.startsWith(id+'_')&&!f.endsWith('.tmp')).map((f)=>id+'/'+f.slice(id.length+1)):[];},
async huerfanos(){const de=(x)=>[...x.datos.archivos,...(x.datos.quitados||[])].map((a)=>a.id);return fs.readdirSync(D.archivos).filter((f)=>!f.endsWith('.tmp')&&fs.statSync(path.join(D.archivos,f)).mtimeMs<ahora()-30*864e5).map((f)=>[f.slice(0,12),f.slice(13)]).filter(([id,f])=>!V.has(id)||!de(V.get(id)).includes(f.split('.')[0])).map((x)=>x.join('/'));},
async ocupacion(){const l=fs.readdirSync(D.archivos),bytes=l.reduce((s,f)=>s+fs.statSync(path.join(D.archivos,f)).size,0);return{archivos:l.length,bytes,total:bytes,carpetas:V.size,base:0,baseTotal:0};},
async salud(){return true;},
};
}
const enSupabase=()=>{throw new Error();};
return{Choque,SinAlmacen,resumir,enDisco,enSupabase};
})();
const M_publico_ficha=(()=>{
const arreglarFicha=(x)=>{
const f=String(x??'').toUpperCase().replace(/^(?:FICHA|NRO\.?|N[°º.]|#|:|\s)+/,'').replace(/\s+/g,'').replace(/[/\\]/g,'-');
return/^[\d.]+$/.test(f)?f.replace(/\./g,'').replace(/^0+(?=\d{4})/,''):f;
};
return{arreglarFicha};
})();
const M_marca=(()=>{
const fs=NODO.fs;
const path=NODO.path;
const{SIGNO}=M_controles;
const{arreglarFicha}=M_publico_ficha;
const URUGUAY={
nombre:'Uruguay',gentilicio:'uruguaya',hora:'America/Montevideo',celular:'099 000 000',monedas:{USD:'Dólares',UYU:'Pesos uruguayos'},
documento:'Cédula o pasaporte',ayuda:'En la cédula, contá también el que va después del guion: X.XXX.*XXX-X*',entero:'En la cédula, con el que va después del guion.',
pista:'Fijate el número que va después del guion, o probá con el otro documento: la cédula o el pasaporte.',
autoridad:'la Unidad Reguladora y de Control de Datos Personales (URCDP)',autoridadCorta:'la URCDP',registro:true,plazo:'cinco días hábiles',
};
const COMUN={alerta:'#cd0039',alertaOscuro:'#981632',bok:true},FICHA={forma:'^\\d{4,7}$',ejemplo:'105001'};
const ARCHIVOS=['logo-color.svg','logo-blanco.svg','icono-180.png','icono-192.png','icono-512.png','tipografia.woff2'];
const relojes=new Map(),reloj=(zona)=>{let r=relojes.get(zona);if(!r)relojes.set(zona,r=new Intl.DateTimeFormat('en-GB',{timeZone:zona,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}));return r;};
const alla=(zona,ms=Date.now())=>{const p={};for(const x of reloj(zona).formatToParts(ms))p[x.type]=x.value;return`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}`;};
const diaEn=(zona,ms)=>alla(zona,ms).slice(0,10),horaEn=(zona,ms)=>Number(alla(zona,ms).slice(11,13));
const paraWhatsapp=(x,pais=URUGUAY.nombre)=>{const n=String(x||'').replace(/\D/g,'').replace(/^00/,'');return pais!==URUGUAY.nombre?n:n.replace(/^(?:598)?0?(9\d{7})$/,'598$1').replace(/^([24]\d{7})$/,'598$1');};
const paraLeer=(n)=>String(n).replace(/^598(9\d)(\d{3})(\d{3})$/,'+598 $1 $2 $3').replace(/^598(\d{4})(\d{4})$/,'+598 $1 $2').replace(/^(?=\d)/,'+');
const numeroEntero=(x,pais=URUGUAY.nombre)=>{const n=paraWhatsapp(x,pais);return pais===URUGUAY.nombre&&n.startsWith('598')?n.length===11:/^\s*(\+|00)/.test(String(x||''))&&/^[1-9]\d{7,14}$/.test(n);};
const luz=(c)=>{const[r,g,b]=[1,3,5].map((i)=>parseInt(c.slice(i,i+2),16)/255).map((x)=>(x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4));return 0.2126*r+0.7152*g+0.0722*b;};
const contraste=(a,b)=>{const[x,y]=[luz(a),luz(b)].sort((p,q)=>q-p);return(x+0.05)/(y+0.05);};
const COLORES=['color','colorOscuro','fondo','alerta','alertaOscuro'],SOBRE=[['color','#ffffff'],['colorOscuro','#ffffff'],['colorOscuro','fondo'],['alerta','#ffffff'],['alertaOscuro','#ffffff'],['alertaOscuro','fondo']];
function mirarMarca(nombre='',retoques={}){
const carpeta=path.join('/app',...(nombre?['marcas',path.basename(nombre)]:['marca'])),mal=[];let m;
try{m=JSON.parse(fs.readFileSync(path.join(carpeta,'marca.json'),'utf8').replace(/^\uFEFF/,''));}catch(e){return{marca:null,mal:[`La marca${nombre?` «${nombre}»`:''} no se puede leer (${carpeta}): ${e.message}`]};}
m={...COMUN,...m,...retoques};const suyo=m.pais||{},P=m.pais={...URUGUAY,...suyo};m.ficha={...FICHA,...m.ficha};m.corto||=m.agencia;m.carpeta=carpeta;
if(!String(m.agencia||'').trim())mal.push('marca.json: falta «agencia», el nombre que ve el pasajero.');
const sinColor=COLORES.filter((k)=>!/^#[0-9a-f]{6}$/i.test(m[k]||''));for(const k of sinColor)mal.push(`marca.json: «${k}» tiene que ser un color como #cd0039.`);
if(!sinColor.length)for(const k of new Set(SOBRE.filter(([c,s])=>contraste(m[c],m[s]||s)<4.5).map(([c])=>c)))mal.push(`marca.json: «${k}» (${m[k]}) es muy claro y el texto no se va a leer. Poné uno más oscuro.`);
try{if(!new RegExp(m.ficha.forma).test(arreglarFicha(m.ficha.ejemplo)))mal.push('marca.json: el ejemplo de «ficha» no cumple con su forma.');}catch{mal.push('marca.json: no se entiende la forma de «ficha».');}
try{diaEn(P.hora);}catch{mal.push(`marca.json: «${P.hora}» no es una zona horaria. Va como America/Montevideo.`);}
const M=Object.keys(P.monedas||{}),signos=M.map((k)=>SIGNO[k]||k);if(!M.length||M.some((k)=>!/^[A-Z]{3}$/.test(k)||!P.monedas[k]))mal.push('marca.json: las monedas van como { "USD": "Dólares" }.');
const igual=signos.find((s,i)=>signos.indexOf(s)!==i);if(igual)mal.push(`marca.json: hay dos monedas que se escriben «${igual}», y el pasajero no sabría cuál es. Dejá una sola.`);
if(/\d{3}/.test(P.ayuda))mal.push('marca.json: «ayuda» no puede llevar un número de ejemplo, porque hay pasajeros que ponen ése. Va con equis: X.XXX.*XXX-X*.');
const faltan=P.nombre===URUGUAY.nombre?[]:Object.keys(URUGUAY).filter((k)=>suyo[k]===undefined||suyo[k]==='');if(faltan.length)mal.push(`marca.json: si el país no es Uruguay hay que completar también ${faltan.map((k)=>`«${k}»`).join(', ')}.`);
for(const[que,n]of[['whatsapp',m.whatsapp],['guardia',m.guardia?.telefono]])if(n&&!numeroEntero(n,P.nombre))mal.push(`marca.json: el teléfono de «${que}» no está completo. Va así: ${P.celular}. Si es de otro país, con el + y el código.`);
for(const f of ARCHIVOS)if(!fs.existsSync(path.join(carpeta,f)))mal.push(`Falta ${f} en la carpeta de la marca.`);
return{marca:m,mal};
}
function leerMarca(nombre,retoques){const{marca,mal}=mirarMarca(nombre,retoques);if(mal.length)throw new Error('La marca no está completa:\n  '+mal.join('\n  '));return marca;}
return{alla,diaEn,horaEn,paraWhatsapp,paraLeer,numeroEntero,mirarMarca,leerMarca};
})();
const M_ingreso=(()=>{
const crypto=NODO.crypto;
class NoEntra extends Error{}
const arrobas=(dominios)=>dominios.map((x)=>'@'+x).join(' o ');
const ROLES={vendedor:'Vendedor',operaciones:'Operaciones',admin:'Administrador'};
const LLAVES='https://www.googleapis.com/oauth2/v3/certs',MARGEN=300;
let llaves={hasta:0,l:[],pedidas:0};
const deB64=(x)=>JSON.parse(Buffer.from(x,'base64url').toString('utf8'));
const verificarGoogle=async(c)=>({email:String(c)});
function sesiones({secreto,horas=12,segura,ahora=Date.now}){
const pre=segura?'__Host-':'',nombre=pre+'sesion',VALE=pre+'ingreso',dura=horas*36e5;
const firmar=(t)=>crypto.createHmac('sha256',secreto).update('sesion.'+t).digest('base64url');
const cookie=(v,seg,n=nombre)=>`${n}=${v}; Path=/; Max-Age=${seg}; HttpOnly; SameSite=Lax${segura?'; Secure':''}`,laDe=(req,n,forma)=>new RegExp(`(?:^|;\\s*)${n}=${forma}(?:;|$)`).exec(req.headers.cookie||'');
const vale=(req)=>laDe(req,VALE,'([\\w-]{22})')?.[1]||'';
return{
abrir(email){const t=`${ahora()+dura}.${Buffer.from(email+' '+crypto.randomBytes(6).toString('hex')).toString('base64url')}`;return cookie(`${t}.${firmar(t)}`,dura/1000);},
cerrar:()=>cookie('',0),
leer(req){
const m=laDe(req,nombre,'(\\d+)\\.([\\w-]+)\\.([\\w-]{43})');if(!m||Number(m[1])<ahora())return null;
const a=Buffer.from(m[3]),b=Buffer.from(firmar(m[1]+'.'+m[2]));return a.length===b.length&&crypto.timingSafeEqual(a,b)?{email:Buffer.from(m[2],'base64url').toString('utf8').split(' ')[0],abierta:Number(m[1])-dura,hasta:Number(m[1]),sello:m[3].slice(0,16)}:null;
},
vale,darVale(req){const n=vale(req)||crypto.randomBytes(16).toString('base64url');return{n,cookie:cookie(n,3600,VALE)};},usarVale:()=>cookie('',0,VALE),
};
}
const txt=(x,n)=>String(x??'').replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,n);
const celularBien=(x)=>txt(x,20).replace(/[^\d+]/g,'');
function limpiarUsuario(u,dominios=[]){
const email=txt(u?.email,100).toLowerCase(),nombre=txt(u?.nombre,60);
if(!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[a-z]{2,}$/.test(email)||(dominios.length&&!dominios.some((x)=>email.endsWith('@'+x))))throw new NoEntra(`El mail tiene que ser de la empresa${dominios.length?` (${arrobas(dominios)})`:''}.`);
if(!nombre)throw new NoEntra('Falta el nombre.');
return{email,nombre,celular:celularBien(u.celular),rol:Object.hasOwn(ROLES,u.rol)?u.rol:'vendedor',activo:u.activo!==false,...(/^[a-z]{2,4}$/i.test(txt(u.bok,4))?{bok:txt(u.bok,4).toUpperCase()}:{})};
}
return{NoEntra,arrobas,ROLES,verificarGoogle,sesiones,celularBien,limpiarUsuario};
})();
const M_permisos=(()=>{
const TABLA={
trabajar:['suya','si','si'],
aceptar:['suya','','si'],
borrar:['propia','','si'],
pasar:['propia','','si'],
verQuitado:['','','si'],
eliminar:['','','si'],
verTodas:['','si','si'],
ajustes:['','si','si'],
usuarios:['','','si'],
};
const POR_DIA={abre:{vendedor:40,operaciones:300,admin:300},baja:{vendedor:25,operaciones:60,admin:100},lee:{vendedor:200,operaciones:400,admin:200}};
const MUCHAS={vendedor:100,operaciones:300,admin:300};
const DIAS_PRESTADA=30;
const QUISO={trabajar:'abrirla',aceptar:'marcar la cotización aceptada',borrar:'borrarla',pasar:'pasársela a otro vendedor',eliminar:'eliminarla para siempre',ajustes:'cambiar las guías o el reporte del BOK',usuarios:'entrar a «Usuarios»'};
const COLUMNA={vendedor:0,operaciones:1,admin:2};
function puede(u,accion,v=null){
const r=TABLA[accion]?.[COLUMNA[u?.rol]]||'',propia=!!v&&!!u&&v.vendedor?.email===u.email;
if(r==='si')return true;
if(r==='propia')return propia;
if(r==='suya')return propia||!!v?.pasan?.includes(u.email);
return accion==='borrar'&&!!v&&v.creo===u?.email&&!v.archivos.length;
}
return{TABLA,POR_DIA,MUCHAS,DIAS_PRESTADA,QUISO,puede};
})();
const M_paginas=(()=>{
const fs=NODO.fs;
const path=NODO.path;
const zlib=NODO.zlib;
const crypto=NODO.crypto;
const{Readable}=NODO;
const{pipeline}=NODO;
const{DIAS_COPIA,faltaPrivacidad}=M_configuracion;
const AQUI='/app',TIPO={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'};
const GOOGLE='https://accounts.google.com/gsi/';
const CSP=(google)=>["default-src 'self'",`script-src 'self'${google?' '+GOOGLE+'client':''}`,`style-src 'self' 'unsafe-inline'${google?' '+GOOGLE+'style':''}`,"img-src 'self' data: blob:",...(google?[`frame-src ${GOOGLE}`,`connect-src 'self' ${GOOGLE}`]:[]),"frame-ancestors 'self'","object-src 'none'","base-uri 'none'","form-action 'self'"].join('; ');
const colores=(m)=>`:root{--marca:${m.color};--marca2:${m.colorOscuro};--fondo:${m.fondo};--alerta:${m.alerta};--alerta2:${m.alertaOscuro}}`;
const estiloDeHoja=(marca)=>colores(marca)+['estilo.css','hoja.css'].map((n)=>fs.readFileSync(path.join(AQUI,'publico',n),'utf8').replace(/@font-face\{[^}]*\}/,'')).join('');
function crearPaginas({marca,publicada,meses=0,direccion='',usa={},pruebaAnios=0,quieta=120_000}){
const SIEMPRE={'x-content-type-options':'nosniff','referrer-policy':'no-referrer','x-robots-tag':'noindex, nofollow','cross-origin-resource-policy':'same-origin','cross-origin-opener-policy':'same-origin','permissions-policy':'camera=(), microphone=(), geolocation=()',...(publicada?{'strict-transport-security':'max-age=31536000'}:{})};
const fijos=new Map(),guardar=(k,tipo,bytes,mas={})=>fijos.set(k,{bytes,chico:bytes.length>1000&&/text|svg|json/.test(tipo)?zlib.gzipSync(bytes):null,h:{...SIEMPRE,'content-type':tipo,'cache-control':'no-cache',etag:`"${crypto.createHash('sha256').update(bytes).digest('base64url').slice(0,20)}"`,vary:'accept-encoding',...mas}});
const e=(s)=>String(s??'').replace(/[&<>"]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),P=marca.privacidad||{};
const reemplazar=(t)=>t.replaceAll('{{AGENCIA}}',e(marca.agencia)).replaceAll('{{MESES}}',String(meses)).replace('{{PRUEBA}}',pruebaAnios*12>meses?` Después queda, hasta los ${pruebaAnios} años, una constancia de lo que contrataste, lo que te mandamos y lo que confirmaste, sin tus papeles ni los números de tu documento.`:'').replaceAll('{{COPIAS}}',String(DIAS_COPIA)).replace(/<!--si:(\w+)-->([\s\S]*?)<!--fin-->/g,(_,k,t)=>(usa[k]||marca.pais[k]?t:'')).replaceAll('{{MAILS}}',e(usa.mails)).replaceAll('{{DIRECCION}}',e(direccion)).replaceAll('{{COLOR}}',e(marca.color)).replace('{{P.domicilio}}',P.domicilio?', '+e(P.domicilio):'').replace('{{COLORES}}',colores(marca)).replace(/\{\{P\.(\w+)\}\}/g,(_,k)=>e(P[k])).replace(/\{\{PAIS\.(\w+)\}\}/g,(_,k)=>e(marca.pais[k]));
for(const[dir,donde]of[['publico',path.join(AQUI,'publico')],['marca',marca.carpeta]])for(const n of fs.readdirSync(donde)){
const ext=n.split('.').at(-1),b=fs.readFileSync(path.join(donde,n));if(!TIPO[ext])continue;
if(ext==='html')guardar('pagina:'+n.slice(0,-5),TIPO.html,Buffer.from(reemplazar(b.toString('utf8'))),{'content-security-policy':CSP(n==='ingreso.html'),...(n==='ingreso.html'?{'referrer-policy':'strict-origin-when-cross-origin','cross-origin-opener-policy':'same-origin-allow-popups'}:{})});
else guardar(n==='sw.js'?'/sw.js':`/${dir}/${n}`,TIPO[ext],b);
}
const conNombre=(modo,nombre)=>`${modo}; filename="archivo.${nombre.split('.').at(-1)}"; filename*=UTF-8''${encodeURIComponent(nombre).replace(/['()*]/g,(c)=>'%'+c.charCodeAt(0).toString(16).toUpperCase())}`;
const siSigue=(res)=>res.setTimeout(quieta,()=>res.destroy());
const mandar=(req,res,codigo,h,bytes,chico)=>{
if(h.etag&&String(req.headers['if-none-match']||'').replace(/^W\//,'')===h.etag&&codigo===200){res.writeHead(304,h);return res.end();}
const g=chico&&/\bgzip\b/.test(req.headers['accept-encoding']||'');res.writeHead(codigo,{...h,...(g?{'content-encoding':'gzip'}:{}),'content-length':(g?chico:bytes).length});res.end(req.method==='HEAD'?undefined:g?chico:bytes);
};
return{
fijo(req,res,ruta){const f=fijos.get(ruta);if(!f||ruta.startsWith('pagina:'))return false;mandar(req,res,200,f.h,f.bytes,f.chico);return true;},
pagina(req,res,n){const f=fijos.get('pagina:'+n);mandar(req,res,200,f.h,f.bytes,f.chico);},
error(req,res,codigo,mensaje,volver){const{etag,...h}=fijos.get('pagina:error').h,b=Buffer.from(fijos.get('pagina:error').bytes.toString('utf8').replace('{{MENSAJE}}',()=>e(mensaje)).replace('{{VOLVER}}',()=>e(volver)));mandar(req,res,codigo,{...h,'cache-control':'no-store'},b);},
json(req,res,x,codigo=200,mas={}){const b=Buffer.from(JSON.stringify(x));mandar(req,res,codigo,{...SIEMPRE,'cache-control':'no-store','content-security-policy':"default-src 'none'",'content-type':'application/json; charset=utf-8',...mas},b,b.length>1500?zlib.gzipSync(b):null);},
archivo(req,res,bytes,tipo,nombre,bajar){siSigue(res);mandar(req,res,200,{...SIEMPRE,'cache-control':'no-store','content-type':tipo,'content-disposition':conNombre(bajar?'attachment':'inline',nombre)},bytes);},
async zip(req,res,nombre,pedazos){
res.writeHead(200,{...SIEMPRE,'cache-control':'no-store','content-type':'application/zip','content-disposition':conNombre('attachment',nombre)});if(req.method==='HEAD')return res.end();
siSigue(res);try{await pipeline(Readable.from(pedazos),res);}catch(x){if(x.code!=='ERR_STREAM_PREMATURE_CLOSE')throw x;}
},
ir(res,a){res.writeHead(302,{...SIEMPRE,location:a,'cache-control':'no-store'});res.end();},
privacidadLista:!faltaPrivacidad(marca,meses).length,
};
}
return{estiloDeHoja,crearPaginas};
})();
const M_zip=(()=>{
const zlib=NODO.zlib;
const{alla}=M_marca;
const UTF8=0x0800,SIN_COMPRIMIR=0,V=20;
function fecha(ms,zona){const[a,m,d,h,i,s]=alla(zona,ms).split(/\D/).map(Number);return[(h<<11)|(i<<5)|(s>>1),((Math.max(1980,a)-1980)<<9)|(m<<5)|d];}
function sinRepetir(){
const van=new Set();
return(n)=>{const i=n.lastIndexOf('.'),[a,b]=i>0?[n.slice(0,i),n.slice(i)]:[n,''];let x=n;for(let k=2;van.has(x.toLowerCase());k++)x=`${a} (${k})${b}`;van.add(x.toLowerCase());return x;};
}
async function*zip(archivos,zona='America/Montevideo'){
const indice=[],unico=sinRepetir();let pos=0;
for await(const a of archivos){
const b=a.bytes,n=Buffer.from(unico(a.nombre),'utf8'),[hora,dia]=fecha(Date.parse(a.cuando)||Date.now(),zona),comun=Buffer.alloc(26);
[V,UTF8,SIN_COMPRIMIR,hora,dia].forEach((x,i)=>comun.writeUInt16LE(x,i*2));comun.writeUInt32LE(zlib.crc32(b),10);comun.writeUInt32LE(b.length,14);comun.writeUInt32LE(b.length,18);comun.writeUInt16LE(n.length,22);
yield Buffer.concat([Buffer.from('PK\x03\x04','latin1'),comun,n]);yield b;
const fin=Buffer.alloc(14);fin.writeUInt32LE(pos,10);indice.push(Buffer.concat([Buffer.from('PK\x01\x02','latin1'),Buffer.from([V,0]),comun,fin,n]));pos+=30+n.length+b.length;
}
const i=Buffer.concat(indice),fin=Buffer.alloc(18);fin.writeUInt16LE(indice.length,4);fin.writeUInt16LE(indice.length,6);fin.writeUInt32LE(i.length,8);fin.writeUInt32LE(pos,12);
yield i;yield Buffer.concat([Buffer.from('PK\x05\x06','latin1'),fin]);
}
return{sinRepetir,zip};
})();
const M_publico_iconos=(()=>{
const D={
vuelo:'<path d="M21 4.5c-1-1-2.600-.8-3.500.1L14 8 5 5.500 3.500 7l7 4-3.300 3.500-2.700-.4L3.300 15.300l3.400 2 2 3.400 1.200-1.200-.4-2.700L13 13.500l4 7 1.500-1.500L16 10l3.400-3.500c.9-.9 2.600-1 1.600-2z"/>',
hotel:'<path d="M3 19V6M3 15h18v4M21 15v-2a4 4 0 0 0-4-4h-6v6"/><circle cx="7" cy="11.500" r="1.800"/>',
auto:'<path d="M4 16v-4l2-5h12l2 5v4zM4 12h16"/><circle cx="7.500" cy="17" r="2"/><circle cx="16.500" cy="17" r="2"/>',
barco:'<path d="M3 17h18l-2.500 4h-13zM11 3v11H4zM13 6l6 8h-6z"/>',
bus:'<path d="M5 17V6h14v11zM5 12h14"/><circle cx="8.500" cy="18.500" r="1.500"/><circle cx="15.500" cy="18.500" r="1.500"/>',
seguro:'<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
excursion:'<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>',
entrada:'<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10"/>',
factura:'<path d="M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7"/>',
mapa:'<path d="M12 21c4-5 7-8 7-12a7 7 0 0 0-14 0c0 4 3 7 7 12z"/><circle cx="12" cy="9" r="2.500"/>',
charla:'<path d="M4 5h16v11H10l-5 4v-4H4z"/>',
};
D.cotizacion='<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 9l2 2 4-4M9 15h6"/>';
D.traslado=D.auto;D.destino=D.excursion;D.otro=D.factura;D.archivos=D.factura;
const icono=(n)=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${D[n]||D.otro}</svg>`;
const e=(s)=>String(s??'').replace(/[&<>"']/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function pedir(ruta,metodo='GET',datos,mas={}){
let r;
try{r=await fetch(ruta,{method:metodo,signal:metodo==='GET'?AbortSignal.timeout?.(/^\/v\//.test(ruta)?25_000:90_000):undefined,headers:{...(datos?{'content-type':'application/json'}:{}),...mas},body:datos instanceof Blob?datos:datos&&JSON.stringify(datos)});}catch{throw new Error('No hay conexión. Probá de nuevo.');}
const x=await r.json().catch(()=>({}));
if(!r.ok)throw Object.assign(new Error(x.error||'Algo falló. Probá de nuevo.'),{codigo:r.status,datos:x,motivo:r.headers.get('x-motivo')||''});
const cuando=Number(r.headers.get('x-guardado'));if(cuando)x.guardado=cuando;
return x;
}
async function agencia(...a){try{return await pedir(...a);}catch(x){if(x.codigo===401){location.assign('/ingreso?a='+encodeURIComponent(location.pathname)+location.hash);await new Promise(()=>{});}throw x;}}
return{icono,e,pedir,agencia};
})();
const M_publico_hoja=(()=>{
const{e}=M_publico_iconos;
let zona='America/Montevideo';const enHoraDe=(z)=>{zona=z||zona;};
const cu=(t)=>new Date(t).toLocaleString('es-UY',{timeZone:zona,day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).replace(',','');
const aceptada=(a,x,ver)=>`<div class="marcada"><strong>${e(x.opcion||a.que||a.nombre)}</strong>${a.para?` (sólo ${e(a.para)})`:''}${x.vieja?'<p class="sub">Es una versión anterior: después se cambió por otra.</p>':''}<ul>${x.incluye.map((i)=>`<li>${e(i)}</li>`).join('')}</ul><p>${ver(a)}. La marcó ${e(x.por)} el ${cu(x.cuando)}.</p><p>${x.confirmaron.length?x.confirmaron.map((c)=>`<strong>La confirmaron con los números de ${e(c.nombre)} el ${cu(c.cuando)}${c.con?', desde '+e(c.con):''}.</strong>`).join(' '):'Ningún pasajero la confirmó.'}</p></div>`;
const renglon=(que,l)=>(l.length?`<p style="margin-top:8px">${que}: ${l.map((t)=>e(t)).join('. ')}.</p>`:''),quienes=(l)=>l.map((x)=>`${e(x.quien)} el ${cu(x.cuando)}`).join(', ');
function recibio(a){
const abrio=a.abrieron.filter((x)=>!x.guardo),guardo=a.abrieron.filter((x)=>x.guardo);
return[a.quitado?`Se quitó el ${cu(a.quitado)}.`:!a.compartir?'No lo puede bajar.':a.para?`Es sólo de ${e(a.para)}.`:'',abrio.length?`Lo abrió ${quienes(abrio)}.`:'',guardo.length?`En el teléfono de ${quienes(guardo)}.`:'',a.compartir&&!a.quitado&&!a.abrieron.length?'Todavía no lo abrió nadie.':''].filter(Boolean).join(' ');
}
const loVio=(a)=>{const solo=a.vieron.filter((x)=>!a.leyeron.some((y)=>y.quien===x.quien));return[a.leyeron.length&&`Tocó «Entendido» ${quienes(a.leyeron)}.`,solo.length&&`Lo tuvo en la pantalla ${quienes(solo)}.`].filter(Boolean).join(' ')||'No figura que lo haya visto.';};
function hoja(x,ver,{mas=()=>'',plegado=true}={}){
enHoraDe(x.zona);const ac=x.archivos.flatMap((a)=>a.aceptadas.map((y)=>aceptada(a,y,ver)));
return`<h1>Ficha ${e(x.ficha)}${x.destino?', '+e(x.destino):''}</h1><p class="sub">${e([x.fechas,x.pasajeros.join(', '),x.vendedor&&'Vendedor: '+x.vendedor].filter(Boolean).join('. '))}.</p>${x.constancia?`<p style="margin-top:8px"><strong>Es una constancia: los archivos y los números de documento se borraron el ${cu(x.constancia)}, al cumplirse el plazo.</strong></p>`:''}${x.cerrada?`<p style="margin-top:8px"><strong>${e(x.cerrada)}.</strong></p>`:''}${renglon(x.saldos.length>1?'Saldos pendientes':'Saldo pendiente',x.saldos)}${renglon('Separados en familias',x.familias)}${renglon('Pueden entrar',x.otros)}
  <section><h2>Lo que aceptó el pasajero</h2>${ac.join('')||'<p>No hay una cotización marcada como aceptada.</p>'}</section>
  <section><h2>Lo que ${x.constancia?'tenía':'tiene'} en su carpeta</h2>${x.archivos.length?`<table class="arch"><thead><tr><th>Archivo</th><th>El pasajero</th></tr></thead><tbody>${x.archivos.map((a)=>`<tr class="${a.quitado?'sub':''}"><td>${ver(a)}<div class="sub">${e([a.que&&a.nombre,`Lo subió ${[a.subio,a.quien==='operaciones'?'Operaciones':''].filter(Boolean).join(', ')||'el vendedor'} el ${cu(a.cuando)}`].filter(Boolean).join('. '))}.</div>${mas(a)}</td><td>${recibio(a)}</td></tr>`).join('')}</tbody></table>`:'<p>Todavía no hay archivos.</p>'}${!x.constancia&&x.archivos.some((a)=>!a.seVe)?'<p class="sub" style="margin-top:8px">Los archivos quitados los puede abrir un administrador.</p>':''}</section>
  ${x.avisos.length?`<section><h2>Lo que se le avisó</h2><table class="arch"><tbody>${x.avisos.map((a)=>`<tr><td>${e(a.texto)}<div class="sub">${cu(a.cuando)}${a.para?`, sólo a ${e(a.para)}`:''}.</div></td><td>${loVio(a)}</td></tr>`).join('')}</tbody></table></section>`:''}
  <section><details ${plegado?'':'open'}><summary>Todo lo que pasó, paso por paso (${x.historial.length})</summary><p class="sub">Cada conexión tiene un código: si es el mismo, fue desde la misma red.</p><table class="hist"><thead><tr><th>Cuándo</th><th>Quién</th><th>Qué</th></tr></thead><tbody>${[...x.historial].reverse().map((h)=>`<tr><td>${cu(h.cuando)}</td><td>${e(h.quien)}</td><td>${e(h.que)}${h.agregado?`<div class="sub">Se guardó el ${cu(h.agregado)}.</div>`:''}</td></tr>`).join('')}</tbody></table>${x.archivos.length?`<h3>Código de cada archivo</h3><p class="sub">Si alguien cambiara una letra del archivo, su código sería otro.</p>${x.archivos.map((a)=>`<p class="huella">${e(a.nombre)}: ${e(a.huella)}</p>`).join('')}`:''}</details></section>`;
}
return{enHoraDe,cu,hoja};
})();
const M_carpetas=(()=>{
const crypto=NODO.crypto;
const{CLASES,TODOS,muestraCosto,traeCuenta,esSensible,tienePedido,seCompartiria,completar,revisar,retener,personas,familias,sugerirFamilias,quienVe,losDe,esPara,enLista,paraElPasajero,puedeBajar,nombreParaBajar,avisoSugerido,porDecir,comoEra,seguirCambios,noEntraron,repetidos,deQuien,aNombreDe,rango,ofertas,cotizacionPara,masDias,mismoNombre,casiSinDudas,cuales,elUnico,quienEsHoy,quienesSon,cuidarLoDeCadaUno,deLosQueSeFueron,partesDe,leerImporte,plata,vencePorDefecto,contarSaldo,saldosParaVer,susSaldos,miraAAlguien,diaCorto,finDe,monedaEscrita,TOPE_SALDO,DIAS_CERCA}=M_controles;
const{limpiar,ErrorDeLectura}=M_lector;
const{ErrorDeAtlas}=M_atlas;
const{Choque,SinAlmacen}=M_almacen;
const{buscarGuia,limpiarGuia}=M_destinos;
const{ROLES}=M_ingreso;
const{puede,DIAS_PRESTADA}=M_permisos;
const{faltaPrivacidad}=M_configuracion;
const{HOJAS}=M_pdf;
const{sinRepetir}=M_zip;
const{hoja}=M_publico_hoja;
const{arreglarFicha}=M_publico_ficha;
const{diaEn,numeroEntero,paraLeer,paraWhatsapp}=M_marca;
class NoSePuede extends Error{constructor(m,codigo=400,mas={}){super(m);this.codigo=codigo;this.mas=mas;}}
const FICHA_EJEMPLO='000000',SEGURO='Seguro de viaje',EXT={'application/pdf':'pdf','image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
const TOPE_ARCHIVOS=400,DIAS_DESPUES=60;
const SIN_NOMBRE='Una persona que pidió borrar sus datos';
const MOTIVOS={cancelado:'Se canceló el viaje',error:'Se abrió por error',duplicada:'Está duplicada',otro:'Otro motivo'};
const AJUSTES=['usuarios','destinos','bok','uso','borradas'];
const alAzar=(n)=>crypto.randomBytes(n).toString('base64url');
const huella=(b)=>crypto.createHash('sha256').update(b).digest('hex');
const fijo=(x)=>JSON.stringify(x,(_,y)=>(y&&typeof y==='object'&&!Array.isArray(y)?Object.fromEntries(Object.entries(y).sort(([a],[b])=>(a<b?-1:1))):y));
const texto=(x,n)=>(typeof x==='string'||typeof x==='number'?String(x):'').replace(/[\u0000-\u001f]+/g,' ').trim().slice(0,n).toWellFormed().replace(/\uFFFD$/,'').trim();
const juntas=(l)=>l.join(', ').replace(/, ([^,]*)$/,' y $1');
const conRenglones=(x,n)=>(typeof x==='string'?x:'').replace(/\r/g,'').replace(/[\u0000-\u0009\u000b-\u001f]+/g,' ').replace(/\n{3,}/g,'\n\n').trim().slice(0,n).toWellFormed();
const fechaBien=(y)=>(/^\d{4}-\d{2}-\d{2}$/.test(y||'')&&!Number.isNaN(Date.parse(y))&&new Date(y).toISOString().startsWith(y)&&y>'2020'&&y<'2100'?y:'');
const fichaBien=(x,{forma,ejemplo})=>{const f=arreglarFicha(texto(x,40));if(!new RegExp(forma).test(f)||/^0+$/.test(f))throw new NoSePuede(`Poné el número de ficha, como ${ejemplo}: la carpeta siempre va con una ficha.`);return f;};
function tipoReal(b){
if(b.subarray(0,1024).includes('%PDF-'))return'application/pdf';
if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))return'image/png';
if(b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)return'image/jpeg';
if(b.toString('latin1',0,4)==='RIFF'&&b.toString('latin1',8,12)==='WEBP')return'image/webp';
return'';
}
function filas(tope=100){
const l=new Map();
return(k,fn)=>{
const c=l.get(k)||{n:0,p:Promise.resolve()};if(c.n>=tope)return Promise.reject(new NoSePuede('Hay mucha gente a la vez. Probá en un minuto.',503));
l.set(k,c);c.n++;return(c.p=c.p.then(fn,fn).finally(()=>{if(!--c.n)l.delete(k);}));
};
}
function turnos(n){let libres=n;const cola=[];return async(fn)=>{if(libres)libres--;else await new Promise((r)=>cola.push(r));try{return await fn();}finally{if(cola.length)cola.shift()();else libres++;}};}
const VACIO=()=>({de:'',creo:'',pasan:[],presto:{},destino:'',desde:'',hasta:'',atlas:{cuando:'',motivo:'',pendiente:false},pasajeros:[],codigos:[],grupos:null,otros:[],infantes:0,nombresDe:'',numeros:{},puso:{},vendedor:{email:'',nombre:'',celular:''},vendido:[],archivos:[],quitados:[],descartes:[],avisos:[],pedidos:[],enviado:'',mandada:'',cerrada:null,guardar:null,constancia:null,tomo:'',eran:[],recordado:'',saldos:[],sugeridos:[],trabado:'',visitas:{n:0,ultima:'',con:{},desde:{}},vio:{},porAvisar:[],visto:''});
function crearCarpetas({almacen,marca,config,usuarios,ajustes,lector,atlas,conAtlas,textoPdf,clima,ahora,ejemplos,papelesDeEjemplo,vigilar,linkDe}){
const DIAS_SALDO=Number.isInteger(marca.saldoDiasAntes)?marca.saldoDiasAntes:40;
const P=marca.pais,diaDe=(t)=>diaEn(P.hora,typeof t==='number'?t:Date.parse(t)),hoy=()=>diaDe(ahora()),cuando=()=>new Date(ahora()).toISOString(),porTurno=turnos(4),unPdf=turnos(1),enFila=filas();
const firma=(u)=>`${u.nombre}, ${ROLES[u.rol].toLowerCase()}`;
const marcaDe=(a)=>`[archivo ${a.huella.slice(0,8)}]`,nombreDe=(a)=>marcaDe(a)+(a.datos?` (${CLASES[a.datos.clase].toLowerCase()})`:'');
const sinNombres=(v,t)=>[...v.archivos,...v.quitados].reduce((s,a)=>s.replaceAll(`«${a.nombre}»`,marcaDe(a)),t);
const conNombres=(v,t)=>{const l=[...v.archivos,...v.quitados];return t.replace(/\[archivo ([0-9a-f]{8})\]/g,(_,k)=>{const a=l.find((x)=>x.huella.startsWith(k));return!a?`un archivo que ya no está (código ${k})`:`«${a.nombre}»`+(l.some((x)=>x!==a&&x.nombre===a.nombre)?` (código ${k})`:'');});};
const ruta=(v,a)=>`${v.id}/${a.id}.${EXT[a.tipo]}`;
async function traer(por,valor){const x=await almacen.buscar(por,valor);if(!x)throw new NoSePuede(por==='clave'?'Este link no existe o ya no está disponible.':'Esa carpeta no existe.',404);return{...VACIO(),...x.datos};}
const cambiar=(id,fn)=>enFila(id,()=>aplicar(id,fn));
async function aplicar(id,fn){
for(let i=0;i<12;i++){
const x=await almacen.buscar('id',id);if(!x)throw new NoSePuede('Esa carpeta no existe.',404);
const v={...VACIO(),...x.datos},desde=cuando(),lineas=[],anotar=(quien,que)=>lineas.push({cuando:cuando(),quien,que}),r=fn(v,anotar);
if(v.atlas.paga&&(v.otros.length||entregada(v)))delete v.atlas.paga;
if(!v.constancia){completar(v);retener(v,entregada(v));seguirCambios(v);seguirSaldo(v,anotar);}
if(entregada(v)&&!v.constancia){const nadie=deLosQueSeFueron(v);for(const a of v.archivos)if(!nadie.includes(a)&&(a.aceptada||(a.compartir&&a.datos&&!a.retenido)))a.salio||=desde;}
try{await almacen.guardar(v,x.version,lineas);return[v,r];}catch(e){if(!(e instanceof Choque))throw e;if(e.que==='ficha')throw new NoSePuede(`La ficha ${v.ficha} ya tiene su carpeta.`);}
await new Promise((ok)=>setTimeout(ok,15*i+Math.random()*25));
}
throw new NoSePuede('Hay muchas personas cambiando esta carpeta a la vez. Probá de nuevo.',409);
}
const sana=(v)=>{completar(structuredClone({...VACIO(),...v}));};
const entregada=(v)=>!!(v.enviado||v.mandada||v.visitas.n)&&v.ficha!==FICHA_EJEMPLO;
const archivoDe=(v,id)=>{const a=v.archivos.find((x)=>x.id===id);if(!a)throw new NoSePuede('Ese archivo no está en la carpeta.',404);return a;};
function cargoOperaciones(v,a,u=null){
if(a.quien!=='operaciones')return;const sin=`Operaciones subió «${a.nombre}»: falta decir qué es.`;v.porAvisar=v.porAvisar.filter((x)=>x.que!==sin);
if(!u||u.rol==='operaciones')porAvisar(v,a.datos?`Operaciones cargó: ${CLASES[a.datos.clase].toLowerCase()}${a.datos.empresa?' de '+a.datos.empresa:''}.`:sin);
}
const porAvisar=(v,que)=>{v.porAvisar=[...v.porAvisar.filter((x)=>x.que!==que),{cuando:cuando(),que}].slice(-30);};
const deHoy=(us,v)=>{const u=v.vendedor.email&&us.find((x)=>x.email===v.vendedor.email);return u?{email:u.email,nombre:u.nombre,celular:u.activo?u.celular:''}:v.vendedor;};
const vendedorDe=async(v)=>deHoy(await usuarios(),v);
const contacto=(vend)=>{const n=marca.whatsapp||vend.celular;return numeroEntero(n,P.nombre)?paraWhatsapp(n,P.nombre):'';};
async function crear(u,ficha,{vendedor='',de=''}={}){
const cod=u.rol!=='vendedor'&&!vendedor&&!de&&(await ajustes.leer('bok',null))?.fichas[ficha]?.vnd;
const dueno=u.rol==='vendedor'?u:(vendedor||cod)&&(await usuarios()).find((x)=>x.activo&&(vendedor?x.email===vendedor:x.bok===cod&&x.rol!=='operaciones'));
if(vendedor&&!dueno)throw new NoSePuede('Ese vendedor no está en la lista.');
const v={...VACIO(),id:alAzar(9),clave:alAzar(16),creado:cuando(),creo:u.email,ficha,de,atlas:{cuando:'',motivo:'',pendiente:!de&&!!config.atlas},vendedor:dueno?{email:dueno.email,nombre:dueno.nombre,celular:dueno.celular}:VACIO().vendedor};
const antes=de?[]:(await ajustes.leer('borradas',[])).filter((x)=>x.ficha===ficha).map((x)=>({cuando:cuando(),quien:'Sistema',que:`Esta ficha ya tuvo una carpeta. ${x.quien==='Sistema'?'Se borró sola':'La eliminó '+x.quien} el ${rango(diaDe(x.cuando))}. ${x.entregada?'Ya se le había mandado al pasajero':'No se le había mandado al pasajero'}. Motivo: ${x.motivo}`}));
const r=await almacen.crear(v,[{cuando:cuando(),quien:firma(u),que:de?'Abrió el viaje de ejemplo':'Abrió la carpeta de la ficha '+ficha},...antes]);
if(r.ya&&u.rol==='vendedor'&&!de){
const x=await traer('id',r.id);
if(!puede(u,'trabajar',x))[,r.tomo]=await cambiar(r.id,(w,anotar)=>{if(!w.vendedor.email){w.vendedor={email:u.email,nombre:u.nombre,celular:u.celular};w.tomo=u.email;anotar(firma(u),'Quedó como vendedor de la carpeta');return true;}else{w.presto[u.email]=hoy();if(w.pasan.includes(u.email))return false;w.pasan.push(u.email);anotar(firma(u),`Entró a la carpeta de ${w.vendedor.nombre} con el número de ficha`);porAvisar(w,`${u.nombre} entró a esta carpeta con el número de ficha.`);return false;}});
}
return r;
}
const soltar=(v,u)=>cambiar(v.id,(w,anotar)=>{
if(w.vendedor.email===u.email&&w.tomo===u.email){w.vendedor=VACIO().vendedor;w.tomo='';}else if(w.vendedor.email!==u.email&&w.pasan.includes(u.email)){w.pasan=w.pasan.filter((x)=>x!==u.email);delete w.presto[u.email];}else throw new NoSePuede('Esa carpeta es tuya. Si no va, borrala o pasásela a quien la vendió.',409);
anotar(firma(u),'Dejó la carpeta: había puesto mal el número de ficha');
});
async function noHay(ficha,veTodas){
if(await almacen.buscar('ficha',ficha))return'';const b=(await ajustes.leer('borradas',[])).findLast((x)=>x.ficha===ficha);
return b?`La ficha ${ficha} tuvo una carpeta y ${b.quien==='Sistema'?'se borró sola':'la eliminó '+b.quien} el ${rango(diaDe(b.cuando))}. Motivo: ${b.motivo}.`:veTodas?`La ficha ${ficha} no tiene carpeta.`:'';
}
const vencioPrestada=(desde)=>!!desde&&masDias(desde,DIAS_PRESTADA)<hoy();
async function soltarPrestada(id){
const us=await usuarios();return cambiar(id,(w,anotar)=>{for(const m of Object.keys(w.presto))if(vencioPrestada(w.presto[m])){delete w.presto[m];w.pasan=w.pasan.filter((x)=>x!==m);anotar('Sistema',`${us.find((x)=>x.email===m)?.nombre||m} dejó de tener esta carpeta: pasaron ${DIAS_PRESTADA} días desde que entró con el número de ficha`);}});
}
async function traerDeAtlas(id,pisar=false){
const v0=await traer('id',id),{ficha}=v0;let p,paga;if(!conAtlas)return{v:v0,sigue:true};
try{const l=await atlas(ficha);p=l.filter((x)=>!x.paga);paga=l.find((x)=>x.paga);}catch(e){if(!(e instanceof ErrorDeAtlas))throw e;const[v]=await cambiar(id,(w,anotar)=>{const deOtra=w.atlas.otra&&w.nombresDe==='atlas';w.atlas={cuando:w.atlas.cuando,motivo:'Atlas '+e.message+(!config.atlas?'':e.despues?' Se completa sola a la noche.':e.caido?' Se vuelve a intentar solo en unos minutos.':''),pendiente:!!config.atlas&&!!(e.despues||e.caido),caido:!!e.caido};
if(deOtra){ponerPasajeros(w,[]);w.infantes=0;w.nombresDe='';anotar('Sistema','Sacó los pasajeros de la ficha anterior. Los de la nueva se cargan cuando conteste Atlas');}});return{v,sigue:!e.despues&&!e.caido};}
const[v]=await cambiar(id,(w,anotar)=>{
if(w.ficha!==ficha)return;
const aMano=w.pasajeros.length&&!['atlas','pasaje'].includes(w.nombresDe)&&!pisar,hoy=quienEsHoy(w.pasajeros.map((nombre,i)=>({nombre,codigo:w.codigos[i]})),p);
w.atlas={cuando:cuando(),motivo:'',pendiente:false,...(paga?{paga:{nombre:paga.nombre,codigo:paga.codigo}}:{})};
const afuera=(x)=>w.pasajeros.some((n)=>w.numeros[n]===''&&(hoy.has(n)?hoy.get(n)===x.nombre:mismoNombre(n,x.nombre)||!!casiSinDudas(x.nombre,[n])));
if(aMano){const eran=w.codigos;w.codigos=w.pasajeros.map((n,i)=>eran[i]||(w.numeros[n]!==''&&p.find((x)=>x.nombre===hoy.get(n))?.codigo)||'');const puso=w.pasajeros.filter((_,i)=>w.codigos[i]&&!eran[i]);return void anotar('Atlas','Contestó. La lista de pasajeros ya estaba escrita a mano y no se cambió'+(puso.length?'. Completó los números para entrar de '+puso.join(', '):''));}
const puesto=new Map([...hoy].map(([a,b])=>[b,w.codigos[w.pasajeros.indexOf(a)]])),solo=(n)=>p.filter((y)=>y.nombre===n).length===1;
ponerPasajeros(w,p.map((x)=>({nombre:x.nombre,codigo:(solo(x.nombre)&&puesto.get(x.nombre))||(afuera(x)?'':x.codigo)})));
w.infantes=p.filter((x)=>x.infante).length;w.nombresDe='atlas';anotar('Atlas','Trajo los pasajeros: '+w.pasajeros.join(', '));
});
return{v,sigue:true};
}
function cambiarFicha(v,anotar,u,ficha){anotar(firma(u),`Cambió la ficha: ${v.ficha} por ${ficha}`);v.ficha=ficha;v.atlas={cuando:'',motivo:'',pendiente:!!config.atlas,otra:true};}
function ponerPasajeros(v,filas,otros=v.otros){
const viejos=personas(v),nuevos=[...filas,...otros],fs=familias(v),eran=v.grupos||{},grupos={};
const hoy=quienesSon(viejos,[...v.archivos.map((a)=>a.para),...v.otros.map((o)=>o.con),...(v.pasajeros.length?[]:v.puso.lista||[])].filter((n)=>n&&n!==TODOS).map((nombre)=>({nombre})),nuevos),sigue=(n)=>hoy.get(n)||(nuevos.some((f)=>f.nombre===n)?n:'');
const es=new Map(viejos.map((x)=>[x,(x.codigo&&viejos.some((y)=>y!==x&&y.nombre===x.nombre)&&nuevos.find((f)=>f.codigo===x.codigo&&mismoNombre(f.nombre,x.nombre)))||nuevos.find((f)=>f.nombre===hoy.get(x.nombre))])),{suyo,sinDueno,fijar}=cuidarLoDeCadaUno(v,sigue);
for(const a of v.avisos){if(a.para){const n=suyo(a.para);if(n)a.para=n;else a.activo=false;}if(a.de)a.de=a.de.map(sigue).filter(Boolean);}
v.sugeridos=v.sugeridos.filter((s)=>!s.para||(s.para=suyo(s.para)));for(const s of v.saldos)s.para=s.para&&sigue(s.para);for(const o of otros)o.con=suyo(o.con)||o.con;
for(const f of filas){
const x=viejos.find((y)=>y.viaja&&es.get(y)===f),n=f.familia??(x&&eran[x.nombre]);if(n)grupos[f.nombre]=n;
if(f.codigo){if(v.numeros[f.nombre]==='')delete v.numeros[f.nombre];}else if(x&&(x.codigo||v.numeros[x.nombre]===''))v.numeros[f.nombre]='';
}
const pasan=new Map();for(const[x,n]of es)if(x.codigo&&n?.codigo&&n.codigo!==x.codigo&&![...es].some(([y,m])=>y!==x&&y.codigo===x.codigo&&m?.codigo===x.codigo))pasan.set(x.codigo,n.codigo);
const pasar=(o)=>{const l=Object.keys(o||{}).filter((k)=>pasan.has(k)).map((k)=>[pasan.get(k),o[k],delete o[k]]);for(const[k,y]of l)o[k]=y;};
if(pasan.size){[v.visitas.con,v.visitas.desde,...Object.values(v.vio),...v.avisos.flatMap((a)=>[a.leyeron,a.vieron]),...v.archivos.map((a)=>a.aceptada?.confirmaron)].forEach(pasar);for(const p of v.pedidos)p.codigo=pasan.get(p.codigo)||p.codigo;}
v.pasajeros=filas.map((p)=>p.nombre);v.codigos=filas.map((p)=>p.codigo);v.otros=otros.map(({nombre,codigo,con})=>({nombre,codigo,con}));v.grupos=Object.keys(grupos).length?grupos:null;fijar();
const separadas=familias(v).length>0,quedan=new Set([...es].filter(([x,n])=>x.viaja&&n).map(([x])=>fs.find((f)=>f.includes(x.nombre))));
if(!fs.length&&separadas)for(const a of v.archivos)if(a.fue){if(!a.para&&v.pasajeros.includes(a.fue))a.para=a.fue;delete a.fue;}
if(!fs.length||separadas)return;
if(quedan.size<2){for(const x of[...v.archivos,...v.avisos,...v.sugeridos])if(x.para===TODOS||v.pasajeros.includes(x.para))x.para='';for(const a of sinDueno){soltarAceptada(a);a.compartir=false;}return;}
for(const a of v.archivos)if(a.para===TODOS)a.para='';else if(a.para&&!['factura','cotizacion'].includes(a.datos?.clase)&&v.pasajeros.includes(a.para)){a.fue=a.para;a.para='';}
}
const gente=(v)=>[...v.pasajeros.map((n,i)=>[n,v.codigos[i]||'',...(v.grupos?.[n]?[v.grupos[n]]:[])]),...v.otros.map((o)=>[o.nombre,o.codigo,o.con,'no viaja'])];
const contarFamilias=(v)=>familias(v).map((f)=>f.join(', ')).join(' / ').slice(0,1500),loQueVe=(v,o)=>(o.con===TODOS?'todo el viaje, menos lo que pagó cada uno':'lo de '+enLista(losDe(v,o.con)));
function corregir(v,anotar,u,x){
const cambio=(que,a,b)=>{if((a||'')!==(b||''))anotar(firma(u),!a?`Puso ${que}: ${b}`:!b?`Sacó ${que}: ${a}`:`Cambió ${que}: ${a} por ${b}`);};
if('destino'in x){const d=texto(x.destino,80);cambio('el destino',v.destino,d);v.destino=d;}
if('desde'in x||'hasta'in x){
const d='desde'in x?fechaBien(x.desde):v.desde,h='hasta'in x?fechaBien(x.hasta):v.hasta;if(d&&h&&h<d&&'hasta'in x)throw new NoSePuede('La vuelta no puede ser antes que la ida.');
cambio('las fechas',rango(v.desde,v.hasta),rango(d,h));v.desde=d;v.hasta=h;
}
if('vendido'in x){const otros=Array.isArray(x.vendidoEra)?v.vendido.filter((y)=>!x.vendidoEra.includes(y)):[],l=[...new Set([...(Array.isArray(x.vendido)?x.vendido:[]).map((y)=>texto(y,80)).filter(Boolean),...otros])].slice(0,40);
cambio('lo que se vendió',v.vendido.join(', '),l.join(', '));v.vendido=l;}
if('otros'in x&&!('pasajeros'in x))throw new NoSePuede('Falta la lista de pasajeros.');
if('pasajeros'in x){
if(Array.isArray(x.eran)&&fijo(x.eran)!==fijo(gente(v)))throw new NoSePuede('Otra persona cambió la lista de pasajeros mientras la editabas. Fijate cómo quedó y volvé a hacer tu cambio.',409);
const l=(y)=>{const q=(Array.isArray(y)?y:[]).map((p)=>({p,nombre:texto(p?.nombre,80),codigo:texto(p?.codigo,20).replace(/[.\-\s]/g,'')})).filter((z)=>z.nombre);if(q.length>120)throw new NoSePuede(`Son ${q.length}, y en una carpeta entran hasta 120 pasajeros y otros 120 que no viajan. No se guardó nada.`);return q;};
const filas=l(x.pasajeros).map(({p,...f})=>('familia'in p?{...f,familia:Math.min(120,Math.max(0,Math.trunc(Number(p.familia))||0))}:f));
const otros='otros'in x?l(x.otros).map(({p,...f})=>({...f,con:p.con===TODOS?TODOS:filas.find((q)=>q.nombre===p.con||(q.familia&&String(q.familia)===String(p.con)))?.nombre||(v.otros.some((o)=>o.nombre===f.nombre&&o.con===p.con)?p.con:'')})):structuredClone(v.otros);
const mal=[...filas,...otros].find((p)=>p.codigo&&!/^\d{4,12}$/.test(p.codigo));if(mal)throw new NoSePuede(`Para ${mal.nombre} van los últimos 4 números del documento, sin letras.`);
if('otros'in x)for(const o of otros){if(!o.codigo)throw new NoSePuede(`Para ${o.nombre} poné los últimos 4 números de su documento: sin eso no puede entrar.`);if(!o.con)throw new NoSePuede(`Elegí qué puede ver ${o.nombre}, que no viaja, o sacá su nombre de la lista.`);if(filas.some((p)=>p.nombre===o.nombre))throw new NoSePuede(`${o.nombre} está dos veces: como pasajero y entre los que no viajan.`);}
const igual=filas.find((p)=>filas.some((q)=>q.nombre===p.nombre&&(q.familia||0)!==(p.familia||0)));if(igual)throw new NoSePuede(`Hay dos que se llaman ${igual.nombre}, en familias distintas. Agregale algo al nombre de uno, por ejemplo «hijo», para que se sepa de quién es cada papel.`);
const todos=[...filas,...otros],enteros=todos.map((p)=>p.codigo);todos.forEach((p,i)=>{for(let n=4;n<enteros[i].length;n++)if(!enteros.some((q,j)=>j!==i&&q!==enteros[i]&&q.endsWith(enteros[i].slice(-n)))){p.codigo=enteros[i].slice(-n);break;}});
const antes=v.pasajeros.join(', '),otroNumero=todos.filter((f)=>gente(v).some(([n,k])=>n===f.nombre&&k!==f.codigo)).map((f)=>f.nombre),eran=v.pasajeros.length,juntos=contarFamilias(v),miraban=v.otros.map((o)=>[o.nombre,loQueVe(v,o),miraAAlguien(v,o)]);
ponerPasajeros(v,filas,otros);cambio('los pasajeros',antes,v.pasajeros.join(', '));if(otroNumero.length)anotar(firma(u),'Cambió los números para entrar de '+otroNumero.join(', '));
if(juntos!==contarFamilias(v))anotar(firma(u),familias(v).length?`Separó a los pasajeros en ${familias(v).length} familias: ${contarFamilias(v)}`:'Dejó de separar a los pasajeros por familia: todos ven lo mismo');
for(const o of v.otros){const y=miraban.find(([n])=>n===o.nombre),ve=loQueVe(v,o);if(!y)anotar(firma(u),`Agregó a ${o.nombre}, que no viaja. Ve ${ve}`);else if(!miraAAlguien(v,o)){if(y[2])anotar(firma(u),`${o.nombre}, que no viaja, dejó de entrar: miraba el viaje de alguien que ya no está en la lista`);}else if(y[1]!==ve||!y[2])anotar(firma(u),`${o.nombre}, que no viaja, ahora ve ${ve}`);}
for(const[n]of miraban)if(!v.otros.some((o)=>o.nombre===n))anotar(firma(u),`Sacó a ${n}, que no viaja`);
if(antes!==v.pasajeros.join(', ')){v.nombresDe='';if(eran!==filas.length)v.infantes=0;}
}
}
const seComparte=(a)=>!a.datos.muestra_precio&&!a.mirar&&seCompartiria(a);
async function sacar(rutas){if(rutas.length)try{await almacen.quitar(rutas);}catch(e){if(!(e instanceof SinAlmacen))throw e;await anotarParaBorrar(rutas);}}
const anotarParaBorrar=(rutas)=>ajustes.cambiar('porBorrar',{},(l)=>{for(const r of rutas)l[r]=ahora();});
async function terminarDeBorrar(mias=null){
const todas=mias||Object.keys(await ajustes.leer('porBorrar',{}));let n=0;
for(let i=0;i<todas.length;i+=500){
const l=todas.slice(i,i+500),estan=new Set((await almacen.varias([...new Set(l.map((r)=>r.split('/')[0]))])).flatMap(({datos:v})=>(v.constancia?[]:[...v.archivos,...(v.quitados||[])].map((a)=>ruta(v,a))))),van=l.filter((r)=>!estan.has(r));
await almacen.quitar(van);n+=van.length;
await ajustes.cambiar('porBorrar',{},(w)=>{for(const r of l)if(!estan.has(r)||(!mias&&w[r]<ahora()-36e5))delete w[r];});
}
return n;
}
const terminar=(rutas)=>terminarDeBorrar(rutas).catch((e)=>{if(!(e instanceof SinAlmacen))throw e;});
async function sacando(rutas,fn){if(rutas.length)await anotarParaBorrar(rutas);const r=await fn();if(rutas.length)await terminar(rutas);return r;}
async function sinCarpeta(){
const l=await almacen.huerfanos();if(l.length>50){await vigilar.alertar('huerfanos',`Hay ${l.length} archivos guardados que no están en ninguna carpeta. Si se volvió a una copia anterior de la base, son de los viajes que faltan: no se borran solos.`);return 0;}
return sacando(l,()=>l.length);
}
async function recibir(id,u,{nombre,bytes,reemplaza=''}){
const tipo=tipoReal(bytes);if(!tipo)throw new NoSePuede(/\.(docx?|odt|eml|msg|xlsx?|html?)$/i.test(nombre||'')?'Ese tipo de archivo no sirve. Abrilo, guardalo como PDF y subí el PDF.':'Se pueden subir PDF, JPG, PNG o WEBP.');
const a={id:alAzar(6),nombre:texto(nombre,120)||'archivo.'+EXT[tipo],tipo,pesa:bytes.length,huella:huella(bytes),quien:u.rol==='operaciones'?'operaciones':'vendedor',subio:u.nombre,cuando:cuando(),rev:1,compartir:false,para:'',datos:null,leyo:'',mirar:false,motivo:'No se leyó.',...(reemplaza?{reemplaza}:{})};
const entra=(v)=>{if(v.cerrada)throw new NoSePuede('La carpeta está cerrada. Volvé a abrirla para sumar archivos.',409);if(v.archivos.some((x)=>x.huella===a.huella))throw new NoSePuede('Ese archivo ya está en la carpeta.');if(v.archivos.length>=TOPE_ARCHIVOS||v.archivos.length+v.quitados.length>=TOPE_ARCHIVOS*1.5)throw new NoSePuede(`La carpeta llegó a ${TOPE_ARCHIVOS} archivos.`);if(reemplaza)archivoDe(v,reemplaza);};
const v0=await traer('id',id);entra(v0);
try{await almacen.subir(ruta(v0,a),bytes,tipo);vigilar.anduvo('archivos');}catch(e){await vigilar.fallo('archivos','No se pueden guardar archivos nuevos. Puede ser el tope de espacio o de gasto de Supabase: mirá «Conexiones».');throw e;}
try{await cambiar(id,(v,anotar)=>{entra(v);v.archivos.push(structuredClone(a));cargoOperaciones(v,a);anotar(firma(u),'Subió '+nombreDe(a));});}catch(e){
const quedo=await almacen.buscar('id',id).then((x)=>(x?.datos.archivos.some((y)=>y.id===a.id)?'si':'no'),()=>'?');
if(quedo==='no')await sacar([ruta(v0,a)]).catch(()=>{});if(quedo!=='si')throw e;
}
return leerArchivo(id,a.id,u,bytes);
}
async function leerArchivo(id,aid,u,bytes=null){
const v0=await traer('id',id),a0=archivoDe(v0,aid),b=bytes||await almacen.bajar(ruta(v0,a0));let datos,leyo='ia',mirar=false,motivo='';
if(ejemplos[a0.huella]){datos=limpiar(ejemplos[a0.huella]);leyo='ejemplo';}else{
const texto=a0.tipo==='application/pdf'?await unPdf(()=>textoPdf(b)):'',largo=(texto||'').split('\f').length>HOJAS+1;mirar=traeCuenta(texto)?'plata':largo?'largo':texto===false?'clave':!texto;
try{
if(largo)throw new ErrorDeLectura(`Tiene más de ${HOJAS} hojas.`,{delArchivo:true});
if(mirar==='clave')throw new ErrorDeLectura('Pide una contraseña para abrirse, y el pasajero no va a poder. Abrilo, elegí «Imprimir» y «Guardar como PDF», y subí ése.',{delArchivo:true});
const no=config.clave&&await vigilar.frenar(u,'lee');if(no)throw new ErrorDeLectura(no,{tope:true});
if(config.clave&&(await almacen.contar('lecturas:'+hoy(),172800)).n>config.lecturasPorDia){await vigilar.alertar('lecturas',`Se llegó al tope de ${config.lecturasPorDia} lecturas de hoy. Los archivos que suban hasta mañana se completan a mano.`);throw new ErrorDeLectura('Se llegó al tope de lecturas de hoy.',{tope:true});}
const r=await lector({tipo:a0.tipo,base64:b.toString('base64')},{hoy:hoy(),clave:config.clave,marca});datos=r.datos;vigilar.anduvo('ia');
await ajustes.cambiar('uso',{},(x)=>{const k=hoy().slice(0,7),n=(x[k]??={lecturas:0,entrada:0,salida:0});n.lecturas++;n.entrada+=r.tokens.entrada;n.salida+=r.tokens.salida;}).catch(()=>{});
datos.muestra_precio=muestraCosto(texto,datos.clase)??datos.muestra_precio;
}catch(e){
if(!(e instanceof ErrorDeLectura))throw e;motivo=e.message+(mirar==='clave'?'':' Completalo a mano.');if(e.cuenta)await vigilar.fallo('ia',e.message+' Hasta que se arregle, los archivos se completan a mano.',true);else if(config.clave&&!e.tope&&!e.delArchivo)await vigilar.fallo('ia',`La lectura automática falló tres veces seguidas: ${e.message} Los archivos se están completando a mano.`);}
if(typeof mirar==='boolean'&&tienePedido(datos,texto))mirar='salud';
}
return conAviso(await cambiar(id,(v,anotar)=>{
const a=archivoDe(v,aid);if(a.leyo==='mano'||(a.rev||1)!==(a0.rev||1))return null;
if(!datos){a.motivo=motivo;a.mirar=mirar;return null;}
Object.assign(a,{datos,impresos:[...datos.nombres],leyo,mirar,motivo:'',rev:(a.rev||1)+1,retenido:true});a.compartir=seComparte(a);
cargoOperaciones(v,a);
return reemplazar(v,a,anotar,u);
}));
}
function sugerir(v,era,a,viejo=a){
const Q=quienVe(v),de=[viejo,a].map((x)=>deUna(v,Q.de(x))),para=de[0]===de[1]?de[0]:'',c=v.sugeridos.flatMap((s)=>s.cambios||[]).find((x)=>x.a===viejo.id);
for(const s of v.sugeridos)s.cambios=(s.cambios||[]).filter((x)=>x!==c);let s=v.sugeridos.find((x)=>x.para===para);if(!s)v.sugeridos.push(s={para,cambios:[]});
s.cuando=cuando();s.cambios.push({a:a.id,era:c?.era||comoEra(era)});return{para};
}
const deUna=(v,q)=>(q?.length&&String(losDe(v,q[0]))===String(q)?q[0]:'');
const conAviso=([v,r])=>({v,aviso:r?avisoSugerido(v,v.sugeridos.find((s)=>s.para===r.para)||{}):''});
const selloCambio=(v,c)=>{const a=v.archivos.find((x)=>x.id===c.a);return a?.datos&&!a.retenido?huella(fijo([c,comoEra(a.datos)])).slice(0,12):'';};
function usarEnVezDe(v,anotar,u,aid,viejo){
const a=archivoDe(v,aid),b=archivoDe(v,viejo);if(a===b||!a.datos||!b.datos||a.datos.clase!==b.datos.clase)throw new NoSePuede('Esos dos archivos no se pueden reemplazar entre sí.');
a.reemplaza=b.id;return reemplazar(v,a,anotar,u);
}
function reemplazar(v,nuevo,anotar,u){
const viejo=nuevo.reemplaza&&nuevo.datos&&v.archivos.find((x)=>x.id===nuevo.reemplaza);if(!viejo)return null;
delete nuevo.reemplaza;nuevo.cambio=true;
if(viejo.para&&(viejo.para===TODOS||personas(v).some((p)=>p.nombre===viejo.para)))nuevo.para=viejo.para;else sigueSiendoDe(v,quienVe(v).de(viejo),nuevo);if(viejo.fue)nuevo.fue=viejo.fue;
v.archivos=v.archivos.filter((x)=>x!==viejo);v.quitados.push({...viejo,compartir:false,quitado:cuando()});anotar(firma(u),`Reemplazó ${nombreDe(viejo)} por ${nombreDe(nuevo)}`);
return entregada(v)&&viejo.datos&&!viejo.retenido?sugerir(v,viejo.datos,nuevo,viejo):null;
}
function sigueSiendoDe(v,eran,a){const de=deUna(v,eran);if(de&&!a.para&&!quienVe(v).dice(a))a.para=de;}
const CAMPOS={empresa:'la empresa',confirmacion:'el código',destino:'el destino',nombres:'los nombres',cantidad:'para cuántas personas es',opciones:'las opciones',incluye:'lo que incluye',momentos:'los horarios'},alReves=(f)=>(f||'').split('-').reverse().join('/');
const unMomento=(m)=>{
const fin=[m.hasta_fecha!==m.fecha&&alReves(m.hasta_fecha),m.hasta_hora].filter(Boolean).join(' ');
return[[alReves(m.fecha),m.hora].filter(Boolean).join(' ')+(fin&&' a '+fin),[m.desde,m.hasta].filter(Boolean).join(' a '),esSensible(m.detalle)?'':m.detalle].filter(Boolean).join(', ');
};
const enLetras=(l)=>l.map((y)=>(!y||typeof y!=='object'?String(y||''):'hora'in y?unMomento(y):[CLASES[y.clase],y.detalle].filter(Boolean).join(': '))).filter(Boolean).join('; ')||'vacío';
function queCambio(a,b){
const son=(x)=>(Array.isArray(x)?x:[x]),faltan=(l,m)=>l.filter((x)=>!m.some((y)=>fijo(y)===fijo(x)));
return Object.keys(CAMPOS).filter((k)=>fijo(a[k])!==fijo(b[k])).map((k)=>{const[p,q]=[son(a[k]),son(b[k])],decia=enLetras(faltan(p,q)),dice=enLetras(faltan(q,p));return`. Cambió ${CAMPOS[k]}`+(decia===dice?'':`: ${decia} por ${dice}`);}).join('').slice(0,1500);
}
function corregirArchivo(v,anotar,u,aid,x){
const a=archivoDe(v,aid);let aviso=null;
if(x.datos){
if(Number.isInteger(x.rev)&&x.rev!==(a.rev||1))throw new NoSePuede('Otra persona cambió este archivo mientras lo editabas. Fijate cómo quedó.',409);
const eran=a.datos&&!a.para?quienVe(v).de(a):null,antes=a.datos&&limpiar(a.datos),d=limpiar({...x.datos,muestra_precio:antes?.muestra_precio||false}),nuevoTipo=antes&&antes.clase!==d.clase,igual=!!antes&&fijo(antes)===fijo(d),yaVisto=a.leyo==='mano';
if(a.aceptada&&fijo([antes.incluye,antes.opciones])!==fijo([d.incluye,d.opciones])&&Object.keys(a.aceptada.confirmaron).length){(a.confirmo??=[]).push({...a.aceptada,incluye:antes.incluye});a.aceptada={...a.aceptada,confirmaron:{}};anotar(firma(u),'Cambió la cotización que ya estaba confirmada. Hay que volver a confirmarla');}
Object.assign(a,{datos:d,leyo:'mano',motivo:'',rev:(a.rev||1)+1});if(!antes){a.retenido=true;cargoOperaciones(v,a,u);}else sigueSiendoDe(v,eran,a);
if(nuevoTipo&&(antes.clase==='cotizacion'||d.clase==='cotizacion'||d.clase==='documento')){soltarAceptada(a,antes.incluye);a.compartir=false;}
if(!antes){
a.compartir=x.compartir===true&&!['cotizacion','documento'].includes(d.clase)&&!['plata','clave','salud'].includes(a.mirar);if(a.compartir)a.para=aNombreDe(v,a)||a.para;
if(a.compartir&&d.clase==='factura'&&quienVe(v).de(a)?.length===0)a.compartir=false;
}
if(!igual||!yaVisto)anotar(firma(u),(!antes?'Completó':igual?'Revisó y dejó igual':'Corrigió')+' los datos de '+nombreDe(a)+(antes?queCambio(antes,d):''));aviso=reemplazar(v,a,anotar,u)||(antes&&entregada(v)&&!a.retenido?sugerir(v,antes,a):null);
}else if(typeof x.compartir==='boolean'){
if(x.compartir&&!a.datos)throw new NoSePuede('Primero completá qué es este archivo.');
if(x.compartir&&a.datos.clase==='cotizacion')throw new NoSePuede('La cotización se muestra cuando marcás que es la que aceptó el pasajero.');
if(x.compartir&&a.datos.clase==='documento')throw new NoSePuede('Un documento de identidad no se comparte.');
const de=x.compartir&&!a.compartir&&typeof x.para!=='string'?aNombreDe(v,a):'';if(de)a.para=de;
if(x.compartir&&!a.compartir&&a.datos.clase==='factura'&&!x.para&&quienVe(v).de(a)?.length===0)throw new NoSePuede('Elegí primero quién la ve: las familias están separadas y la factura no dice de cuál es.');
if(a.compartir!==x.compartir)anotar(firma(u),(x.compartir?'Compartió ':'Dejó de compartir ')+nombreDe(a)+(de?'. La ve sólo '+enLista(losDe(v,de)):''));a.compartir=x.compartir;
}
if(typeof x.para==='string'){const para=quienEs(v,x.para);delete a.fue;if((a.para||'')!==para){a.para=para;anotar(firma(u),`${nombreDe(a)} lo ve ${para&&para!==TODOS?'sólo '+enLista(losDe(v,para)):'todo el grupo'}`);}}
return aviso;
}
function quienEs(v,para){if(!para||para===TODOS)return para&&familias(v).length?TODOS:'';if(!personas(v).some((p)=>p.nombre===para))throw new NoSePuede('Ese pasajero no está en la lista.');return para;}
async function quitar(id,u,aid){
const seGuarda=(w,a)=>entregada(w)&&!!a.datos&&(a.datos.clase!=='documento'||!!a.salio),v0=await traer('id',id),a0=archivoDe(v0,aid);
return conAviso(await sacando(seGuarda(v0,a0)?[]:[ruta(v0,a0)],()=>cambiar(id,(w,anotar)=>{
const a=archivoDe(w,aid),otro=repetidos(w).find((x)=>x.viejo===a)?.nuevo,queda=seGuarda(w,a);
w.archivos=w.archivos.filter((x)=>x!==a);if(queda)w.quitados.push({...a,compartir:false,quitado:cuando()});
anotar(firma(u),'Quitó '+nombreDe(a)+(queda?'. Queda guardado en el respaldo':''));
return otro&&entregada(w)?sugerir(w,a.datos,otro,a):null;
})));
}
async function eliminarArchivo(id,u,aid,motivo){
const m=texto(motivo,300);if(!m)throw new NoSePuede('Escribí por qué se elimina.');
const cual=(w)=>{const a=[...w.archivos,...w.quitados].find((x)=>x.id===aid);if(!a)throw new NoSePuede('Ese archivo no está en la carpeta.',404);return a;},v0=await traer('id',id);
return(await sacando([ruta(v0,cual(v0))],()=>cambiar(id,(w,anotar)=>{
const a=cual(w);w.archivos=w.archivos.filter((x)=>x.id!==aid);w.quitados=w.quitados.filter((x)=>x.id!==aid);anotar(firma(u),`Eliminó para siempre un archivo${a.datos?' de '+CLASES[a.datos.clase].toLowerCase():''}. Código: ${a.huella.slice(0,16)}. Motivo: ${m}`);
})))[0];
}
async function borrar(id,quien,motivo,sigue=()=>true){
for(let i=0;i<12;i++){
const x=await almacen.buscar('id',id);if(!x)return false;const v={...VACIO(),...x.datos};if(!sigue(v))return false;
const rutas=[...new Set([...[...v.archivos,...v.quitados].map((a)=>ruta(v,a)),...await almacen.archivosDe(id).catch((e)=>{console.error('SUELTOS sin mirar:',e.message);return[];})])];if(rutas.length)await anotarParaBorrar(rutas);
if(await almacen.borrar(id,x.version,v.de?null:{cuando:cuando(),id,ficha:v.ficha,quien,motivo,archivos:rutas.length,entregada:entregada(v)})){ajustes.olvidar('borradas');if(rutas.length)await terminar(rutas);return true;}
}
throw new NoSePuede('Hay muchas personas cambiando esta carpeta a la vez. Probá de nuevo.',409);
}
const conEl=(v,nombre)=>[...new Set([...personas(v).map((p)=>p.nombre),nombre])];
const esEl=(v,nombre)=>{const l=conEl(v,nombre);return(n)=>elUnico(l,n)===nombre&&(mismoNombre(nombre,n)||!!casiSinDudas(n,[nombre]));};
const puedeSer=(v,nombre)=>{const l=conEl(v,nombre);return(n)=>cuales(l,n).includes(nombre);};
const losQueSeFueron=(v)=>[...new Set(deLosQueSeFueron(v).map((a)=>a.para))].filter((n)=>n!==SIN_NOMBRE);
const laPersona=(v,nombre)=>{const p=personas(v).find((x)=>x.nombre===nombre)||(losQueSeFueron(v).includes(nombre)&&{nombre,codigo:'',quienes:[nombre]});if(!p)throw new NoSePuede('Esa persona no está en la lista.',404);return p;};
async function datosDe(v,nombre){
const p=laPersona(v,nombre),suyo=esEl(v,nombre);
return{agencia:marca.agencia,...aca,hoy:cuando(),nombre,ficha:v.ficha,destino:v.destino,fechas:rango(v.desde,v.hasta),numeros:p.codigo,saldos:v.saldos.filter((s)=>s.para===nombre).map(contarSaldo),seBorra:rango(seBorra(v)),
archivos:[...v.archivos,...v.quitados].filter((a)=>a.datos&&(a.para===nombre||a.datos.nombres.some(puedeSer(v,nombre)))).map((a)=>({id:a.id,que:[CLASES[a.datos.clase],a.datos.empresa].filter(Boolean).join(', '),cuando:a.cuando,deVarios:a.datos.nombres.some((n)=>!suyo(n))})),
hizo:(await almacen.historial(v.id)).filter((h)=>h.quien.split(' o ').includes(nombre)).map((h)=>({cuando:h.cuando,que:h.que.replace(/\[archivo [0-9a-f]{8}\]/g,'un archivo')}))};
}
async function sacarPersona(id,u,nombre,motivo){
const m=texto(motivo,300);if(!m)throw new NoSePuede('Escribí por qué se borra.');const v0=await traer('id',id);laPersona(v0,nombre);
const suyos=(w)=>{const solo=losDe(w,nombre).length===1,suyo=esEl(w,nombre);return[...w.archivos,...w.quitados].filter((a)=>(solo&&a.para===nombre)||(a.datos?.nombres.length>0&&a.datos.nombres.every(suyo)));};
const[v,quedan]=await sacando(suyos(v0).map((a)=>ruta(v0,a)),()=>cambiar(id,(w,anotar)=>{
const k=laPersona(w,nombre).codigo||w.otros.find((o)=>o.nombre===nombre)?.codigo,van=suyos(w),quedan=[...new Set([...w.archivos,...w.quitados].filter((a)=>!van.includes(a)&&a.datos?.nombres.some(puedeSer(w,nombre))).map((a)=>CLASES[a.datos.clase].toLowerCase()+(a.datos.nombres.length>1?' de varias personas':' que puede ser de otra persona')))];
if([...w.archivos,...w.quitados].some((a)=>[a.aceptada,...(a.confirmo||[])].some((x)=>x?.confirmaron[k])))quedan.push('lo que confirmó');quedan.push('lo que quedó anotado en el historial');
w.archivos=w.archivos.filter((a)=>!van.includes(a));w.quitados=w.quitados.filter((a)=>!van.includes(a));
ponerPasajeros(w,w.pasajeros.map((n,i)=>({nombre:n,codigo:w.codigos[i]||''})).filter((p)=>p.nombre!==nombre),w.otros.filter((o)=>o.nombre!==nombre));w.nombresDe='';w.atlas={...w.atlas,pendiente:false};delete w.numeros[nombre];delete w.puso.lista;
for(const a of[...w.archivos,...w.quitados]){if(a.para===nombre)a.para=SIN_NOMBRE;if(a.fue===nombre)delete a.fue;}for(const o of w.otros)if(o.con===nombre)o.con=SIN_NOMBRE;
for(const a of van)delete w.vio[a.id];w.porAvisar=w.porAvisar.filter((x)=>!x.que.includes(nombre));
for(const x of[...w.pedidos,...Object.values(w.vio).flatMap((y)=>Object.values(y))])x.quien=String(x.quien||'').split(' o ').filter((n)=>n!==nombre).join(' o ');
w.pedidos=w.pedidos.filter((p)=>p.quien);w.descartes=w.descartes.filter((x)=>!partesDe(nombre).every((p)=>x.toUpperCase().includes(p.toUpperCase())));
if(k&&!personas(w).some((p)=>p.codigo===k)){delete w.visitas.con[k];delete w.visitas.desde?.[k];for(const a of w.avisos){delete a.leyeron[k];delete a.vieron?.[k];}for(const x of Object.values(w.vio))delete x[k];}
anotar(firma(u),`Sacó a una persona que pidió que se borren sus datos, y eliminó ${van.length===1?'1 archivo suyo':van.length+' archivos suyos'}. Motivo: ${m}`);return quedan;
}));
return{v,quedan};
}
function retenerla(v,anotar,u,x){if(!!v.guardar===!!x.si)return;v.guardar=x.si?{cuando:cuando(),quien:firma(u)}:null;anotar(firma(u),x.si?'Pidió que esta carpeta no se borre sola, por un reclamo':'Volvió a dejar que la carpeta se borre sola cuando cumpla el plazo');}
function seBorra(v){
if(!config.borrarMeses||v.guardar||v.de)return'';const meses=v.constancia?Math.max(config.pruebaAnios*12,config.borrarMeses):config.borrarMeses,abierta=v.creado.slice(0,10),f=v.hasta||(v.desde&&masDias(v.desde,60)),[a,m,d]=(f&&f>=abierta?f:masDias(abierta,365)).split('-').map(Number);
return new Date(Date.UTC(a,m-1+meses,d)).toISOString().slice(0,10);
}
async function vencer(id,toca){
const x=await almacen.buscar('id',id),v0=x&&{...VACIO(),...x.datos};if(!v0||!toca(v0))return false;
if(v0.constancia||!config.pruebaAnios||!entregada(v0))return borrar(id,'Sistema',`Pasaron ${v0.constancia&&config.pruebaAnios?config.pruebaAnios+' años':config.borrarMeses+' meses'} de la vuelta`,toca);
const rutas=[...v0.archivos,...v0.quitados].map((a)=>ruta(v0,a));
return(await sacando(rutas,()=>cambiar(id,(w,anotar)=>{
if(w.constancia||!toca(w)||[...w.archivos,...w.quitados].some((a)=>!rutas.includes(ruta(w,a))))return false;
dejarConstancia(w);anotar('Sistema',`Pasaron ${config.borrarMeses} meses de la vuelta: se borraron los archivos y los números de documento. Queda esta constancia`);return true;
})))[1];
}
function dejarConstancia(w){
const n=new Map(),otro=(k)=>{if(k&&!n.has(k))n.set(k,'p'+(n.size+1));return k?n.get(k):'';},en=(o)=>Object.fromEntries(Object.entries(o||{}).map(([k,x])=>[otro(k),x]));
const limpio=(a)=>({...a,nombre:a.datos?CLASES[a.datos.clase]:'Archivo sin leer',motivo:'',datos:a.datos&&{...a.datos,confirmacion:''},...(a.aceptada&&{aceptada:{...a.aceptada,confirmaron:en(a.aceptada.confirmaron)}}),...(a.confirmo&&{confirmo:a.confirmo.map((c)=>({...c,confirmaron:en(c.confirmaron)}))})});
Object.assign(w,{constancia:{cuando:cuando()},clave:alAzar(16),codigos:w.codigos.map(otro),otros:w.otros.map((o)=>({...o,codigo:otro(o.codigo)})),numeros:{},archivos:w.archivos.map(limpio),quitados:w.quitados.map(limpio),avisos:w.avisos.map((a)=>({...a,leyeron:en(a.leyeron),vieron:en(a.vieron)})),pedidos:w.pedidos.map((p)=>({...p,codigo:otro(p.codigo)})),vio:Object.fromEntries(Object.entries(w.vio).map(([k,x])=>[k,en(x)])),
visitas:{...w.visitas,con:en(w.visitas.con),desde:{}},saldos:[],sugeridos:[],porAvisar:[],descartes:[],pasan:[],presto:{},trabado:'',atlas:{...w.atlas,pendiente:false}});
}
const borrarSinEntregar=(id,u,vio)=>borrar(id,firma(u),'No se había entregado',(v)=>{
if(u.rol==='vendedor'&&!v.de&&v.archivos.some((a)=>a.quien==='operaciones'))throw new NoSePuede('Tiene papeles que cargó Operaciones: desde acá no se borra. Si no es tuya, pasásela a quien la vendió.',409);
if(entregada(v))throw new NoSePuede('Esta carpeta ya la tiene el pasajero: queda guardada como respaldo.',409);if(Number.isInteger(vio)&&v.archivos.length>vio)throw new NoSePuede('Mientras la mirabas se sumaron archivos. Fijate antes de borrarla.',409);return true;
});
const selloCot=(a)=>huella(fijo([a.huella,a.aceptada.opcion,a.datos.incluye])).slice(0,12);
function soltarAceptada(a,incluye=a.datos.incluye){if(Object.keys(a.aceptada?.confirmaron||{}).length)(a.confirmo??=[]).push({...a.aceptada,incluye});delete a.aceptada;}
function aceptar(v,anotar,u,x){
const a=archivoDe(v,x.archivo);if(a.datos?.clase!=='cotizacion')throw new NoSePuede('Ese archivo no es una cotización.');
if(x.si===false){soltarAceptada(a);a.compartir=false;return void anotar(firma(u),'Desmarcó como aceptada '+nombreDe(a));}
const opcion=texto(x.opcion,120),para=quienEs(v,texto(x.para,80)),suyos=para&&para!==TODOS?losDe(v,para):null,mismos=(p)=>(suyos?suyos.includes(p):!p||p===TODOS);if(a.datos.opciones.length>1&&!a.datos.opciones.includes(opcion))throw new NoSePuede('Elegí cuál de las opciones aceptó.');
const cual=opcion||a.datos.opciones[0]||'';if(a.aceptada&&a.compartir&&a.aceptada.opcion===cual&&(a.para||'')===para)return;
a.para=para;
if(a.aceptada)soltarAceptada(a);for(const b of v.archivos)if(b!==a&&b.aceptada&&mismos(b.para)){soltarAceptada(b);b.compartir=false;}
a.aceptada={cuando:cuando(),opcion:cual,por:firma(u),confirmaron:{}};a.compartir=true;
anotar(firma(u),`Marcó como aceptada por ${suyos?enLista(suyos):'el pasajero'} `+nombreDe(a)+(a.aceptada.opcion?', '+a.aceptada.opcion:''));
}
function descartar(v,anotar,u,x,m){
const k=String(x.k||'').slice(0,12000),a=[...m.activas,...m.descartadas].find((y)=>y.k===k);if(k.startsWith('avisar:')&&a&&x.si){v.sugeridos=v.sugeridos.filter((s)=>`avisar:${s.cuando}:${s.para}`!==k);return void anotar(firma(u),`Dijo que ya le avisó al pasajero: «${a.d}»`);}
const p=m.pide.find((y)=>y.k===k),q=a||p;if(!q||(a&&!a.no&&x.si))return;
const ks=k.startsWith('facturas:')?k.slice(9).split('|').map((i)=>'decidir:'+i):[k];v.descartes=v.descartes.filter((y)=>!ks.includes(y));if(x.si)v.descartes.push(...ks);
if(k.startsWith('mirar:')&&x.si)archivoDe(v,k.slice(6)).compartir=true;
if(k.startsWith('texto:')&&x.si){const b=archivoDe(v,k.split(':')[1]);if(b.mirar==='salud')b.compartir=true;}
if(k.startsWith('trabado:')&&x.si)v.trabado='';
if(k.startsWith('sincodigo:'))for(const n of k.slice(10).split('|'))if(x.si)v.numeros[n]='';else if(v.numeros[n]==='')delete v.numeros[n];
const t=a?sinNombres(v,`${a.t}: ${a.d}`):CLASES[p.clase]+(p.detalle?': '+p.detalle:'');anotar(firma(u),x.si?`${t.replace(/\.$/,'')}. Marcó «${q.no}»`:'Volvió a marcar: '+t);
}
const selloSaldo=(s)=>[s.importe,s.moneda,s.vence,s.para].join('|'),selloSaldos=(v)=>v.saldos.map(selloSaldo).join('/');
function ponerSaldo(v,anotar,u,x){
const s=x.id?v.saldos.find((y)=>y.id===x.id):null;if((x.id&&!s)||(typeof x.eran==='string'&&x.eran!==(s?selloSaldo(s):selloSaldos(v))))throw new NoSePuede('Otra persona cambió el saldo mientras lo mirabas. Fijate cómo quedó.',409);
if(x.pagado||x.quitar){if(!s)return;v.saldos=v.saldos.filter((y)=>y!==s);return void anotar(firma(u),(x.pagado?'Marcó como pago el saldo: ':'Sacó el saldo, cargado por error: ')+contarSaldo(s)+(s.para?'. Lo veía '+s.para:''));}
const importe=leerImporte(x.importe),vence=fechaBien(x.vence),para=texto(x.para,80);
const M=P.monedas,moneda=x.moneda||Object.keys(M)[0],escribio=monedaEscrita(x.importe,Object.keys(M));if(!Object.hasOwn(M,moneda))throw new NoSePuede('Elegí la moneda.');
if(!importe||importe>TOPE_SALDO(moneda))throw new NoSePuede('Poné cuánto falta pagar, por ejemplo 1.200 o 1.200,50.');
if(escribio&&escribio!==moneda)throw new NoSePuede(`Escribiste «${texto(x.importe,20)}» y elegiste ${M[moneda].toLowerCase()}. Fijate cuál va.`);if(!v.pasajeros.length)throw new NoSePuede('Primero cargá los pasajeros en «Datos del viaje»: el saldo lo ve uno solo.');
if(!personas(v).some((p)=>p.nombre===para))throw new NoSePuede('Elegí quién lo ve.');if(!vence)throw new NoSePuede('Poné hasta cuándo tiene para pagar.');if(vence<hoy()&&vence!==s?.vence)throw new NoSePuede('Ese día ya pasó. Fijate la fecha.');
const n={id:s?.id||alAzar(6),importe,moneda,vence,para,solo:vence===vencePorDefecto(v.desde,DIAS_SALDO,hoy()),desde:v.desde,cuando:cuando(),vio:'',aviso:''};if(s&&selloSaldo(s)===selloSaldo(n))return;
if(v.saldos.some((y)=>y!==s&&selloSaldo(y)===selloSaldo(n)))throw new NoSePuede('Ese saldo ya está cargado.');if(!s&&v.saldos.length>=120)throw new NoSePuede('Hay demasiados saldos en esta carpeta.');
v.saldos=s?v.saldos.map((y)=>(y===s?n:y)):[...v.saldos,n];anotar(firma(u),`${s?`Cambió el saldo. Era ${contarSaldo(s)}. Ahora es`:'Cargó un saldo pendiente:'} ${contarSaldo(n)}. Lo ve ${para}`);
}
function seguirSaldo(v,anotar){
const estan=v.saldos.length?personas(v).map((p)=>p.nombre):[];
for(const s of v.saldos){
if(s.para&&!estan.includes(s.para))s.para='';
if(!s.solo||!v.desde||v.desde===s.desde)continue;s.desde=v.desde;const n=vencePorDefecto(v.desde,DIAS_SALDO,hoy());if(n===s.vence)continue;
Object.assign(s,{vence:n,vio:'',aviso:''});anotar('Sistema',n?`Cambió la salida: el saldo ahora vence el ${rango(n)}`:'Cambió la salida: el saldo quedó sin vencimiento, hay que ponerlo');
}
}
function avisar(v,anotar,u,x){
if(x.quitar){const a=v.avisos.find((y)=>y.id===x.quitar&&y.activo);if(!a)throw new NoSePuede('Ese aviso ya no está.',404);a.activo=false;return void anotar(firma(u),`Dejó de mostrar el aviso «${a.texto}»`);}
const t=conRenglones(x.texto,600);if(!t)throw new NoSePuede('Escribí el aviso.');const para=quienEs(v,texto(x.para,80));if(!personas(v).some((p)=>p.codigo&&esPara(v,para,p.quienes)))throw new NoSePuede('Todavía no puede entrar ningún pasajero: faltan los números de su documento.');
const toca=v.sugeridos.filter((s)=>!para||para===TODOS||s.para===para),dice=toca.flatMap((s)=>porDecir(v,s)).filter((c)=>t.includes(c.ahora)),de=dice.every((c)=>c.son.length)?[...new Set(dice.flatMap((c)=>c.son))]:[],vio=Array.isArray(x.vio)?x.vio.map(String):null;
const dichos=(c)=>!vio||vio.includes(selloCambio(v,c)),cuenta=toca.flatMap((s)=>s.cambios.filter(dichos)).map((c)=>c.a);
for(const s of toca)s.cambios=s.cambios.filter((c)=>!dichos(c));v.sugeridos=v.sugeridos.filter((s)=>s.cambios.length);
if(v.avisos.some((a)=>a.activo&&a.texto===t&&(a.para||'')===para))return;
v.avisos.push({id:alAzar(6),texto:t,para,cuando:cuando(),activo:true,leyeron:{},...(de.length?{de}:{}),...(cuenta.length?{cuenta}:{})});anotar(firma(u),`Avisó a ${para&&para!==TODOS?enLista(losDe(v,para)):'los pasajeros'}: «${t}»`);
}
const noSeManda=()=>(config.publicada&&faltaPrivacidad(marca,config.borrarMeses).length?'Todavía no se puede mandar ningún link: falta completar la página «Qué hacemos con tus datos». Avisale a un administrador.':'');
const porQueNo=(v,vend)=>noSeManda()||(!v.archivos.some((a)=>a.compartir&&a.datos&&!a.retenido)?'Todavía no hay ningún archivo para que el pasajero descargue.':!personas(v).some((p)=>p.codigo)?'Faltan los números del documento de al menos un pasajero: es lo que pone para entrar.':!contacto(vend)?'El pasajero no tiene a quién escribirle: falta el celular del vendedor.':'');
async function mandar(v,u,x){
if(v.cerrada)throw new NoSePuede('La carpeta está cerrada.',409);const no=porQueNo(v,await vendedorDe(v));if(no)throw new NoSePuede(no,noSeManda()?409:400);
if(!String(x.texto||'').includes(linkDe(v)))throw new NoSePuede('No lo pegues: a ese mensaje le falta el link, o tiene uno que ya no sirve. Te lo dejé escrito de nuevo, copialo otra vez.',409);
return(await cambiar(v.id,(w,anotar)=>{const a=x.aviso&&w.avisos.find((y)=>y.id===x.aviso);if(a)a.mando=cuando();else w.enviado=cuando();w.mandada||=cuando();anotar(firma(u),`Copió el ${a?'aviso':'mensaje'} para mandar: `+texto(String(x.texto||'').replaceAll(linkDe(w),'(link de la carpeta)'),1500));}))[0];
}
function cerrar(v,anotar,u,x){
if(x.abrir){if(!v.cerrada)return;v.cerrada=null;return void anotar(firma(u),'Volvió a abrir la carpeta');}
if(!Object.hasOwn(MOTIVOS,x.motivo))throw new NoSePuede('Elegí por qué se cierra.');const nota=texto(x.nota,300);
v.cerrada={cuando:cuando(),quien:firma(u),motivo:x.motivo};anotar(firma(u),`Cerró la carpeta. ${MOTIVOS[x.motivo]}${nota?': '+nota:''}. El pasajero ya no ve el viaje`);
}
async function pasarA(v,u,email){
const n=(await usuarios()).find((x)=>x.email===email&&x.activo);if(!n)throw new NoSePuede('Ese vendedor no está en la lista.');
return(await cambiar(v.id,(w,anotar)=>{if(w.vendedor.email===n.email)return;anotar(firma(u),`Pasó la carpeta de ${w.vendedor.nombre||'nadie'} a ${n.nombre}`);const i=w.eran.indexOf(n.email);w.eran=i<0?[...w.eran,w.vendedor.email].filter(Boolean).slice(-10):w.eran.slice(0,i);w.vendedor={email:n.email,nombre:n.nombre,celular:n.celular};w.visto=w.tomo='';for(const s of w.saldos)s.aviso='';}))[0];
}
const sinAbrir=(v,codigo,a,deQuienEs,quienes,guardado=false)=>{const entro=codigo&&v.visitas.desde?.[codigo],y=v.vio[a.id]?.[codigo];return!!entro&&a.salio>entro&&a.datos.clase!=='cotizacion'&&(!deQuienEs||quienes.includes(deQuienEs))&&(!y||(guardado&&!!y.guardo));};
const deOperaciones=(v)=>v.archivos.filter((a)=>a.quien==='operaciones'&&a.cuando>(v.visto||'')).map((a)=>a.id);
const conVendedor=async(v)=>({...v,vendedor:await vendedorDe(v)});
const conOperaciones=async()=>(await usuarios()).some((u)=>u.activo&&u.rol==='operaciones');
async function estado(v0){
const v=await conVendedor(v0),bok=await ajustes.leer('bok',null),r=revisar(v,bok,hoy(),!!contacto(v.vendedor),await conOperaciones()),g=buscarGuia(await guias(),v.destino),n=v.pasajeros.length,Q=quienVe(v),todos=personas(v),primer=Q.familias.length||pideApellido(v)?'':((todos.find((p)=>p.codigo)||todos[0])?.nombre||'').split(' ')[0];
const suyos=Object.fromEntries(v.archivos.filter((a)=>a.datos).map((a)=>[a.id,deQuien(v,a.datos)]));
const accesos=todos.map(({nombre,codigo,viaja,quienes})=>{const entro=(codigo&&v.visitas.con[codigo])||'';return{nombre,codigo,viaja,entro,sinVer:entro?v.archivos.filter((a)=>a.datos&&sinAbrir(v,codigo,a,suyos[a.id],quienes)&&puedeBajar(v,a,quienes,Q)).length:0,repetido:!!codigo&&todos.filter((p)=>p.codigo===codigo).length>1,bebe:viaja&&!codigo&&v.codigos.filter((c)=>c).length+v.infantes>=n};});
const largos=todos.some((p)=>p.codigo.length>4),con=largos?'el número de su documento':'los últimos 4 números de su documento';
const contado=(a)=>v.avisos.some((x)=>x.mando>=a.salio&&x.cuenta?.includes(a.id));
const nuevo=v.enviado?[...new Set(v.archivos.filter((a)=>a.salio>v.enviado&&!contado(a)&&!Q.de(a)&&puedeBajar(v,a,todos.map((p)=>p.nombre),Q)).map((a)=>CLASES[a.datos.clase].toLowerCase()))]:[];
const mensaje=`${config.publicada?'':'PRUEBA, no mandar al pasajero.\n\n'}Hola${primer?' '+primer:''}, ${nuevo.length?`ya está en la carpeta de tu viaje: ${juntas(nuevo)}.`:`acá tenés todo tu ${/^(crucero|circuito)\b/i.test(v.destino)?v.destino[0].toLowerCase()+v.destino.slice(1):`viaje${v.destino?' a '+v.destino:''}`}, con los archivos para descargar.`}\n\n${linkDe(v)}\n\n${nuevo.length?'Es el mismo link de antes. ':''}${n>1?`${nuevo.length?'Cada':'Es el mismo link para todos los que viajan: cada'} uno entra con ${con}${Q.familias.length?' y ve lo de su familia':''}.${nuevo.length?'':' Guárdenlo, sirve hasta que vuelvan.'}`:`Para entrar te pide ${con.replace(' su ',' tu ')}.${nuevo.length?'':' Guardalo: es el mismo link hasta que vuelvas.'}`}`;
const avisos=v.avisos.filter((a)=>a.activo).map((a)=>{const son=todos.filter((p)=>p.codigo&&esPara(v,a.para,p.quienes)),vio=(p)=>!!(a.leyeron[p.codigo]||a.vieron?.[p.codigo]);return{id:a.id,texto:a.texto,para:a.para&&a.para!==TODOS?enLista(losDe(v,a.para)):'',cuando:a.cuando,vieron:son.filter(vio).map((p)=>p.nombre),faltan:son.filter((p)=>!vio(p)).map((p)=>p.nombre)};}).reverse();
const{id,ficha,de,creado,destino,desde,hasta,atlas:at,pasajeros,nombresDe,vendedor,vendido,archivos,enviado,visitas,cerrada}=v;
return{viaje:{id,ficha,ejemplo:!!de,creado,destino,desde,hasta,atlas:at,pasajeros,nombresDe,vendedor,vendido,archivos,enviado,visitas,cerrada:cerrada&&{...cerrada,texto:MOTIVOS[cerrada.motivo]},fechas:rango(desde,hasta)},...r,accesos,avisos,entregada:entregada(v),guia:destino?{nombre:g?.nombre||'',lista:!!g?.lista}:null,nuevos:deOperaciones(v),sugeridos:v.sugeridos.map((s)=>({para:s.para,texto:avisoSugerido(v,s),vio:s.cambios.map((c)=>selloCambio(v,c)).filter(Boolean)})).filter((s)=>s.texto),saldos:v.saldos.map((s)=>({...s,monto:plata(s.importe,s.moneda),dice:contarSaldo(s),sello:selloSaldo(s)})),selloSaldos:selloSaldos(v),saldoVence:vencePorDefecto(desde,DIAS_SALDO,hoy()),saldoDias:DIAS_SALDO,suyos,
familias:Q.familias.map((f)=>({de:f[0],t:enLista(f)})),ven:Object.fromEntries(archivos.map((a)=>{const q=Q.de(a),l=q?Q.familias.filter((f)=>q.includes(f[0])).map((f)=>f[0]):[];return[a.id,l.length?l:q];})),grupos:v.grupos||{},sugeridas:n>1&&!Q.familias.length?sugerirFamilias(v.pasajeros):{},otros:v.otros,gente:gente(v),noSeManda:porQueNo(v,v.vendedor),...(noSeManda()?{link:'',mensaje:''}:{link:linkDe(v),mensaje}),nuevo,pronto:salenPronto(desde,hoy()),
enBok:!bok?null:bok.fichas[ficha]?true:bok.fecha>creado.slice(0,10)?false:null};
}
const enJuego=(r,dia)=>!r.cerrada&&!r.constancia&&(finDe(r)?masDias(finDe(r),DIAS_DESPUES)>=dia:r.creado.slice(0,10)>=masDias(dia,-365));
const laVe=(u,r)=>(r.de?r.de===u.email:r.constancia?puede(u,'eliminar'):puede(u,'verTodas')||puede(u,'trabajar',r));
const aca={zona:P.hora,pais:P.nombre,plazoDatos:P.plazo};
const hechas=new Map(),NADA={revisar:0,rojas:0,pedidos:0,falta:[],nuevos:0},salenPronto=(desde,dia)=>!!desde&&desde>=dia&&desde<=masDias(dia,DIAS_CERCA);
const FALTA={sinvuelo:'pasajes',sinhotel:'hotel',traslado:'traslado','traslado-ida':'traslado de llegada','traslado-vuelta':'traslado de vuelta',seguro:'seguro'},enCorto=(c)=>(c==='seguro'?'seguro':CLASES[c].toLowerCase());
const queFalta=(m)=>{const[k,c]=m.k.split('@')[0].split(':');return FALTA[k]||(k==='bok'?enCorto(c):k==='vendido'?m.k.slice(8):'');};
function contarPendientes(v,bok,dia){const r=revisar(v,bok,dia,!!contacto(v.vendedor)),pedido=(m)=>m.k.startsWith('pedido:');return{revisar:r.activas.filter((m)=>!pedido(m)&&!queFalta(m)).length,rojas:r.activas.filter((m)=>m.grave).length,pedidos:r.activas.filter(pedido).length,falta:[...new Set([...r.pide.filter((m)=>!m.esta&&!m.descartado).map((m)=>enCorto(m.clase)),...r.activas.map(queFalta).filter(Boolean)])],nuevos:deOperaciones(v).length};}
async function recordarSalida(id){
const v=await conVendedor(await traer('id',id)),sin=noEntraron(v),{falta}=contarPendientes(v,await ajustes.leer('bok',null),hoy()),l=[falta.length&&`Falta: ${juntas(falta)}.`,!v.enviado?'El link todavía no se mandó.':sin.length===(familias(v).length||1)?'Nadie entró todavía a la carpeta.':sin.length&&`No entró nadie de: ${sin.map(enLista).join('; ')}.`].filter(Boolean);
return(await cambiar(id,(w)=>{w.recordado=w.desde;if(l.length)porAvisar(w,`Salen el ${rango(v.desde)}. ${l.join(' ')}`);return l.length?1:0;}))[1];
}
async function ponerAlDia(l){
const bok=await ajustes.leer('bok',null),us=await usuarios(),dia=hoy(),sello=(version,email)=>{const u=us.find((x)=>x.email===email);return[version,dia,bok?.cargado||'',u?.celular,u?.activo].join('|');};
const faltan=l.filter((x)=>hechas.get(x.id)?.sello!==sello(x.version,x.resumen.vendedor.email)).map((x)=>x.id);
for(let i=0;i<faltan.length;i+=100)for(const{version,datos}of await almacen.varias(faltan.slice(i,i+100))){
let x;try{const v={...VACIO(),...datos};x=contarPendientes({...v,vendedor:deHoy(us,v)},bok,dia);}catch(e){console.error('CARPETA con datos incompletos',datos.id,e.message);x={...NADA,rota:true};}
hechas.set(datos.id,{sello:sello(version,datos.vendedor?.email||''),x});
}
return us;
}
const renglon=(u,us,dia)=>({id,resumen:r})=>({id,ficha:r.ficha,destino:r.destino,titular:r.pasajeros[0]||'',nombres:[...r.pasajeros,...r.otros].join(' '),cuantos:r.pasajeros.length,fechas:rango(r.desde,r.hasta),desde:r.desde,vendedor:us.find((x)=>x.email===r.vendedor.email)?.nombre||r.vendedor.nombre,yaViajo:!!finDe(r)&&finDe(r)<dia,pronto:salenPronto(r.desde,dia),
archivos:r.archivos,enviado:r.enviado,entraron:r.entraron,cerrada:r.cerrada?MOTIVOS[r.cerrada]:'',ejemplo:!!r.de,...(r.constancia?{constancia:true}:{}),creado:r.creado,mia:r.vendedor.email===u.email,...(hechas.get(id)?.x||NADA)});
async function lista(u){
const dia=hoy(),suyas=(await almacen.indice()).filter((x)=>laVe(u,x.resumen)),l=suyas.filter((x)=>enJuego(x.resumen,dia)),us=await ponerAlDia(l);
return{viajes:l.map(renglon(u,us,dia)).sort((a,c)=>(a.desde||'0').localeCompare(c.desde||'0')||c.creado.localeCompare(a.creado)),viejas:suyas.length-l.length};
}
async function salenSinCarpeta(u){
const bok=await ajustes.leer('bok',null),us=(await usuarios()).filter((x)=>x.activo&&x.bok),dia=hoy(),todas=puede(u,'verTodas'),de=(x)=>us.find((y)=>y.bok===x.vnd);if(!bok||!us.length)return[];
const l=Object.entries(bok.fichas).filter(([,x])=>x.sale>=dia&&x.sale<=masDias(dia,DIAS_CERCA)&&de(x)&&(todas||de(x).email===u.email)&&['CIA','HTL','PAQ','MAR','CIT'].some((t)=>x.tipos[t]));if(!l.length)return[];
const hay=new Set((await almacen.indice()).map(({resumen:r})=>(r.de?'':r.ficha)));
return l.filter(([f])=>!hay.has(f)).sort((a,b)=>a[1].sale.localeCompare(b[1].sale)).map(([ficha,x])=>({ficha,sale:diaCorto(x.sale),de:todas?de(x).nombre:''}));
}
const peladas=(t)=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
async function viejas(u,{q='',ver=''}){
const dia=hoy(),n=/^[\d.\s]+$/.test(q)?q.replace(/\D/g,''):'',b=peladas(q).trim(),us=await usuarios();if(n?n.length<3:b.length<3&&!ver)return{viajes:[],hay:0};
const l=(await almacen.indice()).filter(({resumen:r})=>!enJuego(r,dia)&&laVe(u,r)&&(ver?(ver==='cerradas')===!!r.cerrada:n?r.ficha.includes(n):peladas(`${r.ficha} ${r.destino} ${[...r.pasajeros,...r.otros].join(' ')} ${r.vendedor.nombre}`).includes(b)));
return{viajes:l.sort((a,c)=>(c.resumen.desde||c.resumen.creado).localeCompare(a.resumen.desde||a.resumen.creado)).slice(0,100).map(renglon(u,us,dia)),hay:l.length};
}
async function preparar(){const dia=hoy(),l=(await almacen.indice()).filter((x)=>enJuego(x.resumen,dia)),quedan=new Set(l.map((x)=>x.id));for(const id of hechas.keys())if(!quedan.has(id))hechas.delete(id);await ponerAlDia(l);return l.length;}
const lasQue=async(f)=>(await almacen.indice()).filter(({resumen:r})=>!r.de&&f(r)).map(({id,resumen})=>({id,...resumen}));
const primera=async()=>(await lasQue((r)=>r.creado)).map((v)=>v.creado).sort()[0]||'';
async function respaldo(v,u){
const Q=quienVe(v),todos=personas(v).map((p)=>p.nombre),corto=(a)=>({id:a.id,nombre:a.nombre,que:a.datos?nombreParaBajar(v,a,Q):'',clase:a.datos?CLASES[a.datos.clase]:'',abrieron:Object.values(v.vio[a.id]||{}).sort((x,y)=>x.cuando.localeCompare(y.cuando)),cuando:a.cuando,quien:a.quien,subio:a.subio||'',compartir:puedeBajar(v,a,todos,Q)||!!a.aceptada,para:Q.de(a)?.length?enLista(Q.de(a)):'',quitado:a.quitado||'',seVe:!v.constancia&&(!a.quitado||puede(u,'verQuitado')),huella:a.huella,
aceptadas:[...(a.confirmo||[]).map((x)=>({...x,vieja:true})),...(a.aceptada?[{...a.aceptada,incluye:a.datos.incluye}]:[])].map((x)=>({...x,confirmaron:Object.values(x.confirmaron),incluye:x.incluye.map((y)=>y.detalle||CLASES[y.clase])}))});
return{id:v.id,agencia:marca.agencia,...aca,hoy:cuando(),destino:v.destino,ficha:v.ficha,fechas:rango(v.desde,v.hasta),pasajeros:v.pasajeros,familias:Q.familias.map((f)=>f.join(', ')),otros:v.otros.map((o)=>`${o.nombre}, que no viaja, ve ${loQueVe(v,o)}`),vendedor:(await vendedorDe(v)).nombre,cerrada:v.cerrada&&`${MOTIVOS[v.cerrada.motivo]}. La cerró ${v.cerrada.quien}`,constancia:v.constancia?.cuando||'',pruebaAnios:config.pruebaAnios,saldos:v.saldos.map((s)=>contarSaldo(s)+(s.para?'. Lo ve '+s.para:'')),archivos:[...v.archivos,...v.quitados].map(corto),avisos:v.avisos.map((a)=>({texto:a.texto,cuando:a.cuando,para:a.para&&a.para!==TODOS?enLista(losDe(v,a.para)):'',...Object.fromEntries(['leyeron','vieron'].map((c)=>[c,Object.entries(a[c]||{}).map(([k,t])=>({quien:conCodigo(v,k).join(' o ')||'Alguien que ya no está en la lista',cuando:t}))]))})),historial:(await almacen.historial(v.id)).map((h)=>({...h,que:conNombres(v,h.que)})),puedeEliminar:puede(u,'eliminar'),gente:[...todos,...losQueSeFueron(v)],plazo:config.borrarMeses,seBorra:rango(seBorra(v)),retenida:v.guardar&&v.guardar.quien};
}
async function paraBajar(v,u,estilo){
const x=await respaldo(v,u),raiz=`Ficha ${v.ficha}${v.destino?' '+v.destino.replace(/[\\/:*?"<>|]+/g,' ').trim():''}`,unico=sinRepetir(),donde=new Map(),Q=quienVe(v),sinPuntos=(n)=>n.replace(/\.[^.]*$/,'').replace(/[\\/:*?"<>|]+/g,' ').replace(/^[.\s]+|[.\s]+$/g,'').slice(0,110)||'Archivo';
const l=v.constancia?[]:[...v.archivos,...(puede(u,'verQuitado')?v.quitados:[])];for(const a of l)donde.set(a.id,unico(`${a.quitado?'Quitados/':''}${a.datos?sinPuntos(nombreParaBajar(v,a,Q)+'.'):sinPuntos(a.nombre)}.${EXT[a.tipo]}`));
const e=(s)=>s.replace(/[&<>"]/g,(c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),ver=(a)=>(donde.has(a.id)?`<a href="${donde.get(a.id).split('/').map(encodeURIComponent).join('/')}">${e(donde.get(a.id))}</a>`:e(a.que||a.nombre));
const pagina=`<!DOCTYPE html><html lang="es-UY"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(raiz)}</title><style>${estilo}main{max-width:860px;margin:0 auto;padding:28px 20px 64px}</style></head><body><main>${hoja(x,ver,{plegado:false})}<p class="sub" style="margin-top:24px">${e(marca.agencia)}. Bajado por ${e(firma(u))} el ${rango(hoy())}. Horarios de ${e(P.nombre)}.</p></main></body></html>`;
async function*archivos(){
yield{nombre:raiz+'/Resumen.html',cuando:cuando(),bytes:Buffer.from(pagina)};
for(const a of l){
let bytes,nombre=`${raiz}/${donde.get(a.id)}`;const leer=()=>almacen.bajar(ruta(v,a));
try{bytes=await leer().catch(leer);}catch(x){
if(!(x instanceof SinAlmacen))throw x;await vigilar.alertar('falta:'+a.id,`No se pudo leer un archivo guardado de la ficha ${v.ficha}. Fijate si se abre desde la carpeta.`);
nombre=nombre.replace(/[^/]*$/,(n)=>`FALTA ${n}.txt`);bytes=Buffer.from('No se pudo leer este archivo. Probá de nuevo en un rato. Si sigue faltando, avisale a un administrador.');
}
yield{nombre,cuando:a.cuando,bytes};
}
}
return{nombre:raiz+'.zip',archivos:archivos()};
}
const guias=async()=>(await ajustes.leer('destinos',null))||papelesDeEjemplo.guias;
async function guardarGuia(antes,guia,era){
const g=limpiarGuia(guia&&typeof guia==='object'?guia:{});if(!g.nombre)throw new NoSePuede('Falta el nombre del destino.');const base=papelesDeEjemplo.guias;
return ajustes.cambiar('destinos',base,(l)=>{const i=l.findIndex((y)=>y.nombre===antes);if(era&&typeof era==='object'&&(!l[i]||fijo(limpiarGuia(l[i]))!==fijo(limpiarGuia(era))))throw new NoSePuede('Otra persona cambió esta guía mientras la editabas. Copiá lo tuyo, volvé a entrar y sumalo.',409);const otras=l.filter((_,j)=>j!==i);if(otras.some((y)=>y.nombre.toLowerCase()===g.nombre.toLowerCase()))throw new NoSePuede('Ese destino ya tiene su guía.');return[...otras,g].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));});
}
const guiaVisible=async(v)=>{const g=buscarGuia(await guias(),v.destino);return g&&(g.lista||v.ficha===FICHA_EJEMPLO)?{...g,paseos:marca.ofrecerPaseos?g.paseos:[]}:null;};
function elDe(v,codigo){
const l=personas(v).filter((p)=>p.codigo&&p.codigo===codigo),fs=familias(v),ven=new Set(l.map((p)=>(p.viaja&&fs.length?losDe(v,p.nombre,fs):p.quienes).join('|')));
return{codigo,nombres:l.map((p)=>p.nombre),quienes:ven.size>1?[]:[...new Set(l.flatMap((p)=>p.quienes))],viaja:l.some((p)=>p.viaja),...(ven.size>1?{mezcla:true}:{})};
}
const conCodigo=(v,codigo)=>elDe(v,codigo).nombres;
const SUELTAS=new Set('DE DEL LA LAS LOS DA DAS DO DOS DI'.split(' '));
const suApellido=(nombre,escrito)=>{const p=[...new Set([...partesDe(nombre),...partesDe(nombre.replace(/['’´`]/g,''))])],resto=p.length>1?p.slice(1):p,propios=resto.filter((y)=>!SUELTAS.has(y)),apellidos=propios.length?propios:resto,x=partesDe(escrito);return x.length>0&&x.every((y)=>p.includes(y))&&x.some((y)=>apellidos.includes(y));};
function reconocer(v,escrito,apellido){
const n=String(escrito??'').replace(/\D/g,'');if(n.length<4||n.length>15)return'';
const todos=personas(v),l=todos.filter((p)=>p.codigo&&n.endsWith(p.codigo)&&(!pideApellido(v)||suApellido(p.nombre,apellido))).map((p)=>p.codigo);
const suyo=l.sort((a,b)=>b.length-a.length)[0]||'';return todos.some(({codigo:k})=>k!==suyo&&k.length>n.length&&k.endsWith(n))?'':suyo;
}
const pideApellido=(v)=>personas(v).length>=10;
const abreHasta=(v)=>masDias(v.hasta||(v.desde?masDias(v.desde,60):masDias(v.creado.slice(0,10),365)),DIAS_DESPUES);
const cortada=(v)=>(v.cerrada?'Esta carpeta está cerrada. Si necesitás algo del viaje, escribinos.':hoy()>abreHasta(v)?'Este viaje ya terminó y la carpeta se cerró.':'');
const aLaAgencia=()=>{const n=paraWhatsapp(marca.whatsapp,P.nombre);return n?{a:marca.agencia,nombre:'',link:`https://wa.me/${n}?text=${encodeURIComponent('Hola, no me abre el link de mi viaje. ')}`}:null;};
async function aQuienEscribir(v,yo='',por='el viaje'){const vend=await vendedorDe(v),n=contacto(vend);return n?{a:marca.whatsapp?marca.agencia:'',nombre:vend.nombre,...(marca.whatsapp?{}:{tel:paraLeer(n)}),link:`https://wa.me/${n}?text=${encodeURIComponent(`Hola,${yo?` soy ${yo},`:''} es por ${por} de la ficha ${v.ficha}. `)}`}:null;}
function comoLoVe(v,i=-1){
const l=personas(v),p=l[i]||l.find((x)=>x.codigo)||l[0],iguales=!v.otros.length&&!v.saldos.length&&!familias(v).length&&![...v.archivos,...v.avisos].some((a)=>a.para),junto=p?.codigo&&elDe(v,p.codigo).mezcla?{quienes:[],mezcla:true}:{};return paraVer(v,p?{...p,nombres:[p.nombre],...junto}:{codigo:'',nombres:[],quienes:[],viaja:true},{gente:iguales||l.length<2?[]:l.map((x)=>x.nombre),este:l.indexOf(p)});
}
async function suCopia(v,a,yo){const l=(await aQuienEscribir(v,yo,'lo que contraté'))?.link;return l?l+encodeURIComponent(`Confirmé que es esto: ${[a.aceptada.opcion,enLetras(a.datos.incluye)].filter(Boolean).join('. ')}`.slice(0,900)+`. Código ${a.huella.slice(0,16)}.`):'';}
function sinDudas(v){if(!v.archivos.some((a)=>a.retenido&&a.datos))return v;const w=structuredClone(v);w.archivos=w.archivos.filter((a)=>!a.retenido);completar(w);return{...v,destino:w.destino,desde:w.desde,hasta:w.hasta};}
async function paraVer(entera,quien,mirando=null){
const v=sinDudas(entera),{codigo,nombres,quienes}=quien,bok=await ajustes.leer('bok',null),g=await guiaVisible(v),o=ofertas(v,g,hoy(),bok,quienes),suyos=v.pedidos.filter((p)=>codigo&&p.codigo===codigo),p=paraElPasajero(v,quienes),cot=cotizacionPara(v,quienes),yo=nombres.join(' o '),debe=quien.mezcla?[]:saldosParaVer(v,nombres,hoy());
const cerca=v.desde&&v.desde<=masDias(hoy(),8)&&finDe(v)>=hoy(),vend=await vendedorDe(v);
return{
...p,archivos:p.archivos.map((x)=>{const a=v.archivos.find((y)=>y.id===x.id);return sinAbrir(v,codigo,a,deQuien(v,a.datos),quienes,true)?{...x,nuevo:true}:x;}),yo,viaja:quien.viaja,...(quien.mezcla?{mezcla:true}:{}),interno:!!mirando,...mirando,hora:cuando(),cierra:abreHasta(v),cotizacion:p.cotizacion&&{...p.cotizacion,sello:selloCot(cot),confirmada:cot.aceptada.confirmaron[codigo]?.cuando||'',copia:cot.aceptada.confirmaron[codigo]?await suCopia(v,cot,yo):''},
avisos:v.avisos.filter((a)=>a.activo&&esPara(v,a.para,quienes)).map((a)=>({id:a.id,texto:a.texto,cuando:a.cuando,leido:a.leyeron[codigo]||''})).reverse(),
saldos:debe.length?{son:debe,link:(await aQuienEscribir(v,yo,'el saldo del viaje'))?.link||''}:null,
guia:g&&{nombre:g.nombre,llegada:g.llegada,clima:g.clima,consejos:g.consejos,paseos:o.paseos.map((x)=>({...x,pedido:suyos.some((y)=>y.que==='Paseo: '+x.nombre)}))},
pronostico:g&&cerca?(await clima(g,{contacto:marca.clima?.contacto,ahora})).filter((d)=>d.fecha>=hoy()&&d.fecha<=finDe(v)).map((d)=>({...d,dia:rango(d.fecha).replace(/ de \d{4}$/,'')})):[],
seguro:!o.seguro?'':suyos.some((y)=>y.que===SEGURO&&y.no)?'tiene':suyos.some((y)=>y.que===SEGURO)?'pedido':'ofrecer',
vendedor:{nombre:vend.nombre},escribir:await aQuienEscribir(v,yo),marca:{agencia:marca.agencia,guardia:marca.guardia},
};
}
function recienVe(v,codigo){
const{nombres,quienes,mezcla}=elDe(v,codigo),antes=v.visitas.con[codigo]||'';
return{avisos:v.avisos.filter((a)=>a.activo&&!a.leyeron[codigo]&&!a.vieron?.[codigo]&&esPara(v,a.para,quienes)),archivos:antes?v.archivos.filter((a)=>a.salio>antes&&puedeBajar(v,a,quienes)):[],saldos:mezcla?[]:susSaldos(v,nombres,hoy()).filter((s)=>!s.vio)};
}
async function anotarVisita(v,codigo){
const antes=v.visitas.con[codigo]||'';if(antes&&ahora()-Date.parse(antes)<6e5&&!Object.values(recienVe(v,codigo)).some((l)=>l.length))return;
await cambiar(v.id,(x,anotar)=>{
const r=recienVe(x,codigo),quien=conCodigo(x,codigo).join(' o ');x.visitas.n++;x.visitas.ultima=x.visitas.con[codigo]=cuando();(x.visitas.desde??={})[codigo]||=x.visitas.ultima;
for(const a of r.avisos)(a.vieron??={})[codigo]=cuando();
if(r.avisos.length||r.archivos.length)anotar(quien,'Abrió la carpeta. Tenía a la vista, por primera vez: '+[...r.avisos.map((a)=>`el aviso «${a.texto}»`),...r.archivos.map(nombreDe)].join(', '));
for(const s of r.saldos){s.vio=cuando();anotar(quien,'Vio el saldo pendiente: '+contarSaldo(s));}
});
}
async function anotarBajada(v,codigo,a,guardo){
const ya=(x)=>{const y=x.vio[a.id]?.[codigo];return!!y&&(guardo||!y.guardo);};if(ya(v))return;
await cambiar(v.id,(x,anotar)=>{
if(ya(x))return;const quien=conCodigo(x,codigo).join(' o '),yaGuardo=Object.values(x.vio).some((y)=>y[codigo]?.guardo);(x.vio[a.id]??={})[codigo]={quien,cuando:cuando(),...(guardo?{guardo:true}:{})};
if(!guardo)anotar(quien,'Abrió '+nombreDe(a));else if(!yaGuardo)anotar(quien,'Tocó «Guardar todo» en su teléfono. Cuáles le quedaron se ve en cada archivo');
});
}
const DEL_PASAJERO={
leido:(v,anotar,codigo,yo,x)=>{const a=v.avisos.find((y)=>y.id===x.id&&y.activo&&esPara(v,y.para,elDe(v,codigo).quienes));if(!a)throw new NoSePuede('Ese aviso ya no está.',404);if(!a.leyeron[codigo]){a.leyeron[codigo]=cuando();anotar(yo,`Leyó el aviso «${a.texto}»`);}},
confirmar:(v,anotar,codigo,yo,x,o,donde)=>{const a=cotizacionPara(v,elDe(v,codigo).quienes);if(!a||a.id!==x.id||x.sello!==selloCot(a))throw new NoSePuede('Esto cambió mientras lo mirabas. Fijate cómo quedó antes de confirmarlo.',409);if(!a.aceptada.confirmaron[codigo]){a.aceptada.confirmaron[codigo]={nombre:yo,cuando:cuando(),huella:a.huella,con:donde.con,red:donde.red};anotar(yo,'Confirmó que es lo que contrató: '+nombreDe(a)+(a.aceptada.opcion?', '+a.aceptada.opcion:'')+'. Leyó: '+enLetras(a.datos.incluye).slice(0,1500)+'. Lo hizo '+donde.dice);porAvisar(v,`${yo} confirmó lo que contrató. Código ${a.huella.slice(0,16)}.`);}},
pedido:(v,anotar,codigo,yo,x,ofrece)=>{
const que=x.que==='seguro'?SEGURO:'Paseo: '+x.que,ya=v.pedidos.find((y)=>y.codigo===codigo&&y.que===que);
if(x.deshacer){if(ya){v.pedidos=v.pedidos.filter((y)=>y!==ya);anotar(yo,'Deshizo lo que había puesto. '+que);}return;}
if(!(x.que==='seguro'?ofrece.seguro:ofrece.paseos.some((y)=>y.nombre===x.que)))throw new NoSePuede('Eso ya no está disponible.',409);
if(ya)return;v.pedidos.push({id:alAzar(6),que,codigo,quien:yo,cuando:cuando(),no:x.no===true});anotar(yo,x.no===true?'Avisó que ya tiene seguro':'Pidió información. '+que);if(x.no!==true)porAvisar(v,`${yo} pidió información. ${que}.`);
},
};
async function delPasajero(v,codigo,que,x,donde){
if(!Object.hasOwn(DEL_PASAJERO,que))throw new NoSePuede('No existe.',404);
const o=que==='pedido'?ofertas(v,await guiaVisible(v),hoy(),await ajustes.leer('bok',null),elDe(v,codigo).quienes):null;
return(await cambiar(v.id,(w,anotar)=>DEL_PASAJERO[que](w,anotar,codigo,conCodigo(w,codigo).join(' o '),x,o,donde)))[0];
}
async function ejemplo(u,todos=false){
const r=await crear(u,FICHA_EJEMPLO,{de:u.email,vendedor:u.rol==='vendedor'?'':u.email}),ops={...u,rol:'operaciones',nombre:'Operaciones (ejemplo)'};if(r.ya&&!todos)return r;
if(!r.ya)await cambiar(r.id,(v,anotar)=>{Object.assign(v,papelesDeEjemplo.viaje,{atlas:{cuando:cuando(),motivo:'',pendiente:false}});const vence=vencePorDefecto(v.desde,DIAS_SALDO,hoy());if(vence)ponerSaldo(v,anotar,u,{importe:'1.200',moneda:'USD',vence,para:v.pasajeros[0]});});
const v=await traer('id',r.id);
for(const n of papelesDeEjemplo.nombres(todos)){const bytes=papelesDeEjemplo.leer(n);if(!v.archivos.some((a)=>a.huella===huella(bytes)))await recibir(r.id,n.startsWith('voucher-hotel')?ops:u,{nombre:n,bytes});}
return r;
}
return{hoy,cuando,firma,traer,cambiar,crear,vencioPrestada,soltarPrestada,traerDeAtlas,cambiarFicha,sana,sinCarpeta,datosDe,sacarPersona,retenerla,seBorra,vencer,terminarDeBorrar,corregir,recibir:(...a)=>porTurno(()=>recibir(...a)),leerArchivo:(...a)=>porTurno(()=>leerArchivo(...a)),corregirArchivo,ponerSaldo,usarEnVezDe,quitar,eliminarArchivo,borrar,borrarSinEntregar,aceptar,descartar,avisar,mandar,cerrar,pasarA,soltar,noHay,recordarSalida,salenSinCarpeta,conAviso,estado,lista,viejas,preparar,lasQue,primera,respaldo,paraBajar,guias,guardarGuia,paraVer,comoLoVe,elDe,reconocer,pideApellido,cortada,aQuienEscribir,aLaAgencia,anotarVisita,anotarBajada,delPasajero,ejemplo,entregada,archivoDe,ruta,conCodigo,vendedorDe,nombreParaBajar,puedeBajar,porAvisar};
}
return{NoSePuede,FICHA_EJEMPLO,SEGURO,EXT,MOTIVOS,AJUSTES,alAzar,huella,fijo,texto,fichaBien,tipoReal,filas,turnos,crearCarpetas};
})();
const M_tareas=(()=>{
const crearTareas=()=>({trabadas:()=>false,arrancar(){},parar:async()=>{}});
return{crearTareas};
})();
const M_conexiones=(()=>{
const revisarConexiones=async()=>[];
return{revisarConexiones};
})();
const M_avisar=(()=>{
const armarMail=()=>({}),mandarMail=async()=>true,porDonde=()=>'',queMirar=()=>'';
return{armarMail,mandarMail,porDonde,queMirar};
})();
const M_respaldos=(()=>{
const comoVa=()=>null;
return{comoVa};
})();
const M_vigilar=(()=>{
const crearVigilancia=()=>({anotar:async()=>{},unaVez:async()=>{},rechazo:async()=>{},alertar:async()=>{},frenar:async()=>'',miro:async()=>{},fallo:async()=>{},anduvo(){},vieneMal:()=>false,noAnda:()=>[],limpiar:async()=>{},leer:async()=>[]});
return{crearVigilancia};
})();
const M_servidor=(()=>{
const http=NODO.http;
const fs=NODO.fs;
const path=NODO.path;
const crypto=NODO.crypto;
const{CLASES,personas}=M_controles;
const{leer}=M_lector;
const{limpiarGuia}=M_destinos;
const{hayPdf,textoDe}=M_pdf;
const{leerReporte}=M_bok;
const{enEstaPC,enElServidor,sinAtlas}=M_atlas;
const{pronostico}=M_clima;
const{configurar}=M_configuracion;
const{enDisco,enSupabase,SinAlmacen}=M_almacen;
const{leerMarca,numeroEntero}=M_marca;
const{ROLES,NoEntra,verificarGoogle,sesiones,limpiarUsuario}=M_ingreso;
const{puede,QUISO}=M_permisos;
const{crearPaginas,estiloDeHoja}=M_paginas;
const{crearCarpetas,NoSePuede,EXT,FICHA_EJEMPLO,MOTIVOS,alAzar,filas,fichaBien,huella,texto,tipoReal}=M_carpetas;
const{crearTareas}=M_tareas;
const{revisarConexiones}=M_conexiones;
const{armarMail,mandarMail,porDonde,queMirar}=M_avisar;
const{comoVa}=M_respaldos;
const{crearVigilancia}=M_vigilar;
const{zip}=M_zip;
const AQUI='/app',MB=1048576;
const ERRORES=12,CADA=900,DIAS_PASE=120;
const DE_PRUEBA=[{email:'vendedor@prueba.uy',nombre:'Andrés (prueba)',celular:'099 000 000',rol:'vendedor'},{email:'vendedora@prueba.uy',nombre:'Lucía (prueba)',celular:'099 000 000',rol:'vendedor'},{email:'operaciones@prueba.uy',nombre:'Rosario (prueba)',celular:'',rol:'operaciones'},{email:'admin@prueba.uy',nombre:'Administración (prueba)',celular:'099 000 000',rol:'admin'}];
function red(ip){if(!ip.includes(':')||/^::ffff:\d+\./i.test(ip))return ip;const[a,b='']=ip.toLowerCase().split('::'),x=a.split(':').filter(Boolean),y=b.split(':').filter(Boolean);return[...x,...Array(Math.max(0,8-x.length-y.length)).fill('0'),...y].slice(0,4).join(':');}
const APARATOS=[[/iPhone/,'un iPhone'],[/iPad/,'un iPad'],[/Android/,'un Android'],[/Windows/,'una computadora con Windows'],[/Macintosh/,'una Mac'],[/Linux|CrOS/,'una computadora con Linux']];
const aparato=(req)=>APARATOS.find(([r])=>r.test(req.headers['user-agent']||''))?.[1]||'';
function crearAjustes(almacen,ahora,dura=20_000){
const copia=new Map();
const traer=async(k)=>{const c=copia.get(k);if(c&&c.hasta>ahora())return c.x;const x=await almacen.ajuste(k);copia.set(k,{x,hasta:ahora()+dura});return x;};
return{
async leer(k,def){return(await traer(k))?.valor??def;},
async cambiar(k,def,fn){for(let i=0;i<10;i++){const x=await almacen.ajuste(k),v=structuredClone(x?.valor??def),n=fn(v)??v;if(await almacen.ponerAjuste(k,x?.version||0,n)){copia.delete(k);return n;}}throw new NoSePuede('Otra persona está cambiando lo mismo. Probá de nuevo.',409);},
olvidar(k){copia.delete(k);},
};
}
function crearServidor({config=configurar(),marca:retoques={},almacen,lector=leer,reporte=leerReporte,atlas,clima=pronostico,textoPdf=textoDe,pedir=fetch,ahora=Date.now}={}){
const leerJson=(...p)=>JSON.parse(fs.readFileSync(path.join(AQUI,...p),'utf8')),marca=leerMarca(config.marca,retoques),DOMINIOS=config.google?.dominios||[];
const A=almacen||(config.supabase?enSupabase({...config.supabase,pedir}):enDisco(config.datos,ahora)),ajustes=crearAjustes(A,ahora),P=crearPaginas({marca,publicada:config.publicada,meses:config.borrarMeses,direccion:config.direccion,usa:{ia:!!config.clave,mails:porDonde(config.avisos)},pruebaAnios:config.pruebaAnios,quieta:config.quieta});
const sesion=sesiones({secreto:config.secreto,segura:config.publicada,ahora}),direccion=()=>config.direccion||`http://localhost:${srv.address().port}`;
const fechasDelEjemplo=Object.values(leerJson('ejemplos','lecturas.json')).find((x)=>x.archivo==='pasajes.pdf').momentos.map((m)=>m.fecha);
const papelesDeEjemplo={guias:leerJson('destinos.json').map(limpiarGuia),leer:(n)=>fs.readFileSync(path.join(AQUI,'ejemplos',n)),nombres:(todos)=>['cotizacion.pdf','pasajes.pdf','voucher-hotel.pdf','factura.pdf',...(todos?['traslado.pdf','voucher-hotel-noche-extra.pdf','seguro.pdf','excursion.pdf']:[])],
viaje:{destino:'Porto de Galinhas',desde:fechasDelEjemplo[0],hasta:fechasDelEjemplo.at(-1),pasajeros:['Martina Suárez','Diego Ferreira','Olivia Ferreira','Tomás Ferreira'],codigos:['4821','7350','1946','6093'],nombresDe:'atlas'}};
async function usuarios(){
const l=structuredClone(await ajustes.leer('usuarios',config.publicada?[]:DE_PRUEBA)).map((u)=>({celular:'',activo:true,...u}));
for(const email of config.administradores){const u=l.find((x)=>x.email===email);if(u)Object.assign(u,{rol:'admin',activo:true,fijo:true});else l.push({email,nombre:email.split('@')[0],celular:'',rol:'admin',activo:true,fijo:true});}
return l;
}
const quienEs=async(req)=>{const s=sesion.leer(req),u=s&&(await usuarios()).find((x)=>x.email===s.email&&x.activo);return u&&!(u.salir>s.abierta)&&!(await ajustes.leer('salidas',{}))[s.sello]?u:null;};
const cerrarSesion=(req)=>{const s=sesion.leer(req);return s&&ajustes.cambiar('salidas',{},(l)=>{for(const k of Object.keys(l))if(l[k]<ahora())delete l[k];l[s.sello]=s.hasta;}).catch((e)=>console.error('SALIDA sin anotar:',e.message));};
let ultimoMail=null;const correo=async(m)=>(ultimoMail=await mandarMail(m,{...config.avisos,pedir}));
const V=crearVigilancia({almacen:A,usuarios,config,direccion,correo,ahora});
const deCadaUno=async()=>{const cuantas={},suyas={};for(const{vendedor:{email},eran}of await C.lasQue((r)=>r.vendedor.email&&!r.constancia)){cuantas[email]=(cuantas[email]||0)+1;for(const a of eran){suyas[email]??={};suyas[email][a]=(suyas[email][a]||0)+1;}}return{cuantas,suyas};};
const miro=async(u,v)=>{if(!v.de)await V.miro(u,C.firma(u),`Miró la carpeta de la ficha ${v.ficha}${v.vendedor.nombre&&v.vendedor.email!==u.email?', de '+v.vendedor.nombre:''}`);};
const cambioDe=(a,n)=>(!a?[`Agregó a ${n.nombre} (${n.email}), ${ROLES[n.rol].toLowerCase()}`]:[a.nombre!==n.nombre&&`Cambió el nombre de ${a.nombre} por ${n.nombre}`,a.rol!==n.rol&&`Pasó a ${n.nombre} de ${ROLES[a.rol].toLowerCase()} a ${ROLES[n.rol].toLowerCase()}`,a.activo!==n.activo&&(n.activo?`Volvió a dejar entrar a ${n.nombre}`:`${n.nombre} ya no puede entrar`),a.celular!==n.celular&&`Cambió el celular de ${n.nombre}: ${a.celular||'vacío'} por ${n.celular||'vacío'}`,(a.bok||'')!==(n.bok||'')&&`Cambió el código del BOK de ${n.nombre}: ${a.bok||'vacío'} por ${n.bok||'vacío'}`].filter(Boolean));
const conAtlas=!!(atlas||config.atlas||!config.publicada);let ultimaDeAtlas=null;const deAtlas=atlas||(config.atlas?enElServidor(config.atlas,A.contar,{pedir,ahora}):config.publicada?sinAtlas:enEstaPC({pedir,ahora}));
const conMemoria=async(n)=>{try{const r=await deAtlas(n);ultimaDeAtlas={bien:true};V.anduvo('atlas');return r;}catch(e){if(!e.despues)ultimaDeAtlas={bien:false,d:e.message};if(e.caido)V.fallo('atlas','Atlas no contesta: las carpetas nuevas quedan sin pasajeros hasta que vuelva.');throw e;}};
let ultimaDeIA='';const leeConMemoria=async(...a)=>{try{const r=await lector(a[0],{...a[1],pedir});ultimaDeIA='';return r;}catch(e){if(e.cuenta)ultimaDeIA=e.message;throw e;}};
const leePdf=async(b)=>{const t=await textoPdf(b);if(t!==null)V.anduvo('pdf');else if(!(await hayPdf(textoPdf)))await V.fallo('pdf','El servidor no puede leer los PDF. Mientras tanto ninguno se comparte solo: hay que mirarlos uno por uno.',true);return t;};
const C=crearCarpetas({almacen:A,marca,config,usuarios,ajustes,lector:leeConMemoria,atlas:conMemoria,conAtlas,textoPdf:leePdf,clima:(g,op)=>clima(g,{...op,pedir}),ahora,ejemplos:leerJson('ejemplos','lecturas.json'),papelesDeEjemplo,vigilar:V,linkDe:(v)=>`${direccion()}/v/${v.clave}`});
const firmar=(clave,vence,codigo)=>crypto.createHmac('sha256',config.secreto).update(['pase',clave,vence,codigo].join('.')).digest('base64url');
const PASE=config.publicada?'__Secure-pase':'pase',darPase=(v,codigo,dias=DIAS_PASE)=>{const vence=ahora()+dias*864e5;return{'set-cookie':`${PASE}=${dias?`${vence}.${firmar(v.clave,vence,codigo)}`:''}; Path=/v/${v.clave}; Max-Age=${dias*86400}; HttpOnly; SameSite=Lax${config.publicada?'; Secure':''}`};};
function conPase(req,v){
const m=new RegExp(`(?:^|;\\s*)${PASE}=(\\d+)\\.([\\w-]{43})(?:;|$)`).exec(req.headers.cookie||'');if(!m||Number(m[1])<ahora())return{};
const codigo=personas(v).find((p)=>p.codigo&&crypto.timingSafeEqual(Buffer.from(firmar(v.clave,m[1],p.codigo)),Buffer.from(m[2])))?.codigo;return codigo?{codigo,vence:Number(m[1])}:{afuera:true};
}
const conexion=(req)=>huella(config.secreto+red(String((config.publicada&&(req.headers['cf-connecting-ip']||String(req.headers['x-forwarded-for']||'').split(',')[0].trim()))||req.socket?.remoteAddress||''))).slice(0,16);
const desde=(req)=>{const con=aparato(req),red=conexion(req).slice(0,6);return{con,red,dice:`desde ${con||'un aparato'} (conexión ${red})`};};
const cuentas=new Map();
const demasiados=(k,tope,seg)=>{const c=cuentas.get(k);if(cuentas.size>5000)cuentas.clear();if(!c||c.hasta<ahora()){cuentas.set(k,{n:1,hasta:ahora()+seg*1000});return false;}return++c.n>tope;};
const topeFallas=(v)=>25+2*personas(v).length;
const deAUno=filas();
const entrar=(req,v,x)=>deAUno(v.id,()=>probar(req,v,texto(x.codigo,40),texto(x.apellido,60)));
async function probar(req,v,escrito,apellido){
const mas={escribir:await C.aQuienEscribir(v),guardia:marca.guardia?.telefono||''},n=await A.contar(`entrar:${v.id}:${conexion(req)}`,CADA);
if(n.n>ERRORES)throw new NoSePuede(`Demasiados intentos. Probá de nuevo en ${Math.max(1,Math.ceil(n.faltan/60))} minutos.`,429,mas);
if(v.trabado||((await A.cuenta('fallas:'+v.id))?.n||0)>=topeFallas(v))throw new NoSePuede('Hubo muchos intentos con números que no eran y el link quedó trabado. Escribinos y lo habilitamos.',423,mas);
const codigo=C.reconocer(v,escrito,apellido);if(codigo){await A.olvidar(`entrar:${v.id}:${conexion(req)}`);return codigo;}
const f=await A.contar('fallas:'+v.id,400*86400),aviso=f.n===10?'Alguien probó varias veces números que no son para entrar. Si no fue un pasajero, cambiá el link.':f.n===topeFallas(v)?'El link se trabó: hubo muchos intentos con números que no son.':'';
if(aviso)await C.cambiar(v.id,(w,anotar)=>{C.porAvisar(w,aviso);if(f.n>=topeFallas(v)){w.trabado=C.cuando();anotar('Sistema','Trabó el link: hubo muchos intentos con números que no son');}});
throw new NoSePuede(personas(v).some((p)=>p.codigo.length>4)&&escrito.replace(/\D/g,'').length<6?'No coincide. Poné el número entero de tu documento.':'No coincide. '+marca.pais.pista,401,mas);
}
const enMano=new Map();let pesan=0;
function aMano(v,a,res){
if(res.destroyed)throw new NoSePuede('Se cortó la conexión.');
const ruta=C.ruta(v,a),pesa=a.pesa||2*MB;let x=enMano.get(ruta);
if(!x){if(pesan+pesa>80*MB)throw new NoSePuede('Hay muchas descargas a la vez. Probá en un minuto.',503);pesan+=pesa;enMano.set(ruta,x={usan:0,p:A.bajar(ruta)});}
const soltar=()=>{if(enMano.get(ruta)===x)enMano.delete(ruta);};x.usan++;x.p.catch(soltar);res.once('close',()=>{if(!--x.usan){soltar();pesan-=pesa;}});return x.p;
}
const aQuienMira=(q)=>(/^\d{1,3}$/.test(q.get('de')||'')?Number(q.get('de')):-1);
const sinCortar=(p)=>Promise.race([p.catch((e)=>console.error('VISITA sin anotar:',e.message)),new Promise((r)=>setTimeout(r,2000).unref())]);
const noEsta=(v,a,interno)=>async(e)=>{
if(!e.noEsta)throw e;if(!interno&&!a.falta)await sinCortar(C.cambiar(v.id,(w)=>{const b=w.archivos.find((x)=>x.id===a.id);if(b)b.falta=C.cuando();C.porAvisar(w,`Un pasajero no pudo abrir «${a.nombre}»: el archivo no está guardado. Volvé a subirlo.`);}));
throw new NoSePuede(interno?'Ese archivo figura en la carpeta y no está guardado. Volvé a subirlo con «Reemplazar por otro archivo».':'No podemos abrir este archivo. Ya le avisamos a tu vendedor. Si lo necesitás ahora, escribile.',503);
};
async function pasajero(req,res,M,clave,que,resto,q){
if(M==='GET'&&!que)return P.pagina(req,res,'pasajero');
if(M==='GET'&&que==='manifiesto.webmanifest')return P.json(req,res,{name:'Mi viaje',short_name:'Mi viaje',start_url:'/v/'+clave,scope:'/v/'+clave,display:'standalone',background_color:'#ffffff',theme_color:marca.color,icons:[192,512].map((n)=>({src:`/marca/icono-${n}.png`,sizes:`${n}x${n}`,type:'image/png'}))},200,{'content-type':'application/manifest+json'});
if(demasiados(M+' link:'+conexion(req),M==='GET'?3000:600,600))throw new NoSePuede('Hay mucha gente entrando a la vez desde esta conexión. Probá en unos minutos, o con los datos del celular.',429);
const v=await C.traer('clave',clave).catch((x)=>{if(x.codigo===404)x.mas={escribir:C.aLaAgencia()};throw x;}),u=await quienEs(req),interno=!!u&&puede(u,'trabajar',v);
if(interno&&M==='GET'&&['datos','archivo'].includes(que))await miro(u,v);
if(interno&&M==='GET'&&que==='datos')return P.json(req,res,await C.comoLoVe(v,aQuienMira(q)));
if(M==='POST'&&que==='salir')return P.json(req,res,{ok:true},200,darPase(v,'',0));
const corte=C.cortada(v);if(corte&&!interno)throw new NoSePuede(corte,410,{escribir:await C.aQuienEscribir(v)});
if(M==='GET'&&que==='puerta')return P.json(req,res,{apellido:C.pideApellido(v),largo:personas(v).some((p)=>p.codigo.length>4),privacidad:P.privacidadLista?config.borrarMeses:0});
if(M==='POST'&&que==='entrar'){const x=await enJson(req,2000),codigo=await entrar(req,v,x);await sinCortar(C.cambiar(v.id,(w,anotar)=>anotar(C.conCodigo(w,codigo).join(' o '),'Puso bien sus números '+desde(req).dice)));return P.json(req,res,{ok:true},200,darPase(v,codigo));}
const pase=interno?{codigo:'-'}:conPase(req,v),{codigo}=pase;if(!codigo)throw new NoSePuede('Hay que poner los números de tu documento.',401,{encabezados:pase.afuera?{'x-motivo':'afuera'}:{}});
if(M==='GET'&&que==='datos'){await sinCortar(C.anotarVisita(v,codigo));return P.json(req,res,await C.paraVer(v,C.elDe(v,codigo)),200,pase.vence-ahora()<DIAS_PASE/2*864e5?darPase(v,codigo):{});}
if(M==='GET'&&que==='archivo'){
const a=v.archivos.find((y)=>y.id===resto);if(!a||!C.puedeBajar(v,a,interno?personas(v).map((p)=>p.nombre):C.elDe(v,codigo).quienes))throw new NoSePuede('Ese archivo ya no está disponible.',404);
const solo=q.has('abrio'),bytes=solo?null:await aMano(v,a,res).catch(noEsta(v,a,interno));if(!interno)await sinCortar(C.anotarBajada(v,codigo,a,q.has('guardar')));return solo?P.json(req,res,{ok:true}):P.archivo(req,res,bytes,a.tipo,C.nombreParaBajar(v,a)+'.'+EXT[a.tipo],q.has('bajar'));
}
if(M==='POST'&&!interno){if(demasiados(`hace:${v.id}:${codigo}`,40,600))throw new NoSePuede('Tocaste muchas veces. Probá en unos minutos.',429);const x=await enJson(req,3000);const w=await C.delPasajero(v,codigo,que,x,desde(req));return P.json(req,res,await C.paraVer(w,C.elDe(w,codigo)));}
throw new NoSePuede(interno?'Estás mirando como agencia: el pasajero contesta desde su teléfono.':'No existe.',interno?403:404);
}
const cambiando=(fn)=>async(o)=>C.estado((await C.cambiar(o.v.id,(v,anotar)=>fn(v,anotar,o)))[0]);
let bajando=0;const estilo=estiloDeHoja(marca);
const guardarUsuario=(n,era)=>ajustes.cambiar('usuarios',config.publicada?[]:DE_PRUEBA,(l)=>{const hoy=l.find((y)=>y.email===n.email),como=(y)=>[y.nombre,y.celular||'',y.rol,y.activo!==false,y.bok||''].join('|');if(hoy&&era&&como(hoy)!==como(era))throw new NoSePuede('Otra persona cambió a este usuario mientras lo editabas. Fijate cómo quedó.',409);return[...l.filter((y)=>y.email!==n.email),n].sort((a,b)=>a.nombre.localeCompare(b.nombre,'es'));});
const YA_NO_ESTA='Los papeles de ese viaje ya se borraron, porque se cumplió el plazo. Un administrador puede ver la constancia de lo que se vendió y se mandó: buscando la ficha en la lista.',DE_CONSTANCIA=['respaldo','persona','eliminar','retener'];
const API=[
['GET inicio','',async({u})=>{const b=await ajustes.leer('bok',null),us=await usuarios(),resp=config.publicada&&u.rol==='admin'?comoVa(await A.ajuste('respaldo'),await C.primera(),ahora(),marca.pais.hora):null;return{yo:u,
ficha:{...marca.ficha,numeros:/^\d+$/.test(marca.ficha.ejemplo)},monedas:marca.pais.monedas,conAtlas,conBok:marca.bok,conOperaciones:us.some((x)=>x.activo&&x.rol==='operaciones'),respaldo:resp?.tarde?resp.dice:'',noAnda:u.rol==='admin'?V.noAnda():[],puede:Object.fromEntries(['verTodas','ajustes','usuarios','aceptar','eliminar'].map((a)=>[a,puede(u,a)||(a==='aceptar'&&u.rol==='vendedor')])),publicada:config.publicada,hoy:C.hoy(),clases:CLASES,motivos:MOTIVOS,agencia:marca.agencia,lee:!!config.clave,bok:b&&{fecha:b.fecha,fichas:Object.keys(b.fichas).length},vendedores:us.filter((x)=>x.activo&&x.rol!=='operaciones').map((x)=>({email:x.email,nombre:x.nombre})).sort((a,c)=>a.nombre.localeCompare(c.nombre,'es')),sinCarpeta:await C.salenSinCarpeta(u),...await C.lista(u)};}],
['GET viajes','',async({u,q})=>C.viejas(u,{q:texto(q.get('q'),60),ver:['pasados','cerradas'].includes(q.get('ver'))?q.get('ver'):''})],
['POST viajes','',async({u,x})=>{
const ficha=fichaBien(x.ficha,marca.ficha),esa=(await A.buscar('ficha',ficha))?.datos;if(esa&&!esa.constancia&&puede(u,'trabajar',esa)){if(config.atlas&&esa.atlas?.pendiente&&!esa.atlas.motivo)await C.traerDeAtlas(esa.id);return{id:esa.id,ya:true};}
if(esa?.constancia)throw new NoSePuede(YA_NO_ESTA,410);
const nada=!esa&&x.mirar===true&&await C.noHay(ficha,puede(u,'verTodas'));if(nada)return{no:nada};
const no=await V.frenar(u,'abre');if(no)throw new NoSePuede(no,429);
const r=await C.crear(u,ficha,{vendedor:texto(x.vendedor,100)});if(!r.ya)await C.traerDeAtlas(r.id);else if(esa)await V.anotar(C.firma(u),`Entró a la carpeta de la ficha ${ficha}${esa.vendedor?.nombre?', de '+esa.vendedor.nombre:''}`);return r;
}],
['POST ejemplo','',async({u,x})=>C.ejemplo(u,x.todos===true)],
['POST bok','ajustes',async({u,x})=>{
if(tipoReal(x)!=='application/pdf')throw new NoSePuede('Tiene que ser el PDF del «Listado de Comisiones» del BOK.');
let b;try{b=await reporte(x,C.hoy());}catch(e){console.error('BOK',e.code||e.name);throw new NoSePuede('No pude leer ese reporte. Tiene que ser el «Listado de Comisiones» exportado como PDF, no impreso ni escaneado.');}
await ajustes.cambiar('bok',null,()=>({...b,cargado:C.cuando()}));await V.anotar(C.firma(u),`Cargó el reporte del BOK del ${b.fecha}, con ${Object.keys(b.fichas).length} fichas`);return{fecha:b.fecha,fichas:Object.keys(b.fichas).length};
},{bytes:10*MB}],
['GET destinos','ajustes',async()=>({guias:await C.guias(),paseos:!!marca.ofrecerPaseos})],
['POST destinos','ajustes',async({u,x})=>{const guias=await C.guardarGuia(x.antes,x.guia,x.era);await V.anotar(C.firma(u),'Guardó la guía de '+texto(x.guia?.nombre,80));return{guias};},{tope:5e4}],
['GET usuarios','usuarios',async({u})=>({yo:u.email,usuarios:await usuarios(),roles:ROLES,dominios:DOMINIOS,zona:marca.pais.hora,celular:marca.pais.celular,conBok:marca.bok,...await deCadaUno()})],
['POST usuarios','usuarios',async({u,x})=>{
if(x.usuario?.celular&&!numeroEntero(x.usuario.celular,marca.pais.nombre))throw new NoSePuede(`Ese celular no está completo: el pasajero no te va a poder escribir. Va así: ${marca.pais.celular}. Si es de otro país, con el + y el código.`);
const n=limpiarUsuario(x.usuario,DOMINIOS),fijo=config.administradores.includes(n.email);if((n.email===u.email||fijo)&&(n.rol!=='admin'||!n.activo))throw new NoSePuede(fijo?'Ese administrador está fijo en el servidor: primero hay que sacarlo de ADMINISTRADORES, en Render. Después, desde acá.':'No te podés sacar a vos.');
const eran=await usuarios(),antes=eran.find((y)=>y.email===n.email);if(antes?.salir||!n.activo)n.salir=n.activo?antes.salir:ahora();
await guardarUsuario(n,x.era&&typeof x.era==='object'?x.era:null);for(const que of cambioDe(antes,n))await V.anotar(C.firma(u),que);return{ok:true};
}],
['POST usuarios/salir','usuarios',async({u,x})=>{const n=(await usuarios()).find((y)=>y.email===x.email);if(!n)throw new NoSePuede('Ese usuario no está en la lista.',404);const{fijo,...r}=n;await guardarUsuario({...r,salir:ahora()});await V.anotar(C.firma(u),'Cerró las sesiones de '+n.nombre);return{ok:true};}],
['GET registro','usuarios',async({q})=>({renglones:await V.leer(Math.max(0,Math.trunc(Number(q.get('antes')))||0),100,{busca:texto(q.get('q'),60)})})],
['POST usuarios/pasar','usuarios',async({u,x})=>{const todas=x.de===x.a?[]:await C.lasQue((r)=>r.vendedor.email===x.de&&!r.constancia),suyas=todas.filter((r)=>r.eran.includes(x.a)),l=suyas.length?suyas:todas,no=[];if(!(await usuarios()).some((y)=>y.email===x.a&&y.activo))throw new NoSePuede('Ese vendedor no está en la lista.');
for(const v of l)try{await C.pasarA(v,u,x.a);}catch(e){if(e instanceof SinAlmacen)throw e;console.error('PASAR, ficha',v.ficha,e.message);no.push(v.ficha);}
if(l.length){const us=await usuarios(),de=(m)=>us.find((y)=>y.email===m)?.nombre||m;await V.anotar(C.firma(u),`Pasó ${l.length-no.length===1?'1 carpeta':l.length-no.length+' carpetas'} de ${de(x.de)} a ${de(x.a)}`);}return{pasadas:l.length-no.length,no,quedan:todas.length-l.length};}],
['GET conexiones','usuarios',async({req})=>({conexiones:await revisarConexiones({config,almacen:A,marca,pedir,atlas:ultimaDeAtlas,ia:ultimaDeIA,visitante:config.publicada?!!req.headers['cf-connecting-ip']:null,uso:(await ajustes.leer('uso',{}))[C.hoy().slice(0,7)],hoy:C.hoy(),mail:ultimoMail,respaldo:config.publicada?comoVa(await A.ajuste('respaldo'),await C.primera(),ahora(),marca.pais.hora):null}),mail:!!config.avisos})],
['POST conexiones/mail','usuarios',async({u})=>{
if(!config.avisos)throw new NoSePuede('El envío de mails no está conectado.');if((await A.contar('mailprueba:'+u.email,600)).n>3)throw new NoSePuede('Ya te mandaste varios. Esperá unos minutos.',429);
const m=armarMail(u,[{id:'',ficha:'de prueba',destino:'',cosas:['Si te llegó este mail, los avisos a los vendedores andan.']}],direccion());if(!await correo({...m,asunto:'Prueba de la Carpeta del viaje'}))throw new NoSePuede('No salió. '+queMirar(config.avisos),502);return{ok:true,a:u.email};
}],
['GET viajes/:id','trabajar',async({v})=>C.estado(v)],
['PUT viajes/:id','trabajar',async({u,v,x})=>{
const otra='ficha'in x&&v.ficha!==FICHA_EJEMPLO?fichaBien(x.ficha,marca.ficha):v.ficha,no=otra!==v.ficha&&await V.frenar(u,'abre');if(no)throw new NoSePuede(no,429);
const[n]=await C.cambiar(v.id,(w,anotar)=>{C.corregir(w,anotar,u,x);if(otra!==w.ficha)C.cambiarFicha(w,anotar,u,otra);});
if(otra!==v.ficha&&!v.de)await V.anotar(C.firma(u),`Le cambió el número a una carpeta: era la ficha ${v.ficha} y ahora es la ${otra}`);
if('pasajeros'in x||'otros'in x)await A.olvidar('fallas:'+v.id);
return C.estado(otra!==v.ficha?(await C.traerDeAtlas(v.id)).v:n);
},{tope:1e5}],
['DELETE viajes/:id','borrar',async({v,u,q})=>{await C.borrarSinEntregar(v.id,u,q.has('vio')?Number(q.get('vio')):undefined);if(!v.de)await V.anotar(C.firma(u),`Borró la carpeta de la ficha ${v.ficha}, que no se había mandado`);return{ok:true};}],
['POST viajes/:id/eliminar','eliminar',async({v,u,x})=>{const m=texto(x.motivo,300);if(!m)throw new NoSePuede('Escribí por qué se elimina.');await C.borrar(v.id,C.firma(u),m);await V.anotar(C.firma(u),`Eliminó para siempre la carpeta de la ficha ${v.ficha}. Motivo: ${m}`);return{ok:true};}],
['POST viajes/:id/atlas','trabajar',async({v})=>{if(v.ficha===FICHA_EJEMPLO)throw new NoSePuede('El viaje de ejemplo no está en Atlas.');return C.estado((await C.traerDeAtlas(v.id,true)).v);}],
['GET viajes/:id/vista','trabajar',async({v,q})=>C.comoLoVe(v,aQuienMira(q))],
['GET viajes/:id/respaldo','trabajar',async({v,u})=>C.respaldo(v,u)],
['GET viajes/:id/persona','eliminar',async({v,u,q})=>{const x=await C.datosDe(v,texto(q.get('de'),80));await V.anotar(C.firma(u),`Vio los datos de una sola persona, en la ficha ${v.ficha}`);return x;}],
['POST viajes/:id/persona','eliminar',async({v,u,x})=>{const{quedan}=await C.sacarPersona(v.id,u,texto(x.nombre,80),x.motivo);await V.anotar(C.firma(u),`Borró los datos de una persona de la ficha ${v.ficha}`);return{quedan};}],
['GET viajes/:id/todo','trabajar',async({req,res,v,u})=>{
if(bajando>=2)throw new NoSePuede('Hay varias personas bajando carpetas. Probá en un minuto.',503);
bajando++;try{
const no=v.de?'':await V.frenar(u,'baja');if(no)throw new NoSePuede(no,429);
const b=await C.paraBajar(v,u,estilo);if(!v.de){await C.cambiar(v.id,(w,anotar)=>anotar(C.firma(u),'Bajó la carpeta completa'));await V.anotar(C.firma(u),`Bajó completa la carpeta de la ficha ${v.ficha}`);}await P.zip(req,res,b.nombre,zip(b.archivos,marca.pais.hora));
}finally{bajando--;}
}],
['POST viajes/:id/descartes','trabajar',async({v,u,x})=>{
const m=await C.estado(v),[n]=await C.cambiar(v.id,(w,anotar)=>C.descartar(w,anotar,u,x,m));if(String(x.k).startsWith('trabado:')&&x.si)await A.olvidar('fallas:'+v.id);return C.estado(n);
},{tope:3e4}],
['POST viajes/:id/aceptada','aceptar',cambiando((v,anotar,{u,x})=>C.aceptar(v,anotar,u,x))],
['POST viajes/:id/avisos','trabajar',cambiando((v,anotar,{u,x})=>C.avisar(v,anotar,u,x))],
['POST viajes/:id/enviado','trabajar',async({v,u,x})=>C.estado(await C.mandar(v,u,x)),{tope:2e4}],
['POST viajes/:id/visto','trabajar',async({v,u})=>{if(v.vendedor.email===u.email&&(v.porAvisar.length||v.archivos.some((a)=>a.cuando>v.visto)))await C.cambiar(v.id,(w)=>{w.visto=C.cuando();w.porAvisar=[];});return{ok:true};}],
['POST viajes/:id/link','trabajar',async(o)=>{await A.olvidar('fallas:'+o.v.id);return cambiando((v,anotar,{u})=>{v.clave=alAzar(16);v.trabado='';v.enviado='';anotar(C.firma(u),'Cambió el link. El anterior dejó de servir para todos');})(o);}],
['POST viajes/:id/retener','trabajar',cambiando((v,anotar,{u,x})=>C.retenerla(v,anotar,u,x))],
['POST viajes/:id/saldo','trabajar',cambiando((v,anotar,{u,x})=>C.ponerSaldo(v,anotar,u,x))],
['POST viajes/:id/cerrar','trabajar',cambiando((v,anotar,{u,x})=>C.cerrar(v,anotar,u,x))],
['POST viajes/:id/soltar','trabajar',async({v,u})=>{await C.soltar(v,u);return{ok:true};}],
['POST viajes/:id/vendedor','pasar',async({v,u,x})=>C.estado(await C.pasarA(v,u,x.email))],
['POST viajes/:id/archivos','trabajar',async({req,v,u,x,q})=>{let nombre='';try{nombre=decodeURIComponent(String(req.headers['x-nombre']||''));}catch{}const r=await C.recibir(v.id,u,{nombre,bytes:x,reemplaza:q.get('reemplaza')||''});return{...await C.estado(r.v),aviso:r.aviso};},{bytes:20*MB}],
['POST viajes/:id/compartir','trabajar',cambiando((v,anotar,{u,x})=>{for(const id of(Array.isArray(x.ids)?x.ids:[]).slice(0,500))C.corregirArchivo(v,anotar,u,String(id),{compartir:true});}),{tope:2e4}],
['GET viajes/:id/archivos/:aid','trabajar',async({req,res,v,u,aid})=>{
const quitado=v.quitados.find((y)=>y.id===aid);if(quitado&&!puede(u,'verQuitado',v))throw new NoSePuede('Ese archivo se sacó de la carpeta. Lo puede ver un administrador.',403);
const a=quitado||C.archivoDe(v,aid);P.archivo(req,res,await aMano(v,a,res).catch(noEsta(v,a,true)),a.tipo,(a.nombre.replace(/\.[^.]*$/,'')||'archivo')+'.'+EXT[a.tipo],false);
}],
['POST viajes/:id/archivos/:aid/leer','trabajar',async({v,u,aid})=>{const r=await conLugar(C.archivoDe(v,aid).pesa||2*MB,()=>C.leerArchivo(v.id,aid,u));return{...await C.estado(r.v),aviso:r.aviso};}],
['PUT viajes/:id/archivos/:aid','trabajar',async({v,u,x,aid})=>{const r=C.conAviso(await C.cambiar(v.id,(w,anotar)=>C.corregirArchivo(w,anotar,u,aid,x)));return{...await C.estado(r.v),aviso:r.aviso};},{tope:2e5}],
['DELETE viajes/:id/archivos/:aid','trabajar',async({v,u,aid})=>{const r=await C.quitar(v.id,u,aid);return{...await C.estado(r.v),aviso:r.aviso};}],
['POST viajes/:id/archivos/:aid/enlugarde','trabajar',async({v,u,x,aid})=>{const r=C.conAviso(await C.cambiar(v.id,(w,anotar)=>C.usarEnVezDe(w,anotar,u,aid,String(x.viejo||''))));return{...await C.estado(r.v),aviso:r.aviso};}],
['POST viajes/:id/archivos/:aid/eliminar','eliminar',async({v,u,x,aid})=>{await C.eliminarArchivo(v.id,u,aid,x.motivo);await V.anotar(C.firma(u),`Eliminó para siempre un archivo de la ficha ${v.ficha}`);return{ok:true};}],
].map(([que,permiso,fn,op={}])=>{const[metodo,ruta]=que.split(' ');return{metodo,partes:ruta.split('/'),permiso,fn,op};});
let enVuelo=0;async function conLugar(pesa,fn){if(pesa&&enVuelo&&enVuelo+pesa>40*MB)throw new NoSePuede('Hay muchos archivos subiendo a la vez. Probá en un minuto.',503);enVuelo+=pesa;try{return await fn();}finally{enVuelo-=pesa;}}
async function agencia(req,res,M,r,q){
if(r[0]==='ingreso'&&r.length===1){
if(M==='GET'){const vale=sesion.darVale(req);return P.json(req,res,{vale:vale.n,cliente:config.google?.cliente||'',dominios:DOMINIOS,agencia:marca.agencia,prueba:config.publicada?[]:(await usuarios()).filter((u)=>u.activo).map((u)=>({email:u.email,nombre:u.nombre,rol:ROLES[u.rol]}))},200,{'set-cookie':vale.cookie});}
if(M==='POST'){
if(demasiados('ingreso:'+conexion(req),30,600))throw new NoSePuede('Demasiados intentos. Probá en unos minutos.',429);
const x=await enJson(req,10_000),conGoogle=()=>verificarGoogle(x.credencial,{...config.google,vale:sesion.vale(req),pedir,ahora}).catch(async(e)=>{if(e.quien)await V.rechazo(texto(e.quien,100),'Quiso entrar con una cuenta que no es de la agencia');throw e;});
const email=config.publicada?(await conGoogle()).email:String(x.email||''),u=(await usuarios()).find((y)=>y.email===email&&y.activo);
if(!u){await V.rechazo(texto(email,100),'Quiso entrar y no está habilitado');throw new NoSePuede('Tu cuenta todavía no está habilitada. Pedile a un administrador que te agregue en «Usuarios».',403);}
cuentas.delete('ingreso:'+conexion(req));await V.anotar(C.firma(u),'Entró '+desde(req).dice);return P.json(req,res,{ok:true},200,{'set-cookie':[sesion.abrir(u.email),sesion.usarVale()]});
}
}
if(M==='POST'&&r[0]==='salir'&&r.length===1){await cerrarSesion(req);return P.json(req,res,{ok:true},200,{'set-cookie':sesion.cerrar()});}
const u=await quienEs(req);if(!u)throw new NoSePuede('Se cerró tu sesión. Volvé a entrar.',401);
const t=API.find((y)=>y.metodo===M&&y.partes.length===r.length&&y.partes.every((p,i)=>p[0]===':'||p===r[i]));if(!t)throw new NoSePuede('No existe.',404);
const n=Object.fromEntries(t.partes.map((p,i)=>[p.slice(1),r[i]]).filter((_,i)=>t.partes[i][0]===':')),v=n.id?await C.traer('id',n.id):null;
if(v?.de&&v.de!==u.email)throw new NoSePuede('Ese ejemplo es de otra persona.',403);
if(t.permiso&&!puede(u,t.permiso,v)){
const ajena=v&&!puede(u,'trabajar',v);await V.unaVez(C.firma(u),`${v?`En la carpeta de la ficha ${v.ficha}, quiso`:'Quiso'} ${QUISO[ajena?'trabajar':t.permiso]} y no tiene permiso`);
throw new NoSePuede(ajena?'Esta carpeta es de otro vendedor. Para entrar, buscala por el número de ficha.':'Tu usuario no puede hacer eso.',403);
}
if(v?.constancia&&!(puede(u,'eliminar')&&DE_CONSTANCIA.includes(r[2])))throw new NoSePuede(YA_NO_ESTA,410);
if(v&&M==='GET')await miro(u,v);
await conLugar(t.op.bytes?Math.min(Number(req.headers['content-length'])||t.op.bytes,t.op.bytes):0,async()=>{
const x=M==='GET'||M==='DELETE'?{}:t.op.bytes?await cuerpo(req,t.op.bytes):await enJson(req,t.op.tope||5000),y=await t.fn({req,res,u,v,x,q,aid:n.aid});if(res.headersSent)return;
if(y?.viaje){const w={...(v||{}),...y.viaje};y.puede=Object.fromEntries(['aceptar','borrar','pasar','ajustes'].map((a)=>[a,puede(u,a,w)]));}P.json(req,res,y);
});
}
const cuerpo=(req,tope)=>new Promise((ok,mal)=>{
const p=[];let n=0,pasado=false,sobra=0;
req.on('data',(c)=>{n+=c.length;if(n>tope){pasado=true;p.length=0;if((sobra+=c.length)>40*MB)req.destroy();}else if(!pasado)p.push(c);});
req.on('end',()=>(pasado?mal(new NoSePuede(`Es muy pesado (máximo ${Math.max(1,Math.round(tope/MB))} MB).`,413)):ok(Buffer.concat(p))));req.on('error',()=>mal(new NoSePuede('Se cortó la conexión.')));
req.on('close',()=>mal(new NoSePuede('Se cortó la conexión.')));
});
async function enJson(req,tope){
if(!/^application\/json\b/.test(req.headers['content-type']||''))throw new NoSePuede('No entendí el pedido.',415);
let x;try{x=JSON.parse((await cuerpo(req,tope)).toString('utf8')||'{}');}catch(e){if(e instanceof NoSePuede)throw e;}if(!x||typeof x!=='object'||Array.isArray(x))throw new NoSePuede('No entendí el pedido.');return x;
}
let pulso={hasta:0,falla:[]};async function estadoGeneral(){
if(pulso.hasta<=ahora()){pulso={...pulso,hasta:ahora()+6e4};const base=await A.salud().then(()=>true,()=>false);pulso.falla=[!base&&'base',srv.tareas.trabadas()&&'tareas',ultimoMail===false&&'mails',V.vieneMal('archivos')&&'archivos'].filter(Boolean);}return pulso.falla;
}
let anduvo=false;
async function atender(req,res){
const M=req.method==='HEAD'?'GET':req.method,host=String(req.headers.host||'');let u;try{u=new URL(req.url,'http://x');}catch{throw new NoSePuede('No entendí la dirección.');}
const r=u.pathname.split('/').slice(1);
if(u.pathname==='/salud'){anduvo||=await A.salud();return P.json(req,res,{ok:true,version:config.version});}
if(u.pathname==='/estado'){const falla=await estadoGeneral();return P.json(req,res,{ok:!falla.length,version:config.version,falla},falla.length?503:200);}
if(config.publicada){const bien=new URL(config.direccion).host;if(host!==bien){if(M==='GET')return P.ir(res,config.direccion+u.pathname+u.search);throw new NoSePuede('Dirección equivocada.',403);}}else if(!/^(localhost|127\.0\.0\.1):\d+$/.test(host)||!host.endsWith(':'+srv.address().port)){res.writeHead(403);return res.end('Sólo desde esta computadora.');}
if(M!=='GET'&&req.headers.origin!==(config.publicada?config.direccion:'http://'+host))throw new NoSePuede('Pedido de otra página.',403);
if(r[0]==='v'&&r[1]&&r.length<=4)return pasajero(req,res,M,r[1],r[2]||'',r[3]||'',u.searchParams);
if(r[0]==='api')return agencia(req,res,M,r.slice(1),u.searchParams);
if(M!=='GET')throw new NoSePuede('No existe.',404);
if(P.fijo(req,res,u.pathname))return;
if(u.pathname==='/ingreso')return P.pagina(req,res,'ingreso');
if(u.pathname==='/privacidad'&&P.privacidadLista)return P.pagina(req,res,'privacidad');
const pag={'':'vendedor',vista:'pasajero',respaldo:'respaldo',destinos:'destinos',usuarios:'usuarios'}[r[0]];
if(pag&&r.length===(['vista','respaldo'].includes(r[0])?2:1))return(await quienEs(req))?P.pagina(req,res,pag):P.ir(res,'/ingreso'+(r[0]?'?a='+encodeURIComponent(u.pathname):''));
throw new NoSePuede('No existe.',404);
}
const srv=http.createServer((req,res)=>atender(req,res).catch((e)=>{
const sabido=e instanceof NoSePuede||e instanceof NoEntra||e instanceof SinAlmacen;const cual=crypto.randomInt(36**5).toString(36).toUpperCase().padStart(5,'0');if(!sabido)console.error('FALLA',cual,req.method,String(req.url).split('?')[0].replace(/\/v\/[\w-]+/,'/v/…').slice(0,80),e);
if(res.headersSent)return res.destroy();
const codigo=e instanceof SinAlmacen?503:e instanceof NoEntra?403:e.codigo||500,{encabezados,...mas}=e.mas||{},cuerpo={error:sabido?e.message:`Algo falló. Probá de nuevo. Si sigue, pasanos este código: ${cual}.`,...mas};
if(req.method==='GET'&&/text\/html/.test(req.headers.accept||''))return P.error(req,res,codigo,cuerpo.error,/^\/v\/[\w-]+(?=\/)/.exec(req.url)?.[0]||'/');
P.json(req,res,cuerpo,codigo,encabezados);
}));
srv.keepAliveTimeout=120_000;srv.headersTimeout=125_000;srv.requestTimeout=180_000;srv.carpetas=C;srv.almacen=A;srv.config=config;srv.tareas=crearTareas({almacen:A,C,V,usuarios,config,direccion,correo,ahora,zona:marca.pais.hora});srv.vigilar=V;
srv.listen(config.puerto,config.escuchar);
return srv;
}
return{red,aparato,crearServidor};
})();
return{NODO,controles:M_controles,
arrancar({app,disco,pax,ahora}){
for(const o of[app,disco])for(const[k,t]of Object.entries(o))NODO.A.set(k,Buffer.from(t));
const config={publicada:true,direccion:'https://tu-viaje.ejemplo',puerto:0,escuchar:'',secreto:'demo-sin-nada-que-cuidar-demo-demo',supabase:null,google:null,administradores:[],clave:'demo',lecturasPorDia:1e6,atlas:null,avisos:null,borrarMeses:0,pruebaAnios:0,espacioGB:100,version:'',datos:'/c'};
return M_servidor.crearServidor({config,marca:{bok:false,pais:{pista:'Los números para probar están arriba del casillero.'}},almacen:M_almacen.enDisco('/c',ahora),atlas:async(f)=>structuredClone(pax[f]||pax.otra),pedir:noHay,ahora});
}};
})();
