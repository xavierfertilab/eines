"""«¿Es la última versión?»: el número de versió del peu és un botó que ho consulta.
Només es connecta quan s'hi clica, i només a versiones.json. No envia cap dada."""
import re
BASE = "https://xavierfertilab.github.io/eines/"
URL = BASE + "versiones.json"
VER = re.compile(r'(<div(?: class="ver")?>)((?:Central )?v(\d+\.\d+)(?: beta)? · \d{2}/\d{2}/\d{4})')

SNIP = r'''<style>#__vb{font:inherit;color:inherit;background:none;border:0;padding:6px 2px;cursor:pointer;text-decoration:underline dotted;text-underline-offset:4px}#__vb:focus-visible{outline:3px solid #1f6fc0;outline-offset:2px;border-radius:4px}#__vm:not(:empty){font-weight:600;margin-left:6px}#__vm a{color:#1f6fc0}#__vm.ok{color:#075c47}#__vm.new{color:#7a3a05}#__vm.off{color:#7a3a05}</style>
<script>(()=>{const ID="__ID__",V="__V__",b=document.getElementById("__vb"),m=document.getElementById("__vm");if(!b)return;
const T={es:["Comprobar si es la última versión","Comprobando…","✓ Última versión","Hay una nueva: v","Abrir","Sin conexión: no se ha podido comprobar","En pruebas: todavía no está en la web"],ca:["Comprova si és l’última versió","Comprovant…","✓ Última versió","N’hi ha una de nova: v","Obre-la","Sense connexió: no s’ha pogut comprovar","En proves: encara no és a la web"],en:["Check whether this is the latest version","Checking…","✓ Latest version","New version available: v","Open","No connection: could not check","In testing: not on the website yet"],fr:["Vérifier si c’est la dernière version","Vérification…","✓ Dernière version","Nouvelle version : v","Ouvrir","Pas de connexion : vérification impossible","En test : pas encore sur le site"],it:["Controlla se è l’ultima versione","Controllo…","✓ Ultima versione","Nuova versione: v","Apri","Nessuna connessione: controllo non riuscito","In prova: non ancora sul sito"]};
let s=null;const n=v=>v.split(".").map(Number),mas=(a,c)=>{a=n(a);c=n(c);return a[0]-c[0]||a[1]-c[1]};
const pinta=()=>{const t=T[document.documentElement.lang]||T.es;b.title=t[0];b.setAttribute("aria-label",b.textContent.replace(" ↻","")+". "+t[0]);m.className="";m.textContent="";if(!s)return;if(s.k==="wait")m.textContent=t[1];else if(s.k==="off"){m.className="off";m.textContent=t[5]}else if(s.k==="none")m.textContent=t[6];else if(s.k==="ok"){m.className="ok";m.textContent=t[2]}else{m.className="new";m.textContent=t[3]+s.v+" · ";const a=document.createElement("a");a.href=s.u;a.textContent=t[4];a.target="_blank";a.rel="noopener";m.append(a)}};
b.onclick=async()=>{if(s&&s.k==="wait")return;s={k:"wait"};pinta();const c=new AbortController(),z=setTimeout(()=>c.abort(),9000);try{const r=await fetch("__URL__",{cache:"no-store",credentials:"omit",referrerPolicy:"no-referrer",signal:c.signal});if(!r.ok)throw 0;const d=(await r.json())[ID];
const ok=d&&/^\d+\.\d+$/.test(d.v)&&String(d.url).startsWith("__BASE__");s=!d?{k:"none"}:!ok?{k:"off"}:mas(d.v,V)>0?{k:"new",v:d.v,u:d.url}:{k:"ok"}}catch(e){s={k:"off"}}clearTimeout(z);pinta()};
new MutationObserver(pinta).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});pinta()})()</script>'''

def inject(h, id):
    if 'id="__vb"' in h:
        return h
    i = h.index("<footer"); m = VER.search(h, i)
    assert m, "no trobo la versió al peu de " + id
    h = h[:m.start()] + m.group(1) + f'<button type="button" id="__vb">{m.group(2)} ↻</button><span id="__vm" role="status"></span>' + h[m.end():]
    h = h.replace("connect-src 'none'", "connect-src " + URL, 1)
    j = h.rindex("</body>")
    return h[:j] + SNIP.replace("__ID__", id).replace("__V__", m.group(3)).replace("__URL__", URL).replace("__BASE__", BASE) + h[j:]
