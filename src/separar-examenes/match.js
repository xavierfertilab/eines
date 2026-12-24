// Búsqueda de nombres: sin acentos ni mayúsculas, en cualquier orden, con tolerancia a errores del OCR.
const Match=(()=>{
const PART=new Set('de del la las los el y i e da do dos das di della van von der den du des le bin ben al née nee'.split(' '));
const fold=s=>s.replace(/\bM\s?\.?\s?[ªº°]/gi,'maria').replace(/ß/g,'ss').replace(/[æÆ]/g,'ae').replace(/[œŒ]/g,'oe').replace(/[øØ]/g,'o').replace(/[łŁ]/g,'l').replace(/[đĐ]/g,'d').replace(/ı/g,'i')
 .normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/l[·•]l/gi,'ll').toLowerCase();
const toks=s=>{const a=(fold(s||'').match(/\p{L}+/gu)||[]).filter(t=>t.length>1);const b=a.filter(t=>!PART.has(t));return [...new Set(b.length?b:a)]};
function dist(a,b,max){if(Math.abs(a.length-b.length)>max)return 9;let p=[...Array(b.length+1).keys()];
 for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]}
// Parte un texto con caja {x,y,w,h} en palabras de solo letras
function split(str,x,y,w,h){const out=[],n=str.length||1;const re=/[\p{L}\p{M}\d·•ªº]+/gu;let k;
 while(k=re.exec(str)){let raw=k[0];let t=fold(/^M[ªº]$/i.test(raw)?'Mª':raw);
  if(/\d/.test(t)){if(t.replace(/\D/g,'').length*2>t.length||t.length<4)continue;t=t.replace(/0/g,'o').replace(/1/g,'i').replace(/5/g,'s').replace(/\d/g,'')}
  t=t.replace(/[^\p{L}]/gu,'');if(!t)continue;out.push({t,raw,x:x+w*k.index/n,y,w:w*raw.length/n,h})}
 return out}
const NOISE=new Set('sr sra srta sres mme mlle mr mrs ms madame monsieur sig signora signor paciente pacient patient patiente paziente pareja parella nombre apellido apellidos nom prenom nome cognome cognoms name surname dni nie nif nhc pasaporte passport fecha nacimiento'.split(' '));
const DOC=new Set('dr dra doctor doctora dott dottore dottssa dottoressa docteur prof pr'.split(' '));
const LABEL=new Set([...NOISE].filter(t=>!/^(dni|nie|nif|nhc|pasaporte|passport|fecha|nacimiento)$/.test(t)));
const GIVEN=new Set('maria jose ana juan luis carlos miguel angel angeles antonio manuel jesus carmen pilar rosa isabel jean marc pierre paul marie claude luc francois philippe michel anne laure sophie louis christophe yves gian giovanni luca carlo paola anna francesco mari joan josep'.split(' '));
// Un solo texto con el nombre completo, en cualquier orden
function person(str){let all=(fold(str||'').match(/\p{L}+/gu)||[]).filter(t=>t.length>1&&!NOISE.has(t)),a=[...new Set(all.filter(t=>!PART.has(t)))];if(a.length<2)a=[...new Set(all)];return a}
function hits(words,tok,others){const out=[],max=tok.length>=9?2:tok.length>=5?1:0;
 words.forEach((w,i)=>{if(w.t===tok)out.push({i,tok,q:2});
  else if(max&&!others.has(w.t)){const d=dist(w.t,tok,max);if(d<=max){for(const o of others)if(o!==tok&&dist(w.t,o,2)<d)return;out.push({i,tok,q:1})}}});return out}
function near(a,b,w,tight){const A=w[a.i],B=w[b.i],gi=Math.abs(a.i-b.i),h=Math.max(A.h,B.h);
 const dy=Math.abs(A.y+A.h/2-B.y-B.h/2),gx=Math.max(0,Math.max(A.x,B.x)-Math.min(A.x+A.w,B.x+B.w));
 if(tight)return gi<=3&&dy<Math.max(.02,h*1.8);
 return (gi<=6&&dy<.06)||(dy<h*.6&&gx<.3)||(dy<.045&&gx<.12)}
// Devuelve {strong:[{ix,q}], weak:[{ix,q}]}. Seguro = dos palabras del nombre juntas, y alguna que no comparta con la otra persona.
function find(words,me,other){const oth=new Set(other),own=new Set(me),strong=[],weak=[],H=me.flatMap(t=>hits(words,t,oth)).sort((a,b)=>a.i-b.i),sh=t=>oth.has(t);
 const doc=i=>[1,2].some(k=>words[i-k]&&DOC.has(words[i-k].t));
 for(let a=0;a<H.length;a++)for(let b=a+1;b<H.length;b++){const A=H[a],B=H[b];if(A.i===B.i||A.tok===B.tok||(sh(A.tok)&&sh(B.tok))||!near(A,B,words,sh(A.tok)||sh(B.tok)))continue;
  // «María José» o «Jean-Marc» sin ningún apellido: puede ser otra persona
  if(GIVEN.has(A.tok)&&GIVEN.has(B.tok)&&me.some(t=>!GIVEN.has(t))){if(!doc(A.i)&&!H.some(h=>!GIVEN.has(h.tok)&&near(h,A,words,false)))weak.push({ix:[A.i,B.i],q:1});continue}
  (A.q+B.q>=3?strong:weak).push({ix:[A.i,B.i],q:A.q+B.q})}
 // Letras separadas o palabras pegadas: "N U R I A", "GARCIANURIA"
 if(!strong.length){let s='';const at=[];words.forEach((w,i)=>{for(const c of w.t){s+=c;at.push(i)}});
  for(const f of me)for(const l of me)if(f!==l&&!(sh(f)&&sh(l))&&!(GIVEN.has(f)&&GIVEN.has(l))){const k=f+l;if(k.length>=9){const p=s.indexOf(k);if(p>=0){const i0=at[p],i1=at[p+k.length-1];
   if(Math.abs(words[i0].y-words[i1].y)<.03)strong.push({ix:Array.from({length:i1-i0+1},(_,j)=>i0+j),q:4})}}}}
 if(me.length===1)for(const h of H)if(h.q===2&&!sh(h.tok))strong.push({ix:[h.i],q:2});
 // Una sola palabra del nombre: dudosa, salvo que sea claramente otra persona ("Dra. Marta Soler", "Hospital García")
 const line=(i,j)=>words[j]&&Math.abs(words[i].y-words[j].y)<words[i].h*.6;
 for(const h of H){if(h.q<2||h.tok.length<3||doc(h.i))continue;const lab=[1,2].some(k=>words[h.i-k]&&LABEL.has(words[h.i-k].t));
  const foreign=[h.i-1,h.i+1].some(j=>{if(!line(h.i,j))return false;const w=words[j];if(own.has(w.t)||LABEL.has(w.t)||PART.has(w.t)||w.t.length<3||!/^\p{Lu}/u.test(w.raw))return false;return !me.some(t=>t.length>2&&dist(w.t,t,2)<=2)});
  if((lab&&!sh(h.tok))||(lab&&!foreign)||(!foreign&&h.tok.length>3&&!GIVEN.has(h.tok)))weak.push({ix:[h.i],q:0})}
 return{strong,weak}}
function ranges(a){const o=[];for(let i=0;i<a.length;i++){let j=i;while(a[j+1]===a[j]+1)j++;o.push(j===i?`${a[i]}`:j===i+1?`${a[i]}, ${a[j]}`:`${a[i]}-${a[j]}`);i=j}return o.join(', ')}
return{fold,toks,split,person,find,ranges}})();
if(typeof module!=='undefined')module.exports=Match;
