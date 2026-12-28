/* ---- entrada de archivos y carpetas ---- */
const nfc=s=>s.normalize('NFC'),isDone=n=>CL.some(c=>nfc(n).toUpperCase().startsWith(c+' - ')||nfc(n).toUpperCase()===c);
const junk=n=>/^(\.|~\$)/.test(n)||/^(thumbs\.db|desktop\.ini|icon\r?)$/i.test(n);
function addFile(file,path){const n=nfc(file.name);if(junk(n))return;const p=nfc(path||n);if(/\.hei[cf]$/i.test(n))return skipped.push({name:p,why:'heic'});if(!/\.(pdf|jpe?g|png)$/i.test(n)&&!/^(application\/pdf|image\/(jpeg|png))$/.test(file.type))return skipped.push({name:p,why:'other'});srcs.push({name:n,path:p,file})}
async function walk(dir,path){const a=[];for await(const[n,h]of dir.entries())a.push([n,h]);for(const[n,h]of a){if(junk(n))continue;if(h.kind==='directory'){if(isDone(n))skipped.push({name:path+nfc(n),why:'done'});else await walk(h,path+n+'/')}else addFile(await h.getFile(),path+n)}}
async function walkE(e,path){if(e.isFile)return addFile(await new Promise((a,b)=>e.file(a,b)),path+e.name);if(junk(e.name))return;if(isDone(e.name))return skipped.push({name:path+nfc(e.name),why:'done'});const r=e.createReader();for(;;){const l=await new Promise((a,b)=>r.readEntries(a,b));if(!l.length)break;for(const x of l)await walkE(x,path+e.name+'/')}}
const order=()=>{srcs.sort((a,b)=>a.path.localeCompare(b.path,'es',{numeric:true}));msg=null;screen()};
async function addDir(h){roots.push({dir:h,name:nfc(h.name)});if(isDone(h.name)){skipped.push({name:nfc(h.name),why:'done'})}else await walk(h,h.name+'/')}
async function drop(dt){const it=[...dt.items].filter(i=>i.kind==='file'),hs=it.map(i=>i.getAsFileSystemHandle?i.getAsFileSystemHandle().catch(()=>null):null),es=it.map(i=>i.webkitGetAsEntry&&i.webkitGetAsEntry()),fs=[...dt.files];
 for(let i=0;i<it.length;i++){const h=await hs[i];try{if(h&&h.kind==='directory')await addDir(h);else if(h){roots.push({});addFile(await h.getFile())}else if(es[i]){roots.push({name:es[i].isDirectory?nfc(es[i].name):null});await walkE(es[i],'')}else if(fs[i]){roots.push({});addFile(fs[i])}}catch(e){console.warn(e)}}order()}
async function pickDir(){if(window.showDirectoryPicker){try{await addDir(await showDirectoryPicker({id:'entrada'}));order()}catch(e){if(e.name!=='AbortError')$('dir').click()}}else $('dir').click()}
/* fotos → PDF de una página, sin perder calidad y respetando la orientación de la cámara */
function exif(b){const v=new DataView(b.buffer,b.byteOffset,b.byteLength);let p=2;try{while(p<v.byteLength-10){if(v.getUint8(p)!==255)break;const m=v.getUint8(p+1),n=v.getUint16(p+2);if(m===0xE1&&v.getUint32(p+4)===0x45786966){const q=p+10,le=v.getUint16(q)===0x4949,o=q+v.getUint32(q+4,le),c=v.getUint16(o,le);for(let i=0;i<c;i++)if(v.getUint16(o+2+i*12,le)===0x112)return v.getUint16(o+10+i*12,le)}if(m===0xDA)break;p+=2+n}}catch{}return 1}
async function imgPdf(file){const D=PDFLib,b=new Uint8Array(await file.arrayBuffer()),o=await D.PDFDocument.create();let im,r=0;const jpg=b[0]===255&&b[1]===216;try{im=jpg?await o.embedJpg(b):await o.embedPng(b);if(jpg)r={3:180,6:90,8:270}[exif(b)]||0}
 catch{const bm=await createImageBitmap(new Blob([b])),c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0);im=await o.embedJpg(new Uint8Array(await(await new Promise(k=>c.toBlob(k,'image/jpeg',.92))).arrayBuffer()))}
 const s=842/Math.max(im.width,im.height),p=o.addPage([im.width*s,im.height*s]);p.drawImage(im,{x:0,y:0,width:im.width*s,height:im.height*s});if(r)p.setRotation(D.degrees(r));return o.save()}
const hash=async b=>{try{return[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].join()}catch{return null}};

/* ---- personas y estado ---- */
let mode='d',oth={},dst=[],tra=[],sxHand=false;const ruleP={n:'prev',blank:'d'};
let docs=[],out=new Set(),sel=new Set(),dirty=false,seq=0,found=[],disp={p:'',m:''};
const people=()=>[Match.person($('pn').value),Match.person($('mn').value)];
const nm=k=>disp[k]||$(k+'n').value.trim().replace(/\s+/g,' ')||(k==='p'?t.pat:t.par);
const E0={strong:[],weak:[]};
function find(P){const[a,b]=people(),A=a.length?Match.find(P.words,a,b):E0,B=b.length?Match.find(P.words,b,a):E0;return{A,B,any:A.strong.length||B.strong.length}}
function info(P,i){const{A,B}=find(P);P.A=A;P.B=B;P.oth=null;P.who=A.strong.length&&B.strong.length?'x':A.strong.length?'p':B.strong.length?'m':null;P.d=Detect.page(P.lines||[],{custom});
 if(!P.who&&!A.weak.length&&!B.weak.length){const c=(P.names||[]).filter(n=>n.q>=2).sort((a,b)=>b.q-a.q)[0],mine=[$('pn').value,$('mn').value];if(c&&!mine.some(n=>n&&Names.same(n,c.name))){P.who='z';P.oth=c.name}}
 return P.inf={state:P.state,who:P.who,oth:P.oth,d:P.d,foto:!!P.foto,how:P.how,q:P.q,start:P.sp===1,single:srcs[P.src].n===1&&srcs[P.src].img}}
const plainI=i=>({state:pages[i].state,who:pages[i].who,oth:pages[i].oth,d:pages[i].d,foto:!!pages[i].foto,how:pages[i].how,q:pages[i].q});
function propose(){const z=found.find(q=>Names.same(q.name,$('mn').value));if(z&&z.sex&&!sxHand)$('sx').value=z.sex==='F'?'f':'m';const g=Detect.group(pages.map(info));docs=g.docs.map(mk);out=new Set(g.out);sel.clear();dirty=false}
// El formulario de vitrificación es de una sola persona
const soloK=l=>(l||[]).some(i=>pages[i].d.solo);
// El formulario con la LOPD y los consentimientos son siempre de los dos (si hay pareja)
const both=()=>$('pn').value.trim()&&$('mn').value.trim(),defWho=(ty,w,l)=>Detect.isK(ty)||(ty==='CONSENTIMIENTO'&&w!=='z')?both()&&!soloK(l)?'x':$('pn').value.trim()?'p':'m':w||'';
const mk=d=>({foto:!!d.foto,id:++seq,pages:d.pages,type:d.type||'',auto:d.type||'',who:defWho(d.type,d.who,d.pages),oth:d.oth||'',date:d.date||'',alt:d.dates||[],tests:d.tests||[],soft:new Set(d.soft||[]),maybe:d.maybe||[],dt:!!d.typeDoubt,dd:!!d.dateDoubt,ok:false,hand:{}});
// Vuelve a leer los datos de un documento cuando cambian sus páginas; respeta lo escrito a mano
function redo(d){d.pages.sort((a,b)=>a-b);const g=Detect.group(d.pages.map(plainI)).docs,x=g.find(z=>z.type)||g[0];if(!x){if(!d.hand.type&&d.pages.some(i=>pages[i].d.info)){d.type=d.auto='INFORMACIÓN';d.who=d.who||'p'}return}const w=g.find(z=>z.who),best=g.filter(z=>z.date).sort((a,b)=>b.dq-a.dq)[0],h=d.hand;
 if(!h.type){const ks=new Set(d.pages.map(i=>pages[i].d.kit).filter(Boolean));d.type=x.kit&&ks.size?Detect.kitName(ks):x.type||'';d.auto=d.type;d.dt=x.typeDoubt;d.foto=!!x.foto}if(!h.who){d.who=defWho(d.type,w?w.who:'',d.pages);d.oth=w&&w.oth||''}if(!h.date){d.date=best&&!noDate(d)?best.date:'';d.dd=!!(best&&best.dateDoubt)}
 d.alt=[];d.tests=[];for(const z of g){for(const q of z.dates)if(!d.alt.some(w=>w.iso===q.iso))d.alt.push(q);for(const q of z.tests)if(!d.tests.includes(q))d.tests.push(q)}}
const isID=d=>Detect.ID.includes(d.type),isF=d=>d.type==='FOTO',noDate=d=>isID(d)||isF(d)||d.type==='INFORMACIÓN'||Detect.isK(d.type);
const missK=l=>{const a=l.map(i=>pages[i].d);for(const d of a)if(d.kit)a.kitLast=d.kit;return Detect.kitMiss(a).map(([k,m,n])=>`${tn(k)} ${m.map(x=>x+'/'+n).join(', ')}`).join(' · ')};
// t = imprescindible, q = falta un dato, k = comprobar
function issues(d){const o=[];if(!d.type)o.push(['t',t.i_type]);if(d.ok)return o;if(!d.who){if(!isF(d))o.push(['q',t.i_who])}else if(d.who==='z'&&!d.hand.who)o.push(['q',f('i_oth',d.oth)]);if(!noDate(d)&&d.type&&!d.date&&!d.nodate)o.push(['q',t.i_date]);
 if(d.dt)o.push(['k',t.i_typed]);if(!noDate(d)&&d.type&&d.date&&d.dd)o.push(['k',t.i_dated]);if(d.foto&&isF(d)&&!d.hand.type&&!d.hand.who)o.push(['k',t.i_foto]);if(Detect.isK(d.type)){const q=missK(d.pages);if(q)o.push(['k',f('i_miss',q)])}const m=d.maybe.filter(i=>d.pages.includes(i)&&i!==d.pages[0]);if(m.length)o.push(['k',f('i_maybe',m.length,Match.ranges(m.map(i=>i+1)))]);return o}
const pend=()=>docs.filter(d=>issues(d).length);
const clean1=n=>nfc(n).replace(/[’']/g,' ').replace(/[^\p{L}\p{M}\d ._()+-]/gu,' ').replace(/\s+/g,' ').replace(/^[ .]+|[ .]+$/g,'')||'documento';
const whoN=d=>d.who==='x'?nm('p')+' + '+nm('m'):d.who==='z'?d.oth:d.who?nm(d.who):'';
const base=d=>[isID(d)?'ID':d.type?tn(d.type,FL):t.notype,whoN(d),noDate(d)?'':d.date].filter(Boolean).join(' - ');
// «FOTO ELLA - Nombre 01»; sin persona, «FOTO 01»
const fotoN=(w,o)=>{const q=FW[LG.indexOf(FL)],h=$('sx').value!=='f',n=w==='x'?nm('p')+' + '+nm('m'):w==='z'?o:w?nm(w):'';return clean1([tn('FOTO',FL)+(w==='p'?' '+q[0]:w==='m'?' '+q[h?1:2]:''),n].filter(Boolean).join(' - ')).slice(0,150)};
const cnt2=(n,b)=>{const k='#'+b.toLowerCase();n[k]=(n[k]||0)+1;return`${b} ${String(n[k]).padStart(2,'0')}`};
function fnames(){const n={};return new Map(docs.map(d=>{if(isF(d))return[d,cnt2(n,fotoN(d.who,d.oth))+'.pdf'];const b=clean1(base(d)).slice(0,150),k=b.toLowerCase();n[k]=(n[k]||0)+1;return[d,b+(n[k]>1?` (${n[k]})`:'')+'.pdf']}))}
const folder=()=>clean1(CL[LG.indexOf(FL)]+' - '+($('pn').value.trim()?nm('p'):nm('m')));
const es=s=>s?s.split('-').reverse().join('/'):'';
const docOf=i=>docs.find(d=>d.pages.includes(i));
function pull(list){for(const d of docs)if(d.pages.some(i=>list.includes(i))){d.pages=d.pages.filter(i=>!list.includes(i));if(d.pages.length)redo(d)}docs=docs.filter(d=>d.pages.length);list.forEach(i=>out.delete(i))}
function edit(fn){dirty=true;fn();docs.sort((a,b)=>a.pages[0]-b.pages[0]);draw()}
function exclude(list){edit(()=>{pull(list);list.forEach(i=>{out.add(i);sel.delete(i)})})}
function fresh(list){const d=mk({pages:list.slice()});docs.push(d);redo(d);return d}
function moveTo(list,id){edit(()=>{const d=id==='new'?null:docs.find(z=>z.id===+id);if(d){const q=list.filter(i=>!d.pages.includes(i));pull(q);d.pages.push(...q);redo(d)}else{pull(list);fresh(list)}sel.clear()})}
function cutAt(i){edit(()=>{const d=docOf(i),k=d.pages.filter(j=>j>=i);d.pages=d.pages.filter(j=>j<i);redo(d);fresh(k)})}
function join(d){edit(()=>{const k=docs.indexOf(d),a=docs[k-1];a.pages.push(...d.pages);d.pages.forEach(i=>a.soft.add(i));docs.splice(k,1);redo(a)})}
function include(i){edit(()=>{const a=docs.filter(d=>d.pages[0]<i).pop();out.delete(i);if(a&&pages[i].src===pages[a.pages[0]].src&&!pages[i].d.type){a.pages.push(i);a.soft.add(i);redo(a)}else fresh([i])})}

/* ---- textos aprendidos: solo lo que la persona elige, en este navegador ---- */
let custom=[];try{custom=JSON.parse(localStorage.getItem('xca-tipos')||'[]').filter(c=>c&&c.phrase&&c.type)}catch{}
const keepC=()=>{try{localStorage.setItem('xca-tipos',JSON.stringify(custom))}catch{}};
function learn(phrase,type){custom=custom.filter(c=>c.phrase!==phrase);custom.push({phrase,type});keepC();pages.forEach(info);docs.filter(d=>!d.type&&!d.hand.type).forEach(redo);draw()}
function forget(c){custom=custom.filter(z=>z!==c);keepC();pages.forEach(info);draw()}
function titles(d){const bad=new Set([...people().flat(),...pages.flatMap(P=>(P.names||[]).flatMap(n=>Names.tk(n.name)))]),o=[];for(const i of d.pages.slice(0,2))for(const z of pages[i].d.titles)if(!o.some(q=>q.p===z.p)&&!z.p.split(' ').some(w=>bad.has(w)))o.push(z);return o.slice(0,8)}

/* ---- pantalla ---- */
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const sv=p=>`<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</g></svg>`;
const ICO={r:sv('<path d="M20 5v5h-5M19.5 10A8 8 0 1 0 20 14"/>'),x:sv('<circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/>'),u:sv('<path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>'),c:sv('<circle cx="6" cy="6" r="2.7"/><circle cx="6" cy="18" r="2.7"/><path d="M8.3 7.6 20 17M8.3 16.4 20 7"/>'),w:sv('<path d="M12 4 2.8 20h18.4L12 4zM12 10v4.5M12 17.3v.2"/>')};
const icon=(ic,tt,fn,k)=>{const b=el('button','ib');b.type='button';b.innerHTML=ICO[ic];b.title=tt;b.setAttribute('aria-label',tt);b.onclick=fn;b.dataset.k=k;return b};
const btn=(cl,txt,fn,k)=>{const b=el('button',cl,txt);b.type='button';b.onclick=fn;if(k)b.dataset.k=k;return b};
const keep=fn=>{const a=document.activeElement,k=a&&a.dataset&&a.dataset.k;fn();if(k){const e=[...document.querySelectorAll(`[data-k="${k}"]`)].pop();if(e&&e!==document.activeElement)e.focus({preventScroll:true})}};
const hue=d=>{const s=issues(d).map(z=>z[0]);return s.some(z=>z!=='k')?'r':s.length?'rl':d.who==='p'?'p':d.who==='m'?'m':d.who==='x'?'both':'g'};
const soft=(d,i)=>d.soft.has(i)&&i!==d.pages[0];
const pgl=a=>`${t.pgs.split('|')[a.length>1?1:0]} ${Match.ranges(a.map(i=>i+1))}`;
function tile(i,d){const P=pages[i],bx=el('div','th '+(d?hue(d)+(soft(d,i)?' soft':''):'d')+(sel.has(i)?' on':'')),tp=el('div','tp'),lb=el('label','ck'),ck=el('input'),N=`${t.page} ${P.no}`;
 ck.type='checkbox';ck.checked=sel.has(i);ck.dataset.k='c'+i;ck.setAttribute('aria-label',`${t.chk}: ${N}`);ck.onchange=()=>{ck.checked?sel.add(i):sel.delete(i);draw()};lb.append(ck);tp.append(lb);
 if(d&&i!==d.pages[0])tp.append(icon('c',`${t.cut} (${N})`,()=>cutAt(i),'x'+i));
 tp.append(icon('r',`${t.rr}: ${N}`,()=>rotate(i,90),'t'+i),d?icon('x',`${t.excl}: ${N}`,()=>exclude([i]),'d'+i):icon('u',`${t.incl}: ${N}`,()=>include(i),'d'+i));
 const b=btn('mn','',()=>open(i),'g'+i),im=el('span','im');if(P.thumb){const g=el('img');g.src=P.thumb;g.alt='';im.append(g)}if(turn(P))im.append(el('span','bdg',t.badge));
 const cp=el('span','cap');cp.append(el('b','',N));const n=P.state==='blank'?t.blank:P.d.info?t.infop:P.state!=='ok'&&!P.d.type?t.unread:d&&soft(d,i)?t.cont:'';if(n)cp.append(el('small','',n));if(srcs.length>1)cp.append(el('small','fn',srcs[P.src].name));b.append(im,cp);bx.append(tp,b);return bx}
const set=(d,k,v)=>{dirty=true;d.hand[k]=1;d[k]=v;if(k==='type'){d.dt=false;if(!d.hand.who)d.who=defWho(v,d.who,d.pages)}if(k==='date'){d.dd=false;d.nodate=false}};
const focusK=k=>{const e=[...document.querySelectorAll(`[data-k="${k}"]`)].pop();if(e){e.focus();try{e.showPicker&&e.type==='date'&&e.showPicker()}catch{}}};
const opts=(s,a,v)=>{for(const[x,y]of a){const o=el('option','',y);o.value=x;s.append(o)}s.value=v};
// Los tres campos (tipo, persona, fecha), iguales en la lista y en la vista ampliada
function fields(d,pre,pg){const w=el('div','df'),wrap=(lab,e,id,note)=>{const b=el('div','fd'),l=el('label','',lab);e.id=pre+id+d.id;e.dataset.k=pre+id+d.id;l.htmlFor=e.id;b.append(l,e);if(note)b.append(el('small','',note));return b};
 const ownNote=(ok,test)=>{if(pg==null||ok(pages[pg]))return'';const j=d.pages.find(i=>test(pages[i]));return j===undefined?'':f('from',j+1)};
 const text=(v,ph,fn)=>{const e=el('input');e.type='text';e.value=v;e.placeholder=ph;e.autocomplete='off';let done=0;const go=()=>{if(done)return;done=1;fn(e.value.trim().replace(/\s+/g,' '));setTimeout(draw,120)};e.onchange=go;e.onblur=()=>{if(!done)go()};return e};
 let ty;if(d.free)ty=text('',t.typeph,v=>{d.free=false;if(v){const k=Object.keys(TN).find(x=>TN[x].some(y=>Match.fold(y)===Match.fold(v)));set(d,'type',k||clean1(v).toUpperCase())}});
 else{ty=el('select',d.type?'':'nd');const ts=[...new Set([...Detect.TYPES,...custom.map(z=>z.type),...docs.map(z=>z.type).filter(Boolean)])].map(z=>[z,tn(z)]).sort((a,b)=>a[1].localeCompare(b[1],L));opts(ty,[['',t.nd],...ts,['*',t.other]],d.type);ty.onchange=()=>{if(ty.value==='*'){d.free=true;draw();focusK(pre+'ty'+d.id)}else{set(d,'type',ty.value);draw()}}}
 w.append(wrap(t.type,ty,'ty',d.type&&!d.hand.type?ownNote(P=>P.d.type===d.type,P=>P.d.type===d.type):''));
 let wh;if(d.wf==='*')wh=text('',t.nameph,v=>{d.wf=0;if(v){d.oth=v;set(d,'who','z')}});else if(d.wf==='e')wh=text(nm(d.who),t.nameph,v=>{d.wf=0;if(v)disp[d.who]=v});
 else{const o=[['',isF(d)?t.nosp:t.nd],['p',nm('p')],['m',nm('m')],['x',t.bothp]];if(d.oth)o.push(['z',d.oth]);if(d.who==='p'||d.who==='m')o.push(['e',f('pedit',nm(d.who))]);o.push(['*',t.pother]);wh=el('select',d.who?'':'nd');opts(wh,o,d.who);wh.onchange=()=>{const v=wh.value;if(v==='e'||v==='*'){d.wf=v;draw();focusK(pre+'wh'+d.id)}else{set(d,'who',v);draw()}}}
 w.append(wrap(t.person,wh,'wh',d.who&&!d.hand.who?ownNote(P=>P.who,P=>P.who===d.who||P.who==='x'):''));
 if(!noDate(d)){let da;if(d.nodate){da=el('div','nof',t.nodate)}else if(!d.date&&!d.ed){da=btn('ndb',t.ndf,()=>{d.ed=1;draw();focusK(pre+'da'+d.id)})}else{da=el('input');da.type='date';da.value=d.date;da.onchange=()=>{set(d,'date',da.value);d.ed=0;setTimeout(draw,120)};da.onblur=()=>{if(d.ed&&!da.value){d.ed=0;setTimeout(draw,150)}}}
  const b=wrap(t.date,da,'da',d.date&&!d.hand.date?ownNote(P=>P.d.dates.some(z=>z.iso===d.date),P=>P.d.dates.some(z=>z.iso===d.date)):''),al=d.nodate?[]:d.alt.filter(z=>z.iso!==d.date).slice(0,4),rw=el('div','drw');
  da.replaceWith(rw);const xb=icon(d.nodate?'u':'x',d.nodate?t.dback:t.dno,()=>{if(d.nodate){const v=d.date0||'';set(d,'date',v);if(!d.dh)delete d.hand.date;d.dd=!!d.dd0}else{d.date0=d.date;d.dd0=d.dd;d.dh=d.hand.date;d.ed=0;set(d,'date','');d.nodate=true}draw()},pre+'dx'+d.id);xb.onmousedown=e=>e.preventDefault();rw.append(da,xb);
  if(pg!=null&&d.date&&pages[pg].d.dates.some(z=>z.iso===d.date))b.append(el('small','dmk',t.dmark));
  if(al.length){const r=el('div','alt');r.append(el('span','',t.also));for(const z of al)r.append(btn('chip',es(z.iso)+(t['k_'+z.k]?` (${t['k_'+z.k]})`:''),()=>{set(d,'date',z.iso);draw()}));b.append(r)}w.append(b)}
 return w}
function warn(d,pre){const is=issues(d);if(!is.length)return null;const w=el('div','iss '+hue(d)),i=el('i');i.innerHTML=ICO.w;w.append(i,el('span','',is.map(z=>z[1]).join(' ')));if(d.type)w.append(btn('b',t.good,()=>{d.ok=true;dirty=true;draw()},pre+'o'+d.id));return w}
function learnBox(d){if(!d.type||!d.hand.type||d.type===d.auto)return null;const ti=titles(d);if(!ti.length)return null;const w=el('div','lrn');w.append(el('b','',t.lq),el('span','',t.lh));const r=el('div','alt');for(const z of ti){const on=custom.some(q=>q.phrase===z.p&&q.type===d.type),b=btn('chip'+(on?' on':''),(on?'✓ ':'')+z.s,()=>on?forget(custom.find(q=>q.phrase===z.p)):learn(z.p,d.type));b.setAttribute('aria-pressed',on);r.append(b)}w.append(r);return w}
function card(d,n,names){const c=el('article','doc '+hue(d)),h=el('div','dh');h.append(el('i'),el('h3','',`${t.doc} ${n+1}`),el('span','dp',pgl(d.pages)));if(n)h.append(btn('lk',t.join,()=>join(d),'j'+d.id));c.append(h,fields(d,'a'));
 if(d.tests.length&&d.type==='ANALÍTICA'){const p=el('p','has');p.append(el('b','',t.has+' '),d.tests.map(gn).join(', '));c.append(p)}
 for(const e of[warn(d,'a'),learnBox(d)])if(e)c.append(e);const g=el('div','tiles');g.append(...d.pages.map(i=>tile(i,d)));
 const s=el('div','ds'),b=btn('b',t.dl,()=>saveOne(d),'s'+d.id);b.disabled=issues(d).length>0;b.setAttribute('aria-label',`${t.dl}: ${names.get(d)}`);s.append(el('b','',names.get(d)),b);c.append(g,s);return c}
function draw(){if(stage==='docs')keep(mode==='p'?drawP:draw0)}
function draw0(){marco();const names=fnames(),pe=pend(),gs=[];let last;
 pages.forEach((P,i)=>{const d=docOf(i);if(!gs.length||d!==last||!d)gs.push(el('span','grp'));last=d;const b=btn(d?hue(d)+(soft(d,i)?' soft':''):'d',P.no,()=>open(i),'m'+i);b.title=d?names.get(d):t.excld;b.setAttribute('aria-label',`${t.page} ${P.no}: ${b.title}`);gs[gs.length-1].append(b)});$('map').replaceChildren(...gs);
 $('docs').replaceChildren(...docs.map((d,n)=>card(d,n,names)));const o=[...out].sort((a,b)=>a-b);$('outw').hidden=!o.length;$('out').replaceChildren(...o.map(i=>tile(i,null)));
 const Q=[...sel].sort((a,b)=>a-b);$('selb').hidden=!Q.length;$('pend').hidden=Q.length>0;
 if(Q.length){$('selt').textContent=f('sel',Q.length,Match.ranges(Q.map(i=>i+1)));$('mv').replaceChildren();opts($('mv'),[['',t.mv],...docs.map((d,n)=>[d.id,`${n+1} · ${d.type?tn(d.type):t.notype}${d.who?' · '+(d.who==='x'?t.bothp:whoN(d)):''}`])],'')}
 const lock=pe.length>0||!docs.length||!!saving;$('pendt').className=pe.length?'w':'';$('pendt').textContent=saving||(pe.length?f('pend',pe.length):docs.length?f('ready',docs.length):t.nodocs);$('rev').hidden=!pe.length;$('sv').hidden=!canDir;$('sv').disabled=$('zip').disabled=lock;$('sv').className='b pri';$('zip').className=canDir?'b':'b pri';$('again').hidden=!dirty;$('mn1').hidden=$('mx').hidden=false;$('selw').hidden=true;
 $('svh').hidden=!canDir||lock;const one=roots.length===1&&roots[0].dir;$('svh').textContent=one?f('svh1',roots[0].name):t.svh2;$('done').hidden=!doneMsg;$('done').textContent=doneMsg?f(...doneMsg.a):'';$('done').className=doneMsg&&doneMsg.err?'note err':'note okm';
 $('lw').hidden=!custom.length;$('lc').replaceChildren(...custom.map(c=>{const r=el('li');r.append(el('span','',`${c.phrase} → ${tn(c.type)}`),btn('lk',t.forget,()=>forget(c)));return r}));if($('dlg').open)side()}
function screen(){busy=stage==='busy';const m=$('msg');m.textContent=busy?'':msg?f(...msg.a):!srcs.length?t.need:'';m.className=msg&&msg.err?'err':'';
 $('go').hidden=stage!=='in';$('go').disabled=!srcs.length;$('stop').hidden=!busy;$('new').hidden=stage==='in'||busy;$('prog').hidden=!busy;$('res').hidden=stage!=='docs';$('who').hidden=stage!=='who';$('setup').classList.toggle('lock',stage!=='in');for(const i of['bf','ba','rm'])$(i).disabled=stage!=='in';for(const i of['pn','mn'])$(i).disabled=stage==='who'||busy;
 $('dt').textContent=srcs.length?f('nf',srcs.length):t.d1;$('ds0').textContent=srcs.length?[...new Set([...roots.map(r=>r.name).filter(Boolean),...srcs.filter(s=>!s.path.includes('/')).map(s=>s.name)])].slice(0,4).join(', ')+(srcs.length>4&&!roots.some(r=>r.name)?'…':''):t.d2;$('rm').hidden=!srcs.length||stage!=='in';
 $('skw').hidden=!skipped.length;$('sk').replaceChildren(...skipped.map(s=>{const r=el('li');r.append(el('b','',s.name),': '+f('s_'+s.why,s.of||''));return r}));if(stage==='who')drawWho();draw()}
function lang(l){L=l;t=T[l];document.documentElement.lang=l;document.title=t.title;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);document.querySelectorAll('#langs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));rulesP();screen()}
function clear(){run++;pages.forEach(P=>P.thumb&&URL.revokeObjectURL(P.thumb));srcs.forEach(s=>{if(s.pdf)s.pdf.destroy();s.pdf=s.lib=null});pages=[];docs=[];out=new Set();sel.clear();found=[];disp={p:'',m:''};doneMsg=null;saving='';oth={};sxHand=false;$('sx').value='m'}
function reset(){clear();srcs=[];skipped=[];roots=[];msg=null;stage='in';$('pn').value=$('mn').value='';$('file').value=$('dir').value='';screen()}
/* ---- lectura ---- */
async function analyze(){const me=++run;stage='busy';msg=null;skipped=skipped.filter(s=>!['dup','bad'].includes(s.why));screen();$('pb').style.width='0';const fail=(k)=>{stage='in';msg={a:[k],err:1};screen()};
 try{if(!window.DecompressionStream)throw{old:1};await getPdfjs()}catch(e){console.warn(e);return fail(e.old?'old':'env')}
 const seen=new Map(),good=[];for(let i=0;i<srcs.length;i++){if(run!==me)return;const s=srcs[i];$('pt').textContent=f('load',i+1,srcs.length);
  try{const raw=await s.file.arrayBuffer(),h=await hash(raw);if(h&&seen.has(h)){skipped.push({name:s.path,why:'dup',of:seen.get(h)});continue}const b=new Uint8Array(raw);s.img=!(b[0]===37&&b[1]===80);
   if(s.img)s.bytes=await imgPdf(s.file);const task=pdfjs.getDocument({data:s.img?s.bytes.slice():b,isEvalSupported:false,worker:PW});task.onPassword=cb=>{const p=prompt(f('pw',s.name));if(p===null)task.destroy();else{s.locked=1;cb(p)}};s.pdf=await task.promise;s.n=s.pdf.numPages;if(h)seen.set(h,s.path);good.push(s)}
  catch(e){console.warn(s.name,e);skipped.push({name:s.path,why:'bad'})}}
 if(run!==me)return;srcs=good;if(!srcs.length)return fail('none');pages=srcs.flatMap((s,k)=>Array.from({length:s.n},(_,j)=>({src:k,sp:j+1,rot:0,words:[],lines:[]})));pages.forEach((P,i)=>P.no=i+1);
 let next=0,done=0;const t0=Date.now(),lanes=Math.max(1,Math.min(4,Math.floor((navigator.hardwareConcurrency||2)/2)));
 const tick=()=>{const s=(Date.now()-t0)/1000,m=Math.round(s/done*(pages.length-done)/60);$('pb').style.width=100*done/pages.length+'%';$('pt').textContent=f('reading',done,pages.length)+(s>15&&done>1&&done<pages.length?' · '+(m<1?t.left0:f('left',m)):'')};$('pt').textContent=f('reading',0,pages.length);
 await Promise.all(Array.from({length:lanes},async(_,k)=>{while(next<pages.length&&run===me){const P=pages[next++];await readPage(P,async()=>{if(!pool)$('pt').textContent=t.prep;return(await getPool())[k]});if(run===me){P.names=Detect.page(P.lines||[]).info?[]:Names.scan(P.lines||[]);done++;tick()}}}));
 if(run!==me)return;who()}
/* ---- ¿quiénes son? ---- */
let guess={};
function who(){found=Names.people(pages.map((P,i)=>({i,found:P.names})));const ty=['pn','mn'].map(i=>$(i).value.trim()),mine=n=>ty.some(x=>x&&Names.same(x,n)),c=found.filter(z=>!mine(z.name)&&z.w>=2);
 if((ty[0]&&ty[1])||((ty[0]||ty[1])&&!c.length)){stage='docs';propose();screen();return}
 // Quién es la paciente: por el sexo del DNI y por el tipo de pruebas
 const FEM=/ECOGRAF|MAMOGRAF|CITOLOG|HISTERO/,sc=z=>{let s=z.sex==='F'?6:z.sex==='M'?-6:0;for(const i of new Set(z.at.map(a=>a.i))){const y=Detect.page(pages[i].lines||[]).type||'';if(FEM.test(y))s+=3;if(/SEMINOG|FRAGMENT/.test(y))s-=4}return s};
 // La segunda persona: la más citada, con preferencia por quien tiene un seminograma o un sexo distinto en el DNI
 const known=ty[0]||ty[1],ref=known?null:c[0],rest=known?c:c.slice(1),pt=z=>z.w+(sc(z)<=-4?6:0)+(ref&&z.sex&&ref.sex&&z.sex!==ref.sex?2:0),rk=rest.map(z=>[z,pt(z)]).sort((a,b)=>b[1]-a[1]),second=rk[0]?rk[0][0]:null,tie=rk.length>1&&rk[1][1]>=rk[0][1]-1;
 let a=known?second:ref,b=known?null:second;guess={p:null,m:null,unsure:tie};if(a&&b){const x=sc(a),y=sc(b);guess.unsure=tie||x===y||(x>0&&y>0)||(x<0&&y<0);if(y>x)[a,b]=[b,a];guess.p=a;guess.m=b}else if(a){if(ty[0])guess.m=a;else if(ty[1])guess.p=a;else if(sc(a)<0)guess.m=a;else guess.p=a}
 $('wp').value=ty[0]||(guess.p?guess.p.name:'');$('wm').value=ty[1]||(guess.m?guess.m.name:'');stage='who';screen();$('who').scrollIntoView({block:'start'});$('wok').focus({preventScroll:true})}
function drawWho(){const none=!found.length&&!$('wp').value&&!$('wm').value;$('wh').textContent=none?t.w0:t.w1;for(const[k,i]of[['p','wps'],['m','wms']]){const v=$('w'+k).value,z=v&&found.find(q=>Names.same(q.name,v));$(i).textContent=z?`${f('npg',z.n)} · ${t['src_'+z.src]} (${srcs[pages[z.i].src].name})`:''}
 $('wu').hidden=!guess.unsure;const o=found.filter(z=>z.w>=2&&![$('wp').value,$('wm').value].some(v=>v&&Names.same(v,z.name)));$('wo').hidden=!o.length;$('wol').replaceChildren(...o.slice(0,8).map(z=>el('li','',`${z.name} (${f('npg',z.n)})`)))}
$('wsw').onclick=()=>{const a=$('wp').value;$('wp').value=$('wm').value;$('wm').value=a;guess.unsure=false;drawWho()};for(const i of['wp','wm'])$(i).oninput=()=>{$('we').textContent='';drawWho()};
$('wok').onclick=()=>{if(!Match.person($('wp').value).length&&!Match.person($('wm').value).length){$('we').textContent=t.wneed;$('wp').focus();return}$('pn').value=$('wp').value.trim();$('mn').value=$('wm').value.trim();stage='docs';propose();screen();$('res').scrollIntoView({block:'start'})};
/* ---- vista ampliada ---- */
async function open(i){cur=i;const P=pages[i];if(!$('dlg').open)$('dlg').showModal();const sh=$('sheet');sh.replaceChildren();side();const page=await getPg(P),tt=turn(P),c=await render(page,1700,tt);if(cur!==i||tt!==turn(P))return;
 const box=$('pg').clientWidth-32;c.style.width=Math.min(box,c.width,c.width/c.height*1500)+'px';sh.replaceChildren(c);marks();$('pg').scrollTop=0}
// Recuadros sobre la página: los nombres encontrados y la fecha elegida
function marks(){const sh=$('sheet'),P=pages[cur];sh.querySelectorAll('.hl').forEach(e=>e.remove());if(!sh.querySelector('canvas'))return;const seen=new Set();
 const put=(w,k)=>{let z=w;for(let q=0;q<(P.turn||0);q+=90)z={x:1-z.y-z.h,y:z.x,w:z.h,h:z.w};const e=el('i','hl '+k);e.style.cssText=`left:calc(${z.x*100}% - 4px);top:calc(${z.y*100}% - 4px);width:calc(${z.w*100}% + 8px);height:calc(${z.h*100}% + 8px)`;sh.append(e)};
 for(const[k,h]of[['p',P.A],['m',P.B]])for(const s of h.strong)for(const j of s.ix){const w=P.words[j],id=k+Math.round(w.x*60)+'_'+Math.round(w.y*90);if(seen.has(id))continue;seen.add(id);put(w,k)}
 const d=mode==='d'&&docOf(cur),q=d&&d.date&&!noDate(d)&&P.d.dates.find(z=>z.iso===d.date);if(q&&q.box)put(q.box,'fe')}
function side(){marks();if(mode==='p')return sideP();$('va').className='';const P=pages[cur],d=docOf(cur);$('vt').textContent=`${t.page} ${P.no} / ${pages.length}`;$('vd').textContent=srcs[P.src].path;const w=$('vf');w.replaceChildren(el('h3','',d?`${t.doc} ${docs.indexOf(d)+1} · ${pgl(d.pages)}`:t.excld));if(d){w.append(fields(d,'v',cur));for(const e of[warn(d,'v'),learnBox(d)])if(e)w.append(e);w.append(el('p','fnm',fnames().get(d)))}
 const y=[];if(P.state==='blank')y.push(t.blank);else{if(P.d.info)y.push(t.y_inf);if(P.state!=='ok'&&!P.d.type)y.push(t.w_un);y.push(P.how==='ocr'?t.ocr:t.txt)}if(P.rot)y.push(t.rot);if(P.turn)y.push(t.turned);$('why').textContent=y.join(' ');
 const a=[];if(d&&cur!==d.pages[0])a.push(btn('b',t.cut,()=>cutAt(cur),'v1'));if(d&&cur===d.pages[0]&&docs.indexOf(d)>0)a.push(btn('b',t.join,()=>join(d),'v2'));a.push(d?btn('b',t.excl,()=>exclude([cur]),'v3'):btn('b',t.incl,()=>include(cur),'v3'));$('va').replaceChildren(...a);
 const q=pend().filter(z=>z!==d);$('np').hidden=!q.length;$('prev').disabled=cur===0;$('next').disabled=cur===pages.length-1}
$('np').onclick=()=>{if(mode==='p'){const q=pendP(),n=q.find(i=>i>cur)??q[0];if(n!==undefined)open(n);return}const d=docOf(cur),q=pend().filter(z=>z!==d),n=q.find(z=>z.pages[0]>cur)||q[0];if(n)open(n.pages[0])};
$('rl').onclick=()=>rotate(cur,270);$('rr').onclick=()=>rotate(cur,90);const step=n=>{if(pages[cur+n])open(cur+n)};$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('close').onclick=()=>$('dlg').close();
$('dlg').addEventListener('keydown',e=>{if(/INPUT|SELECT/.test(e.target.tagName))return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});
$('rev').onclick=()=>{if(mode==='p')return open(pendP()[0]);const d=pend()[0];if(d)open(d.pages[0])};$('mv').onchange=e=>{if(!e.target.value)return;if(mode==='p'){const s=[...sel],v=e.target.value,q=$('self').checked;sel.clear();assignP(s,v,q)}else moveTo([...sel],e.target.value)};$('mn1').onclick=()=>moveTo([...sel],'new');$('mx').onclick=()=>{if(mode==='p'){const s=[...sel];sel.clear();assignP(s,'d')}else exclude([...sel])};$('mu').onclick=()=>{sel.clear();draw()};$('again').onclick=()=>{if(mode==='p'){pages.forEach(P=>P.hand=P.was=null);oth={};draw();return}disp={p:'',m:''};propose();draw()};
/* ---- salida ---- */
let saving='',doneMsg=null;const canDir=!!window.showDirectoryPicker&&self===top;
async function lib(s){if(s.lib===undefined||s.lib===null){try{s.lib=s.locked?false:await PDFLib.PDFDocument.load(s.img?s.bytes:await s.file.arrayBuffer())}catch{s.lib=false}}return s.lib}
// En el PDF, el formulario va primero, después la LOPD y los fenotipos, cada parte por número de página
function ordK(l){let k=0;return l.map((i,j)=>{const d=pages[i].d;if(d.kit)k=Detect.KIT.indexOf(d.kit)*1e6+(d.pn?d.pn.n*1e3:j);else k+=.01;return[k,i]}).sort((a,b)=>a[0]-b[0]).map(z=>z[1])}
async function build(d0){const d={pages:d0.k==='k'||Detect.isK(d0.type)?ordK(d0.pages):d0.pages};const D=PDFLib,o=await D.PDFDocument.create(),by=new Map();for(const i of d.pages){const P=pages[i];if(!by.has(P.src))by.set(P.src,[]);by.get(P.src).push(i)}const got=new Map();
 for(const[k,l]of by){const s=await lib(srcs[k]);if(s){const c=await o.copyPages(s,l.map(i=>pages[i].sp-1));l.forEach((i,j)=>got.set(i,c[j]))}}
 for(const i of d.pages){const P=pages[i],r=turn(P);let g=got.get(i);if(g){if(r)g.setRotation(D.degrees((g.getRotation().angle+r)%360));o.addPage(g)}else{const pg=await getPg(P),c=await render(pg,2340,r),im=await o.embedJpg(new Uint8Array(await(await new Promise(k=>c.toBlob(k,'image/jpeg',.88))).arrayBuffer())),z=842/Math.max(c.width,c.height);g=o.addPage([c.width*z,c.height*z]);g.drawImage(im,{x:0,y:0,width:c.width*z,height:c.height*z})}}
 return o.save()}
const down=(b,n,ty)=>{const a=el('a');a.href=url([b],ty);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
const oops=e=>{console.warn(e);saving='';doneMsg={a:['split'],err:1};draw()};
async function saveOne(d){try{down(await build(d),fnames().get(d),'application/pdf')}catch(e){oops(e)}}
const CRC=(()=>{const c=new Uint32Array(256);for(let n=0;n<256;n++){let k=n;for(let i=0;i<8;i++)k=k&1?0xEDB88320^k>>>1:k>>>1;c[n]=k>>>0}return b=>{let r=-1;for(let i=0;i<b.length;i++)r=c[(r^b[i])&255]^r>>>8;return(r^-1)>>>0}})();
function zip(l){const te=new TextEncoder(),out=[],cd=[];let at=0;const now=new Date(),dt=(now.getFullYear()-1980)<<9|(now.getMonth()+1)<<5|now.getDate(),tm=now.getHours()<<11|now.getMinutes()<<5|now.getSeconds()>>1;
 for(const[n,b]of l){const nb=te.encode(n),c=CRC(b),h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(10,tm,true);h.setUint16(12,dt,true);h.setUint32(14,c,true);h.setUint32(18,b.length,true);h.setUint32(22,b.length,true);h.setUint16(26,nb.length,true);out.push(h,nb,b);
  const e=new DataView(new ArrayBuffer(46));e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);e.setUint16(6,20,true);e.setUint16(8,0x800,true);e.setUint16(12,tm,true);e.setUint16(14,dt,true);e.setUint32(16,c,true);e.setUint32(20,b.length,true);e.setUint32(24,b.length,true);e.setUint16(28,nb.length,true);e.setUint32(42,at,true);cd.push(e,nb);at+=30+nb.length+b.length}
 const sz=cd.reduce((a,x)=>a+x.byteLength,0),z=new DataView(new ArrayBuffer(22));z.setUint32(0,0x06054b50,true);z.setUint16(8,l.length,true);z.setUint16(10,l.length,true);z.setUint32(12,sz,true);z.setUint32(16,at,true);return new Blob([...out,...cd,z],{type:'application/zip'})}
$('zip').onclick=async()=>{const J=jobs(),fo=folder(),l=[];doneMsg=null;try{for(const d of J){saving=f('saving',l.length+1,J.length);draw();l.push([fo+'/'+d.name,await build(d)])}saving='';draw();const a=el('a');a.href=URL.createObjectURL(zip(l));a.download=fo+'.zip';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}catch(e){oops(e)}};
$('sv').onclick=async()=>{let dir;doneMsg=null;const one=roots.length===1&&roots[0].dir;try{if(one&&(await one.requestPermission({mode:'readwrite'}))==='granted')dir=one;else dir=await showDirectoryPicker({id:'salida',mode:'readwrite'})}catch(e){if(e.name==='AbortError')return;console.warn(e);doneMsg={a:['sverr'],err:1};draw();return}
 const J=jobs(),fo=folder();let k=0;try{const h=await dir.getDirectoryHandle(fo,{create:true});for(const d of J){saving=f('saving',k+1,J.length);draw();const b=await build(d);let nme=d.name;for(let j=2;;j++){try{await h.getFileHandle(nme);nme=d.name.replace(/( \(\d+\))?\.pdf$/,` (${j}).pdf`)}catch(e){if(e.name==='NotFoundError')break;throw e}}const w=await(await h.getFileHandle(nme,{create:true})).createWritable();await w.write(b);await w.close();k++}
  saving='';doneMsg={a:['saved',k,nfc(dir.name)+' / '+fo]};draw()}catch(e){console.warn(e);saving='';doneMsg={a:['sverr'],err:1};draw()}};
const copy=async(b,s)=>{try{await navigator.clipboard.writeText(s)}catch{const a=el('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}b.textContent=t.copied;setTimeout(()=>b.textContent=t.copy,1600)};
$('copy').onclick=e=>copy(e.target,jobs().map(d=>`${d.name}: ${pgl(d.pages)}`).join('\n'));$('lcopy').onclick=e=>copy(e.target,custom.map(c=>`${c.phrase} → ${c.type}`).join('\n'));
/*PER*/
/* ---- arranque ---- */
$('go').onclick=analyze;$('stop').onclick=()=>{clear();stage='in';msg={a:['stopped']};screen()};$('new').onclick=reset;$('rm').onclick=()=>{srcs=[];skipped=[];roots=[];msg=null;$('file').value=$('dir').value='';screen()};
let tm;for(const i of['pn','mn'])$(i).oninput=()=>{disp[i[0]]='';clearTimeout(tm);tm=setTimeout(()=>{if(stage!=='docs')return;if(dirty){pages.forEach(info);docs.forEach(redo)}else propose();draw()},300)};
$('bf').onclick=pickDir;$('ba').onclick=()=>$('file').click();$('file').onchange=e=>{for(const x of e.target.files){roots.push({});addFile(x)}order()};$('dir').onchange=e=>{const l=[...e.target.files];if(l.length)roots.push({name:nfc((l[0].webkitRelativePath||'').split('/')[0])});for(const x of l){const p=x.webkitRelativePath||x.name;if(p.split('/').slice(0,-1).some(isDone))continue;addFile(x,p)}order()};
const dz=$('drop');addEventListener('dragover',e=>{e.preventDefault();if(stage==='in')dz.classList.add('over')});addEventListener('dragleave',e=>{if(!e.relatedTarget)dz.classList.remove('over')});addEventListener('drop',e=>{e.preventDefault();dz.classList.remove('over');if(stage==='in')drop(e.dataTransfer)});
$('langs').onclick=e=>{const l=e.target.dataset.l;if(l){lang(l);try{localStorage.setItem('xca-lang',l)}catch{}}};
opts($('fl'),[['es','Castellano'],['ca','Català'],['en','English'],['fr','Français'],['it','Italiano']],'es');$('fl').onchange=e=>{FL=e.target.value;draw()};
let sv0;try{sv0=localStorage.getItem('xca-lang')}catch{}lang(T[sv0]?sv0:'es');
window.__dbg=()=>({stage,mode,dst:mode==='p'?dst.map((d,i)=>pc(i)).join():'',jobs:stage==='docs'?jobs().map(j=>[j.name,j.pages.map(i=>i+1).join()]):[],docs:docs.map(d=>({pg:d.pages.map(i=>i+1).join(),type:d.type,who:d.who,oth:d.oth,date:d.date,is:issues(d).length,hue:hue(d)})),out:[...out].map(i=>i+1).join(),pages:pages.map(P=>[P.no,P.state,P.how,turn(P),P.who,P.d&&P.d.type,P.d&&P.d.date,P.q]),names:docs.length?[...fnames().values()]:[],found:found.map(z=>[z.name,z.w,z.n,z.sex,z.src]),skipped:skipped.map(s=>[s.name,s.why])});
window.__ln=n=>pages[n-1].lines.map(l=>l.s);
})();
