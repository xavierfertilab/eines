// Busca nombres de personas: código del DNI o pasaporte, campos del documento y etiquetas de los informes («Paciente:», «Nom:», «Patient:»…)
const Names=(()=>{
const F=typeof Match!=='undefined'?Match.fold:require('../../src/match.js').fold;
const PART=new Set('de del la las los i y e da do dos das di della van von der den du des le lo san santa mc mac el al ben bin'.split(' '));
const STOP=new Set('fecha edad sexo dni nie nif nhc date nee ne nata nato nat data naixement nacimiento naissance nascita historia numero num doctor doctora dr dra dott medico medica facultativo solicitante prescripteur medecin laboratorio laboratoire informe referto telefono tel direccion adresse domicilio episodio muestra peticion paciente pacient patient patiente paziente pareja nombre apellidos cognoms nom prenom nome cognome name surname sex sexe sesso age eta edat birth born dob id ref dossier procedencia servicio hospital clinica centro centre center mutua entidad compania fertilab barcelona espana france italia madame monsieur mme mlle sra sr sig signora signor mrs mr ms adresse resultados resultats results risultati analisis analitica hemograma ecografia seminograma nacionalidad nacionalitat nationality nationalite cittadinanza esp fra ita ivf fiv icsi iui iac iad fet tec pma ropa pgt pgta amh dob mrn md phd physician cycle ciclo cicle treatment tratamiento traitement trattamento protocol protocolo protocole report rapport female male'.split(' '));
const cap=w=>w.toLowerCase().replace(/(^|[-'’])\p{L}/gu,c=>c.toUpperCase());
const title=s=>s.split(' ').map((w,i)=>PART.has(F(w))&&i?w.toLowerCase():cap(w)).join(' ');
// Toma palabras de nombre desde el principio de un texto
function take(s,max=6){const o=[];let comma=-1;s=s.replace(/^[\s:.\-–]+/,'').replace(/^(?:(?:sra?|srta|mme|mlle|mr|mrs|ms|m|sig|sig\.ra|signora|signor|madame|monsieur|d|d[ªa]|don|doña)\.?\s+)+/i,'');
 for(const raw of s.split(/\s+/)){if(o.length>=max)break;const w=raw.replace(/[.;:()]+$/,'').replace(/^[(]+/,''),c=w.endsWith(','),p=w.replace(/,$/,''),f=F(p);if(!p)break;if(/\d/.test(p)||STOP.has(f.replace(/[^\p{L}]/gu,'')))break;
  if(!/^\p{Lu}[\p{L}'’-]*$/u.test(p)&&!(o.length&&PART.has(f)))break;o.push(p);if(c){if(comma<0)comma=o.length;else break}else if(/[.;:)]$/.test(raw)&&p.length>2)break}
 while(o.length&&PART.has(F(o[o.length-1]))&&o.length>1&&comma!==o.length)o.pop();return{w:o,comma}}
const real=a=>a.filter(w=>!PART.has(F(w))&&F(w).length>1);
// Ordena como «Nombre Apellidos» cuando se puede saber
function order({w,comma}){if(comma>0&&comma<w.length)return[...w.slice(comma),...w.slice(0,comma)];
 const up=x=>x.length>1&&x===x.toUpperCase();if(w.some(up)&&w.some(x=>!up(x)&&!PART.has(F(x)))&&up(w[0])){let k=0;while(k<w.length&&(up(w[k])||(PART.has(F(w[k]))&&k)))k++;if(k<w.length)return[...w.slice(k),...w.slice(0,k)]}return w}
const DOCT=/\b(dr|dra|doctor|doctora|dott|dottssa|docteur|prof|medico|medecin|medic|facultativ\w+|solicita\w*|prescri\w+|physician|requested|referring|firmado|signe|signat|firma|valid\w+|biolog\w+|responsable)\b/;
const L1=/\b(paciente|pacient|patiente?|paziente|nombre y apellidos|apellidos y nombre|nom i cognoms|cognoms i nom|nom (?:et )?prenom|cognome e nome|nominativo|patient name|name of patient|full name)\b\s*(?:name)?\s*[:.]?\s*/;
const TI=/^\s*(mme|madame|mlle|mrs|sra|sig\.? ?ra|signora|mr|monsieur|m|sr|sig|signor)\.?\s+(?=\S)/;
const SU=/\b(apellidos?|cognoms?|cognome|surname|last name|family name|nom de famille|nom de naissance|noms?)\b\s*(?:\/[^:]*)?[:.]?\s*/,GI=/\b(nombres?|noms?|prenoms?|prenom\(s\)|nome|first name|given names?)\b\s*(?:\/[^:]*)?[:.]?\s*/;
const over=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
function scan(lines){const L=lines.filter(l=>l.s&&l.s.trim()).map(l=>({...l,f:F(l.s).replace(/[’`´]/g,"'")})),out=[],add=(w,src,q,sex,ord)=>{const r=real(w);if(r.length<2||r.length>6||r.some(x=>F(x).length>18))return;const n=title(w.join(' '));if(!out.some(o=>F(o.name)===F(n)&&o.src===src))out.push({name:n,src,q,sex:sex||null,ord:!!ord})};
 // 1. Código de lectura mecánica
 const Z=L.map(l=>l.s.replace(/\s/g,'').replace(/[«‹(]/g,'<').toUpperCase()).filter(s=>s.length>=14&&(s.match(/</g)||[]).length>=2);let sex=null;for(const z of Z){const k=z.match(/\d{6}[\dO]([MF])[\dO]{6}/);if(k)sex=k[1]}
 const mrz=(s,g)=>{const cl=x=>x.replace(/0/g,'O').replace(/1/g,'I').split('<').filter(y=>/^[A-Z]{2,}$/.test(y)&&!/^(K|C|L|S)+$/.test(y));const a=cl(s),b=cl(g).slice(0,4);if(a.length&&b.length)add([...b,...a],'mrz',6,sex,1)};
 for(let i=0;i<Z.length;i++){const z=Z[i];let k;if(k=z.match(/^P[<A-Z][A-Z<]{3}([A-Z<0]+?)<<([A-Z<0]+?)(?:<<|$)/))mrz(k[1],k[2]);
  else if((k=z.match(/^ID?FRA([A-Z<]{2,25}?)<{2,}/))&&Z[i+1]){const g=Z[i+1].match(/^[A-Z0-9]{12,13}([A-Z]{2,}(?:<{1,2}[A-Z]{2,})*)<*/);if(g)mrz(k[1],g[1].replace(/<<.*/,''))}
  else if(!/\d{4}/.test(z)&&(k=z.match(/^([A-Z][A-Z<0]+?)<<([A-Z][A-Z<0]*?)(?:<<|<*$)/)))mrz(k[1],k[2])}
 // 2. Etiquetas en el mismo renglón, a la derecha o debajo
 const next=(l,n=1)=>{const r=L.filter(z=>z!==l&&Math.abs(z.y+z.h/2-l.y-l.h/2)<Math.max(z.h,l.h)*.8&&z.x>=l.x+l.w-.01&&z.x-l.x-l.w<.35).sort((a,b)=>a.x-b.x)[0];if(r&&real(take(r.s).w).length>=n)return r;
  const d=L.filter(z=>z.y>l.y+l.h*.5&&z.y-l.y<Math.max(.045,l.h*3.2)&&over(z,l)>-.01).sort((a,b)=>a.y-b.y||over(b,l)-over(a,l))[0];return d&&real(take(d.s).w).length>=n?d:null};
 const val=(l,re,n)=>{const k=l.f.match(re);if(!k)return null;const at=k.index+k[0].length,rest=l.s.length===l.f.length?l.s.slice(at):l.s.normalize('NFC').slice(at);let t=take(rest);if(real(t.w).length>=n)return t;if(rest.replace(/[\s:.\/-]/g,'').length<3||/^\W*[a-z]{0,12}\W*$/i.test(rest)){const z=next(l,n);if(z)return take(z.s)}return null};
 for(const l of L){if(DOCT.test(l.f.slice(0,40))&&!/^\W*(paciente?|patiente?|paziente)/.test(l.f))continue;let t=val(l,L1,2);if(t)add(order(t),'label',2);
  else{const k=l.f.match(TI);if(k&&l.y<.45){t=take(l.s.slice(k[0].length),5);if(real(t.w).length>=2&&!/biolog|medec|medic|radiol|gynec|ginec/.test(l.f))add(order(t),'title',1,/^\s*(mme|madame|mlle|mrs|sra|sig\.? ?ra|signora)/.test(l.f)?'F':'M')}}}
 // 3. Nombre y apellidos en campos separados
 const all=L.map(l=>l.f).join('\n'),fr=/prenom/.test(all),card=/identi(dad|tat|te|ta|ty)|pas(sa)?porte?|passe?port|passaporto/.test(all);
 let S=null,G=null;for(const l of L){if(DOCT.test(l.f))continue;const isS=/\b(apellido|cognom|surname|last name|family name)/.test(l.f)||(fr&&/\bnom\b/.test(l.f.replace(/prenom/g,''))),isG=/\b(nombre|prenom|nome\b|first name|given name)/.test(l.f)||(!fr&&/\bnom\b/.test(l.f)&&/cognom/.test(all));
  if(/nombre y apellido|apellidos y nombre|nom i cognom|cognoms i nom|nom et prenom|nom prenom|cognome e nome/.test(l.f))continue;
  if(isS&&!S){const re=fr?/\b(nom de famille|nom de naissance|noms?)\b(?!s?\w)\s*(?:\/[^:]*)?[:.]?\s*/:SU;S=val(l,re,1);if(S)S.l=l}
  if(isG&&!G){const re=fr?/\bprenoms?(\(s\))?\s*(?:\/[^:]*)?[:.]?\s*/:GI;G=val(l,re,1)}}
 if(S&&G){if(card){const d=L.filter(z=>z.y>S.l.y&&z.y-S.l.y<.12&&over(z,S.l)>-.02&&!/\b(nombre|nom|prenom|nome|sexo|sex)\b/.test(z.f)).sort((a,b)=>a.y-b.y);if(d[1]&&d[0]&&take(d[0].s).w.join()===S.w.join()&&d[1].y-d[0].y<.035){const e=take(d[1].s).w;if(e.length===1&&F(e[0])!==F(G.w[0]))S.w=[...S.w,...e]}}
  if(F(S.w.join(' '))!==F(G.w.join(' ')))add([...G.w.slice(0,3),...S.w],card?'id':'label',card?4:2,null,1)}
 return out}
const tk=n=>[...new Set((F(n).match(/\p{L}+/gu)||[]).filter(t=>t.length>1&&!PART.has(t)))];
const d1=(a,b)=>{if(a===b)return true;if(a.length<5||Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}return x-i<=1&&y-i<=1};
const same=(a,b)=>{const A=tk(a),B=tk(b),e=A.filter(t=>B.includes(t)).length,n=A.filter(t=>B.some(z=>d1(t,z)||(e>=2&&t.length>=3&&z.length>=3&&d1(t+'##',z+'##')))).length;return n>=2&&(n>=Math.min(A.length,B.length)||n>=3)};
// Agrupa las menciones: [{name, n, w, sex, src, at:[{i,src}]}], de más a menos seguras. it: [{i, found:[…]}]
function people(it){const g=[];for(const{i,found}of it)for(const c of[...found].sort((a,b)=>b.q-a.q)){let z=g.find(z=>z.all.some(n=>same(n,c.name)));if(!z)g.push(z={all:[],ok:[],w:0,at:[],sx:{}});z.all.push(c.name);if(c.ord)z.ok.push({n:c.name,q:c.q});if(!z.at.some(a=>a.i===i))z.w+=c.q;z.at.push({i,src:c.src,q:c.q});if(c.sex)z.sx[c.sex]=(z.sx[c.sex]||0)+c.q}
 return g.map(z=>{const cnt={};z.all.forEach(n=>cnt[F(n)]=(cnt[F(n)]||0)+1);const ac={};z.all.forEach(n=>n.split(/[ -]/).forEach(w=>{if(F(w)!==w.toLowerCase())ac[F(w)]=w}));
  // Manda el documento de identidad (se sabe qué es nombre y qué apellido); si no hay, campos separados; si no, la mención más completa
  const sup=n=>tk(n).filter(t=>z.all.filter(m=>tk(m).includes(t)).length>1).length,top0=Math.max(0,...z.ok.map(o=>o.q));
  let best=z.ok.filter(o=>o.q===top0).map(o=>o.n).sort((a,b)=>sup(b)-sup(a)||tk(b).length-tk(a).length)[0]||[...z.all].sort((a,b)=>tk(b).length-tk(a).length||cnt[F(b)]-cnt[F(a)])[0];best=best.split(' ').map(w=>w.split('-').map(p=>ac[F(p)]||p).join('-')).join(' ');const top=[...z.at].sort((a,b)=>b.q-a.q)[0];
  return{name:best,w:z.w,n:new Set(z.at.map(a=>a.i)).size,sex:(z.sx.F||0)>(z.sx.M||0)?'F':z.sx.M?'M':null,src:top.src,i:top.i,at:z.at}}).sort((a,b)=>b.w-a.w)}
return{scan,people,same,tk,title}})();
if(typeof module!=='undefined')module.exports=Names;
