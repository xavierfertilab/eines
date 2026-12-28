"""Genera ../apps/separar-documentos.html a partir dels fitxers d'aquesta carpeta: python3 build.py
Les peces que no canvien (pdf.js, Tesseract, pdf-lib, fonts, logo i estils base) surten d'una versió ja publicada (BASE).
Després, a l'arrel: python3 tools/build.py. Abans d'una versió nova: copia l'actual a ../versions/separar-documentos/<versió>.html"""
import os,re,sys
here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,os.path.join(here,'../../tools'));import vercheck
BASE=os.path.join(here,'../versions/separar-documentos/0.6.html')
rd=lambda f:open(os.path.join(here,f),encoding='utf8').read()
h=open(BASE,encoding='utf8').read()
logo=re.search(r'<img class="logo"[^>]*src="([^"]+)"',h).group(1)
# estils: base compartida + extra.css
i=h.index('<style>\n:root');j=h.index('</style>',i);css=h[i:j];k=css.index('/* azul = paciente, verde = pareja')
head=h[:i]+css[:k]+rd('extra.css')+'</style>\n</head>\n'
# peces incrustades: del comentari de llicències fins a pdf-lib
a=h.index('<!-- Incluye: pdf.js');b=h.index('<script>',h.index('<script>',h.index('<script>',a)+1)+1)
js=rd('text.js')+rd('core.js')+rd('ui.js').replace('/*PER*/',rd('per.js')).replace('/*TIPOS*/',rd('tipos.js'))
out=head+rd('body.html').replace('/*LOGO*/',logo)+h[a:b]+'<script>'+rd('../separar-examenes/match.js')+rd('names.js')+rd('detect.js')+'</script>\n<script>'+js+'</script>\n</body></html>\n'
out=vercheck.inject(out,'separar-documentos')
dst=sys.argv[1] if len(sys.argv)>1 else os.path.join(here,'../apps/separar-documentos.html')
open(dst,'w',encoding='utf8').write(out);print(round(len(out)/1e6,2),'MB')
