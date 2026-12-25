#!/usr/bin/env python3
"""Construeix «Herramientas Fertilab.html»: la central que agrupa les apps HTML de Xavier (XCA).

Ús:  python3 build_hub.py <carpeta_apps> <sortida.html> <versio_central>
La carpeta conté un fitxer per app, amb el nom <id>.html (vegeu APPS), baixat de l'artifact de cada app.
Les fonts i el logo es reutilitzen de la primera app que els porti.
"""
import base64, re, sys, datetime, os, json
import vercheck

APPS = [
 {"id": "gestacion", "slug": "cf5213e8-fd07-43be-9f49-4b7f2e4b801a", "lkey": "gestCalc.lang", "icon": "cal",
  "name": {"es": "Calculadora de gestación", "ca": "Calculadora de gestació", "en": "Pregnancy calculator", "fr": "Calculateur de grossesse", "it": "Calcolatore della gravidanza"},
  "desc": {"es": "Semanas de embarazo, fecha probable de parto y fechas de los controles a partir de la FUR, la punción o la transferencia.",
           "ca": "Setmanes d’embaràs, data probable de part i dates dels controls a partir de la DUR, la punció o la transferència.",
           "en": "Weeks of pregnancy, due date and check-up dates from the LMP, egg retrieval or embryo transfer.",
           "fr": "Terme, date prévue d’accouchement et dates des examens à partir de la DDR, de la ponction ou du transfert.",
           "it": "Settimane di gravidanza, data presunta del parto e date dei controlli dall’UM, dal pick-up o dal transfer."}},
 {"id": "medicacion", "slug": "478699c0-381e-499e-9973-74a8cad1345c", "lkey": "medTiming.lang", "icon": "clock",
  "name": {"es": "¿A qué hora tomar la medicación?", "ca": "A quina hora prendre la medicació?", "en": "What time to take the medication?", "fr": "À quelle heure prendre les médicaments ?", "it": "A che ora prendere i farmaci?"},
  "desc": {"es": "Cuenta hacia atrás desde el procedimiento y da el día y la hora de cada toma.",
           "ca": "Compta enrere des del procediment i dona el dia i l’hora de cada presa.",
           "en": "Counts back from the procedure to give the day and time of each dose.",
           "fr": "Compte à rebours depuis l’intervention : jour et heure de chaque prise.",
           "it": "Conta all’indietro dalla procedura e indica giorno e ora di ogni assunzione."}},
]

ICONS = {
 "folder": '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 13a3 3 0 0 1 3-3h9l4 5h17a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M15 24h18M15 31h11" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
 "split": '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 9h13v30H9zM26 9h13v30H26z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M13 17h5M13 23h5M30 17h5M30 23h5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
 "cal": '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="10" width="34" height="31" rx="6" fill="none" stroke="currentColor" stroke-width="3"/><path d="M7 19h34M16 6v8M32 6v8" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M24 36s-7-4.2-7-8.6a3.6 3.6 0 0 1 7-1.3 3.6 3.6 0 0 1 7 1.3C31 31.8 24 36 24 36z" fill="currentColor"/></svg>',
 "clock": '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="25" r="16" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24 15v10l7 5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M18 5h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
}

T = {
 "es": {"title": "Herramientas", "intro": "Elige una herramienta. Todas van dentro de este archivo y funcionan sin conexión.", "open": "Abrir", "back": "Herramientas", "dev": "Desarrollado por", "close": "Cerrar", "n": "herramientas"},
 "ca": {"title": "Eines", "intro": "Tria una eina. Totes van dins d’aquest fitxer i funcionen sense connexió.", "open": "Obrir", "back": "Eines", "dev": "Desenvolupat per", "close": "Tancar", "n": "eines"},
 "en": {"title": "Tools", "intro": "Choose a tool. They are all inside this file and work offline.", "open": "Open", "back": "Tools", "dev": "Developed by", "close": "Close", "n": "tools"},
 "fr": {"title": "Outils", "intro": "Choisissez un outil. Ils sont tous dans ce fichier et fonctionnent hors ligne.", "open": "Ouvrir", "back": "Outils", "dev": "Développé par", "close": "Fermer", "n": "outils"},
 "it": {"title": "Strumenti", "intro": "Scegli uno strumento. Sono tutti in questo file e funzionano offline.", "open": "Apri", "back": "Strumenti", "dev": "Sviluppato da", "close": "Chiudi", "n": "strumenti"},
}

SHELL = r'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>Herramientas Fertilab</title>
<meta name="claude:search" content="Página central que agrupa en un solo archivo HTML varias herramientas clínicas: una calculadora de gestación y un calculador de la hora de toma de medicación antes de un procedimiento. Se elige una tarjeta para abrir la herramienta y un botón vuelve al menú; funciona sin conexión y en cinco idiomas. Aspecto clínico en blancos y azules con tarjetas redondeadas; también llamado lanzador o menú de aplicaciones.">
__FONTS__
<style>
/* VOICE: calm, clinical — the front door to the clinic's own small tools.
   IDEA: a tray of tool cards, like the labelled drawers of a consulting room.
   PICTURE: large cards with an icon, name, one-line purpose and version.
   COLOUR and TYPE: white, royal and sky blue, pale blue cards; Lora title, Poppins text.
   LAYOUT: logo and title, card grid, language switch and signature below. */
:root{color-scheme:light;--bg:#fff;--ink:#1d2b44;--mute:#5b6b85;--line:#d3e2f3;--field:#eaf2fb;--deep:#2558a7;--sky:#5fb4e3;--acc:#1f6fc0}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Poppins,system-ui,sans-serif;overflow-x:clip}
button{font:inherit;color:inherit;cursor:pointer}
:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
header{border-bottom:1px solid var(--line);padding:22px max(5vw,16px)}
.ttl{display:flex;align-items:center;flex-wrap:wrap;gap:6px 18px}
.ttl img{height:38px;width:auto;padding-right:18px;border-right:1px solid var(--line);flex:none}
h1{margin:0;font-family:Lora,Georgia,serif;font-weight:700;font-size:clamp(28px,4vw,40px);line-height:1.1;background:linear-gradient(90deg,var(--deep),var(--sky));-webkit-background-clip:text;background-clip:text;color:transparent}
header p{margin:8px 0 0;color:var(--mute);max-width:62ch}
main{max-width:1240px;margin:0 auto;padding:clamp(20px,3vw,40px) max(5vw,16px)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:clamp(14px,2vw,24px)}
.app{display:grid;grid-template-columns:64px minmax(0,1fr);gap:4px 18px;text-align:left;background:var(--field);border:1px solid transparent;border-radius:24px;padding:22px;transition:border-color .2s,transform .2s,box-shadow .2s}
.app:hover{border-color:var(--sky);transform:translateY(-2px);box-shadow:0 10px 24px rgba(37,88,167,.12)}
.ic{grid-row:span 3;width:64px;height:64px;border-radius:18px;background:var(--bg);color:var(--deep);display:grid;place-items:center}
.ic svg{width:38px;height:38px}
.app b{font-size:19px;font-weight:600;line-height:1.25;color:var(--ink)}
.app span{font-size:15px;color:var(--mute)}
.app .ft{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px}
.app .v{font-size:13px;color:var(--mute);white-space:nowrap}
.app .go{font-size:14px;font-weight:500;color:#fff;background:var(--deep);border-radius:999px;padding:6px 16px;white-space:nowrap}
footer{max-width:1240px;margin:0 auto;padding:6px max(5vw,16px) 22px;text-align:center}
.langs{display:inline-flex;border:1px solid var(--sky);border-radius:999px;overflow:hidden}
.langs button{min-height:40px;min-width:58px;border:0;border-right:1px solid var(--line);background:var(--bg);font-weight:500;font-size:14px;color:var(--acc)}
.langs button:last-child{border-right:0}.langs button[aria-pressed=true]{background:var(--deep);color:#fff}
.ver{margin-top:8px;font-size:13px;color:var(--mute)}
.sig{border:0;background:none;padding:6px 4px;font-weight:600;color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.ov{position:fixed;inset:0;background:rgba(8,14,28,.55);display:grid;place-items:center;padding:20px;z-index:10}.ov[hidden]{display:none}
.about{background:var(--bg);border-radius:24px;padding:26px 24px 22px;width:min(360px,100%);text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.3)}
.about p{margin:0}.ab-k{font-size:14px;color:var(--mute)}
.ab-m{display:inline-block;font-size:19px;color:var(--deep);font-weight:600;word-break:break-all;padding:6px 0;margin-top:4px}
.ab-v{font-size:13px;color:var(--mute);margin:8px 0 18px!important}
.nojs{margin:14px 0 0;padding:12px 16px;border-radius:14px;background:#fff4e5;color:#7a4300;font-size:15px;max-width:none}
.b{min-height:44px;padding:8px 20px;border-radius:999px;border:1px solid var(--deep);background:var(--deep);color:#fff;font-weight:500}
@media(max-width:600px){header{padding:12px 14px}.ttl img{height:24px;padding-right:0;border-right:0}h1{font-size:26px}header p{font-size:14px}
 main{padding:14px 12px}.app{padding:16px;grid-template-columns:52px minmax(0,1fr);gap:2px 14px;border-radius:18px}.ic{width:52px;height:52px;border-radius:14px}.ic svg{width:30px;height:30px}.app b{font-size:17px}.app span{font-size:14px}
 footer{padding:0 12px 14px}}
</style>
</head>
<body>
<header>
  <div class="ttl">__LOGO__<h1 id="t-title">__TTL__</h1></div>
  <p id="t-intro">__INTRO__</p>
  <p class="nojs" id="nojs">Esta vista previa no puede abrir las herramientas. Abre el archivo en un navegador (Chrome, Safari, Edge) o usa el enlace web. · Aquesta vista prèvia no pot obrir les eines: obre el fitxer amb un navegador o fes servir l’enllaç web.</p>
</header>
<main><p class="nojs" id="err" hidden></p><div class="grid" id="grid">__CARDS__</div></main>
<footer>
  <div class="langs" role="group" aria-label="Idioma / Language" id="langs">
    <button type="button" data-l="es">ESP</button><button type="button" data-l="ca">CAT</button><button type="button" data-l="en">ENG</button><button type="button" data-l="fr">FR</button><button type="button" data-l="it">ITA</button>
  </div>
  <div class="ver">__HUBVER__ · <button type="button" class="sig" id="sig" aria-haspopup="dialog">XCA</button></div>
</footer>
<div class="ov" id="ov" hidden><div class="about" role="dialog" aria-modal="true" aria-labelledby="ab-t">
  <p class="ab-k" id="ab-t"></p>
  <a class="ab-m" href="mailto:xavier.costa@fertilab.org">xavier.costa@fertilab.org</a>
  <p class="ab-v">__HUBVER__</p>
  <button type="button" class="b" id="abx"></button>
</div></div>
<script>
{
const APPS=__APPS__,T=__T__,ICONS=__ICONS__,HKEY='hubFertilab.lang';
const $=id=>document.getElementById(id);
{const n=$('nojs');if(n)n.remove()}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang='es';try{const s=localStorage.getItem(HKEY);if(T[s])lang=s}catch(e){}
function launch(id){
  const a=APPS.find(x=>x.id===id);if(!a)return;
  try{
  try{localStorage.setItem(a.lkey,lang);localStorage.setItem(HKEY,lang)}catch(e){}
  const el=$('app-'+id);if(!el)throw new Error('payload '+id+' missing');
  const bin=atob(el.textContent.trim()),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  let h=new TextDecoder().decode(u);
  const f=$('hubfonts');if(f)h=h.replace('<!--HUBFONTS-->',f.outerHTML);
  const back='<style>body{padding-bottom:64px}#__hub{position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;align-items:center;gap:6px;padding:9px 16px;border-radius:999px;background:#2558a7;color:#fff;font:500 14px Poppins,system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)}#__hub:focus-visible{outline:3px solid #5fb4e3;outline-offset:2px}</style>'
    +'<a id="__hub" href="#">← '+esc(T[lang].back)+'</a>'
    +'<script>document.getElementById("__hub").addEventListener("click",function(e){e.preventDefault();try{history.replaceState(null,"",location.pathname+location.search)}catch(_){location.hash=""}location.reload()})<\/script>';
  h=h.replace(/<\/body>/i,back+'</body>');
  try{history.replaceState(null,'','#'+id)}catch(e){}
  try{document.open();document.write(h);document.close()}
  catch(e1){location.href=URL.createObjectURL(new Blob([h],{type:'text/html'}))}
  }catch(err){const b=$('err');b.textContent='Error: '+(err&&err.message||err);b.hidden=false}
}
function render(){
  const x=T[lang];document.documentElement.lang=lang;
  $('t-title').textContent=x.title;$('t-intro').textContent=x.intro;$('ab-t').textContent=x.dev;$('abx').textContent=x.close;
  $('grid').innerHTML=APPS.map(a=>`<button type="button" class="app" data-id="${a.id}"><div class="ic">${ICONS[a.icon]}</div><b>${esc(a.name[lang])}</b><span>${esc(a.desc[lang])}</span><div class="ft"><span class="v">${esc(a.ver)}</span><span class="go">${esc(x.open)} →</span></div></button>`).join('');
  document.querySelectorAll('#langs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));
}
$('grid').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b)launch(b.dataset.id)});
$('langs').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;lang=b.dataset.l;try{localStorage.setItem(HKEY,lang)}catch(_){}render()});
const ov=$('ov'),closeAb=()=>{ov.hidden=true;$('sig').focus()};
$('sig').addEventListener('click',()=>{ov.hidden=false;$('abx').focus()});$('abx').addEventListener('click',closeAb);
ov.addEventListener('click',e=>{if(e.target===ov)closeAb()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden)closeAb()});
render();
const start=location.hash.slice(1);
if(APPS.some(a=>a.id===start)){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>launch(start));else launch(start)}
}
</script>
__PAYLOADS__
</body>
</html>
'''

def main(src, out, hubver):
    fonts = logo = None
    apps = []
    payloads = []
    for a in APPS:
        h = open(os.path.join(src, a["id"] + ".html"), encoding="utf-8").read()
        if fonts is None:
            m = re.search(r"<style>\s*/\* Fuentes incrustadas.*?</style>", h, re.S)
            fonts = m.group(0) if m else None
        if logo is None:
            m = re.search(r'<img src="data:image/[^"]+" alt="Fertilab[^"]*"[^>]*>', h)
            logo = m.group(0) if m else ""
        v = re.search(r"v\d+\.\d+ · \d{2}/\d{2}/\d{4}", h)
        apps.append({k: a[k] for k in ("id", "lkey", "icon", "name", "desc")} | {"ver": v.group(0) if v else ""})
        h = vercheck.inject(h, a["id"])
        if fonts and fonts in h:
            h = h.replace(fonts, '<!--HUBFONTS-->')
        payloads.append(f'<script type="application/octet-stream" id="app-{a["id"]}">{base64.b64encode(h.encode("utf-8")).decode()}</script>')
    import html as H
    x = T["es"]
    cards = "".join(f'<button type="button" class="app" data-id="{a["id"]}"><div class="ic">{ICONS[a["icon"]]}</div><b>{H.escape(a["name"]["es"])}</b><span>{H.escape(a["desc"]["es"])}</span><div class="ft"><span class="v">{H.escape(a["ver"])}</span><span class="go">{x["open"]} →</span></div></button>' for a in apps)
    hv = f"Central v{hubver} · {datetime.date.today().strftime('%d/%m/%Y')}"
    s = (SHELL.replace("__FONTS__", (fonts or "").replace("<style>", '<style id="hubfonts">', 1)).replace("__TTL__", x["title"]).replace("__INTRO__", x["intro"]).replace("__CARDS__", cards).replace("__LOGO__", logo).replace("__HUBVER__", hv)
         .replace("__PAYLOADS__", "\n".join(payloads))
         .replace("__APPS__", json.dumps(apps, ensure_ascii=False))
         .replace("__T__", json.dumps(T, ensure_ascii=False))
         .replace("__ICONS__", json.dumps(ICONS)))
    s = vercheck.inject(s, "sin-conexion")
    open(out, "w", encoding="utf-8").write(s)
    print(out, len(s.encode()) // 1024, "KB", [(x["id"], x["ver"]) for x in apps])

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "1.0")
