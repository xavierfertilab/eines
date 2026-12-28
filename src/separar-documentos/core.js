/* ---- piezas incrustadas ---- */
async function unpack(id){const s=atob($(id).textContent.trim()),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
 return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
const url=(parts,type='text/javascript')=>URL.createObjectURL(new Blob(parts,{type}));
// Comprueba que el navegador deja trabajar en segundo plano (algunas vistas previas no lo permiten)
const canWork=()=>new Promise(k=>{let w;const end=v=>{clearTimeout(tm);try{w&&w.terminate()}catch{}k(v)},tm=setTimeout(()=>end(false),4000);try{w=new Worker(url(['postMessage(1)']));w.onmessage=()=>end(true);w.onerror=()=>end(false)}catch{end(false)}});
async function getPdfjs(){if(pdfjs)return pdfjs;if(!await canWork())throw{env:1};const[a,b]=await Promise.all([unpack('z-pdf'),unpack('z-pdfw')]);
 if(!window.pdfjsLibX){const e=document.createElement('script');e.textContent=new TextDecoder().decode(a);document.head.append(e);e.remove()}
 const m=window.pdfjsLibX;if(!m)throw{env:1};PW=m.PDFWorker.fromPort({port:new Worker(url([b]))});return pdfjs=m}
let pool=null;
function getPool(){return pool||(pool=(async()=>{const[core,w,lang]=await Promise.all(['z-core','z-tw','z-lang'].map(unpack));
 const wp=url([core,'\n;self.TesseractCore=TesseractCore;\n',w]);const n=Math.max(1,Math.min(4,Math.floor((navigator.hardwareConcurrency||2)/2)));
 const ws=await Promise.all(Array.from({length:n},async()=>{const k=await Tesseract.createWorker([{code:'spa',data:lang}],1,{workerPath:wp,workerBlobURL:false,corePath:'x.js',cacheMethod:'none',gzip:false});
  await k.setParameters({tessedit_pageseg_mode:'3',user_defined_dpi:'200'});return k}));return ws})())}

/* ---- lectura de páginas ---- */
async function render(page,max,rot=0){const r=(page.rotate+rot)%360,v0=page.getViewport({scale:1,rotation:r}),v=page.getViewport({scale:max/Math.max(v0.width,v0.height),rotation:r});
 const c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
 await page.render({canvasContext:x,viewport:v}).promise;return c}
// Hacia dónde mira el texto del PDF: devuelve los grados que hay que girar para leerlo derecho
function textTurn(page,tc){const v=page.getViewport({scale:1}),n=[0,0,0,0];for(const it of tc.items){const m=it.transform,a=v.convertToViewportPoint(0,0),b=v.convertToViewportPoint(m[0],m[1]);const k=it.str.trim().length;if(k)n[((Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])/(Math.PI/2))%4)+4)%4]+=k}
 const tot=n[0]+n[1]+n[2]+n[3],k=n.indexOf(Math.max(...n));return tot>=20&&k&&n[k]>tot*.7?360-k*90:0}
// Une los trozos vecinos de un mismo renglón; un hueco grande separa columnas
function segs(a,ar){const rows=[],o=[],c=r=>r.y+r.h/2;for(const r of a.filter(r=>r.s.trim()).sort((a,b)=>c(a)-c(b))){const q=rows.find(w=>Math.abs(w.c-c(r))<Math.min(w.h,r.h)*.6);if(q){q.l.push(r);q.c=(q.c*(q.l.length-1)+c(r))/q.l.length;q.h=Math.max(q.h,r.h)}else rows.push({c:c(r),h:r.h,l:[r]})}
 for(const w of rows){let z=null;for(const r of w.l.sort((a,b)=>a.x-b.x)){if(z&&r.x-z.x-z.w<w.h*ar*1.6){z.s+=' '+r.s;const X=Math.max(z.x+z.w,r.x+r.w);z.w=X-z.x;z.h=Math.max(z.h,r.h);z.y=Math.min(z.y,r.y)}else o.push(z={...r})}}return o}
async function textWords(page,P){const tc=await page.getTextContent();P.rot=textTurn(page,tc);const v=page.getViewport({scale:1,rotation:(page.rotate+P.rot)%360});const runs=[];let last=null;
 for(const it of tc.items){if(!it.str){last=null;continue}
  const m=it.transform,h=Math.hypot(m[2],m[3])||it.height||8,sc=Math.hypot(m[0],m[1])||h,ux=m[0]/sc,uy=m[1]/sc;
  const a=v.convertToViewportPoint(m[4],m[5]),b=v.convertToViewportPoint(m[4]+ux*it.width-uy*h,m[5]+uy*it.width+ux*h);
  const o={s:it.str,x:Math.min(a[0],b[0]),X:Math.max(a[0],b[0]),y:Math.min(a[1],b[1]),Y:Math.max(a[1],b[1]),h};
  if(last&&Math.abs(last.Y-o.Y)<h*.3&&o.x-last.X<h*.12&&o.x-last.X>-h*.5){last.s+=o.s;last.X=Math.max(last.X,o.X);last.y=Math.min(last.y,o.y)}else runs.push(last=o);
  if(it.hasEOL)last=null}
 P.lines=segs(runs.map(r=>({s:r.s,x:r.x/v.width,y:r.y/v.height,w:(r.X-r.x)/v.width,h:(r.Y-r.y)/v.height})),v.height/v.width);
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
 const lines=segs((data.words||[]).filter(q=>q.confidence>25).map(q=>({s:q.text,x:q.bbox.x0/c.width,y:q.bbox.y0/c.height,w:(q.bbox.x1-q.bbox.x0)/c.width,h:(q.bbox.y1-q.bbox.y0)/c.height})),c.height/c.width);
 if(lg>=4&&tall>lg*.5)return{words,lines:[],good:0,all,ok:false};// el OCR lo ha leído en vertical: la página está de lado
 return{words,lines,good,all,ok:good>=12&&good/all>=.5}}
const turn=P=>(P.rot+(P.turn||0))%360;
async function thumb(P,page){const r=turn(P),c=await render(page,420,r),b=await new Promise(k=>c.toBlob(k,'image/jpeg',.8));if(r!==turn(P))return;if(P.thumb)URL.revokeObjectURL(P.thumb);P.thumb=URL.createObjectURL(b)}
async function rotate(i,d){const P=pages[i];P.turn=((P.turn||0)+d+360)%360;await thumb(P,await getPg(P));draw();if($('dlg').open&&cur===i)open(i)}
// ¿Parece una foto? Poco fondo de papel, color y muchos tonos distintos. Solo sirve para proponerlo: siempre se confirma
function photo(c){const n=64,k=document.createElement('canvas');k.width=k.height=n;const x=k.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0,n,n);const d=x.getImageData(0,0,n,n).data,b=new Set();let paper=0,col=0;
 for(let i=0;i<d.length;i+=4){const M=Math.max(d[i],d[i+1],d[i+2]),m=Math.min(d[i],d[i+1],d[i+2]),s=M?(M-m)/M:0;if(m>150&&s<.2)paper++;if(s>.15&&M>40)col++;b.add((d[i]>>4)<<8|(d[i+1]>>4)<<4|d[i+2]>>4)}return paper<n*n*.75&&col>n*n*.18&&b.size>=45}
async function readPage(P,worker){
 const page=await getPg(P);
 try{
  P.words=await textWords(page,P);const letters=P.words.reduce((a,w)=>a+w.t.length,0),img=await imageArea(page);
  P.how='txt';P.state='ok';
  if((letters<60&&!(letters>=15&&img<.02))||img>.3){
   const w=await worker();const r0=P.rot;let c=await render(page,2340,r0);if(letters<60)P.foto=photo(c);
   if(letters<60&&ink(c)<.003){P.state=letters?'few':'blank'}
   else{c=clean(c);let r=await ocr(w,c);
    if(!r.ok&&letters<60){let best={good:r.good,rot:r0};for(const e of [90,270,180]){const a=(r0+e)%360,q=await ocr(w,clean(await render(page,1500,a)));if(q.good>best.good*1.5+3)best={good:q.good,rot:a};if(q.ok&&q.good>25)break}
     if(best.rot!==r0){const c2=clean(await render(page,2340,best.rot)),q=await ocr(w,c2);if(q.good>r.good){r=q;c=c2;P.rot=best.rot}}}
    P.how='ocr';P.q=r.all?r.good/r.all:0;
    if(r.all>4&&people().some(a=>a.length)&&!find({words:r.words}).any){const q=await ocr(w,c,'11');r.words.push(...q.words);r.lines.push(...q.lines)}
    if(P.rot!==r0){P.words=[];P.lines=[]}P.words=[...P.words,...r.words];P.lines=[...(P.lines||[]),...r.lines];
    if(letters<60)P.state=r.ok?'ok':r.all<8?'few':'bad'}}
  await thumb(P,page);
 }catch(e){console.warn(P.no,e);P.state='fail';P.words=P.words||[]}
 P.done=true;page.cleanup()}

