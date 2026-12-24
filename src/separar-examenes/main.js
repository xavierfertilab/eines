(()=>{
const $=i=>document.getElementById(i);
const T={es:{title:'Clasificador por paciente',intro:'Busca los nombres de la paciente y de la pareja en un PDF y señala en qué páginas sale cada uno. Todo se hace en este ordenador: el documento no se envía a ningún sitio.',
isl:'La pareja es',him:'Él',her:'Ella',lp:'Ella',lm:'Pareja',lx:'Ella + él',lxx:'Ella + ella',chk:'Marcar',trash:'Eliminar',back:'Recuperar',otro:'Otro',oname:'Nombre del PDF',like:n=>'como la '+n,nobefore:'sin nombre antes',foll:(n,r)=>n===1?`Aplicar también a la siguiente sin nombre (${r})`:`Aplicar también a las siguientes sin nombre (${r})`,sel:(n,r)=>n===1?`Página ${r}: ¿a qué PDF va?`:`Páginas ${r}: ¿a qué PDF van?`,unsel:'Desmarcar',dlt:'Descargar',dl1:'Descargar',chain:'Sin nombre, y la página dudosa de antes no permite saber de quién es: decídelo tú.',hfrom:n=>`Sigue a la página ${n}, la última con nombre.`,env:'Esta vista previa no puede leer documentos. Descarga el archivo y ábrelo con Chrome o Edge.',ready2:'Todo listo para descargar.',pat:'Paciente',par:'Pareja',go:'Analizar',stop:'Detener',new:'Empezar de nuevo',
d1:'Deja aquí el PDF',d2:'o haz clic para elegirlo',d3:'Haz clic para cambiarlo',needfile:'Falta el PDF.',ready:'Puedes corregir los nombres después sin volver a leer el documento.',
result:'Resultado',
copy:'Copiar resumen',copied:'Copiado',trial:'versión de prueba',page:'Página',pages:n=>n===1?'1 página':n+' páginas',pg:'páginas',
load:'Abriendo el documento…',prep:'Preparando el lector de imágenes…',reading:(a,b)=>`Leídas ${a} de ${b} páginas`,left:m=>m<1?'queda menos de 1 min':`quedan unos ${m} min`,stopped:(a,b)=>`Detenido: solo se han leído ${a} de ${b} páginas.`,
auto:'Volver al resultado automático',prev:'Anterior',next:'Siguiente',close:'Cerrar',
found:(n,w)=>`${n}: aparece «${w}»`,maybe:(n,w)=>`${n}: posible coincidencia, «${w}»`,shared:w=>`Solo sale «${w}», un apellido de los dos`,nonep:'Página leída: no sale ningún nombre.',ilg:'Se lee mal: mírala tú.',few:'Casi no tiene texto (puede ser una imagen, una ecografía o una página borrosa): mírala tú.',blank:'Parece una página en blanco.',
between:n=>`Está entre páginas de: ${n}.`,ocr:'Leída como imagen (OCR).',txt:'Leída del texto del PDF.',rot:'Estaba girada: se ha enderezado sola.',turned:'Girada a mano.',badge:'Girada',rots:'Páginas giradas',rr:'Girar a la derecha',rl:'Girar a la izquierda',r5:'Las páginas giradas se enderezan solas y llevan la marca «Girada». Si alguna no ha quedado bien, gírala con el botón ↻. Así saldrán en el PDF.',hand:'Clasificada a mano.',fail:'No se ha podido leer esta página.',
bad:'No se ha podido abrir el PDF. Puede estar dañado.',pw:'Este PDF tiene contraseña. Escríbela:',nopdf:'El archivo tiene que ser un PDF.',old:'Este navegador es demasiado antiguo. Usa una versión actual de Chrome o Edge.',split:'No se ha podido separar este PDF (puede estar protegido). La clasificación sí es válida.',nameh:'Copia y pega el nombre completo tal como lo tengas: da igual el orden, los acentos y las mayúsculas.',needname:'Escribe al menos el nombre de la paciente o de la pareja.',
rt:'Cómo se reparten las páginas',r0:'Si solo sale un nombre, la página va al PDF de esa persona. En los demás casos:',r1:'Salen los dos nombres',r1t:'Van a un PDF aparte, «EXÁMENES ELLA + ÉL».',r2:'No sale ningún nombre',r2t:'Siguen a la última página con nombre y se ven en azul claro o verde claro. Si no hay ninguna antes, van con la paciente.',
r3:'Página en blanco',r3t:'Se eliminan o se añaden al PDF que elijas.',r4:'Por revisar',r4t:'Se leen mal, casi no tienen texto o solo sale una parte del nombre. Las siguientes sin nombre también se revisan, hasta que vuelve a salir uno. No se puede descargar hasta que las decidas todas.',
oprev:'Como la última con nombre',pg1:'página',op:'Con la paciente',om:'Con la pareja',ox:'Con los dos (PDF aparte)',od:'Eliminarlas',
both:'Los dos nombres',none:'Ningún nombre',blankl:'En blanco',rev:'Por revisar',revd:'Revisadas a mano',toboth:'A los dos PDF',del:'Eliminada',delb:'Eliminar la página',where:'¿A qué PDF va?',onlyp:'Con los dos nombres, solo puede ir con la paciente.',
warn:'Que salga un nombre no demuestra que el documento sea de esa persona. Marca las casillas para mover varias páginas a la vez, usa la papelera para eliminar o haz clic en una página para verla en grande.',
pend:n=>n===1?'Queda 1 página por revisar antes de descargar.':`Quedan ${n} páginas por revisar antes de descargar.`,half:'El documento no se ha leído entero: no se puede descargar.',rev1:'Revisar ahora',np:'Siguiente por revisar',dl:'Descargar PDF de',da:'Descargar todos',sp:'paciente',sm:'pareja',nopg:'sin páginas',goes:'Va a',hprev:'Colocada como la página anterior.',inpdf:'PDF de'},
ca:{title:'Classificador per pacient',intro:'Busca els noms de la pacient i de la parella en un PDF i assenyala en quines pàgines surt cadascú. Tot es fa en aquest ordinador: el document no s’envia enlloc.',
isl:'La parella és',him:'Ell',her:'Ella',lp:'Ella',lm:'Parella',lx:'Ella + ell',lxx:'Ella + ella',chk:'Marca',trash:'Elimina',back:'Recupera',otro:'Otro',oname:'Nom del PDF',like:n=>'com la '+n,nobefore:'cap nom abans',foll:(n,r)=>n===1?`Aplica-ho també a la següent sense nom (${r})`:`Aplica-ho també a les següents sense nom (${r})`,sel:(n,r)=>n===1?`Pàgina ${r}: a quin PDF va?`:`Pàgines ${r}: a quin PDF van?`,unsel:'Desmarca',dlt:'Descarrega',dl1:'Descarrega',chain:'Sense nom, i la pàgina dubtosa d’abans no permet saber de qui és: decideix-ho tu.',hfrom:n=>`Segueix la pàgina ${n}, l’última amb nom.`,env:'Aquesta vista prèvia no pot llegir documents. Descarrega el fitxer i obre’l amb Chrome o Edge.',ready2:'Tot a punt per descarregar.',pat:'Pacient',par:'Parella',go:'Analitza',stop:'Atura',new:'Torna a començar',
d1:'Deixa aquí el PDF',d2:'o fes clic per triar-lo',d3:'Fes clic per canviar-lo',needfile:'Falta el PDF.',ready:'Pots corregir els noms després sense tornar a llegir el document.',
result:'Resultat',
copy:'Copia el resum',copied:'Copiat',trial:'versió de prova',page:'Pàgina',pages:n=>n===1?'1 pàgina':n+' pàgines',pg:'pàgines',
load:'Obrint el document…',prep:'Preparant el lector d’imatges…',reading:(a,b)=>`Llegides ${a} de ${b} pàgines`,left:m=>m<1?'queda menys d’1 min':`queden uns ${m} min`,stopped:(a,b)=>`Aturat: només s’han llegit ${a} de ${b} pàgines.`,
auto:'Torna al resultat automàtic',prev:'Anterior',next:'Següent',close:'Tanca',
found:(n,w)=>`${n}: hi surt «${w}»`,maybe:(n,w)=>`${n}: possible coincidència, «${w}»`,shared:w=>`Només hi surt «${w}», un cognom de tots dos`,nonep:'Pàgina llegida: no hi surt cap nom.',ilg:'Es llegeix malament: mira-la tu.',few:'Gairebé no té text (pot ser una imatge, una ecografia o una pàgina borrosa): mira-la tu.',blank:'Sembla una pàgina en blanc.',
between:n=>`És entre pàgines de: ${n}.`,ocr:'Llegida com a imatge (OCR).',txt:'Llegida del text del PDF.',rot:'Estava girada: s’ha redreçat sola.',turned:'Girada a mà.',badge:'Girada',rots:'Pàgines girades',rr:'Gira a la dreta',rl:'Gira a l’esquerra',r5:'Les pàgines girades es redrecen soles i porten la marca «Girada». Si alguna no ha quedat bé, gira-la amb el botó ↻. Així sortiran al PDF.',hand:'Classificada a mà.',fail:'No s’ha pogut llegir aquesta pàgina.',
bad:'No s’ha pogut obrir el PDF. Pot estar malmès.',pw:'Aquest PDF té contrasenya. Escriu-la:',nopdf:'El fitxer ha de ser un PDF.',old:'Aquest navegador és massa antic. Fes servir una versió actual de Chrome o Edge.',split:'No s’ha pogut separar aquest PDF (pot estar protegit). La classificació sí que és vàlida.',nameh:'Copia i enganxa el nom complet tal com el tinguis: tant és l’ordre, els accents i les majúscules.',needname:'Escriu com a mínim el nom de la pacient o de la parella.',
rt:'Com es reparteixen les pàgines',r0:'Si només hi surt un nom, la pàgina va al PDF d’aquella persona. En els altres casos:',r1:'Hi surten els dos noms',r1t:'Van a un PDF a part, «EXÁMENES ELLA + ÉL».',r2:'No hi surt cap nom',r2t:'Segueixen l’última pàgina amb nom i es veuen en blau clar o verd clar. Si no n’hi ha cap abans, van amb la pacient.',
r3:'Pàgina en blanc',r3t:'S’eliminen o s’afegeixen al PDF que triïs.',r4:'Per revisar',r4t:'Es llegeixen malament, gairebé no tenen text o només hi surt una part del nom. Les següents sense nom també es revisen, fins que en torna a sortir un. No es pot descarregar fins que les decideixis totes.',
oprev:'Com l’última amb nom',pg1:'pàgina',op:'Amb la pacient',om:'Amb la parella',ox:'Amb tots dos (PDF a part)',od:'Elimina-les',
both:'Els dos noms',none:'Cap nom',blankl:'En blanc',rev:'Per revisar',revd:'Revisades a mà',toboth:'Als dos PDF',del:'Eliminada',delb:'Elimina la pàgina',where:'A quin PDF va?',onlyp:'Amb els dos noms, només pot anar amb la pacient.',
warn:'Que surti un nom no demostra que el document sigui d’aquella persona. Marca les caselles per moure diverses pàgines alhora, fes servir la paperera per eliminar o fes clic en una pàgina per veure-la en gran.',
pend:n=>n===1?'Queda 1 pàgina per revisar abans de descarregar.':`Queden ${n} pàgines per revisar abans de descarregar.`,half:'El document no s’ha llegit sencer: no es pot descarregar.',rev1:'Revisa-les ara',np:'Següent per revisar',dl:'Descarrega el PDF de',da:'Descarrega’ls tots',sp:'pacient',sm:'parella',nopg:'sense pàgines',goes:'Va a',hprev:'Col·locada com la pàgina anterior.',inpdf:'PDF de'}};
let L='es',t=T.es,file=null,pdf=null,pages=[],run=0,busy=false,cur=0,msg=null,pdfjs=null;
const CATS=['p','m','both','n','blank','r'],rule={n:'prev',blank:'d'};let dest=[],trail=[],names={},sel=new Set();

/* ---- piezas incrustadas ---- */
async function unpack(id){const s=atob($(id).textContent.trim()),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
const url=(parts,type='text/javascript')=>URL.createObjectURL(new Blob(parts,{type}));
// Comprueba que el navegador deja trabajar en segundo plano (algunas vistas previas no lo permiten)
const canWork=()=>new Promise(k=>{let w;const end=v=>{clearTimeout(tm);try{w&&w.terminate()}catch{}k(v)},tm=setTimeout(()=>end(false),4000);try{w=new Worker(url(['postMessage(1)']));w.onmessage=()=>end(true);w.onerror=()=>end(false)}catch{end(false)}});
async function getPdfjs(){if(pdfjs)return pdfjs;if(!await canWork())throw{env:1};const[a,b]=await Promise.all([unpack('z-pdf'),unpack('z-pdfw')]);
 if(!window.pdfjsLibX){const e=document.createElement('script');e.textContent=new TextDecoder().decode(a);document.head.append(e);e.remove()}
 const m=window.pdfjsLibX;if(!m)throw{env:1};m.GlobalWorkerOptions.workerPort=new Worker(url([b]));return pdfjs=m}
let pool=null;
function getPool(){return pool||(pool=(async()=>{const[core,w,lang]=await Promise.all(['z-core','z-tw','z-lang'].map(unpack));
 const wp=url([core,'\n;self.TesseractCore=TesseractCore;\n',w]);const n=Math.max(1,Math.min(4,Math.floor((navigator.hardwareConcurrency||2)/2)));
 const ws=await Promise.all(Array.from({length:n},async()=>{const k=await Tesseract.createWorker([{code:'LANG',data:lang}],1,{workerPath:wp,workerBlobURL:false,corePath:'x.js',cacheMethod:'none',gzip:false});
  await k.setParameters({tessedit_pageseg_mode:'3',user_defined_dpi:'200'});return k}));return ws})())}

/* ---- lectura de páginas ---- */
async function render(page,max,rot=0){const r=(page.rotate+rot)%360,v0=page.getViewport({scale:1,rotation:r}),v=page.getViewport({scale:max/Math.max(v0.width,v0.height),rotation:r});
 const c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
 await page.render({canvasContext:x,viewport:v}).promise;return c}
// Hacia dónde mira el texto del PDF: devuelve los grados que hay que girar para leerlo derecho
function textTurn(page,tc){const v=page.getViewport({scale:1}),n=[0,0,0,0];for(const it of tc.items){const m=it.transform,a=v.convertToViewportPoint(0,0),b=v.convertToViewportPoint(m[0],m[1]);const k=it.str.trim().length;if(k)n[((Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])/(Math.PI/2))%4)+4)%4]+=k}
 const tot=n[0]+n[1]+n[2]+n[3],k=n.indexOf(Math.max(...n));return tot>=20&&k&&n[k]>tot*.7?360-k*90:0}
async function textWords(page,P){const tc=await page.getTextContent();P.rot=textTurn(page,tc);const v=page.getViewport({scale:1,rotation:(page.rotate+P.rot)%360});const runs=[];let last=null;
 for(const it of tc.items){if(!it.str){last=null;continue}
  const m=it.transform,h=Math.hypot(m[2],m[3])||it.height||8,sc=Math.hypot(m[0],m[1])||h,ux=m[0]/sc,uy=m[1]/sc;
  const a=v.convertToViewportPoint(m[4],m[5]),b=v.convertToViewportPoint(m[4]+ux*it.width-uy*h,m[5]+uy*it.width+ux*h);
  const o={s:it.str,x:Math.min(a[0],b[0]),X:Math.max(a[0],b[0]),y:Math.min(a[1],b[1]),Y:Math.max(a[1],b[1]),h};
  if(last&&Math.abs(last.Y-o.Y)<h*.3&&o.x-last.X<h*.12&&o.x-last.X>-h*.5){last.s+=o.s;last.X=Math.max(last.X,o.X);last.y=Math.min(last.y,o.y)}else runs.push(last=o);
  if(it.hasEOL)last=null}
 return runs.flatMap(r=>Match.split(r.s,r.x/v.width,r.y/v.height,(r.X-r.x)/v.width,(r.Y-r.y)/v.height))}
async function imageArea(page){const O=pdfjs.OPS,ops=await page.getOperatorList(),v=page.getViewport({scale:1}),st=[];let m=[1,0,0,1,0,0],best=0;
 const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
 let sum=0;ops.fnArray.forEach((f,i)=>{const a=ops.argsArray[i];if(f===O.save)st.push(m);else if(f===O.restore)m=st.pop()||[1,0,0,1,0,0];else if(f===O.transform)m=mul(m,a);
  else if(f===O.paintFormXObjectBegin){st.push(m);if(a&&a[0])m=mul(m,a[0])}else if(f===O.paintFormXObjectEnd)m=st.pop()||m;
  else if(f===O.paintImageXObject||f===O.paintInlineImageXObject||f===O.paintImageMaskXObject)sum+=Math.abs(m[0]*m[3]-m[1]*m[2])});
 return sum/(v.width*v.height)}
function ink(c){// proporción de píxeles que destacan del fondo de su zona: detecta también texto muy claro o borroso
 const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,B=40;let n=0,k=0;
 for(let y=0;y+B<=H;y+=B)for(let x=0;x+B<=W;x+=B){let mx=0;const v=[];for(let j=0;j<B;j+=2)for(let i=0;i<B;i+=2){const q=((y+j)*W+x+i)*4,g=(d[q]+d[q+1]+d[q+2])/3;v.push(g);if(g>mx)mx=g}k++;if(v.filter(g=>mx-g>28).length>6)n++}
 return n/k}
// Limpia una foto: iguala la luz (quita sombras) y endereza el texto. Devuelve {c, an} con el ángulo aplicado.
function clean(src){const W=src.width,H=src.height,B=24,gw=Math.ceil(W/B),gh=Math.ceil(H/B),im=src.getContext('2d').getImageData(0,0,W,H),d=im.data,g=new Uint8Array(W*H);
 for(let i=0,j=0;i<g.length;i++,j+=4)g[i]=(d[j]*77+d[j+1]*150+d[j+2]*29)>>8;
 let bg=new Float32Array(gw*gh);const hist=new Uint16Array(256);
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){hist.fill(0);let n=0;for(let j=y*B;j<Math.min(H,y*B+B);j+=2)for(let i=x*B;i<Math.min(W,x*B+B);i+=2){hist[g[j*W+i]]++;n++}
  let k=255,a=0;while(k>0&&(a+=hist[k])<n*.15)k--;bg[y*gw+x]=k}
 const pass=f=>{const o=new Float32Array(gw*gh);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){let m=0,q=0,c=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=gw||Y>=gh)continue;const v=bg[Y*gw+X];m=Math.max(m,v);q+=v;c++}o[y*gw+x]=f?m:q/c}bg=o};
 pass(1);pass(0);
 for(let y=0;y<H;y++){const fy=Math.min(gh-1.001,Math.max(0,y/B-.5)),y0=fy|0,ty=fy-y0,y1=Math.min(gh-1,y0+1);
  for(let x=0;x<W;x++){const fx=Math.min(gw-1.001,Math.max(0,x/B-.5)),x0=fx|0,tx=fx-x0,x1=Math.min(gw-1,x0+1);
   const b=(bg[y0*gw+x0]*(1-tx)+bg[y0*gw+x1]*tx)*(1-ty)+(bg[y1*gw+x0]*(1-tx)+bg[y1*gw+x1]*tx)*ty;
   let v=g[y*W+x]/Math.max(b,24);v=v>=.94?255:v<=.35?0:(v-.35)/.59*255;const j=(y*W+x)*4;d[j]=d[j+1]=d[j+2]=v;d[j+3]=255;g[y*W+x]=v}}
 // inclinación: el ángulo que mejor separa renglones
 const pts=[];for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3)if(g[y*W+x]<110)pts.push(x-W/2,y-H/2);
 let an=0;if(pts.length>400&&pts.length<W*H/9*.7){const R=Math.ceil(Math.hypot(W,H)/3)+4;
  const score=a=>{const h=new Float32Array(R),s=Math.sin(a),c=Math.cos(a);for(let i=0;i<pts.length;i+=2)h[((pts[i+1]*c-pts[i]*s)/3+R/2)|0]++;let q=0;for(let i=1;i<R;i++)q+=(h[i]-h[i-1])**2;return q};
  const D=Math.PI/180,base=score(0);let top=base,ba=0;for(let a=-15;a<=15;a+=.5){const q=score(a*D);if(q>top){top=q;ba=a}}
  for(let a=ba-.4;a<=ba+.4;a+=.1){const q=score(a*D);if(q>top){top=q;ba=a}}if(top>base*1.08)an=ba*D}
 const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.putImageData(im,0,0);if(!an)return{c,an};
 const o=document.createElement('canvas');o.width=W;o.height=H;const z=o.getContext('2d',{willReadFrequently:true});z.fillStyle='#fff';z.fillRect(0,0,W,H);z.translate(W/2,H/2);z.rotate(-an);z.drawImage(c,-W/2,-H/2);return{c:o,an}}
async function ocr(w,src,psm){const{c,an}=src;if(psm)await w.setParameters({tessedit_pageseg_mode:psm});
 const{data}=await w.recognize(c);if(psm)await w.setParameters({tessedit_pageseg_mode:'3'});
 const co=Math.cos(an),si=-Math.sin(an);let good=0,all=0,lg=0,tall=0;const words=[];for(const q of data.words||[]){const n=(q.text.match(/\p{L}/gu)||[]).length;if(n>2){all++;if(q.confidence>=70)good++}
  const b=q.bbox;if(n>3){lg++;if(b.y1-b.y0>b.x1-b.x0)tall++}for(const z of Match.split(q.text,b.x0,b.y0,b.x1-b.x0,b.y1-b.y0)){const X=z.x+z.w/2-c.width/2,Y=z.y+z.h/2-c.height/2,cx=X*co+Y*si+c.width/2,cy=Y*co-X*si+c.height/2;// deshace el enderezado
   words.push({...z,x:(cx-z.w/2)/c.width,y:(cy-z.h/2)/c.height,w:z.w/c.width,h:z.h/c.height})}}
 if(lg>=4&&tall>lg*.5)return{words,good:0,all,ok:false};// el OCR lo ha leído en vertical: la página está de lado
 return{words,good,all,ok:good>=12&&good/all>=.5}}
const turn=P=>(P.rot+(P.turn||0))%360;
async function thumb(P,page){const r=turn(P),c=await render(page,420,r),b=await new Promise(k=>c.toBlob(k,'image/jpeg',.8));if(r!==turn(P))return;if(P.thumb)URL.revokeObjectURL(P.thumb);P.thumb=URL.createObjectURL(b)}
async function rotate(i,d){const P=pages[i];P.turn=((P.turn||0)+d+360)%360;await thumb(P,await pdf.getPage(P.no));draw();if($('dlg').open&&cur===i)open(i)}
async function readPage(P,worker){
 const page=await pdf.getPage(P.no);
 try{
  P.words=await textWords(page,P);const letters=P.words.reduce((a,w)=>a+w.t.length,0),img=await imageArea(page);
  P.how='txt';P.state='ok';
  if(letters<60||img>.3){
   const w=await worker();const r0=P.rot;let c=await render(page,2340,r0);
   if(letters<60&&ink(c)<.003){P.state=letters?'few':'blank'}
   else{c=clean(c);let r=await ocr(w,c);
    if(!r.ok&&letters<60){let best={good:r.good,rot:r0};for(const e of [90,270,180]){const a=(r0+e)%360,q=await ocr(w,clean(await render(page,1500,a)));if(q.good>best.good*1.5+3)best={good:q.good,rot:a};if(q.ok&&q.good>25)break}
     if(best.rot!==r0){const c2=clean(await render(page,2340,best.rot)),q=await ocr(w,c2);if(q.good>r.good){r=q;c=c2;P.rot=best.rot}}}
    P.how='ocr';
    if(r.all>4&&!find({words:r.words}).any){const q=await ocr(w,c,'11');r.words.push(...q.words.map(x=>({...x,y:x.y})));P.brk=r.words.length-q.words.length}
    if(P.rot!==r0)P.words=[];const n0=P.words.length;P.words=[...P.words,...r.words];
    if(letters<60)P.state=r.ok?'ok':r.all<8?'few':'bad'}}
  await thumb(P,page);
 }catch(e){console.warn(P.no,e);P.state='fail';P.words=P.words||[]}
 P.done=true;page.cleanup()}

/* ---- clasificación ---- */
const people=()=>[Match.person($('pn').value),Match.person($('mn').value)];
const nm=k=>$(k+'n').value.trim().replace(/\s+/g,' ')||(k==='p'?t.pat:t.par);
const empty=a=>!a.length;
function find(P){const[a,b]=people(),A=empty(a)?{strong:[],weak:[]}:Match.find(P.words,a,b),B=empty(b)?{strong:[],weak:[]}:Match.find(P.words,b,a);return{A,B,any:A.strong.length||B.strong.length}}
function classify(P){const{A,B}=find(P);P.A=A;P.B=B;const a=A.strong.length,b=B.strong.length;
 P.auto=a&&b?'both':a?'p':b?'m':P.state==='blank'?'blank':P.state!=='ok'?'r':(A.weak.length||B.weak.length)?'r':'n'}
const cat=P=>P.auto;
const label=c=>({p:nm('p'),m:nm('m'),both:t.both,n:t.none,blank:t.blankl,r:t.rev,hand:t.revd,rot:t.rots})[c];
// Destino de cada página: p (ella), m (pareja), x (PDF de los dos), d (eliminada), r (sin decidir) u o1, o2… (otros documentos)
const isO=d=>/^o\d+$/.test(d||''),num=d=>+d.slice(1);
function route(){dest=[];trail=[];let tr='p',from=0;pages.forEach((P,i)=>{let d=null;trail[i]=null;
  if(P.done){if(P.hand){d=P.hand;if('pmx'.includes(d)){if(P.auto==='r')tr=null;else if(tr){tr=d==='x'?'p':d;from=i+1}}}
   else if(P.auto==='r'){d='r';tr=null}
   else if(P.auto==='blank')d=rule.blank;
   else if(P.auto==='n'){if(rule.n!=='prev')d=rule.n;else if(tr){d=tr;trail[i]={from}}else{d='r';trail[i]={chain:1}}}
   else{d=P.auto==='both'?'x':P.auto;tr=d==='x'?'p':d;from=i+1}}
  dest[i]=d})}
// Páginas sin nombre que han quedado sin decidir detrás de las indicadas
function followers(list){const o=new Set();for(const i of list){if(dest[i]!=='r')continue;for(let j=i+1;j<pages.length;j++){const a=pages[j].auto;if(a==='blank')continue;if(a!=='n'||dest[j]!=='r')break;if(!list.includes(j))o.add(j)}}return[...o].sort((a,b)=>a-b)}
function assign(list,to,follow){for(const i of[...list,...(follow&&['p','m','x'].includes(to)?followers(list):[])])pages[i].hand=to;draw()}
const two=n=>String(n).padStart(2,'0'),oname=n=>names[n]||`${t.otro} ${two(n)}`;
const usedO=()=>[...new Set(dest.filter(isO).map(num))];
const others=()=>{const u=usedO();let n=1;while(u.includes(n))n++;return[...u,n].sort((a,b)=>a-b)};
const HIM=()=>$('sx').value==='m',slabel=d=>isO(d)?oname(num(d)):({p:t.lp,m:HIM()?t.him:t.lm,x:HIM()?t.lx:t.lxx,d:t.del,r:t.rev})[d];
const dcls=(d,l)=>isO(d)?'o'+((num(d)-1)%5+1):d==='x'?'both':d+(l?'l':'');
const cls=i=>dcls(dest[i],trail[i]&&trail[i].from!==undefined);
// Nombre de cada PDF
const fname=k=>{const e=HIM()?'ÉL':'ELLA',v=q=>$(q+'n').value.trim().replace(/\s+/g,' ');
 return isO(k)?oname(num(k)):k==='p'?['EXÁMENES ELLA',v('p')].filter(Boolean).join(' - '):k==='m'?['EXÁMENES '+e,v('m')].filter(Boolean).join(' - '):['EXÁMENES ELLA + '+e,[v('p'),v('m')].filter(Boolean).join(' + ')].filter(Boolean).join(' - ')};
const clean1=n=>n.normalize('NFC').replace(/[^\p{L}\p{M}\d ._()+-]/gu,' ').replace(/\s+/g,' ').replace(/^[ .]+|[ .]+$/g,'')||'documento';
const quote=(P,h,all=[])=>{const S=new Set(h.ix);for(let g=1;g;){g=0;for(const z of all)if(z.ix.some(i=>S.has(i)||S.has(i-1)||S.has(i+1)))for(const i of z.ix)if(!S.has(i)&&Math.abs(i-h.ix[0])<7){S.add(i);g=1}}return quote0(P,{ix:[...S]})};
const quote0=(P,h)=>h.ix.slice().sort((x,y)=>x-y).map(i=>P.words[i].raw).join(' ');
function why(P){const o=[],best=a=>a.slice().sort((x,y)=>y.q-x.q)[0];
 if(P.state==='fail')return[t.fail];
 const sh=P.A.weak.length&&P.B.weak.length&&!P.A.strong.length&&!P.B.strong.length&&P.A.weak[0].ix[0]===P.B.weak[0].ix[0];
 if(sh)o.push(t.shared(quote(P,P.A.weak[0])));
 else for(const[k,h]of[['p',P.A],['m',P.B]]){if(h.strong.length)o.push(t.found(nm(k),quote(P,best(h.strong),h.strong)));
  else if(h.weak.length){const u=k==='p'?P.B:P.A,used=new Set(u.strong.flatMap(s=>s.ix)),w=h.weak.filter(s=>!s.ix.some(i=>used.has(i)));if(w.length)o.push(t.maybe(nm(k),quote(P,best(w))))}}
 if(!o.length&&P.state==='ok')o.push(t.nonep);
 if(P.state==='bad')o.push(t.ilg);if(P.state==='few')o.push(t.few);if(P.state==='blank')o.push(t.blank);
 {const q=trail[P.no-1];if(q&&q.chain)o.push(t.chain);else if(q&&q.from)o.push(t.hfrom(q.from))}
 o.push(P.how==='ocr'?t.ocr:t.txt);if(P.rot)o.push(t.rot);if(P.turn)o.push(t.turned);if(P.hand)o.push(t.hand);return o}

/* ---- pantalla ---- */
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const by=c=>pages.filter((P,i)=>P.done&&(c==='r'?dest[i]==='r':c==='hand'?P.auto==='r'&&P.hand:c==='rot'?turn(P):cat(P)===c)).map(P=>P.no);
const rows=()=>[...CATS,...['hand','rot'].filter(c=>by(c).length)];
const into=k=>pages.filter((P,i)=>dest[i]===k).map(P=>P.no);
const kinds=()=>['p','m','x',...others().map(n=>'o'+n)];
const pending=()=>pages.filter((P,i)=>dest[i]==='r').map(P=>P.no-1);
const ICO={t:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',u:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',r:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 5v5h-5M19.5 10A8 8 0 1 0 20 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
const icon=(cl,ic,tt,fn)=>{const b=el('button',cl);b.type='button';b.innerHTML=ICO[ic];b.title=tt;b.setAttribute('aria-label',tt);b.onclick=fn;return b};
const keep=fn=>{const a=document.activeElement,k=a&&a.dataset&&a.dataset.k;fn();if(k){const e=document.querySelector(`[data-k="${k}"]`);if(e&&e!==document.activeElement)e.focus({preventScroll:true})}};
function targets(done){const b=(c,txt)=>{const e=el('button',dcls(c),txt);e.type='button';e.onclick=()=>done(c);return e};
 return[...['p','m','x'].map(c=>b(c,slabel(c))),...others().map(n=>b('o'+n,oname(n))),b('d',t.trash)]}
function draw(){if(pages.length)keep(draw0)}
function draw0(){const done=pages.filter(P=>P.done);done.forEach(classify);route();
 $('map').replaceChildren(...pages.map((P,i)=>{const b=el('button',P.done?cls(i):'wait',P.no);b.type='button';b.dataset.k='m'+i;b.disabled=!P.done;if(P.done&&turn(P))b.classList.add('tw');b.title=P.done?slabel(dest[i])+(turn(P)?' · '+t.badge:''):'';b.setAttribute('aria-label',`${t.page} ${P.no}: ${b.title}`);b.onclick=()=>open(i);return b}));
 $('sum').replaceChildren(...rows().map(c=>{const n=by(c),d=el('div','pmr'.includes(c)?c:'x0');d.append(el('dt','',label(c)),el('dd','',n.length?Match.ranges(n):'–'),el('dd','',n.length?t.pages(n.length):''));return d}));
 $('grid').replaceChildren(...done.map(P=>{const i=P.no-1,d=dest[i],q=trail[i],x=d==='d',bx=el('div','th '+cls(i)+(sel.has(i)?' on':'')),tp=el('div','tp'),ck=el('input'),lb=el('label','ck');
  ck.type='checkbox';ck.checked=sel.has(i);ck.dataset.k='c'+i;ck.setAttribute('aria-label',`${t.chk}: ${t.page} ${P.no}`);ck.disabled=busy;ck.onchange=()=>{ck.checked?sel.add(i):sel.delete(i);draw()};lb.append(ck);
  const ro=icon('ib','r',`${t.rr}: ${t.page} ${P.no}`,()=>rotate(i,90));ro.dataset.k='t'+i;
  const tb=icon('ib',x?'u':'t',`${x?t.back:t.trash}: ${t.page} ${P.no}`,()=>{if(x){P.hand=P.was||(P.auto==='blank'&&rule.blank==='d'?'p':null);P.was=null}else{P.was=P.hand;P.hand='d'}sel.delete(i);draw()});tb.dataset.k='d'+i;ro.disabled=tb.disabled=busy;tp.append(lb,ro,tb);
  const b=el('button','mn');b.type='button';b.dataset.k='g'+i;const im=el('span','im');if(P.thumb){const g=el('img');g.src=P.thumb;g.alt='';im.append(g)}if(turn(P))im.append(el('span','bdg',t.badge));
  const cp=el('span','cap');cp.append(el('b','',`${t.page} ${P.no}`),el('span','',slabel(d)+(q&&q.from!==undefined?', '+(q.from?t.like(q.from):t.nobefore):'')));
  const nt=P.hand?t.hand.replace('.',''):P.auto==='blank'?t.blankl:q&&q.chain?t.none:'';if(nt)cp.append(el('small','',nt));b.append(im,cp);b.onclick=()=>open(i);bx.append(tp,b);return bx}));
 const pe=pending(),half=!busy&&done.length<pages.length,lock=busy||half||pe.length>0,S=[...sel].sort((a,b)=>a-b);
 $('selb').hidden=!S.length;if(S.length){$('selt').textContent=t.sel(S.length,Match.ranges(S.map(i=>i+1)));const f=followers(S);$('selw').hidden=!f.length;$('selft').textContent=t.foll(f.length,Match.ranges(f.map(i=>i+1)));
  $('selc').replaceChildren(...targets(c=>{const u=$('self').checked;sel.clear();assign(S,c,u)}));if(S.some(i=>pages[i].hand)){const a=el('button','x0',t.auto);a.type='button';a.onclick=()=>{sel.clear();assign(S,null)};$('selc').append(a)}
  const un=el('button','x0',t.unsel);un.type='button';un.onclick=()=>{sel.clear();draw()};$('selc').append(un)}
 $('pend').hidden=S.length>0;$('pendt').className=half||pe.length?'w':'';$('pendt').textContent=half?t.half:pe.length?t.pend(pe.length):t.ready2;$('rev').hidden=half||!pe.length;
 $('bar').hidden=busy;$('dls').hidden=busy;$('da').disabled=$('db').disabled=lock||!kinds().some(k=>into(k).length);$('copy').disabled=busy;
 $('dl').replaceChildren(...kinds().map(k=>{const n=into(k),r=el('div','dr '+dcls(k)),m=el('div');if(isO(k)){const e=el('input'),d=num(k);e.type='text';e.value=names[d]||'';e.placeholder=`${t.otro} ${two(d)}`;e.dataset.k='n'+d;e.setAttribute('aria-label',`${t.oname} ${two(d)}`);e.oninput=()=>{names[d]=e.value.trim()};e.onchange=()=>setTimeout(draw,150);m.append(e)}else m.append(el('b','',clean1(fname(k))+'.pdf'));
  m.append(el('small','',n.length?`${n.length>1?t.pg:t.pg1} ${Match.ranges(n)}`:t.nopg));const b=el('button','b',t.dl1);b.type='button';b.disabled=lock||!n.length;b.dataset.k='s'+k;b.onclick=()=>save(k);b.setAttribute('aria-label',`${t.dl1}: ${fname(k)}`);r.append(el('i'),m,b);return r}));
 if($('dlg').open)side()}
function say(k,err,...a){msg=k?{k,err,a}:null;status()}
function status(){const m=$('msg'),ok=people().some(p=>!empty(p));m.className=msg&&msg.err?'err':'';const v=msg&&t[msg.k];
 m.textContent=busy?'':msg?(typeof v==='function'?v(...msg.a):v):!file?t.needfile:!ok?t.needname:pages.length?'':t.ready;$('go').disabled=busy||!file||!ok;
 $('go').hidden=busy||pages.length>0;$('stop').hidden=!busy;$('new').hidden=busy||!pages.length;$('prog').hidden=!busy;$('msg').hidden=busy}
function lang(l){L=l;t=T[l];document.documentElement.lang=l;document.title=t.title;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);
 $('dt').textContent=file?file.name:t.d1;$('ds').textContent=file?t.d3:t.d2;document.querySelectorAll('#langs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l));const opt=(id,k,o)=>{$(id).replaceChildren(...o.map(([v,x])=>{const e=el('option','',t[x]);e.value=v;return e}));$(id).value=rule[k]};{const v=$('sx').value||'m';$('sx').replaceChildren(...[['m','him'],['f','her']].map(([a,x])=>{const e=el('option','',t[x]);e.value=a;return e}));$('sx').value=v}
 opt('sn','n',[['prev','oprev'],['p','op'],['m','om'],['x','ox']]);opt('sb','blank',[['d','od'],['p','op'],['m','om'],['x','ox']]);status();draw()}
function setFile(f){if(busy||!f)return;if(!/\.pdf$/i.test(f.name)&&f.type!=='application/pdf'){say('nopdf',1);return}clear();file=f;msg=null;lang(L)}
function clear(){run++;pages.forEach(P=>P.thumb&&URL.revokeObjectURL(P.thumb));pages=[];names={};sel.clear();if(pdf)pdf.destroy();pdf=null;$('res').hidden=true}
async function analyze(){const me=++run;busy=true;msg=null;status();$('pt').textContent=t.load;$('pb').style.width='0';
 try{if(!window.DecompressionStream)throw{old:1};await getPdfjs();
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
  task.onPassword=cb=>{const s=prompt(t.pw);if(s===null)task.destroy();else cb(s)};pdf=await task.promise}
 catch(e){console.warn(e);busy=false;say(e.old?'old':e.env?'env':'bad',1);return}
 pages=Array.from({length:pdf.numPages},(_,i)=>({no:i+1,rot:0,words:[]}));$('res').hidden=false;draw();
 let next=0,done=0;const t0=Date.now(),lanes=Math.max(1,Math.min(4,Math.floor((navigator.hardwareConcurrency||2)/2)));
 const tick=()=>{const s=(Date.now()-t0)/1000,m=s/done*(pages.length-done)/60;$('pb').style.width=100*done/pages.length+'%';$('pt').textContent=t.reading(done,pages.length)+(s>15&&done>1&&done<pages.length?' · '+t.left(Math.round(m)):'')};
 $('pt').textContent=t.reading(0,pages.length);
 await Promise.all(Array.from({length:lanes},async(_,k)=>{while(next<pages.length&&run===me){const P=pages[next++];await readPage(P,async()=>{if(!pool)$('pt').textContent=t.prep;return(await getPool())[k]});if(run===me){done++;tick();draw()}}}));
 if(run!==me)return;busy=false;status();draw()}
$('stop').onclick=()=>{run++;busy=false;const d=pages.filter(P=>P.done).length;say('stopped',1,d,pages.length);draw()};

/* visor */
async function open(i){cur=i;const P=pages[i];if(!$('dlg').open)$('dlg').showModal();side();
 const sh=$('sheet');sh.replaceChildren();const page=await pdf.getPage(P.no),tt=turn(P),c=await render(page,1700,tt);if(cur!==i||tt!==turn(P))return;
 const box=$('pg').clientWidth-32;c.style.width=Math.min(box,c.width,c.width/c.height*1500)+'px';sh.replaceChildren(c);
 const seen=new Set();for(const[k,h]of[['p',P.A],['m',P.B]])for(const s of(h.strong.length?h.strong:h.weak))for(const j of s.ix){const w=P.words[j],id=k+Math.round(w.x*60)+'_'+Math.round(w.y*90);if(seen.has(id))continue;seen.add(id);
  if(!h.strong.length&&(k==='p'?P.B:P.A).strong.some(z=>z.ix.includes(j)))continue;
  let z=w;for(let q=0;q<(P.turn||0);q+=90)z={x:1-z.y-z.h,y:z.x,w:z.h,h:z.w};const e=el('i','hl '+k);e.style.cssText=`left:calc(${z.x*100}% - 4px);top:calc(${z.y*100}% - 4px);width:calc(${z.w*100}% + 8px);height:calc(${z.h*100}% + 8px)`;sh.append(e)}
 $('pg').scrollTop=0}
function side(){const P=pages[cur];$('vt').textContent=`${t.page} ${P.no} / ${pages.length}`;$('why').replaceChildren(...why(P).map(s=>el('li','',s)));
 const L1=[cur],f=followers(L1);$('vf').hidden=!f.length;$('vft').textContent=t.foll(f.length,Match.ranges(f.map(i=>i+1)));
 const ks=['p','m','x',...others().map(n=>'o'+n),'d'];$('cat').replaceChildren(...targets(c=>assign(L1,c,$('vfc').checked)));[...$('cat').children].forEach((b,i)=>{b.setAttribute('aria-pressed',dest[cur]===ks[i]);b.dataset.k='v'+ks[i]});
 $('np').hidden=!pending().some(i=>i!==cur);$('auto').hidden=!P.hand;$('prev').disabled=cur===0||!pages[cur-1].done;$('next').disabled=cur===pages.length-1||!pages[cur+1].done}
const nextPend=from=>{const q=pending().filter(i=>i!==from),i=q.find(i=>i>from);return i===undefined?q[0]:i};
$('rl').onclick=()=>rotate(cur,270);$('rr').onclick=()=>rotate(cur,90);
$('np').onclick=()=>open(nextPend(cur));$('rev').onclick=()=>open(nextPend(-1));
$('sn').onchange=e=>{rule.n=e.target.value;draw()};$('sb').onchange=e=>{rule.blank=e.target.value;draw()};
$('auto').onclick=()=>{pages[cur].hand=null;draw()};
const step=d=>{const P=pages[cur+d];if(P&&P.done)open(cur+d)};
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('close').onclick=()=>$('dlg').close();
$('dlg').addEventListener('keydown',e=>{if(/SELECT|INPUT/.test(e.target.tagName))return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)});

/* salida */
$('copy').onclick=async()=>{const s=file.name+'\n'+kinds().filter(k=>into(k).length).map(k=>`${fname(k)}: ${t.pg} ${Match.ranges(into(k))}`).join('\n')+'\n\n'+rows().map(c=>`${label(c)}: ${by(c).length?t.pg+' '+Match.ranges(by(c)):'–'}`).join('\n');
 try{await navigator.clipboard.writeText(s)}catch{const a=el('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}
 $('copy').textContent=t.copied;setTimeout(()=>$('copy').textContent=t.copy,1600)};
async function save(k){const ns=into(k);try{const D=PDFLib,src=await D.PDFDocument.load(await file.arrayBuffer()),out=await D.PDFDocument.create(),sel=pages.filter(P=>ns.includes(P.no));
  const cp=await out.copyPages(src,sel.map(P=>P.no-1));cp.forEach((g,i)=>{const r=turn(sel[i]);if(r)g.setRotation(D.degrees((g.getRotation().angle+r)%360));out.addPage(g)});
  const a=el('a');a.href=url([await out.save()],'application/pdf');a.download=clean1(fname(k))+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
 catch(e){console.warn(e);say('split',1)}}
$('da').onclick=$('db').onclick=async()=>{for(const k of kinds())if(into(k).length){await save(k);await new Promise(r=>setTimeout(r,700))}};
$('sx').onchange=draw;
$('go').onclick=analyze;$('new').onclick=()=>{clear();file=null;msg=null;$('sx').value='m';['pn','mn'].forEach(i=>$(i).value='');$('file').value='';lang(L);$('pn').focus()};
let tm;['pn','mn'].forEach(i=>$(i).oninput=()=>{status();clearTimeout(tm);tm=setTimeout(draw,250)});
const dz=$('drop');dz.onclick=()=>!busy&&$('file').click();dz.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dz.click()}};$('file').onchange=e=>setFile(e.target.files[0]);
addEventListener('dragover',e=>{e.preventDefault();dz.classList.add('over')});addEventListener('dragleave',e=>{if(!e.relatedTarget)dz.classList.remove('over')});
addEventListener('drop',e=>{e.preventDefault();dz.classList.remove('over');setFile(e.dataTransfer.files[0])});
$('langs').onclick=e=>{const l=e.target.dataset.l;if(l){lang(l);try{localStorage.setItem('xca-lang',l)}catch{}}};
let sv;try{sv=localStorage.getItem('xca-lang')}catch{}lang(T[sv]?sv:'es');
window.__dbg=()=>pages.filter(P=>P.A).map(P=>({no:P.no,c:cat(P),d:dest[P.no-1],st:P.state,how:P.how,rot:turn(P),n:P.words.length,why:why(P),l:!!(trail[P.no-1]&&trail[P.no-1].from!==undefined)}));
})();
