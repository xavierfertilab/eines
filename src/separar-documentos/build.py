"""Genera ../apps/separar-documentos.html (cal node_modules a ../separar-examenes, com diu el seu build.py). Aprofita la lectura de PDF, l'OCR i la cerca de noms de l'eina «¿De quién es cada página?»."""
import re,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','separar-examenes'))
def one(s,k,v):
    assert s.count(k)==1,(s.count(k),k[:80]);return s.replace(k,v)
m=open('main.js',encoding='utf8').read();core=m[m.index('/* ---- piezas incrustadas ---- */'):m.index('/* ---- clasificación ---- */')]
# renglones con posición, además de las palabras
core=one(core," return runs.flatMap(r=>Match.split("," P.lines=segs(runs.map(r=>({s:r.s,x:r.x/v.width,y:r.y/v.height,w:(r.X-r.x)/v.width,h:(r.Y-r.y)/v.height})),v.height/v.width);\n return runs.flatMap(r=>Match.split(")
core=one(core,"async function textWords(","""// Une los trozos vecinos de un mismo renglón; un hueco grande separa columnas
function segs(a,ar){const rows=[],o=[],c=r=>r.y+r.h/2;for(const r of a.filter(r=>r.s.trim()).sort((a,b)=>c(a)-c(b))){const q=rows.find(w=>Math.abs(w.c-c(r))<Math.min(w.h,r.h)*.6);if(q){q.l.push(r);q.c=(q.c*(q.l.length-1)+c(r))/q.l.length;q.h=Math.max(q.h,r.h)}else rows.push({c:c(r),h:r.h,l:[r]})}
 for(const w of rows){let z=null;for(const r of w.l.sort((a,b)=>a.x-b.x)){if(z&&r.x-z.x-z.w<w.h*ar*1.6){z.s+=' '+r.s;const X=Math.max(z.x+z.w,r.x+r.w);z.w=X-z.x;z.h=Math.max(z.h,r.h);z.y=Math.min(z.y,r.y)}else o.push(z={...r})}}return o}
async function textWords(""")
core=one(core," if(lg>=4&&tall>lg*.5)"," const lines=segs((data.words||[]).filter(q=>q.confidence>25).map(q=>({s:q.text,x:q.bbox.x0/c.width,y:q.bbox.y0/c.height,w:(q.bbox.x1-q.bbox.x0)/c.width,h:(q.bbox.y1-q.bbox.y0)/c.height})),c.height/c.width);\n if(lg>=4&&tall>lg*.5)")
core=one(core,"return{words,good:0,","return{words,lines:[],good:0,");core=one(core,"return{words,good,all,","return{words,lines,good,all,")
core=one(core,"r.words.push(...q.words.map(x=>({...x,y:x.y})));P.brk=r.words.length-q.words.length}","r.words.push(...q.words);r.lines.push(...q.lines)}")
core=one(core,"if(P.rot!==r0)P.words=[];const n0=P.words.length;P.words=[...P.words,...r.words];","if(P.rot!==r0){P.words=[];P.lines=[]}P.words=[...P.words,...r.words];P.lines=[...(P.lines||[]),...r.lines];")
core=one(core,"P.how='ocr';","P.how='ocr';P.q=r.all?r.good/r.all:0;")
assert core.count('pdf.getPage(P.no)')==2;core=core.replace('pdf.getPage(P.no)','getPg(P)')
core=one(core,'m.GlobalWorkerOptions.workerPort=new Worker(url([b]));','PW=m.PDFWorker.fromPort({port:new Worker(url([b]))});')
core=one(core,'if(r.all>4&&!find({words:r.words}).any)','if(r.all>4&&people().some(a=>a.length)&&!find({words:r.words}).any)')
core=one(core,'if(letters<60||img>.3){','if((letters<60&&!(letters>=15&&img<.02))||img>.3){')
open('../separar-documentos/main.gen.js','w',encoding='utf8').write(open('../separar-documentos/text.js',encoding='utf8').read()+core+open('../separar-documentos/ui.js',encoding='utf8').read())
a=open('app.html',encoding='utf8').read();css=a[a.index('<style>\n:root'):a.index('</style>',a.index('<style>\n:root'))]
css+=open('../separar-documentos/extra.css',encoding='utf8').read()+'</style>\n</head>\n'
head=a[:a.index('<title>')]+'<title>Clasificador de documentos</title>\n<style>/*FONTS*/</style>\n'
tail='<!--PAYLOADS-->\n<script>/*TESS*/</script>\n<script>/*PDFLIB*/</script>\n<script>/*MATCH*/</script>\n<script>/*MAIN*/</script>\n</body></html>\n'
open('../separar-documentos/app.gen.html','w',encoding='utf8').write(head+css+open('../separar-documentos/body.html',encoding='utf8').read()+tail)
b=open('build.py',encoding='utf8').read()
b=one(b,"open('app.html'","open('../separar-documentos/app.gen.html'");b=one(b,"open('match.js').read()","open('match.js').read()+open('../separar-documentos/names.js').read()+open('../separar-documentos/detect.js').read()");b=one(b,"open('main.js')","open('../separar-documentos/main.gen.js')");b=b.replace('../apps/separar-examenes.html','../apps/separar-documentos.html')
exec(compile(b,'build','exec'))
