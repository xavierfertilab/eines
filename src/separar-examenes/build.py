"""Genera ../apps/separar-examenes.html. Des d'aquesta carpeta:
  npm i pdfjs-dist@4 tesseract.js@5 tesseract.js-core@5 pdf-lib @tesseract.js-data/spa && python3 build.py
Després, a l'arrel: python3 tools/build.py"""
import re,gzip,base64,glob,sys
lang=sys.argv[1] if len(sys.argv)>1 else 'spa'
N='node_modules/'
rd=lambda p:open(p,'rb').read()
z=lambda b:base64.b64encode(gzip.compress(b,9)).decode()
ref=open('../apps/medicacion.html',encoding='utf8').read()
fonts='\n'.join(re.findall(r'@font-face\{.*?\}',ref)); logo=re.search(r'class="logo"[^>]*src="([^"]+)"',ref).group(1)
esc=lambda s:re.sub(r'//\# sourceMappingURL=\S+','',s).replace('</script','<\\/script')
w=rd(N+'pdfjs-dist/legacy/build/pdf.worker.min.mjs').decode()
w=re.sub(r'//# sourceMappingURL=\S+','',w).strip()
w,k=re.subn(r'export\s*\{[^}]*\};?\s*$','',w); assert k==1
w='(()=>{'+w.replace('import.meta.url','self.location.href')+'\n})();'
s=open('app.html',encoding='utf8').read()
tw=rd(N+'tesseract.js/dist/worker.min.js'); K=b'"string"==typeof t?t:t.data})).join("+")'; assert tw.count(K)==1
tw=tw.replace(K,K.replace(b't.data',b't.code'))
m=re.sub(r'//# sourceMappingURL=\S+','',rd(N+'pdfjs-dist/legacy/build/pdf.min.mjs').decode()).strip()
ex=re.search(r'export\s*\{([^}]*)\};?\s*$',m);m='(()=>{'+m[:ex.start()].replace('import.meta.url','document.baseURI')+';window.pdfjsLibX={'+','.join(f"{b}:{a}" for a,b in (q.split(' as ') for q in ex.group(1).split(',')))+'}})();'
pay={'z-pdf':m.encode(),'z-pdfw':w.encode(),
'z-core':rd(N+'tesseract.js-core/tesseract-core-simd-lstm.wasm.js'),'z-tw':tw,
'z-lang':gzip.decompress(rd(f'{N}@tesseract.js-data/{lang}/4.0.0_best_int/{lang}.traineddata.gz'))}
P=''.join(f'<script type="text/plain" id="{k}">{z(v)}</script>\n' for k,v in pay.items())
lic='<!-- Incluye: pdf.js (Apache-2.0), Tesseract y tesseract.js (Apache-2.0), pdf-lib (MIT), Poppins y Lora (SIL OFL). -->\n'
for k,v in {'/*FONTS*/':fonts,'/*LOGO*/':logo,'<!--PAYLOADS-->':lic+P,
'/*TESS*/':esc(rd(N+'tesseract.js/dist/tesseract.min.js').decode()),'/*PDFLIB*/':esc(rd(N+'pdf-lib/dist/pdf-lib.min.js').decode()),
'/*MATCH*/':open('match.js').read(),'/*MAIN*/':open('main.js').read().replace("'LANG'",f"'{lang}'")}.items(): s=s.replace(k,v)
pass
open('../apps/separar-examenes.html','w',encoding='utf8').write(s);print(len(s)/1e6,'MB')
