/* ---- tipos de documento: activar, añadir y compartir; solo en este navegador ---- */
let cfg={off:[],own:[]};try{const c=JSON.parse(localStorage.getItem('xca-tipos-cfg')||'{}'),a=x=>Array.isArray(x)?x.filter(z=>typeof z==='string'&&z):[];cfg={off:a(c.off),own:a(c.own)}}catch{}
const OFFK='NO PROPONER',keyT=v=>Object.keys(TN).find(x=>TN[x].some(y=>Match.fold(y)===Match.fold(v)))||(Detect.TYPES.includes(v)?v:null);
const ownT=()=>[...new Set([...cfg.own,...custom.map(c=>c.type)])].filter(x=>!keyT(x)).sort((a,b)=>a.localeCompare(b,L));
const names0=()=>new Set([...people().flat(),...pages.flatMap(P=>(P.names||[]).flatMap(n=>Names.tk(n.name)))]);
const hasName=s=>{const b=names0();return Detect.plain(s).split(' ').some(w=>b.has(w))};
const saveT=()=>{keepC();try{localStorage.setItem('xca-tipos-cfg',JSON.stringify(cfg))}catch{}};
// Vuelve a mirar las páginas; respeta los tipos puestos a mano
function applyT(){saveT();if(pages.length&&stage==='docs'){pages.forEach(info);docs.filter(d=>!d.hand.type).forEach(redo)}draw()}
function addOwn(x){if(!keyT(x)&&!cfg.own.includes(x)&&!hasName(x)){cfg.own.push(x);saveT()}}
function addW(type,v){let n=0;for(const p of v.split(/[,;|]/).map(Detect.plain)){if(p.length<4||p.length>80||hasName(p))continue;custom=custom.filter(c=>c.phrase!==p);custom.push({phrase:p,type});n++}return n}
function renameT(a,v){const b=keyT(v)||clean1(v).toUpperCase();if(!v.trim()||b===a||Detect.isK(b)||hasName(b))return draw();cfg.own=[...new Set(cfg.own.map(x=>x===a?b:x))].filter(x=>!keyT(x));cfg.off=[...new Set(cfg.off.map(x=>x===a?b:x))];custom.forEach(c=>{if(c.type===a)c.type=b});docs.forEach(d=>{if(d.type===a)d.type=b;if(d.auto===a)d.auto=b});applyT()}
function dropT(a){cfg.own=cfg.own.filter(x=>x!==a);cfg.off=cfg.off.filter(x=>x!==a);custom=custom.filter(c=>c.type!==a);applyT()}
// Una línea por tipo: «TIPO = palabra, palabra»
function listT(){const o=[],b=x=>custom.filter(c=>c.type===x).map(c=>c.phrase).join(', ');for(const x of[...Object.keys(TW),...ownT()]){const w=b(x);if(w||!TW[x])o.push(`${x} = ${w}`.trim())}const f=cfg.off.filter(x=>TW[x]||ownT().includes(x));if(f.length)o.push(`${OFFK} = ${f.join(', ')}`);return o.join('\n')}
function readT(s){const got=[];for(const l of s.slice(0,20000).split(/\r?\n/)){const m=l.match(/^[\s>*•-]*([^=]{2,60}?)\s*=\s*(.*)$/);if(!m)continue;
  if(Match.fold(m[1])===Match.fold(OFFK)){for(const v of m[2].split(',')){const k=keyT(v.trim())||clean1(v).toUpperCase();if((TW[k]||ownT().includes(k))&&!cfg.off.includes(k)){cfg.off.push(k);got.push('− '+tn(k))}}continue}
  const k=keyT(m[1])||clean1(m[1]).toUpperCase();if((keyT(k)&&!TW[k])||hasName(k))continue;if(!keyT(k)&&!cfg.own.includes(k))cfg.own.push(k);addW(k,m[2]);got.push(tn(k))}return got}
let pasting=false;
function drawT(){if(!$('cfg').open)return;const rows=[...Object.keys(TW).map(x=>[x,0]).sort((a,b)=>tn(a[0]).localeCompare(tn(b[0]),L)),...ownT().map(x=>[x,1])];
 $('tt').replaceChildren(...rows.map(([x,own])=>{const on=!cfg.off.includes(x),r=el('div','tr'+(on?'':' off')),c=el('input'),a=el('div','tn'),w=el('div','tw');c.type='checkbox';c.checked=on;c.dataset.k='to'+x;c.setAttribute('aria-label',`${t.tuse}: ${tn(x)}`);c.onchange=()=>{cfg.off=cfg.off.filter(z=>z!==x);if(!c.checked)cfg.off.push(x);applyT()};
  if(own){const i=el('input');i.type='text';i.value=x;i.dataset.k='tr'+x;i.setAttribute('aria-label',t.tname);i.onchange=()=>{const v=i.value;setTimeout(()=>renameT(x,v),120)};a.append(i,el('small','',t.town))}else a.append(el('b','',tn(x)));
  if(TW[x])w.append(el('span','',TW[x]));for(const q of custom.filter(z=>z.type===x)){const b=btn('chip on',q.phrase+' ×',()=>{custom=custom.filter(z=>z!==q);if(!TW[x]&&!cfg.own.includes(x))cfg.own.push(x);applyT()});b.setAttribute('aria-label',`${t.forget}: ${q.phrase}`);w.append(b)}
  const n=el('input','nw');n.type='text';n.placeholder='+ '+t.tword.toLowerCase();n.dataset.k='tw'+x;n.setAttribute('aria-label',`${t.tword}: ${tn(x)}`);n.onchange=()=>{const v=n.value;if(!v.trim())return;const ok=addW(x,v);$('te').textContent=ok?'':t.terr;if(ok)setTimeout(applyT,120)};w.append(n);
  r.append(c,a,w);if(own)r.append(icon('x',`${t.tdel}: ${x}`,()=>dropT(x),'td'+x));return r}));
 document.querySelectorAll('[data-p]').forEach(e=>{e.placeholder=t[e.dataset.p];e.setAttribute('aria-label',t[e.dataset.p])});
 const s=listT(),B=$('txt');if(!pasting){B.value=s;B.placeholder=t.tnone}else B.placeholder='ESPERMOCULTIVO = spermoculture';B.readOnly=!pasting;$('tcp').hidden=pasting;$('tcp').disabled=!s;$('tpx').hidden=!pasting;$('tpa').textContent=pasting?t.tload:t.tpaste;
 $('tma').href=`mailto:xavier.costa@fertilab.org?subject=${encodeURIComponent(t.tsub)}&body=${encodeURIComponent(s.length<1500?s.replace(/\n/g,'\r\n'):'')}`}
$('cfg').ontoggle=drawT;
$('ta').onsubmit=e=>{e.preventDefault();const v=$('tan').value,k=keyT(v)||clean1(v).toUpperCase(),w=$('taw').value;if(!v.trim()||hasName(v)||(keyT(k)&&!TW[k])||(w.trim()&&!addW(k,w)))return void($('te').textContent=t.terr);if(!keyT(k)&&!cfg.own.includes(k))cfg.own.push(k);$('te').textContent=$('tan').value=$('taw').value='';applyT()};
$('tcp').onclick=e=>copy(e.target,$('txt').value);
$('tpx').onclick=()=>{pasting=false;$('tpm').textContent='';drawT()};
$('tpa').onclick=()=>{if(!pasting){pasting=true;$('tpm').textContent='';$('txt').value='';drawT();$('txt').focus();return}const g=readT($('txt').value);$('tpm').textContent=g.length?f('tok',g.join(', ')):t.tko;if(g.length){pasting=false;applyT()}};
