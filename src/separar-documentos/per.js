/* ---- un PDF por persona ---- */
// Destino de cada página: p, m, x (los dos), d (no incluida), r (por decidir), k (formulario, LOPD y fenotipos), ip/im/ix (DNI o pasaporte), f/fp/fm (foto), o1, o2… (otros PDF)
const isO=d=>/^o\d+$/.test(d||''),isFo=d=>/^f[pm]?$/.test(d||''),isI=d=>/^i[pmx]$/.test(d||''),oN=n=>oth[n]||`${t.otro} ${String(n).padStart(2,'0')}`,HIM=()=>$('sx').value!=='f';
// El campo «apellidos / nombre» de un documento de identidad también vale, aunque el nombre salga partido
const idP=P=>{const h=['p','m'].filter(k=>{const v=$(k+'n').value;return v&&(P.names||[]).some(n=>n.q>=2&&Names.same(n.name,v))});return h.length===1&&!P.who?h[0]:null};
const catP=P=>idP(P)?idP(P):P.who==='x'?'x':P.who==='p'||P.who==='m'?P.who:P.state==='blank'?'blank':P.state!=='ok'||P.who==='z'||P.A.weak.length||P.B.weak.length?'r':'n';
// Páginas con destino propio, según el documento al que pertenecen
let spc=[],hint=[];
function special(){spc=[];hint=[];pages.forEach((P,i)=>{if(P.d.info){spc[i]='d';hint[i]='y_inf'}});const two=both();for(const d of Detect.group(pages.map(P=>P.inf)).docs){const put=(v,h)=>d.pages.forEach(i=>{spc[i]=v;hint[i]=h});
 if(d.kit){put('k','y_k');d.maybe.forEach(i=>{spc[i]='r';hint[i]=null})}
 else if(d.type==='FOTO'){if(d.foto)put('r','i_foto');else put(d.who==='p'||d.who==='m'?'f'+d.who:'f')}
 else if(Detect.ID.includes(d.type)){const w='pmx'.includes(d.who||'-')?d.who:d.pages.map(i=>idP(pages[i])).find(Boolean)||(d.who||two||d.pages.some(i=>pages[i].A.weak.length||pages[i].B.weak.length)?null:$('pn').value.trim()?'p':'m');put(w?'i'+w:'r','y_id')}
 else if(d.type==='CONSENTIMIENTO'&&d.who!=='z'&&two)d.pages.forEach(i=>{if(pages[i].state==='ok'){spc[i]='x';hint[i]='y_c'}})}}
// Páginas sin nombre al empezar un archivo: valen si en todo el archivo solo sale una persona
function first(k){const s=new Set();pages.forEach((P,i)=>{if(P.src===k){const z=spc[i],c=isI(z)?z[1]:z?'':catP(P);if(!c)return;if('pmx'.includes(c))s.add(c);else if(c==='r')s.add('r')}});return s.size===1&&!s.has('r')?[...s][0].replace('x','p'):null}
function routeP(){special();dst=[];tra=[];let tr='p',from=0;pages.forEach((P,i)=>{if(P.sp===1&&srcs.length>1){tr=first(P.src);from='f'}const c=catP(P);let d;tra[i]=null;
 if(P.hand){d=P.hand;if('pmx'.includes(d)){if(c==='r')tr=null;else if(tr||c!=='n'){tr=d==='x'?'p':d;from=i+1}}}
 else if(spc[i]){d=spc[i];if(d==='r'){if(hint[i]!=='i_foto')tr=null}else if(!isFo(d)&&d!=='d'){tr=isI(d)&&d[1]!=='x'?d[1]:'p';from=i+1}}
 else if(c==='r'){d='r';tr=null}else if(c==='blank')d=ruleP.blank;
 else if(c==='n'){if(ruleP.n!=='prev')d=ruleP.n;else if(tr){d=tr;tra[i]={from}}else{d='r';tra[i]={ch:1}}}
 else{d=c;tr=d==='x'?'p':d;from=i+1}dst[i]=d})}
const colK=k=>isO(k)?'o'+((+k.slice(1)-1)%5+1):k==='x'?'both':k==='k'?'kt':isFo(k)?'ft':isI(k)?'idc':k;
const pc=i=>{const d=dst[i];return colK(d)+(tra[i]&&tra[i].from!==undefined&&'pm'.includes(d)?'l':'')};
const pendP=()=>dst.flatMap((d,i)=>d==='r'?[i]:[]);
const usedO=()=>[...new Set(dst.filter(isO))].sort((a,b)=>a.slice(1)-b.slice(1)),nextO=()=>{const u=usedO();let n=1;while(u.includes('o'+n))n++;return'o'+n};
const ORD=()=>['k','ip','im','ix','p','m','x','f','fp','fm',...usedO()];
const kitT=l=>Detect.kitName(new Set(l.map(i=>pages[i].d.kit).filter(Boolean)))||'FORM + LOPD',idT=(l,g)=>{const s=[...new Set(l.map(i=>pages[i].d.type).filter(x=>Detect.ID.includes(x)))];return(s.length?s:['DNI']).map(x=>tn(x,g)).join(' + ')};
const lab=d=>isO(d)?oN(+d.slice(1)):d==='k'?tn(kitT(intoP('k')),L):isFo(d)?tn('FOTO')+(d[1]?' · '+nm(d[1]):''):isI(d)?idT(intoP(d),L)+' · '+(d[1]==='x'?t.bothp:nm(d[1])):({p:nm('p'),m:nm('m'),x:t.xk,d:t.excld,r:t.revl})[d];
function follow(l){const o=new Set();for(const i of l){if(dst[i]!=='r')continue;for(let j=i+1;j<pages.length&&pages[j].src===pages[i].src;j++){const c=catP(pages[j]);if(c==='blank')continue;if(c!=='n'||dst[j]!=='r')break;if(!l.includes(j))o.add(j)}}return[...o].sort((a,b)=>a-b)}
function assignP(l,to,fo){for(const i of[...l,...(fo&&'pmx'.includes(to)?follow(l):[])]){pages[i].hand=to}draw()}
const nameP=k=>{const n=PN[LG.indexOf(FL)],h=HIM(),v=q=>$(q+'n').value.trim()?nm(q):'';return clean1(isO(k)?oN(+k.slice(1)):k==='k'?[tn(kitT(intoP('k')),FL),[v('p'),soloK(intoP('k'))&&v('p')?'':v('m')].filter(Boolean).join(' + ')].filter(Boolean).join(' - '):isI(k)?idT(intoP(k),FL)+' - '+(k[1]==='x'?nm('p')+' + '+nm('m'):nm(k[1])):k==='p'?[n[0],v('p')].filter(Boolean).join(' - '):k==='m'?[h?n[1]:n[0],v('m')].filter(Boolean).join(' - '):[h?n[2]:n[3],[v('p'),v('m')].filter(Boolean).join(' + ')].filter(Boolean).join(' - ')).slice(0,170)};
const intoP=k=>dst.flatMap((d,i)=>d===k?[i]:[]);
function jobs(){if(mode==='d'){const n=fnames();return docs.map(d=>({pages:d.pages,name:n.get(d)}))}routeP();const c={},ph=i=>({k:dst[i],id:dst[i]+'@'+i,pages:[i],name:cnt2(c,fotoN(dst[i][1]||'',''))+'.pdf'});return ORD().filter(k=>intoP(k).length).flatMap(k=>{if(isFo(k))return intoP(k).map(ph);const b=nameP(k),q=b.toLowerCase();c[q]=(c[q]||0)+1;return{k,id:k,pages:intoP(k),name:b+(c[q]>1?` (${c[q]})`:'')+'.pdf'}})}
const kindsP=()=>{const m=$('mn').value.trim();return['p',...(m?['m','x']:[]),'k','ip',...(m?['im']:[]),...(intoP('ix').length?['ix']:[]),'f',...usedO(),nextO()]};
const kindsF=()=>kindsP().flatMap(k=>k==='f'?['f','fp',...($('mn').value.trim()?['fm']:[])]:[k]);
function whyP(i){const P=pages[i],o=[],q=tra[i];if(hint[i])o.push(t[hint[i]]);for(const[k,h]of[['p',P.A],['m',P.B]])if(h.strong.length||idP(P)===k)o.push(f('y_f',nm(k)));else if(h.weak.length&&!idP(P)&&!P.A.strong.length&&!P.B.strong.length)o.push(f('y_m',nm(k)));
 if(P.who==='z')o.push(f('i_oth',P.oth));if(P.state==='blank')o.push(t.blank+'.');else{if(P.state!=='ok')o.push(t.w_un);else if(!o.length)o.push(t.y_n);if(q&&q.ch)o.push(t.y_ch);else if(q&&q.from>0)o.push(f('y_fr',q.from))}
 return o}
const capP=i=>{const q=tra[i],P=pages[i];return P.hand?t.hand:q&&q.from!==undefined?(q.from==='f'?t.samef:q.from?f('like',q.from):t.nob):P.state==='blank'?t.blank:P.d.info?t.infop:P.who==='z'?P.oth:''};
function tileP(i){const P=pages[i],d=dst[i],N=`${t.page} ${P.no}`,bx=el('div','th '+pc(i)+(sel.has(i)?' on':'')),tp=el('div','tp'),lb=el('label','ck'),ck=el('input');
 ck.type='checkbox';ck.checked=sel.has(i);ck.dataset.k='c'+i;ck.setAttribute('aria-label',`${t.chk}: ${N}`);ck.onchange=()=>{ck.checked?sel.add(i):sel.delete(i);draw()};lb.append(ck);
 tp.append(lb,icon('r',`${t.rr}: ${N}`,()=>rotate(i,90),'t'+i),d==='d'?icon('u',`${t.incl}: ${N}`,()=>{P.hand=P.was||(catP(P)==='blank'||P.d.info?'p':null);P.was=null;draw()},'d'+i):icon('x',`${t.excl}: ${N}`,()=>{P.was=P.hand;P.hand='d';sel.delete(i);draw()},'d'+i));
 const b=btn('mn','',()=>open(i),'g'+i),im=el('span','im');if(P.thumb){const g=el('img');g.src=P.thumb;g.alt='';im.append(g)}if(turn(P))im.append(el('span','bdg',t.badge));
 const cp=el('span','cap'),n=capP(i);cp.append(el('b','',N),el('span','',lab(d)));if(n)cp.append(el('small','',n));if(srcs.length>1)cp.append(el('small','fn',srcs[P.src].name));b.append(im,cp);bx.append(tp,b);return bx}
function marco(){const p=mode==='p';$('docs').hidden=p;$('per').hidden=!p;if(p)$('outw').hidden=$('lw').hidden=true;$('rh2').textContent=p?t.presult:t.result;$('mg').textContent=p?t.mgd:t.mgp;$('mg').disabled=!!saving}
function drawP(){routeP();marco();const J=jobs(),pe=pendP(),lock=pe.length>0||!J.length||!!saving,gs=[];
 pages.forEach((P,i)=>{if(!gs.length||P.src!==pages[i-1].src)gs.push(el('span','grp'));const b=btn(pc(i),P.no,()=>open(i),'m'+i);b.title=lab(dst[i]);b.setAttribute('aria-label',`${t.page} ${P.no}: ${b.title}`);gs[gs.length-1].append(b)});$('map').replaceChildren(...gs);
 const row=(c,n,l)=>{const d=el('div',c);d.append(el('dt','',n),el('dd','',l.length?Match.ranges(l.map(i=>i+1)):'–'),el('dd','',l.length?String(l.length):''));return d};
 $('psum').replaceChildren(...[...ORD(),'d','r'].filter(k=>k==='p'||intoP(k).length).map(k=>row(k==='d'?'x0':colK(k),lab(k),intoP(k))));
 $('pgrid').replaceChildren(...pages.map((_,i)=>tileP(i)));
 $('pdl').replaceChildren(...J.map(j=>{const r=el('div','dr '+colK(j.k)),m=el('div');if(isO(j.k)){const n=+j.k.slice(1),e=el('input');e.type='text';e.value=oth[n]||'';e.placeholder=oN(n);e.dataset.k='n'+n;e.setAttribute('aria-label',t.oname);e.oninput=()=>{oth[n]=e.value.trim()};e.onchange=()=>setTimeout(draw,150);m.append(e)}else m.append(el('b','',j.name));
  m.append(el('small','',pgl(j.pages)));if(j.k==='k'){const q=missK(j.pages);if(q)m.append(el('small','mis',f('i_miss',q)))}const b=btn('b',t.dl,async()=>{try{down(await build(j),jobs().find(z=>z.id===j.id).name,'application/pdf')}catch(e){oops(e)}},'s'+j.id);b.disabled=lock;b.setAttribute('aria-label',`${t.dl}: ${j.name}`);r.append(el('i'),m,b);return r}));
 const Q=[...sel].sort((a,b)=>a-b);$('selb').hidden=!Q.length;$('pend').hidden=Q.length>0;$('mn1').hidden=true;$('mx').hidden=false;
 if(Q.length){$('selt').textContent=f('sel',Q.length,Match.ranges(Q.map(i=>i+1)));$('mv').replaceChildren();opts($('mv'),[['',t.mv],...kindsF().map(k=>[k,lab(k)])],'');const fo=follow(Q);$('selw').hidden=!fo.length;if(fo.length)$('selft').textContent=f('foll',fo.length,Match.ranges(fo.map(i=>i+1)))}
 $('pendt').className=pe.length?'w':'';$('pendt').textContent=saving||(pe.length?f('ppend',pe.length):J.length?f('pready',J.length):t.nodocs);$('rev').hidden=!pe.length;$('sv').hidden=!canDir;$('sv').disabled=$('zip').disabled=lock;$('sv').className='b pri';$('zip').className=canDir?'b':'b pri';$('again').hidden=!pages.some(P=>P.hand);
 $('svh').hidden=!canDir||lock;const one=roots.length===1&&roots[0].dir;$('svh').textContent=one?f('svh1',roots[0].name):t.svh2;$('done').hidden=!doneMsg;$('done').textContent=doneMsg?f(...doneMsg.a):'';$('done').className=doneMsg&&doneMsg.err?'note err':'note okm';if($('dlg').open)side()}
let folP=true;
function sideP(){const P=pages[cur],d=dst[cur];$('vt').textContent=`${t.page} ${P.no} / ${pages.length}`;$('vd').textContent=srcs[P.src].path;$('vf').replaceChildren(el('h3','',t.where));
 const A=$('va');A.className='cat';const fo=follow([cur]);A.replaceChildren(...[...kindsP(),'d'].map(k=>{const b=btn(colK(k)+(k==='f'&&hint[cur]==='i_foto'&&d==='r'?' sug':''),k==='d'?t.excl:lab(k),()=>{const s=cur,w=dst[s]==='r';assignP([s],k,folP);if(w&&k!=='f'){const n=pendP().find(i=>i>s);if(n!==undefined)open(n)}},'v'+k);b.setAttribute('aria-pressed',d===k||(k==='f'&&isFo(d)));return b}));
 if(isFo(d)){const l=el('label','fw',t.fwho),s=el('select');s.dataset.k='fw';opts(s,[['f',t.nosp],...kindsF().filter(k=>/^f[pm]$/.test(k)).map(k=>[k,nm(k[1])])],d);s.onchange=()=>assignP([cur],s.value);l.append(s);A.querySelector('.ft').after(l)}
 if(fo.length){const l=el('label','fl'),c=el('input');c.type='checkbox';c.checked=folP;c.onchange=()=>folP=c.checked;l.append(c,el('span','',f('foll',fo.length,Match.ranges(fo.map(i=>i+1)))));A.append(l)}
 const y=whyP(cur);if(P.state!=='blank')y.push(P.how==='ocr'?t.ocr:t.txt);if(P.rot)y.push(t.rot);if(P.turn)y.push(t.turned);$('why').textContent=y.join(' ');
 const q=pendP().filter(i=>i!==cur);$('np').hidden=!q.length;$('prev').disabled=cur===0;$('next').disabled=cur===pages.length-1}
function rulesP(){const s=(id,a,v)=>{$(id).replaceChildren();opts($(id),a,v)};s('sx',[['m',t.him],['f',t.her]],$('sx').value||'m');s('sn',[['prev',t.oprev],['p',t.op],['m',t.om],['x',t.xk]],ruleP.n);s('sb',[['d',t.excl],['p',t.op],['m',t.om],['x',t.xk]],ruleP.blank);$('rd').hidden=mode==='p';$('rp').hidden=mode!=='p'}
function setMode(m,store){mode=m;sel.clear();doneMsg=null;document.querySelectorAll('[name=modo]').forEach(r=>r.checked=r.value===m);if(store)try{localStorage.setItem('xca-modo',m)}catch{}rulesP();draw()}
$('modo').onchange=e=>setMode(e.target.value,1);$('mg').onclick=()=>setMode(mode==='p'?'d':'p',1);
$('sx').onchange=()=>{sxHand=true;draw()};$('sn').onchange=e=>{ruleP.n=e.target.value;draw()};$('sb').onchange=e=>{ruleP.blank=e.target.value;draw()};
{const u=new URLSearchParams(location.search).get('modo');let m=u==='persona'?'p':u==='documento'?'d':null;if(!m)try{m=localStorage.getItem('xca-modo')}catch{}mode=m==='p'?'p':'d'}
document.querySelectorAll('[name=modo]').forEach(r=>r.checked=r.value===mode);
