#!/usr/bin/env python3
"""Construeix la web d'eines (GitHub Pages) i la versió sense connexió a partir de:
  catalog.json      → quines apps hi ha, en quin ordre, textos i icona (el «patch panel»)
  src/apps/<id>.html → l'HTML de cada app tal com surt del seu artifact

Genera:
  index.html                 → la central (enllaça a cada app)
  apps/<id>/index.html       → cada app, amb les fonts compartides i un botó «← Menú»
  shared/fonts.css, shared/logo.webp → peces comunes
  dist/eines-fertilab.html   → tot en un sol fitxer, per a l'ordinador o Android sense connexió

Ús: python3 tools/build.py
"""
import base64, datetime, html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
import bundle  # constructor del fitxer únic (sense connexió)
import vercheck  # «¿Es la última versión?» al número de versió del peu

P = lambda *a: os.path.join(ROOT, *a)
FONT_RE = re.compile(r"<style>\s*/\* Fuentes incrustadas.*?</style>", re.S)
LOGO_RE = re.compile(r'<img src="(data:image/[^"]+)" alt="Fertilab[^"]*"[^>]*>')
VER_RE = re.compile(r"v\d+\.\d+(?: beta)? · \d{2}/\d{2}/\d{4}")

BACK = ('<a href="../../" id="__menu" style="position:fixed;left:12px;bottom:12px;z-index:9999;display:flex;align-items:center;'
        'gap:6px;padding:9px 16px;border-radius:999px;background:#2558a7;color:#fff;font:500 14px Poppins,system-ui,sans-serif;'
        'text-decoration:none;box-shadow:0 4px 14px rgba(0,0,0,.25)">← Menú</a><style>body{padding-bottom:64px}</style>')

BETA = ' <i class="beta">BETA</i>'

DEV = {"all": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
       "pc": '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/></svg>'}
# Avís dins de les eines que són només per a ordinador, quan s'obren en un mòbil
PCNOTE = ('<div id="__pc" style="display:none;background:#fdf1e3;color:#7a3a05;font:500 15px/1.45 Poppins,system-ui,sans-serif;padding:12px 16px">Esta herramienta es solo para ordenador, con Chrome o Edge. En el móvil puede fallar.</div>'
          '<style>@media(max-width:760px) and (pointer:coarse){#__pc{display:block!important}#__menu{position:static!important;width:max-content;margin:12px 16px 0}}</style>'
          '<script>{const m=document.getElementById("__pc");const T={ca:"Aquesta eina és només per a ordinador, amb Chrome o Edge. Al mòbil pot fallar.",en:"This tool is for computers only, with Chrome or Edge. It may fail on a phone.",fr:"Cet outil est réservé à l’ordinateur, avec Chrome ou Edge. Il peut échouer sur mobile.",it:"Questo strumento è solo per computer, con Chrome o Edge. Sul telefono può non funzionare."};try{const l=localStorage.getItem("xca-lang");if(T[l])m.textContent=T[l]}catch(e){}}</script>')

def versions(a, cur):
    """Versions anteriors: src/versions/<id>/<versió>.html → apps/<id>/v/<versió>/ i una llista a apps/<id>/v/"""
    d = P("src", "versions", a["id"])
    vs = sorted((f[:-5] for f in os.listdir(d) if f.endswith(".html")), key=lambda v: [int(n) for n in v.split(".")], reverse=True) if os.path.isdir(d) else []
    if not vs:
        return cur.replace("<!--VERS-->", "")
    rows = f'<li><a href="../">{html.escape(a["ver"])}</a> (actual)</li>'
    for v in vs:
        h = open(os.path.join(d, v + ".html"), encoding="utf-8").read()
        m = VER_RE.search(h); rows += f'<li><a href="{v}/">{html.escape(m.group(0) if m else "v" + v)}</a></li>'
        os.makedirs(P("apps", a["id"], "v", v), exist_ok=True)
        open(P("apps", a["id"], "v", v, "index.html"), "w", encoding="utf-8").write(
            re.sub(r"</body>", BACK.replace("../../", "../").replace("← Menú", "← Versión anterior") + "</body>", h, count=1, flags=re.I))
    if a.get("also"):  # eina que s'ha integrat en aquesta
        o = next(x for x in CAT["apps"] if x["id"] == a["also"])
        rows += f'<li><a href="../../{o["id"]}/v/">{html.escape(o["name"]["es"])}</a> (herramienta anterior)</li>'
    open(P("apps", a["id"], "v", "index.html"), "w", encoding="utf-8").write(
        '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">'
        f'<title>Versiones</title><link rel="stylesheet" href="../../../shared/fonts.css"><style>body{{font:17px/1.7 Poppins,system-ui,sans-serif;color:#1d2b44;margin:0 auto;max-width:640px;padding:32px 20px}}h1{{font-family:Lora,Georgia,serif;color:#2558a7;line-height:1.2}}a{{color:#1f6fc0}}</style></head>'
        f'<body><h1>{html.escape(a["name"]["es"])}</h1><p>Versiones disponibles. Usa una anterior solo si la actual falla.</p><ul>{rows}</ul><p><a href="../../../">← Menú</a></p></body></html>')
    return cur.replace("<!--VERS-->", ' · <a href="v/" style="color:inherit">Versiones</a>')

def main():
    global CAT
    cat = CAT = json.load(open(P("catalog.json"), encoding="utf-8"))
    # Eines integrades en una altra: l'enllaç antic hi porta i les versions es conserven
    for a in cat["apps"]:
        if a.get("moved"):
            n = next(x for x in cat["apps"] if x["id"] == a["moved"]["to"]); u = f'../{n["id"]}/{a["moved"]["query"]}'
            versions(dict(a, ver=n["name"]["es"]), "")
            open(P("apps", a["id"], "index.html"), "w", encoding="utf-8").write(
                f'<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url={u}">'
                f'<title>{html.escape(n["name"]["es"])}</title></head><body><p><a href="{u}">{html.escape(n["name"]["es"])}</a></p></body></html>')
    apps = [a for a in cat["apps"] if a.get("visible", True) and a.get("zone", "public") == "public"]
    T = cat["central"]["texts"]
    cver = cat["central"]["version"]
    today = datetime.date.today().strftime("%d/%m/%Y")
    fonts_css = logo_uri = None
    for a in apps:
        h = open(P("src", "apps", a["id"] + ".html"), encoding="utf-8").read()
        m = VER_RE.search(h); a["ver"] = m.group(0) if m else ""
        f = FONT_RE.search(h)
        if f:
            if fonts_css is None:
                fonts_css = re.sub(r"^<style>|</style>$", "", f.group(0).strip()).strip()
            h = h.replace(f.group(0), '<link rel="stylesheet" href="../../shared/fonts.css">')
        lg = LOGO_RE.search(h)
        if lg and logo_uri is None:
            logo_uri = lg.group(1)
        h = vercheck.inject(versions(a, h), a["id"])
        h = re.sub(r"</body>", BACK + "</body>", h, count=1, flags=re.I)
        if a.get("device") == "pc":
            h = h.replace("<body>", "<body>" + PCNOTE, 1)
        os.makedirs(P("apps", a["id"]), exist_ok=True)
        open(P("apps", a["id"], "index.html"), "w", encoding="utf-8").write(h)
    if fonts_css:
        open(P("shared", "fonts.css"), "w", encoding="utf-8").write(fonts_css + "\n")
    if logo_uri:
        mime, b64 = re.match(r"data:(image/[\w+]+);base64,(.*)", logo_uri, re.S).groups()
        ext = {"image/webp": "webp", "image/png": "png", "image/jpeg": "jpg"}.get(mime, "img")
        open(P("shared", "logo." + ext), "wb").write(base64.b64decode(b64))
        logo_file = "shared/logo." + ext
    else:
        logo_file = ""

    x = T["es"]
    cards = "".join(
        f'<a class="app" data-id="{a["id"]}" href="apps/{a["id"]}/?v={re.sub(r"[^0-9.]", "", a["ver"].split(" ")[0])}">'
        f'<div class="ic">{bundle.ICONS[a["icon"]]}</div><b>{html.escape(a["name"]["es"])}{BETA if a.get("beta") else ""}</b>'
        f'<span class="d">{html.escape(a["desc"]["es"])}</span><div class="dv {a["device"]}">{DEV[a["device"]]}<em>{x["dev_" + a["device"]]}</em></div><div class="ft"><span class="v">{html.escape(a["ver"])}</span>'
        f'<span class="go">{x["open"]} →</span></div></a>' for a in apps)
    js_apps = [{k: a[k] for k in ("id", "lkey", "name", "desc", "newtab", "beta", "device") if k in a} for a in apps]
    page = (WEB.replace("__CARDS__", cards).replace("__TTL__", x["title"]).replace("__INTRO__", x["intro"])
            .replace("__DL__", x["download"]).replace("__LOGO__", logo_file)
            .replace("__VER__", f"Central v{cver} · {today}")
            .replace("__APPS__", json.dumps(js_apps, ensure_ascii=False)).replace("__T__", json.dumps(T, ensure_ascii=False)))
    open(P("index.html"), "w", encoding="utf-8").write(vercheck.inject(page, "central"))
    # El que llegeixen els botons de versió
    num = lambda s: re.search(r"\d+\.\d+", s).group(0)
    vj = {a["id"]: {"v": num(a["ver"]), "url": f'{vercheck.BASE}apps/{a["id"]}/'} for a in apps}
    vj["central"] = {"v": cver, "url": vercheck.BASE}
    vj["sin-conexion"] = {"v": cver, "url": vercheck.BASE + "dist/eines-fertilab.html"}
    json.dump(vj, open(P("versiones.json"), "w", encoding="utf-8"), indent=1)

    # Versió sense connexió (un sol fitxer)
    bundle.APPS = [a for a in apps if a.get("offline", True)]  # "offline": false → massa gran per al fitxer únic
    bundle.T = {l: dict(t, intro=t["intro_offline"]) for l, t in T.items()}
    bundle.main(P("src", "apps"), P("dist", "eines-fertilab.html"), cver)
    print("central v" + cver, [(a["id"], a["ver"]) for a in apps])

WEB = r'''<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="robots" content="noindex">
<title>Herramientas Fertilab</title>
<link rel="icon" href="__LOGO__">
<link rel="apple-touch-icon" href="__LOGO__">
<link rel="stylesheet" href="shared/fonts.css">
<style>
:root{--bg:#fff;--ink:#1d2b44;--mute:#5b6b85;--line:#d3e2f3;--field:#eaf2fb;--deep:#2558a7;--sky:#5fb4e3;--acc:#1f6fc0}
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
.app{display:grid;grid-template-columns:64px minmax(0,1fr);grid-template-rows:auto 1fr auto auto;gap:4px 18px;color:inherit;text-decoration:none;background:var(--field);border:1px solid transparent;border-radius:24px;padding:22px;transition:border-color .2s,transform .2s,box-shadow .2s}
.app:hover{border-color:var(--sky);transform:translateY(-2px);box-shadow:0 10px 24px rgba(37,88,167,.12)}
.ic{grid-row:span 4;width:64px;height:64px;border-radius:18px;background:var(--bg);color:var(--deep);display:grid;place-items:center}
.ic svg{width:38px;height:38px}
.app b{font-size:19px;font-weight:600;line-height:1.25}
.app span{font-size:15px;color:var(--mute)}
.beta{display:inline-block;vertical-align:2px;font:600 11px Poppins,system-ui,sans-serif;letter-spacing:.06em;color:#fff;background:#c3272b;border-radius:6px;padding:2px 7px}
.app .dv{display:flex;align-items:center;gap:7px;margin-top:8px;font-size:14px;font-weight:500;color:var(--deep)}.app .dv.pc{color:#7a3a05}.app .dv em{font-style:normal}.app .dv svg{width:20px;height:20px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.app .ft{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:10px}
.app .v{font-size:13px;line-height:1.35}
.app .go{font-size:14px;font-weight:500;color:#fff;background:var(--deep);border-radius:999px;padding:6px 16px;white-space:nowrap}
.dl{display:inline-block;margin-top:22px;font-size:14px;color:var(--acc)}
footer{max-width:1240px;margin:0 auto;padding:6px max(5vw,16px) 22px;text-align:center}
.langs{display:inline-flex;border:1px solid var(--sky);border-radius:999px;overflow:hidden}
.langs button{min-height:40px;min-width:58px;border:0;border-right:1px solid var(--line);background:var(--bg);font-weight:500;font-size:14px;color:var(--acc)}
.langs button:last-child{border-right:0}.langs button[aria-pressed=true]{background:var(--deep);color:#fff}
.ver{margin-top:8px;font-size:13px;color:var(--mute)}
.ver a{font-weight:600;color:var(--ink)}
@media(max-width:600px){header{padding:12px 14px}.ttl img{height:24px;padding-right:0;border-right:0}h1{font-size:26px}header p{font-size:14px}
 main{padding:14px 12px}.app{padding:16px;grid-template-columns:52px minmax(0,1fr);gap:2px 14px;border-radius:18px}.ic{width:52px;height:52px;border-radius:14px}.ic svg{width:30px;height:30px}.app b{font-size:17px}.app span{font-size:14px}
 .dl{display:none}footer{padding:0 12px 14px}}
</style>
</head>
<body>
<header>
  <div class="ttl"><img src="__LOGO__" alt="Fertilab Barcelona" width="109" height="38"><h1 id="t-title">__TTL__</h1></div>
  <p id="t-intro">__INTRO__</p>
</header>
<main>
  <div class="grid" id="grid">__CARDS__</div>
  <a class="dl" id="t-dl" href="dist/eines-fertilab.html" download>__DL__</a>
</main>
<footer>
  <div class="langs" role="group" aria-label="Idioma / Language" id="langs">
    <button type="button" data-l="es">ESP</button><button type="button" data-l="ca">CAT</button><button type="button" data-l="en">ENG</button><button type="button" data-l="fr">FR</button><button type="button" data-l="it">ITA</button>
  </div>
  <div class="ver">__VER__ · <a href="mailto:xavier.costa@fertilab.org">XCA</a></div>
</footer>
<script>
{
const APPS=__APPS__,T=__T__,HKEY='hubFertilab.lang',$=id=>document.getElementById(id);
let lang='es';try{const s=localStorage.getItem(HKEY);if(T[s])lang=s}catch(e){}
function render(){
  const x=T[lang];document.documentElement.lang=lang;
  $('t-title').textContent=x.title;$('t-intro').textContent=x.intro;$('t-dl').textContent=x.download;
  APPS.forEach(a=>{const c=document.querySelector('.app[data-id="'+a.id+'"]');if(!c)return;
    const n=c.querySelector('b');n.textContent=a.name[lang];if(a.beta)n.insertAdjacentHTML('beforeend',' <i class="beta">BETA</i>');c.querySelector('.d').textContent=a.desc[lang];c.querySelector('.dv em').textContent=x['dev_'+a.device];c.querySelector('.go').textContent=x.open+' →'});
  document.querySelectorAll('#langs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lang));
  try{localStorage.setItem(HKEY,lang);APPS.forEach(a=>localStorage.setItem(a.lkey,lang))}catch(e){}
}
$('langs').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){lang=b.dataset.l;render()}});
// Dins d'un marc (portal de Google Sites), les apps amb "newtab" s'obren en una pestanya nova
if(self!==top)APPS.filter(a=>a.newtab).forEach(a=>{const c=document.querySelector('.app[data-id="'+a.id+'"]');if(c){c.target='_blank';c.rel='noopener'}});
render();
}
</script>
</body>
</html>
'''

if __name__ == "__main__":
    main()
