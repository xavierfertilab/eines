// Reconoce el tipo de documento, la fecha y las pruebas en catalán, castellano, francés, inglés e italiano. Trabaja sobre renglones {s,x,y,w,h} (0..1).
const Detect=(()=>{
const F=typeof Match!=='undefined'?Match.fold:require('../../src/match.js').fold;
const ID=['DNI','PASAPORTE'],IMG=['ECOGRAFÍA','MAMOGRAFÍA','HISTEROSALPINGOGRAFÍA','HISTEROSCOPIA','ELECTROCARDIOGRAMA'];
// tipo: [expresión, valor]
const T={
'SEMINOGRAMA':[/\b(seminogram\w*|esp[ei]rmiogram\w*|espermogram\w*|sperm[io]ogram\w*|spermogram\w*|spermiogram\w*|spermocytogram\w*|(semen|sperm|seminal fluid) analysis|(esame|analisi) del (liquido seminale|seme)|analisis (de |del )?semen|analisi (de |del )?semen)\b/,10],
'FRAGMENTACIÓN ADN':[/\b(fragmentacio\w*|fragmentation|frammentazione) (de l'|de |del |dell'|of )?(adn|dna)\b|\b(sperm )?dna fragmentation\b/,10],
'ECOGRAFÍA':[/\b(ecografi\w+|echographi\w+|ultrasound( scan)?|ultrasonograph\w+|recuento de foliculos|recompte de fol·?licles|comptage des follicules)\b/,10],
'HISTEROSALPINGOGRAFÍA':[/\b(histerosalpingo\w+|hysterosalpingo\w+|isterosalpingo\w+)\b/,11],
'HISTEROSCOPIA':[/\b(histeroscopi\w+|hysteroscop\w+|isteroscopi\w+)\b/,10],
'CITOLOGÍA':[/\b(citologi\w+|cytologi\w+|cytology|papanicola\w*|frottis( cervic\w+)?|pap[ -]?(test|smear)|cervical smear)\b/,10],
'CARIOTIPO':[/\b(cariotip\w*|car[iy]otype\w*|karyotyp\w*|analyse chromosomique|estudio cromosomico|chromosome analysis)\b/,10],
'MAMOGRAFÍA':[/\b(mamografi\w+|mammograph\w+|mammografi\w+|mammogram)\b/,11],
'ELECTROCARDIOGRAMA':[/\b(electrocardiogram\w*|elettrocardiogramm\w*|e[ck]g)\b/,10],
'CONSENTIMIENTO':[/\b(consentim\w+ informa\w+|consentiment informat|consentement (eclaire|libre)|consenso informato|informed consent|consent form)\b/,11],
// Pauta de estimulación o de medicación. «Protocolo: 1234» y «protocollo n.» son números de referencia, no cuentan
'PROTOCOLO':[/\b(proto[ck]ol\w* (de |d'|di |of |per |para |pour |for |zur |da )?(la |el |l'|les |las )?(estimul\w*|stimol\w*|stimul\w*|tra[ct]tam\w*|trait\w*|tratam\w*|treatment|medica\w*|preparaci?\w*|transfer\w*|crio\w*|cryo\w*|fiv\w*|ivf|d?ivf|icsi|fet|tec|ovodon\w*|ovorecep\w*|egg donation|antagonist\w*|agonist\w*|largo|llarg|corto|curt|lungo|long|court|short|ivf)|(stimulation|treatment|medication|ivf|divf|icsi|fet|transfer|antagonist|agonist|long|short) protocol|(stimulations|behandlungs)(protokoll|plan)|(treatment|medication|stimulation) (plan|schedule|calendar)|day plan of using medic\w*|(plan|pla|pauta|calendario|calendari|calendrier|piano) (de |di |del |du )?(la )?(tratamiento|tractament|traitement|trattamento|tratamento|estimulaci\w*|stimulation|stimolazione|medicaci\w*)|piano terapeutico)\b(?!\s*(:|n[ºo°.]|num))|^\W*proto[ck]ol\w*\W*$/,11],
// Resultado de un tratamiento anterior. Los títulos generales («Report», «Resultados») van en RES
'RESULTADOS':[/\b((treatment|cycle|ivf|divf|icsi|embryology|embryo|laboratory cycle) (report|results?|summary|outcome)|(informe|resultad\w*|resultats?|rapport|compte[- ]rendu|bilan|resum\w*|relazione|risultat[oi]|referto|relatorio) (de |del |d'|di |du |des |della |sul |do )?(la |el |l'|les )?(tratamiento|tractament|traitement|trattamento|tratamento|ciclos?|cicle|cycle|fiv\w*|ivf|icsi|tentative|embriolog\w*|embryolog\w*)|behandlungs(bericht|ergebnis\w*))\b/,12],
'RECETA':[/\b(receta medica|recepta medica|ordonnance|ricetta medica|prescription)\b/,9],
'INFORME MÉDICO':[/\b(informe (medic\w*|clinic\w*|d'alta|de alta|de consulta|quirurgic\w*)|rapport medical|compte[- ]rendu (medical|de consultation|operatoire|d'hospitalisation|d'intervention)|relazione (medica|clinica)|lettera di dimissione|(medical|clinical) (report|summary|letter)|discharge summary|operative report|certifica(do|t|to) medic\w*|medical certificate)\b/,10],
'ANALÍTICA':[/\b(analitic\w*|analisis (clinic\w*|de sang\w*)|analisis? (cliniques?|de sang)|analyses? (de |d')?(biologi\w*|sang\w*|medical\w*|laborato\w*)|biologie medicale|resultats? d'analyses?|esami? (di laboratorio|del sangue|ematochimic\w*)|referto (di laboratorio|analisi)|blood (tests?|results|work)|(laboratory|lab) (reports?|results|tests?)|laborator\w+ (de analisis|d'analisis|analisi|de biologi\w*)|analisi (di laboratorio|del sangue|cliniche|chimico\w*))\b/,6]};
const IDK=[/\b(nacionalidad|nacionalitat|nationality|nationalite|cittadinanza|staatsangehorigkeit)\b/,/\bid(esp|fra)|\bc<?ita|\bp<[a-z]{3}/,/\b(num\.? ?(de )?sopor\w*|soport|num\.? sopor\w*|idesp\w*)\b/,/\b(valido hasta|validez|valid until|date of expiry|expiry|date d'expir\w*|valable jusqu\w*|scadenza|fecha de caducidad)\b/,/\b(documento nacional|documento de identidad|identity card|carte nationale|carte d'ident\w*|carta d'ident\w*|republique francaise|repubblica italiana|ministero dell'interno|reino de espana)\b/,/\b(lugar de nacimiento|lloc de naixement)[^]*\b(domicilio|domicili)\b|\b(domicilio|domicili)[^]*\b(lugar de nacimiento|lloc de naixement)\b/],
IDF=[/\b(apellidos?|cognoms|surname|nom|cognome)\b/,/\b(nombre|given names?|prenoms?|nome)\b/,/\b(sexo?|sexe|sesso)\b/,/\b(fecha de nacimiento|data de naixement|date of birth|date de naissance|data di nascita|luogo e data)\b/,/\b\d{8} ?-?[a-z]\b/];
const PASS=/\b(pasaporte|passaport|passeport|passaporto|passport)\b/,DNI=/\b(documento nacional de identidad|document nacional d'identitat|carte nationale d'identite|carte d'identite|carta d'identita|identity card|national identity|permiso de residencia|permis de residencia|titre de sejour|permesso di soggiorno|residence permit)\b/;
// Pruebas de una analítica, agrupadas como en la lista de exámenes de base
const LAB={
'Hemograma':/\b(hemogram\w*|hemogramme|emocromo\w*|numeration formule|complete blood count|full blood count|cbc|leucocit\w*|leucocyt\w*|leukocyt\w*|hematies|eritrocit\w*|erythrocyt\w*|globuli rossi|globules (rouges|blancs)|plaquetas|plaquetes|plaquettes|piastrine|platelets|hemoglobin\w*|haemoglobin|emoglobina|hematocrit\w*|ematocrito)\b/g,
'Bioquímica':/\b(glucosa|glucose|glicemia|glycemie|glucemia|glicemia|creatinin\w*|creatinine|urea|uree|azotemia|sodio|sodium|potasio|potassi\w*|got|gpt|alat|asat|ggt|gamma ?gt|transaminas\w*|fosfatasa|phosphatase)\b/g,
'Coagulación':/\b(coagulacio\w*|coagulation|coagulazione|protrombin\w*|prothrombin\w*|tromboplastin\w*|thromboplastin\w*|aptt|ttpa|tca|fibrinogen\w*)\b/g,
'Serologías':/\b(serolog\w*|sierolog\w*|vih|hiv|hbsag|hbs|hbc|hbcab|vhb|vhc|hcv|hbv|hepatit\w*|epatite|sifili\w*|syphilis|tpha|vdrl|treponem\w*)\b/g,
'Toxoplasma, rubéola y CMV':/\b(toxoplasm\w*|rubeol\w*|rubella|rosolia|citomegalovirus|cytomegalovirus|cmv)\b/g,
'Hormonas':/\b(estradiol|oestradiol|estradiolo|e2|progesteron\w*|fsh|folicul\w*estimul\w*|lh|prolactin\w*|prolattina|testosteron\w*)\b/g,
'AMH':/\b(amh|antimulleri\w*|anti ?mulleri\w*|anti-mulleri\w*)\b/g,
'Tiroides':/\b(tsh|tirotropin\w*|thyreostimulin\w*|anti-?tpo|anti-?tg|tiroglobulin\w*|thyroglobulin\w*|t4 (libre|lliure|libera)|free t4)\b/g,
'Vitamina D':/\b(vitamin\w* d3?|25-?oh)\b/g,
'Grupo sanguíneo':/\b(grupo sanguineo|grup sanguini|groupe sanguin|gruppo sanguigno|blood (group|type)|factor rh|rhesus)\b/g,
'Hemoglobina (electroforesis)':/\b(electrofore\w*|electrophore\w*|elettrofore\w*)\b/g};
// Raíces largas: se aceptan partidas por el OCR («SPERMOCY TOGRAMME») o con una letra mal leída
const ST={'SEMINOGRAMA':'seminogram espermiogram espermogram spermogram spermiogram spermocytogram','ECOGRAFÍA':'ecografia echographie','MAMOGRAFÍA':'mamografia mammographie mammografia','CARIOTIPO':'cariotipo caryotype karyotype','CITOLOGÍA':'citologia cytologie papanicolau','HISTEROSALPINGOGRAFÍA':'histerosalpingografia hysterosalpingographie isterosalpingografia','HISTEROSCOPIA':'histeroscopia hysteroscopie isteroscopia','ELECTROCARDIOGRAMA':'electrocardiogram elettrocardiogramm'};
for(const k in ST)ST[k]=ST[k].split(' ');
function d1(a,b){if(a===b)return true;if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;let x=a.length,y=b.length;while(x>i&&y>i&&a[x-1]===b[y-1]){x--;y--}return x-i<=1&&y-i<=1}
const near=(f,st)=>{const w=f.match(/\p{L}+/gu)||[];if(!w.length||w.length>8)return false;const q=w.join('');return st.some(s=>q.includes(s)||w.some(z=>z.length>=s.length-1&&(d1(z.slice(0,s.length),s)||d1(z,s))))};
// Formulario de inscripción, LOPD y hoja de fenotipos de Fertilab: cada página se reconoce sola. [parte, seguras (2 puntos), de apoyo (1 punto)]
const KIT=['FORM','LOPD','FENOTIPOS'],KP=[
['FORM',[/formular(io|i) (de |d')inscripcio|registration form|formulaire d'inscription|formulario d'iscrizione/,/como nos ha conocido|how did you hear about|comment vous nous avez connus?|come ha conosciuto il/,/ginecologo de referencia|gyn(a)?ecologist of reference|gynecologue de confiance|ginecologo di riferimento/,/autorizo a fertilab|i authori[sz]e fertilab|j'autorise fertilab|autorizzo fertilab/,/primera menstruacion|age of your first period|age de vos premieres regles|eta delle prime mestruazioni/,/ultima menstruacion|last menstrual period date|date de vos dernieres regles|data delle ultime mestruazioni/,/cuantos cigarrillos|how many cigar|combien de cigarettes|quante sigarette/,/tipo de tecnica|technique, year|technique, annee|tecnica, paese/,/realizado otra\/?s? (tecnicas|vitrificac)|done any (fertility|egg freezing)|realise precedemment|realizzato altre tecniche/,/intentando tener un hijo|trying to have a baby|essayez-vous d'avoir|cercando di avere un figlio/],
 [/datos de la paciente|patient's data|coordonnees de la patiente|dati della paziente/,/datos de la pareja|partner's data|coordonnees du patient|dati del\/la partner/,/lugar de nacimiento|birthplace|lieu de naissance|luogo di nascita/,/estado civil|marital status|situation familiale|stato civile/,/datos clinicos|clinical data|donnees cliniques|dati clinici/,/(alergias|allergies|allergie) ?\/ ?intol/,/embarazos precedentes|previous pregnancies|grossesses precedentes|gravidanze precedenti/,/toma alcohol|drink alcohol|de l'alcool|beve alcolici/,/describa\/?n? en detalle|describe precisely|decrivez en detail|descriva nel dettaglio/,/ovulos obtenidos|obtained oocytes|ovocytes obtenus|ovociti prelevati/]],
['LOPD',[/lopd(gdd)? ?[-–—] ?(rgpd|gdpr)/,/autorizo que el intercambio|i authori[sz]e the exchange|j'autorise l'echange|autorizzo che lo scambio/,/destinatarios de los datos|recipients of personal data|destinataires des donnees|destinatari dei dati/,/finalidad del tratamiento|purpose for processing|objectif du traitement|finalita del trattamento/,/(autorizacion para el tratamiento|authori[sz]ation for the processing|autorisation pour le traitement|autorizzazione per il trattamento) (de |of |des |dei )/],
 [/lopd/,/rgpd|gdpr/,/proteccion de datos|data protection|protection des donnees|protezione dei dati/,/responsable del tratamiento|data controller|responsable du traitement|titolare del trattamento/,/derechos del interesado|rights of|droits de|diritti de/,/plazo de conservacion|dpo@fertilab/]],
['FENOTIPOS',[/hoja de fenotipos|phenotypes form|liste de phenotypes|lista di fenotipi/],
 [/fenotip|phenotyp/,/color de pelo|hair colou?r|couleur des|colore dei capelli/,/tipo de pelo|hair type|type de cheveux|tipo di capelli/,/color de ojos|eye colou?r|yeux|occhi/,/caucasi/,/pelirrojo|castano|dark brown|chatain|roux/]]];
// Papeles de la clínica que no son de la paciente: lista de exámenes de base y presupuestos. No se incluyen
const INFO=/lista general de examenes medicos|general list of basic medical|liste generale des (tests|examens) medicaux|analisi mediche di base|validita dalla data.*trattamento|presupuesto valido|(condiciones de|observaciones.{0,9}) ?este presupuesto|este presupuesto no incluye|presupuesto.*visita online o presencial/,INFO2=/devis valable|preventivo valido|(quote|quotation|budget|estimate) valid/;
// Título general de resultados: solo decide si no se reconoce nada más concreto en todo el documento
const RES=/^\W*((final |patient |test |exam |examination |diagnostic )?(report|results?)|(test |exam |examination )results?|(informe( de)? )?(los )?resultad\w*( .+)?|resultats?( .+)?|results? of .+|report (of|on) .+|risultat[oi]( .+)?|referto( .+)?|ergebnis\w*|befund\w*|bericht|relatorio( .+)?|rapport|informe)\W*$/;
const flat=s=>s.replace(/\s+/g,' ');
const SOLO=/vitrificacion de ovulos|vitrification d'ovocytes|egg freezing|vitrificazione d'ovociti/;
function kit(all){const s=all.replace(/\s+/g,' ');let b=null;for(const[k,A,B]of KP){const a=A.filter(r=>r.test(s)).length,v=a*2+B.filter(r=>r.test(s)).length;if(v<3||(k!=='FENOTIPOS'&&!a)||(k==='LOPD'&&!/fertila/.test(s)))continue;if(!b||v>b.v)b={k,v}}return b&&b.k}
const isK=t=>!!t&&t.split(' + ').every(x=>KIT.includes(x)),kitName=s=>KIT.filter(k=>s.has(k)).join(' + ');
// Páginas numeradas que faltan en cada parte: [[parte, [números], total]]. a: [page()]
function kitMiss(a){const o=[];for(const k of['FORM','LOPD']){const q=a.filter(d=>d.kit===k),of=Math.max(0,...q.map(d=>d.pn?d.pn.of:0));if(!of)continue;const h=new Set(q.filter(d=>d.pn).map(d=>d.pn.n)),free=q.filter(d=>!d.pn).length+a.filter(d=>!d.kit&&k===a.kitLast).length,m=[];for(let n=1;n<=of;n++)if(!h.has(n))m.push(n);if(m.length>free)o.push([k,m,of])}return o}
const FUT=/\b(proxim\w*|prochain\w*|prossim\w*|next|solicit\w*|sol·?licit\w*|pendiente|pendent|recomend\w*|recoman\w*|a realiser|da eseguire|prevu\w*|programad\w*|previa|anterior|precedent\w*)\b/;
/* ---- fechas ---- */
const MO={};'ene enero gen gener gennaio jan january janv janvier|feb febrero febrer febbraio february fev fevr fevrier febr|mar marzo marc mars march|abr abril apr april aprile avr avril|may mayo maig mai mag maggio|jun junio juny june juin giu giugno|jul julio juliol july juil juillet lug luglio|ago agosto agost aug august aout|sep sept septiembre setiembre setembre september septembre set settembre|oct octubre october octobre ott ottobre|nov noviembre novembre november|dic diciembre dicembre dec december decembre des desembre'.split('|').forEach((g,i)=>g.split(' ').forEach(m=>MO[m]=i+1));
const iso=(y,m,d)=>{y=+y;m=+m;d=+d;if(y<100)y+=y>30?1900:2000;const x=new Date(Date.UTC(y,m-1,d));return m>=1&&m<=12&&d>=1&&x.getUTCMonth()===m-1&&y>1900&&y<2100?`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`:null};
function dates(f){const o=[],put=(k,v,amb)=>{if(v&&!o.some(z=>k.index<z.e&&k.index+k[0].length>z.i))o.push({i:k.index,e:k.index+k[0].length,iso:v,amb})};let k;
 f=f.replace(/(?<=[\d\/.-])o(?=[\d\/.-])/g,'0').replace(/(?<=[\d\/.-])[li|](?=[\d\/.-])/g,'1');
 const A=/(?<!\d)((?:19|20)\d\d)\s?[-\/.]\s?(\d{1,2})\s?[-\/.]\s?(\d{1,2})(?!\d)/g;while(k=A.exec(f))put(k,iso(k[1],k[2],k[3]));
 const B=/(?<!\d)(?<!\d[.\-\/])(\d{1,2})\s?([-\/.])\s?(\d{1,2})\s?\2\s?((?:19|20)\d\d|\d\d)(?!\d)(?!\s?[.\-\/]\d)/g;while(k=B.exec(f)){const v=iso(k[4],k[3],k[1]);if(v)put(k,v,+k[1]<=12&&+k[3]<=12&&k[1]!==k[3]);else put(k,iso(k[4],k[1],k[3]))}
 const C=/(?<!\d)(\d{1,2})(?:er|st|nd|rd|th|[ºo°])?\s?[-\/. ]?\s?(?:de |d'|d’|del |of )?([a-z]{3,10})\.?,?\s?[-\/. ]?\s?(?:de |del |d')?((?:19|20)\d\d)(?!\d)/g;while(k=C.exec(f))if(MO[k[2]])put(k,iso(k[3],MO[k[2]],k[1]));
 const D=/\b([a-z]{3,9})\.?\s(\d{1,2})(?:st|nd|rd|th)?,?\s((?:19|20)\d\d)(?!\d)/g;while(k=D.exec(f))if(MO[k[1]])put(k,iso(k[3],MO[k[1]],k[2]));
 return o.sort((a,b)=>a.i-b.i)}
const LB=[['x',0,/nacim|naixement|naissance|nascita|\bne\(?e?\)? le|\bnee? le|\bnat[oa] (il|a)|\bborn|birth|\bdob\b|\bf\.? ?n(ac)?\b|\bd\.? ?n\b|data n\.|caduc|validez|validesa|\bvalid|expir|valable|scaden|expedic|\bprox|prochain|prossim|\bnext|\bult(ima)? regla|\bfur\b|\bddr\b|\blmp\b|anterior|precedent|previous|edad|\bage\b/],
['ext',10,/extracc|extraccio|toma de muestra|presa de mostra|\bmuestra|\bmostra|prelev|preliev|collect|sampl|\bdrawn|obtenc|recogida|recollida|raccolta/],
['exa',9,/(fecha|data|date|dia|day).{0,14}(exam|esam|estudi|prueba|prova|explora|realiza|visita|visite|consult|test|esecuz|esplor|interven|echograph|ecograf)|realizad|exam date|date of (exam|test|scan)|examen (du|realise|effectue)/],
['inf',7,/informe|\binform|report|compte[- ]rendu|rapport|referto|validac|validad|validat|firma|signat|emis|edite|emiss|resultad|resultat|completed|authori/],
['rec',6,/recep|recib|rebud|receiv|registr|entrada|accettaz|enregistr|peticio|solicitud|demande|richiesta|order|dossier/],
['imp',2,/impre|imprim|print|stampa/],
['gen',5,/\b(fecha|data|date|dia|le|il|a|en|day)\b[ .:]*$/]];
const kind=s=>{let b=null;for(const[k,q,r]of LB){const m=[...s.matchAll(new RegExp(r.source,'g'))].pop();if(!m)continue;const p=m.index+m[0].length;if(!b||(k!=='gen'&&p>b.p+(b.k==='gen'?-99:0)))b={k,q,p}}return b};
const over=(a,b)=>Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x);
const row=(a,b)=>Math.abs(a.y+a.h/2-b.y-b.h/2)<Math.max(a.h,b.h);
function findDates(L0,today){const o=[];
 // «5 de octubre» + «de 2026» en trozos separados del mismo renglón
 const L=L0.map(l=>{if(dates(l.f).length)return l;const r=L0.filter(z=>z!==l&&row(z,l)&&z.x>=l.x+l.w-.01&&z.x-l.x-l.w<.12&&!dates(z.f).length).sort((a,b)=>a.x-b.x)[0];return r&&/\d/.test(l.f+r.f)&&dates(l.f+' '+r.f).length?{...l,f:l.f+' '+r.f,w:r.x+r.w-l.x}:l});
 for(const l of L){const ds=dates(l.f);let from=0;for(const d of ds){let lab=kind(l.f.slice(Math.max(from,d.i-48),d.i));from=d.e;
   if(!lab){const left=L.filter(z=>z!==l&&row(z,l)&&z.x+z.w<=l.x+.01&&l.x-z.x-z.w<.3&&!dates(z.f).length).sort((a,b)=>b.x-a.x)[0];if(d===ds[0]&&left)lab=kind(left.f.slice(-48))}
   if(!lab){const up=L.filter(z=>z!==l&&z.y<l.y&&l.y-z.y<Math.max(.035,l.h*3)&&over(z,l)>-.005&&!dates(z.f).length).sort((a,b)=>b.y-a.y||over(b,l)-over(a,l))[0];if(up&&up.f.length<45)lab=kind(up.f)}
   if(!lab)lab={k:'?',q:3};if(lab.k==='x'||d.iso>today)continue;const age=(+today.slice(0,4))-(+d.iso.slice(0,4));if(age>12&&lab.q<6)continue;
   const n=l.f.length||1;o.push({iso:d.iso,k:lab.k,q:lab.q,amb:d.amb,age,box:{x:l.x+l.w*d.i/n,y:l.y,w:l.w*(d.e-d.i)/n,h:l.h}})}}
 o.sort((a,b)=>b.q-a.q||(a.iso<b.iso?-1:1));const u=[];for(const d of o)if(!u.some(z=>z.iso===d.iso))u.push(d);return u}
/* ---- página ---- */
const PN=/(?:\b(?:pagina|pag|page|p|hoja|full|fulla|foglio|feuille|sheet)\b\.?\s?(?:n[ºo°]?\s?)?:?\s?)(\d{1,2})\s?(?:de|d'|of|sur|di|\/)\s?(\d{1,2})(?!\d|\s?\/)/;
const plain=s=>F(s).replace(/[^\p{L} ]/gu,' ').replace(/\s+/g,' ').trim();
function page(lines,opt={}){const L=lines.filter(l=>l.s&&l.s.trim()).map(l=>({...l,f:F(l.s).replace(/[’`´]/g,"'")})),today=opt.today||new Date().toISOString().slice(0,10);
 const hs=L.map(l=>l.h).sort((a,b)=>a-b),med=hs[hs.length>>1]||.01,words=L.reduce((a,l)=>a+(l.f.match(/\p{L}{2,}/gu)||[]).length,0),sc={},all=L.map(l=>l.f).join('\n');
 const val=(l,b)=>{const n=(l.f.match(/\p{L}+/gu)||[]).length;return b+(n<=8?5:n>14?-6:0)+(l.y<.35?3:0)+(l.h>med*1.3?4:0)-(FUT.test(l.f)?6:0)};
 const add=(t,v)=>{if(v>(sc[t]||0))sc[t]=v};
 for(const l of L)for(const t in T)if(T[t][0].test(l.f)||(ST[t]&&near(l.f,ST[t])))add(t,val(l,T[t][1]));
 const tests=[];let marks=0;for(const g in LAB){const m=new Set(all.match(LAB[g])||[]);if(m.size){tests.push(g);marks+=m.size}}
 if(marks>=2){const short=L.some(l=>(l.f.match(/\p{L}{2,}/gu)||[]).length<=3&&Object.values(LAB).some(r=>l.f.match(r)));sc['ANALÍTICA']=Math.max(sc['ANALÍTICA']||0,short?6:4)+Math.min(16,marks*2)}
 const mrz=L.map(l=>l.s.replace(/\s/g,'').replace(/[«‹]/g,'<')).find(s=>(s.match(/</g)||[]).length>=4&&/^[A-Z0-9<]{15,}$/i.test(s));
 if(mrz)add(/^P[<A-Z]/.test(mrz)&&!/^PA?[0-9]/.test(mrz)?'PASAPORTE':'DNI',28);
 if(words<110)for(const l of L){if(PASS.test(l.f)&&(l.f.match(/\p{L}+/gu)||[]).length<=6&&!/dni|nie\b|n[ºo°]/.test(l.f))add('PASAPORTE',18);if(DNI.test(l.f))add('DNI',18)}
 // DNI o pasaporte mal leído: varios campos propios de un documento de identidad, con poco texto y sin resultados
 if(words<110&&marks<2&&!sc.DNI&&!sc.PASAPORTE){const own=IDK.filter(r=>r.test(all)).length,fld=IDF.filter(r=>r.test(all)).length;if(own>=2||(own&&own+fld>=3))add(PASS.test(all)?'PASAPORTE':'DNI',17)}
 const weak=L.some(l=>l.y<.4&&!/[\d:]/.test(l.f)&&(l.f.match(/\p{L}+/gu)||[]).length<=6&&RES.test(l.f));
 const pl=L.map(l=>' '+plain(l.s)+' ');const nw=s=>s.trim().split(' ').length;for(const c of opt.custom||[])if(pl.some(s=>s.includes(' '+c.phrase+' ')&&nw(s)<=nw(c.phrase)+6))add(c.type,40);
 // Tipos que la persona ha desactivado: no se proponen, y queda el siguiente
 const off=opt.off||[];for(const t of off)delete sc[t];
 let r=Object.entries(sc).filter(e=>e[1]>=10).sort((a,b)=>b[1]-a[1]);
 // Un título concreto manda sobre «analítica» o «informe», que son genéricos
 const gen=t=>t==='ANALÍTICA'||t==='INFORME MÉDICO',spec=r.find(e=>!gen(e[0])&&e[1]>=15);
 if(r.length&&r[0][0]==='ANALÍTICA'&&spec&&marks<5)r=[spec,...r.filter(e=>e!==spec)];else if(r.length&&r[0][0]==='INFORME MÉDICO'&&spec&&spec[1]>r[0][1]+1)r=[spec,...r.filter(e=>e!==spec)];
 const type=r.length?r[0][0]:null,two=r.filter(e=>!gen(e[0]));
 const typeDoubt=!!type&&!gen(type)&&two.length>1&&two[1][1]>=r[0][1]-2&&r[0][1]<28;
 const titled=!!type&&!!T[type]&&L.some(l=>l.y<.4&&(T[type][0].test(l.f)||(ST[type]&&near(l.f,ST[type]))));
 const one=flat(all),inf=INFO.test(one)||(INFO2.test(one)&&/fertila/.test(one));
 const kt=inf||marks>=5?null:kit(all);
 let ds=ID.includes(type)||kt||inf?[]:findDates(L,today);const top=ds[0];
 const en=(all.match(/\b(the|and|date|patient name|results?|collected|report)\b/g)||[]).length>=2&&!/\b(fecha|datos|nombre|nom|cognome|resultats)\b/.test(all);
 const dateDoubt=!!top&&((top.q<=3&&(ds.length>1||top.age>5))||(ds[1]&&ds[1].q===top.q)||(en&&top.amb)
  // hay una línea de «extracción» con cifras que no se han podido leer como fecha
  ||(top.q<9&&ds.some(z=>z.k==='?'))||(top.q<9&&L.some(l=>LB[1][2].test(l.f)&&(l.f.match(/\d/g)||[]).length>=3&&!dates(l.f).length)));
 let pn=null,k=all.match(PN);if(k)pn={n:+k[1],of:+k[2]};else for(const l of L)if((l.y<.12||l.y>.88)&&(k=l.f.match(/^\s*(\d{1,2})\s?\/\s?(\d{1,2})\s*$/)))pn={n:+k[1],of:+k[2]};
 if(pn&&(pn.n<1||pn.n>pn.of||pn.of>60))pn=null;
 const titles=[];for(const l of L.filter(l=>l.y<.55&&!/\d/.test(l.s)).sort((a,b)=>(b.h>med*1.25)-(a.h>med*1.25)||a.y-b.y)){const p=plain(l.s),n=p.split(' ').length;if(p.length>=5&&n<=8&&!titles.some(z=>z.p===p))titles.push({p,s:l.s.trim()})}
 return{type:inf?'INFORMACIÓN':kt||type,kit:kt,info:inf,weak:weak&&!off.includes('RESULTADOS'),solo:kt==='FORM'&&SOLO.test(one),typeDoubt:!kt&&!inf&&typeDoubt,score:r[0]?r[0][1]:0,dates:ds,date:top?top.iso:null,dq:top?top.q:0,dateDoubt:!!dateDoubt,tests:!kt&&type==='ANALÍTICA'?tests:[],pn,titled:titled||!!kt,titles:titles.slice(0,14)}}
/* ---- agrupación ---- I: [{state, who:'p'|'m'|'x'|null, d:page()}] */
const bad=s=>s!=='ok'&&s!=='blank';
const sameWho=(a,b)=>!a||!b||a===b||(a==='x'&&b!=='z')||(b==='x'&&a!=='z');
const sameDate=(D,d)=>{if(!d.dates.length||!D.dates.length)return true;if(d.date===D.date)return true;if(d.dq>=9&&D.dq>=9)return false;const S=new Set(D.dates.map(z=>z.iso));return d.dates.some(z=>S.has(z.iso))};
function group(I){const docs=[],out=[];let D=null;
 const open=(i,o)=>{D={pages:[i],type:null,typeDoubt:false,who:null,date:null,dq:0,dateDoubt:false,dates:[],tests:[],last:null,un:false,soft:[],maybe:[],single:!!I[i].single,...o};docs.push(D)};
 const take=(D,i,x)=>{const d=x.d;if(!D.who&&x.who){D.who=x.who;D.oth=x.oth}if(!ID.includes(D.type)&&(d.dq>D.dq)){D.date=d.date;D.dq=d.dq;D.dateDoubt=d.dateDoubt||(x.how==='ocr'&&x.q<.8&&d.dq<9)}for(const z of d.dates)if(!D.dates.some(q=>q.iso===z.iso))D.dates.push(z);for(const g of d.tests)if(!D.tests.includes(g))D.tests.push(g);if(d.pn)D.last=d.pn};
 // El formulario, la LOPD y los fenotipos forman un solo documento, aunque lleguen en archivos distintos
 const kd=()=>D.pages.map(i=>I[i].d),holes=()=>{const a=kd();let l=null;for(const d of a)if(d.kit)l=d.kit;a.kitLast=l;return kitMiss(a).some(z=>z[0]===l)};
 I.forEach((x,i)=>{const d=x.d;if(x.state==='blank'||d.info){out.push(i);return}
  if(d.kit){const K=docs.filter(z=>z.kit&&!(d.pn&&z.pages.some(j=>I[j].d.kit===d.kit&&I[j].d.pn&&I[j].d.pn.n===d.pn.n))).pop();if(K){D=K;D.pages.push(i)}else open(i,{});D.kit=(D.kit||new Set()).add(d.kit);D.type=kitName(D.kit);if(d.solo)D.solo=true;D.last=d.pn;return}
  // Cada archivo empieza un documento, salvo la otra cara de un DNI en una foto aparte
  const face=x.start&&D&&x.single&&D.single&&ID.includes(D.type)&&D.pages.length===1&&(!d.type||d.type===D.type)&&!d.dates.some(z=>z.q>=7)&&!d.titled&&sameWho(D.who,x.who);
  if(face){D.pages.push(i);D.soft.push(i);take(D,i,x);return}if(x.start)D=null;
  const unread=bad(x.state)&&!d.type;
  if(D&&D.kit){if(!d.type&&!(unread&&x.foto)&&holes()&&(!d.pn||!D.last||d.pn.of===D.last.of)){const seq=d.pn&&D.last&&d.pn.n===D.last.n+1;D.pages.push(i);D.soft.push(i);if(!seq)D.maybe.push(i);if(d.pn)D.last=d.pn;return}D=null}
  if(unread){if(D&&((IMG.includes(D.type)&&x.state==='few')||(ID.includes(D.type)&&D.pages.length===1))){D.pages.push(i);D.soft.push(i);return}
   if(x.foto){open(i,{type:'FOTO',foto:true});D=null;return}
   if(D&&D.un){D.pages.push(i);return}open(i,{un:true});return}
  const info=!!(d.type||x.who||d.dates.length);let go,seq=false;
  if(!D)go=false;
  else if(!info)go=true;
  else if(D.un)go=false;
  else if(d.pn&&D.last&&d.pn.of===D.last.of&&d.pn.n===D.last.n+1&&sameWho(D.who,x.who))go=seq=true;
  else if(d.pn&&d.pn.n===1&&(d.type||d.pn.of>1))go=false;
  else go=(!d.type||d.type===D.type)&&sameWho(D.who,x.who)&&sameDate(D,d);
  // Imagen con título propio pero sin fecha legible: puede ser otro documento igual
  if(go&&!seq&&x.how==='ocr'&&!ID.includes(D.type)&&!d.dates.length&&D.dates.length&&(d.titled||(!d.type&&x.q<.8)))D.maybe.push(i);
  if(go){D.pages.push(i);if(!info||!d.type)D.soft.push(i);take(D,i,x)}
  else{open(i,{type:d.type,typeDoubt:d.typeDoubt});take(D,i,x)}});
 for(const z of docs)if(!z.type&&(z.un?[z.pages[0]]:z.pages).some(i=>I[i].d.weak)){z.type='RESULTADOS';if(z.un&&z.pages.length===1){const x=I[z.pages[0]];z.un=false;z.who=x.who;for(const k of['date','dq','dateDoubt'])z[k]=x.d[k];z.dates=x.d.dates.slice()}}
 for(const z of docs)if(z.kit)z.pages.sort((a,b)=>a-b);docs.sort((a,b)=>a.pages[0]-b.pages[0]);return{docs,out}}
return{page,group,plain,isK,KIT,kitName,kitMiss,TYPES:['FORM + LOPD + FENOTIPOS','FORM + LOPD',...KIT,'FOTO','ANALÍTICA','DNI','PASAPORTE',...Object.keys(T).filter(t=>t!=='ANALÍTICA')],ID,dates,F}})();
if(typeof module!=='undefined')module.exports=Detect;
