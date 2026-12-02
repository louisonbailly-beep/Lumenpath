/* Calculateur complet : capteur, objectif, lumière. Interface seule : tout le calcul est dans OptiCalc (app/src/core.js). */
(function(){
  var C = OptiCalc, $ = function(id){return document.getElementById(id)};
  var I = window.I18N, t = function(s, v){ return I.t(s, v); }, lc = function(s){ return I.lc(s); };
  var sel = null, picked = false, imported = [], last = null, animNext = true;
  function n(x, d){ if(x==null||!isFinite(x)) return '∞'; return x.toLocaleString(I.locale,{minimumFractionDigits:d==null?0:d, maximumFractionDigits:d==null?0:d}); }
  function num(id){ return parseFloat($(id).value); }
  function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

  /* ---------- Briques d'affichage communes aux deux calculateurs ----------
     Synthèse (chiffres clés), points d'attention regroupés, sections repliables
     dont l'état ouvert ou fermé survit au recalcul. */
  var OPEN = {};
  document.addEventListener('toggle', function(e){
    var d = e.target; if(d && d.tagName === 'DETAILS' && d.dataset && d.dataset.k) OPEN[d.dataset.k] = d.open;
  }, true);
  function isOpen(k){ return !!OPEN[k]; }
  /* relève l'état réel avant de remplacer les résultats (l'événement toggle arrive en différé) */
  function keep(root){ [].forEach.call(root.querySelectorAll('details[data-k]'), function(d){ OPEN[d.dataset.k] = d.open; }); }
  function sec(k, title, concl, body){
    return '<details class="card fsec" id="'+k+'" data-k="'+k+'"'+(isOpen(k)?' open':'')+'><summary><span class="sec-t">'+title+'</span>'+(concl?'<span class="sec-c">'+concl+'</span>':'')+'</summary><div class="sec-b">'+body+'</div></details>';
  }
  function fold(k, label, body, cls){ return '<details class="'+(cls||'')+'" data-k="'+k+'"'+(isOpen(k)?' open':'')+'><summary>'+label+'</summary>'+body+'</details>'; }
  function figs(a){
    return '<dl class="figs">'+a.filter(Boolean).map(function(x){ return '<div><dt>'+x[0]+'</dt><dd class="fv">'+x[1]+'</dd>'+(x[2]?'<dd class="fs">'+x[2]+'</dd>':'')+'</div>'; }).join('')+'</dl>';
  }
  function serious(f){ return f.t==='warn'||f.t==='bad'; }
  function soft(a){ return a.filter(function(f){ return !serious(f); }); }
  function flagLi(f){ return '<li class="'+f.t+'">'+(f.n?'<b>'+esc(f.n)+'.</b> ':'')+esc(f.m)+'</li>'; }
  function attention(k, all){
    var seen = {}, a = all.filter(function(f){ if(!serious(f) || seen[f.m]) return false; seen[f.m] = 1; return true; });
    if(!a.length) return '';
    a = a.filter(function(f){ return f.t==='bad'; }).concat(a.filter(function(f){ return f.t!=='bad'; }));
    var shown = a.length > 6 ? a.slice(0, 5) : a, rest = a.slice(shown.length);
    var h = '<section class="card attn" aria-labelledby="'+k+'-h"><h2 id="'+k+'-h">'+t('Points d\'attention')+' <span class="cnt">'+a.length+'</span></h2><ul class="flags">'+shown.map(flagLi).join('')+'</ul>';
    if(rest.length) h += fold(k+'-plus', t('Voir {n} de plus',{n:rest.length}), '<ul class="flags">'+rest.map(flagLi).join('')+'</ul>', 'attn-more');
    return h+'</section>';
  }
  window.LumenUI = { sec: sec, fold: fold, figs: figs, attention: attention, soft: soft, keep: keep };

  /* ---------- Applications : sélecteur avec recherche ---------- */
  var APPS = [
    {f:'mesure', t:'Mesure dimensionnelle', s:'Mesure', items:[['cote','Mesure de cote'],['profil','Profil, silhouette'],['trous','Position de perçages'],['precision','Petites pièces de précision']]},
    {f:'aspect', t:'Aspect et défauts', s:'Aspect', items:[['aspect','Aspect pièce'],['rayures','Rayures sur métal brillant'],['pcb','Carte électronique'],['colle','Cordon de colle UV'],['verre','Verre et transparents'],['bande','Bande en défilement'],['chaud','Pièce chaude']]},
    {f:'lecture', t:'Lecture et identification', s:'Lecture', items:[['code','DataMatrix'],['barres','Code-barres sur colis'],['ocr','Lecture de texte (OCR)'],['etiquette','Présence d\'étiquette']]},
    {f:'tri', t:'Présence, comptage et tri', s:'Tri', items:[['presence','Présence / absence'],['assemblage','Contrôle d\'assemblage'],['comptage','Comptage de pièces'],['couleur','Tri par couleur'],['forme','Tri par forme']]},
    {f:'robot', t:'Guidage robot', s:'Robot', items:[['vrac','Prise en vrac'],['pick','Pick and place']]},
    {f:'swir', t:'Infrarouge (SWIR)', s:'Infrarouge', items:[['niveau','Niveau de remplissage'],['silicium','Fissures dans le silicium'],['corps','Corps étrangers alimentaires'],['fruits','Tri de fruits'],['plastiques','Tri de plastiques']]}
  ];
  var APP_LABEL = {autre:'Autre application…'};
  APPS.forEach(function(g){ g.items.forEach(function(x){ APP_LABEL[x[0]] = x[1]; }); });
  var famSel = null, act = -1, vis = [];
  function norm(s){ return String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(); }
  function curLabel(){ var k=$('app').value; return APP_LABEL[k] ? t(APP_LABEL[k]) : ''; }
  function buildFams(){
    $('appFams').innerHTML = APPS.map(function(g){ return '<button type="button" class="fam" data-fam="'+g.f+'" aria-pressed="'+(famSel===g.f)+'">'+esc(t(g.s))+'</button>'; }).join('');
  }
  function buildList(){
    var q = norm($('appQ').dataset.q), h = '', cur = $('app').value;
    vis = [];
    var opt = function(k, label){ vis.push(k); return '<div role="option" id="ao-'+k+'" data-p="'+k+'" aria-selected="'+(k===cur)+'">'+esc(label)+'</div>'; };
    APPS.forEach(function(g){
      if(famSel && g.f !== famSel) return;
      var its = g.items.filter(function(x){ return !q || norm(t(x[1])+' '+x[1]+' '+t(g.t)+' '+g.t).indexOf(q) >= 0; });
      if(!its.length) return;
      h += '<div role="group" aria-labelledby="ag-'+g.f+'"><div class="ag" role="presentation" id="ag-'+g.f+'">'+esc(t(g.t))+'</div>'+its.map(function(x){ return opt(x[0], t(x[1])); }).join('')+'</div>';
    });
    if(!vis.length) h += '<div class="ag none" role="presentation">'+esc(t('Aucune application ne correspond.'))+'</div>';
    h += '<div role="group" aria-labelledby="ag-autre"><div class="ag" role="presentation" id="ag-autre">'+esc(t('Votre besoin'))+'</div>'+opt('autre', t('Autre application…'))+'</div>';
    $('appList').innerHTML = h;
    if(act >= vis.length) act = vis.length - 1;
    markAct();
  }
  function markAct(){
    var q = $('appQ');
    [].forEach.call($('appList').querySelectorAll('[role=option]'), function(o){ o.classList.toggle('act', o.dataset.p === vis[act]); });
    if(act >= 0){ q.setAttribute('aria-activedescendant', 'ao-'+vis[act]); var el = $('ao-'+vis[act]); if(el && el.scrollIntoView) el.scrollIntoView({block:'nearest'}); }
    else q.removeAttribute('aria-activedescendant');
  }
  function openList(){ buildList(); $('appList').hidden = false; $('appQ').setAttribute('aria-expanded', 'true'); }
  function closeList(restore){
    var q = $('appQ');
    $('appList').hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant');
    act = -1; q.dataset.q = '';
    if(restore) q.value = curLabel();
  }
  function setFam(f){ famSel = f; [].forEach.call(document.querySelectorAll('#appFams [data-fam]'), function(b){ b.setAttribute('aria-pressed', String(b.dataset.fam === famSel)); }); }
  function selectApp(k){
    $('app').value = k; closeList(true);
    $('appDescW').classList.toggle('hidden', k!=='autre');
    if(k==='autre'){ $('appDesc').focus(); render(); return; }
    apply(Object.assign({}, BASE, PRESETS[k])); picked=false; animNext=true; render();
  }
  $('appQ').addEventListener('input', function(){ var q=this; q.dataset.q = q.value; if(q.value) setFam(null); act = q.value ? 0 : -1; openList(); });
  $('appQ').addEventListener('mousedown', function(){ if($('appList').hidden){ this.dataset.q=''; openList(); } });
  $('appQ').addEventListener('focus', function(){ var q=this; setTimeout(function(){ try{ q.select(); }catch(e){} }, 0); });
  $('appQ').addEventListener('keydown', function(e){
    var open = !$('appList').hidden;
    if(e.key==='ArrowDown' || e.key==='ArrowUp'){
      e.preventDefault();
      if(!open){ this.dataset.q=''; openList(); act = Math.max(0, vis.indexOf($('app').value)); markAct(); return; }
      act = e.key==='ArrowDown' ? Math.min(vis.length-1, act+1) : Math.max(0, act-1); markAct();
    } else if(e.key==='Enter'){
      e.preventDefault();
      if(open && act >= 0) selectApp(vis[act]); else if(open && vis.length) selectApp(vis[0]);
    } else if(e.key==='Escape'){
      if(open){ e.preventDefault(); e.stopPropagation(); closeList(true); setFam(null); }
    } else if(e.key==='Tab'){ if(open) closeList(true); }
  });
  $('appList').addEventListener('mousedown', function(e){ e.preventDefault(); });
  $('appSel').addEventListener('focusout', function(e){ if(!e.relatedTarget || !this.contains(e.relatedTarget)){ if(!$('appList').hidden) closeList(true); } });
  $('appFams').addEventListener('click', function(e){
    var b = e.target.closest('[data-fam]'); if(!b) return;
    setFam(famSel === b.dataset.fam ? null : b.dataset.fam);
    var q = $('appQ'); q.value = ''; q.dataset.q = ''; act = -1; openList(); q.focus();
    if(!famSel){ closeList(true); }
  });

  var FIELDS = ['app','appDesc','fovH','fovV','wd','depth','defect','k','color','globalOnly','speed','exposure','nom','coc','task','backlight','material','tcolor','lamCons','lamC','lamFwhm','lamMin','lamMax','ambient','showPrice','glare','useDemo','showBrand','envOn','envExpo','envTmin','envTmax','envHumid','envVib','envShock','envFood','envAtex','envSpL','envSpW','envSpH'];
  var ENV_DEF={envOn:false,envExpo:'sec',envTmin:'10',envTmax:'35',envHumid:false,envVib:'aucune',envShock:'aucun',envFood:false,envAtex:false,envSpL:'',envSpW:'',envSpH:''};
  function readInputs(){
    return { fovH:num('fovH'), fovV:num('fovV'), wd:num('wd'), depth:num('depth')||0, defect:num('defect'), k:num('k'),
      color:$('color').checked, globalOnly:$('globalOnly').checked, speed:num('speed')||0, exposure:num('exposure')||0,
      nom:num('nom'), cocPx:num('coc'), task:$('task').value, backlight:$('backlight').checked,
      material:$('material').value, tcolor:$('tcolor').value, lamCons:$('lamCons').value,
      lamC:num('lamC'), lamFwhm:num('lamFwhm'), lamMin:num('lamMin'), lamMax:num('lamMax'),
      ambient:$('ambient').value, showPrice:$('showPrice').checked, glare:$('glare').checked, nstar:2 };
  }
  function readEnv(){
    return { on:$('envOn').checked, expo:$('envExpo').value, tMin:num('envTmin'), tMax:num('envTmax'), humid:$('envHumid').checked,
      vib:$('envVib').value, shock:$('envShock').value, food:$('envFood').checked, atex:$('envAtex').checked,
      spL:num('envSpL'), spW:num('envSpW'), spH:num('envSpH') };
  }
  function snapshot(){ var o={}; FIELDS.forEach(function(k){ var el=$(k); if(el) o[k]=el.type==='checkbox'?el.checked:el.value; }); o._sensor=picked?sel:null; return o; }
  function apply(o){
    Object.keys(o).forEach(function(k){ var el=$(k); if(!el) return; if(el.type==='checkbox') el.checked=!!o[k]; else el.value=o[k]; });
    syncTask();
  }
  /* Exemples d'applications : chaque réglage part d'une base neutre, puis précise la scène */
  var BASE = {depth:5,k:3,speed:0,exposure:200,nom:5.6,task:'detection',backlight:false,material:'general',lamCons:'auto',ambient:'maitrisee',glare:false,color:false};
  var PRESETS = {
    // Mesure
    cote:{fovH:50,fovV:40,wd:250,depth:2,defect:50,k:4,exposure:300,task:'mesure',backlight:true,material:'metal'},
    profil:{fovH:40,fovV:30,wd:200,depth:1,defect:80,k:4,task:'mesure',backlight:true,material:'metal'},
    trous:{fovH:120,fovV:90,wd:350,depth:2,defect:150,k:4,task:'mesure',material:'metal',glare:true},
    precision:{fovH:12,fovV:9,wd:110,depth:0.5,defect:10,k:4,nom:8,task:'mesure',backlight:true},
    // Aspect et défauts
    aspect:{fovH:100,fovV:80,wd:300,depth:5,defect:200},
    rayures:{fovH:80,fovV:60,wd:300,depth:3,defect:100,material:'metal',glare:true},
    pcb:{fovH:60,fovV:45,wd:200,depth:2,defect:80,material:'pcb'},
    colle:{fovH:60,fovV:45,wd:200,depth:3,defect:300,exposure:500,nom:4,material:'fluo',lamCons:'source',lamC:365,lamFwhm:15,ambient:'forte'},
    verre:{fovH:150,fovV:110,wd:400,depth:10,defect:300,backlight:true,material:'glass'},
    bande:{fovH:400,fovV:100,wd:600,depth:2,defect:500,speed:1000,exposure:30},
    chaud:{fovH:300,fovV:220,wd:800,depth:20,defect:1000,speed:200,exposure:100,material:'hot',ambient:'forte'},
    // Lecture et identification
    code:{fovH:30,fovV:24,wd:150,depth:3,defect:100,speed:300,exposure:50,nom:4,material:'color',tcolor:'rouge',ambient:'forte'},
    barres:{fovH:200,fovV:150,wd:500,depth:50,defect:250,speed:1500,exposure:40,ambient:'forte'},
    ocr:{fovH:50,fovV:35,wd:200,depth:3,defect:150,k:4,speed:500,exposure:50},
    etiquette:{fovH:150,fovV:110,wd:400,depth:5,defect:500,speed:800,exposure:60,material:'color',tcolor:'rouge'},
    // Présence, comptage et tri
    presence:{fovH:120,fovV:90,wd:350,depth:10,defect:1000,speed:300,exposure:100},
    assemblage:{fovH:150,fovV:110,wd:400,depth:15,defect:500,color:true},
    comptage:{fovH:300,fovV:220,wd:700,depth:20,defect:2000,speed:500,exposure:80,backlight:true},
    couleur:{fovH:200,fovV:150,wd:500,depth:20,defect:1000,speed:800,exposure:60,color:true},
    forme:{fovH:250,fovV:180,wd:600,depth:15,defect:1000,k:4,speed:600,exposure:60,task:'mesure',backlight:true},
    // Robotique
    vrac:{fovH:400,fovV:300,wd:1000,depth:150,defect:1000,task:'mesure'},
    pick:{fovH:300,fovV:220,wd:700,depth:10,defect:1000,speed:500,exposure:60,task:'mesure'},
    // Infrarouge et ultraviolet
    niveau:{fovH:100,fovV:80,wd:300,depth:10,defect:1000,speed:300,exposure:100,material:'water'},
    silicium:{fovH:60,fovV:60,wd:250,depth:1,defect:150,material:'silicon'},
    corps:{fovH:300,fovV:200,wd:600,depth:20,defect:2000,speed:300,exposure:100,material:'powder'},
    fruits:{fovH:400,fovV:300,wd:800,depth:60,defect:3000,speed:500,exposure:100,material:'fruit'},
    plastiques:{fovH:400,fovV:300,wd:800,depth:50,defect:5000,speed:1000,exposure:80,material:'plastic'}
  };
  function appLabel(){
    var a=$('app').value, d=$('appDesc').value.trim();
    if(a==='autre') return d;
    return a&&APP_LABEL[a] ? t(APP_LABEL[a]) : '';
  }
  function buildMaterials(){
    var g='', h='', v=$('material').value;
    C.MATERIALS.forEach(function(m){ if(m.grp!==g){ if(g) h+='</optgroup>'; h+='<optgroup label="'+esc(t(m.grp))+'">'; g=m.grp; } h+='<option value="'+m.id+'">'+esc(t(m.label))+'</option>'; });
    $('material').innerHTML=h+'</optgroup>';
    if(v) $('material').value=v;
  }
  buildMaterials();
  function syncVis(){
    var m=C.materialById($('material').value), c=$('lamCons').value;
    $('tcolorW').classList.toggle('hidden', !m.colorRule);
    $('lamSrcW').classList.toggle('hidden', c!=='source');
    $('lamBandW').classList.toggle('hidden', c!=='band');
    $('envBox').classList.toggle('hidden', !$('envOn').checked);
  }
  function syncTask(){ var v=$('task').value; [].forEach.call(document.querySelectorAll('[data-task]'),function(b){ b.classList.toggle('on', b.dataset.task===v); b.setAttribute('aria-pressed', b.dataset.task===v); }); }
  /* une ligne de résumé dans le titre de chaque réglage replié */
  var EXPO_SHORT={sec:'intérieur sec',poussiere:'poussière',projections:'projections',lavage:'lavage',exterieur:'extérieur',immersion:'immersion'};
  function syncSummaries(E){
    var sv=function(id, txt){ var el=$(id); if(el) el.textContent=txt; };
    sv('svEnv', $('envOn').checked ? t(EXPO_SHORT[$('envExpo').value]||'')+(E?', '+E.ip.code:'') : t('désactivé'));
    var sp=num('speed')||0;
    sv('svMove', sp>0 ? t('{v} mm/s, {e} µs',{v:n(sp),e:n(num('exposure')||0)}) : t('à l\'arrêt'));
    var c=$('lamCons').value, lt = c==='source' ? t('source {c} nm',{c:n(num('lamC'))}) : c==='band' ? t('plage {a}–{b} nm',{a:n(num('lamMin')),b:n(num('lamMax'))}) : t('conseil selon la matière');
    if($('backlight').checked) lt += ', '+t('contre-jour');
    sv('svLight', lt);
    sv('svOpt', 'f/'+n(num('nom'),1)+($('coc').value==='1'?', '+t('flou 1 px'):''));
    var cat=[];
    if($('useDemo').checked) cat.push(t('exemples sans marque'));
    if(imported.length) cat.push(t('{n} réf. importées',{n:n(imported.length)}));
    if(!cat.length) cat.push(t('aucun objectif'));
    if(!$('showPrice').checked) cat.push(t('prix masqués'));
    sv('svCat', cat.join(', '));
  }

  var KCLS={plein:'ok',suffisant:'ok',limite:'limite',insuffisant:'insuffisant',inconnu:'off'};
  var KTXT0={plein:'Résolution au moins égale au Nyquist',suffisant:'Résolution suffisante',limite:'Résolution limite',insuffisant:'Résolution insuffisante',inconnu:'Résolution inconnue'};
  var STXT0={ok:'suffisant',limite:'limite',insuffisant:'insuffisant'};
  function KTXT(k){ return t(KTXT0[k]); }
  function STXT(k){ return t(STXT0[k]); }

  /* prix toujours en euros hors taxes, arrondis à 10 € par le moteur */
  function money(eur){ return Number(eur).toLocaleString(I.locale,{style:'currency',currency:'EUR',minimumFractionDigits:0,maximumFractionDigits:0}); }
  function priceDate(){ var d=new Date(C.PRICE_DATE+'T12:00:00'); return isNaN(d) ? C.PRICE_DATE : d.toLocaleDateString(I.locale,{day:'numeric',month:'long',year:'numeric'}); }
  function priceCell(s, inp){
    var p=C.estimatePrice(s);
    if(p.quote) return '<span class="muted" title="'+esc(p.why)+'">'+t('sur devis')+'</span>';
    return '<span title="'+t('{basis} · fourchette {lo} – {hi}',{basis:esc(p.basis),lo:esc(money(p.lo)),hi:esc(money(p.hi))})+'">≈ '+money(p.eur)+'</span>';
  }
  function chartSvg(L){
    var W=720,H=250,l=52,r=16,t=14,b=52, pw=W-l-r, ph=H-t-b, xmax=L.cutoff;
    function X(v){return l+pw*Math.min(v,xmax)/xmax} function Y(v){return t+ph*(1-v)}
    var pts=[],i; for(i=0;i<=120;i++){var f=xmax*i/120; pts.push(X(f).toFixed(1)+','+Y(C.mtfDiff(f/xmax)).toFixed(1));}
    var s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+I.t('Contraste de diffraction en fonction de la fréquence spatiale')+'">';
    [0,0.2,0.5,1].forEach(function(v){ s+='<line class="'+(v===0?'axis':'grid')+'" x1="'+l+'" x2="'+(W-r)+'" y1="'+Y(v)+'" y2="'+Y(v)+'"/><text x="'+(l-8)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+Math.round(v*100)+' %</text>'; });
    for(i=0;i<=4;i++){ var fv=xmax*i/4; s+='<line class="axis" x1="'+X(fv)+'" x2="'+X(fv)+'" y1="'+(t+ph)+'" y2="'+(t+ph+4)+'"/><text x="'+X(fv)+'" y="'+(t+ph+18)+'" text-anchor="middle">'+n(fv,0)+'</text>'; }
    s+='<text x="'+(l+pw/2)+'" y="'+(H-6)+'" text-anchor="middle">'+I.t('fréquence spatiale côté image, lp/mm')+'</text>';
    s+='<polygon class="area" points="'+l+','+Y(0)+' '+pts.join(' ')+' '+X(xmax)+','+Y(0)+'"/><polyline class="curve" pathLength="1" points="'+pts.join(' ')+'"/>';
    var nq=L.nuN, rq=L.nuReq, nqLeft=nq>xmax*0.6;
    s+='<line class="nyq" x1="'+X(nq)+'" x2="'+X(nq)+'" y1="'+t+'" y2="'+(t+ph)+'"/>';
    s+='<text x="'+(X(nq)+(nqLeft?-6:6))+'" y="'+(t+12)+'" text-anchor="'+(nqLeft?'end':'start')+'" style="fill:var(--ink)">'+I.t('Nyquist {v}',{v:n(nq,0)})+'</text>';
    if(rq<=xmax){ s+='<line class="req" x1="'+X(rq)+'" x2="'+X(rq)+'" y1="'+t+'" y2="'+(t+ph)+'"/><text x="'+(X(rq)+(rq>xmax*0.6?-6:6))+'" y="'+(t+28)+'" text-anchor="'+(rq>xmax*0.6?'end':'start')+'" style="fill:var(--warn)">'+I.t('requis {v}',{v:n(rq,0)})+'</text>'; }
    else { s+='<text x="'+(W-r)+'" y="'+(t+28)+'" text-anchor="end" style="fill:var(--bad)">'+I.t('requis {v} lp/mm, au-delà de la diffraction',{v:n(rq,0)})+'</text>'; }
    return s+'</svg>';
  }
  /* Jauge en arc : frac de 0 à 1, valeur et légende au centre */
  function gauge(frac, value, sub, st, label){
    var N=23, cx=110, cy=112, r1=72, r2=98, on=Math.round(Math.max(0,Math.min(1,frac))*N), s='';
    for(var i=0;i<N;i++){ var a=Math.PI*(1-i/(N-1)), c=Math.cos(a), si=Math.sin(a);
      s+='<line class="'+(i<on?'g-on':'g-off')+'" style="--i:'+i+'" x1="'+(cx+r1*c).toFixed(1)+'" y1="'+(cy-r1*si).toFixed(1)+'" x2="'+(cx+r2*c).toFixed(1)+'" y2="'+(cy-r2*si).toFixed(1)+'" stroke-width="8" stroke-linecap="round"/>'; }
    return '<svg class="gauge '+st+'" viewBox="0 0 220 124" role="img" aria-label="'+esc(label)+'">'+s+'<text class="g-v" x="110" y="100" text-anchor="middle">'+esc(value)+'</text><text class="g-s" x="110" y="118" text-anchor="middle">'+esc(sub)+'</text></svg>';
  }
  window.LumenGauge = gauge;
  function row(a,b,c){ return '<div><span><b>'+a+'</b><br><code>'+b+'</code></span><span class="res">'+c+'</span></div>'; }
  function flagsHtml(fl, empty){ return '<ul class="flags">'+(fl.length?fl.map(function(f){return '<li class="'+f.t+'">'+esc(f.m)+'</li>'}).join(''):(empty?'<li class="good">'+empty+'</li>':''))+'</ul>'; }
  function catalog(){ var c=[]; if($('useDemo').checked) c=c.concat(C.DEMO_CATALOG); return c.concat(imported); }

  function lensCard(r, showBrand, ev){
    var e=r.e, isT=e.type==='telecentrique', head=isT?('×'+n(e.mag,3)):(n(e.f,e.f%1?1:0)+' mm');
    var h='<div class="lens"><div class="h"><span class="f">'+head+'</span><span class="pill neutral">'+esc(t(C.KIND_LABEL[e.type]))+'</span></div>';
    h+='<div><span class="pill '+KCLS[r.verdict]+'">'+KTXT(r.verdict)+'</span></div>';
    h+='<dl class="kv"><dt>'+t('Résolution objectif')+'</dt><dd>'+(e.res!=null?n(e.res,0)+' lp/mm':t('non renseignée'))+'</dd>'
      +'<dt>'+t('Pixel effectif')+'</dt><dd>'+(r.pxEff!=null?n(r.pxEff,2)+' µm':'-')+'</dd>'
      +'<dt>'+t('Mpx résolus')+'</dt><dd>'+(r.mpxResolved!=null?t('{a} sur {b}',{a:n(r.mpxResolved,1),b:n(ev.dims.mpx,1)}):'-')+'</dd>'
      +'<dt>'+t('Champ obtenu')+'</dt><dd>'+n(r.fovH,1)+' × '+n(r.fovV,1)+' mm</dd>'
      +'<dt>'+t('Distance de travail')+'</dt><dd>'+n(r.wd,0)+' mm'+(r.adjWd?' ('+(r.adjDelta>=0?'+':'')+n(r.adjDelta,0)+')':'')+'</dd>'
      +'<dt>'+t('Grandissement')+'</dt><dd>'+n(r.m,4)+'×</dd>'
      +(r.ppdEff!=null&&r.verdict!=='inconnu'?'<dt>'+t('Pixels par défaut')+'</dt><dd>'+n(r.ppdEff,1)+'</dd>':'')
      +(e.circle!=null?'<dt>'+t('Cercle d\'image')+'</dt><dd>'+n(e.circle,1)+' mm</dd>':'')
      +(r.dof?'<dt>'+t('Profondeur de champ')+'</dt><dd>'+n(r.dof.total,1)+' mm</dd>':'')
      +'<dt>'+t('Contraste diffraction')+'</dt><dd>'+t('{p} % au Nyquist',{p:n(r.mtfNyq*100,0)})+'</dd></dl>';
    h+=flagsHtml(r.flags);
    var refs=r.refs.filter(function(x){return !x.demo});
    if(refs.length){
      var list=refs.slice(0,8).map(function(x){ return esc((x.brand?x.brand+' · ':'')+x.ref); });
      var rv={n:n(refs.length),list:list.join(', ')+(refs.length>8?'…':'')};
      h+='<div class="refs">'+(refs.length>1
        ?(showBrand?t('{n} références de même spécification : {list}',rv):t('{n} références de même spécification. Cochez « Afficher fabricant et référence » pour les voir.',rv))
        :(showBrand?t('{n} référence de même spécification : {list}',rv):t('{n} référence de même spécification. Cochez « Afficher fabricant et référence » pour les voir.',rv)))+'</div>';
    } else h+='<div class="refs">'+t('Exemple générique sans marque.')+'</div>';
    return h+'</div>';
  }

  function render(){
    syncVis();
    var inp = readInputs(), out = $('out');
    keep(out);
    if(!(inp.fovH>0&&inp.fovV>0&&inp.wd>0&&inp.defect>0)){ last=null; syncSummaries(null); out.innerHTML='<div class="card empty">'+t('Renseignez le champ de vue, la distance de travail et le plus petit défaut.')+'</div>'; return; }
    var lr = C.resolveLambda(inp); inp.lambda = lr.lam;
    var req = C.requiredPixels(inp), ranked = C.rankSensors(inp);
    var ev = ranked.filter(function(x){return x.sensor.id===sel})[0];
    if(!ev || !picked){ ev = ranked.filter(function(x){return !x.excluded && x.status==='ok'})[0] || ranked.filter(function(x){return !x.excluded})[0] || ranked[0]; sel = ev.sensor.id; }
    var lt = C.lensType(ev, inp), sp = C.lensSpec(ev, inp, lt), L = C.lightAdvice(inp, ev, lt.kind, lr);
    var E = C.environmentAdvice(readEnv(), ev, inp, lt, sp, L);
    syncSummaries(E);
    var pixTarget = inp.defect/inp.k, st = ev.excluded ? 'insuffisant' : ev.status;
    var shortId = ev.sensor.id.split(' / ')[0];
    var ltLabel = t(lt.label);
    var fTxt = sp.kind==='telecentrique' ? t('Objectif télécentrique, grandissement ≈ {m}×',{m:n(sp.m,3)}) : t('Objectif {type} de {f} mm environ',{type:esc(lc(ltLabel)),f:n(sp.f,1)});
    var apTxt = sp.win.nMin!=null && sp.win.nMin<=sp.win.nMax ? t(', ouvert entre f/{a} et f/{b}',{a:n(Math.max(sp.win.nMin,1.4),1),b:n(sp.win.nMax,1)}) : t(', ne pas fermer au-delà de f/{b}',{b:n(sp.win.nMax,1)});
    var title = st==='ok' ? t('Le capteur {id} convient',{id:esc(shortId)}) : st==='limite' ? t('Le capteur {id} est à la limite',{id:esc(shortId)}) : (ev.excluded ? t('Aucun capteur ne convient tel quel') : t('Le capteur {id} est insuffisant',{id:esc(shortId)}));

    // texte de spécification
    var spec = [
      appLabel()?t('Application : {a}',{a:appLabel()}):'',
      t('Inspection : {task}, champ {h} × {v} mm à {wd} mm, variation de hauteur {d} mm',{task:inp.task==='mesure'?t('mesure'):t('détection'),h:n(inp.fovH),v:n(inp.fovV),wd:n(inp.wd),d:n(inp.depth)}),
      t('Plus petit défaut : {d} µm sur {k} pixels ({p} µm par pixel côté objet)',{d:n(inp.defect),k:n(req.kEff),p:n(pixTarget,1)}),
      t('Capteur : {id}, {w} × {h} px, pixel {p} µm, {fmt}',{id:ev.sensor.id,w:ev.sensor.w,h:ev.sensor.h,p:n(ev.sensor.p,2),fmt:t(ev.sensor.fmt)}),
      t('Type d\'objectif : {t}',{t:ltLabel}),
      (sp.kind==='telecentrique'?t('Grandissement : ≈ {m}×',{m:n(sp.m,3)}):t('Focale : ≈ {f} mm (séries voisines {a} et {b} mm)',{f:n(sp.f,1),a:sp.fBelow||'-',b:sp.fAbove||'-'})),
      t('Résolution objectif : ≥ {v} lp/mm côté image',{v:n(sp.nuK,0)}),
      t('Cercle d\'image : ≥ {c} mm (≈ {i}")',{c:n(sp.circleMin,1),i:n(sp.inch,2)}),
      t('Ouverture : f/{n} (f/{e} effectif), diffraction : f/{m} au plus',{n:n(inp.nom,1),e:n(sp.nEff,1),m:n(sp.win.nMax,1)}),
      t('Lumière : {l} nm ({from}), filtre {f}',{l:n(L.lam),from:t(L.from),f:L.filter.name})+(L.pol.use?t(', polarisation conseillée'):'')
    ].filter(Boolean).join('\n');
    last = { inputs: snapshot(), spec: spec, summary: { application: appLabel()||null, capteur: ev.sensor.id, statut: st, type: lt.label, focale: sp.f||null, grandissement: sp.m, resolution_lpmm: sp.nuK, cercle_mm: sp.circleMin, lambda_nm: L.lam }, title: (appLabel() ? appLabel().slice(0,60)+' · ' : '') + title.replace(/&[^;]+;/g,'') };
    if(E){ last.spec += '\n\n'+E.spec; last.summary.environnement = E.summary; }

    /* plage d'ouverture : alerte si la profondeur demandée dépasse la limite de diffraction */
    var apFlag = sp.win.nMin!=null ? (sp.win.nMin>sp.win.nMax ? {t:'bad',m:t('Il faudrait au moins f/{a} pour tenir {d} mm, mais la diffraction impose f/{b} au plus. Réduire la variation de hauteur, accepter 2 pixels de flou ou choisir un télécentrique.',{a:n(sp.win.nMin,1),d:n(inp.depth),b:n(sp.win.nMax,1)})} : {t:'good',m:t('Plage d\'ouverture : f/{a} à f/{b}.',{a:n(Math.max(sp.win.nMin,1.4),1),b:n(sp.win.nMax,1)})}) : {t:'good',m:t('Ne pas dépasser f/{b} (diffraction).',{b:n(sp.win.nMax,1)})};

    // synthèse : verdict, chiffres clés, actions
    var ratio = ev.ppd/ev.kEff;
    var h = '<section class="card verdict '+st+'"><div class="l">'+gauge(ratio/2, n(ev.ppd,1)+' px', t('sur le défaut · {k} requis',{k:n(ev.kEff)}), st, t('{p} pixels sur le défaut pour {k} requis',{p:n(ev.ppd,1),k:n(ev.kEff)}))
      + '<div><span class="pill '+st+'">'+(st==='ok'?t('Capteur suffisant'):st==='limite'?t('À la limite'):t('Insuffisant'))+'</span><h1>'+title+'</h1><p>'+fTxt+apTxt+t(', résolution d\'au moins {v} lp/mm.',{v:n(sp.nuK,0)})+'</p></div></div>'
      + figs([
          [t('Capteur'), esc(shortId), n(ev.sensor.w)+' × '+n(ev.sensor.h)+' · '+n(ev.sensor.p,2)+' µm'],
          sp.kind==='telecentrique' ? [t('Grandissement'), '≈ '+n(sp.m,3)+'×', esc(lc(ltLabel))] : [t('Focale'), '≈ '+n(sp.f,1)+' mm', esc(lc(ltLabel))],
          [t('Résolution objectif'), '≥ '+n(sp.nuK,0)+' lp/mm', t('cercle d\'image ≥ {c} mm',{c:n(sp.circleMin,1)})],
          inp.showPrice ? [t('Prix caméra indicatif'), priceCell(ev.sensor,inp), t('hors taxes')] : null
        ])
      + '<div class="btns"><button type="button" class="btn" data-act="copy-calc">'+t('Copier la spécification')+'</button><button type="button" class="btn pri" data-act="save-calc">'+t('Enregistrer le projet')+'</button></div></section>';

    h += attention('c-attn', lt.reasons.concat([apFlag], L.flags, E?E.flags:[]));

    h += sec('c-resume', t('Résumé'), t('{w} × {h} px requis, {p} µm par pixel',{w:n(req.nH),h:n(req.nV),p:n(pixTarget,1)}), '<div class="grid">'
      + '<div class="cell"><span class="cap">'+t('Pixels requis')+'</span><span class="v">'+n(req.nH)+' × '+n(req.nV)+'</span><span class="n">'+t('{mpx} Mpx au minimum, {k} px par défaut',{mpx:n(req.mpx,1),k:n(req.kEff)})+'</span></div>'
      + '<div class="cell"><span class="cap">'+t('Pixel objet visé')+'</span><span class="v">'+n(pixTarget,1)+' µm</span><span class="n">'+t('{d} µm ÷ {k} pixels',{d:n(inp.defect),k:n(inp.k)})+'</span></div>'
      + '<div class="cell"><span class="cap">'+t('Capteur retenu')+'</span><span class="v">'+esc(shortId)+'</span><span class="n">'+n(ev.sensor.w)+' × '+n(ev.sensor.h)+' · '+n(ev.sensor.p,2)+' µm · '+esc(t(ev.sensor.fmt))+'</span>'+(inp.showPrice?'<span class="n">'+t('Caméra : {p}',{p:priceCell(ev.sensor,inp)})+'</span>':'')+'</div>'
      + '<div class="cell"><span class="cap">'+t('Type d\'objectif')+'</span><span class="v">'+esc(lc(ltLabel))+'</span><span class="n">'+(sp.f?t('focale ≈ {f} mm · ',{f:n(sp.f,1)}):'')+'λ '+n(lr.lam)+' nm</span></div>'
      + '</div>');

    var tb = '<p class="sub">'+t('Du plus petit suffisant au plus grand. Cliquez une ligne pour calculer l\'objectif.')+'</p><div class="scroll"><table class="t cards"><thead><tr><th>'+t('Capteur')+'</th><th class="n">'+t('Résolution')+'</th><th class="n">'+t('Pixel')+'</th><th>'+t('Obturateur')+'</th><th class="n">'+t('Px / défaut')+'</th><th class="n">'+t('Grandissement')+'</th><th>'+t('Verdict')+'</th>'+(inp.showPrice?'<th class="n">'+t('Caméra')+'</th>':'')+'</tr></thead><tbody>';
    ranked.forEach(function(e){
      var s=e.sensor, cls=(s.id===sel?'sel':'')+(e.excluded?' off':''), pct=Math.max(0,Math.min(100,e.ppd/e.kEff*50));
      var verdict = e.excluded ? '<span class="pill off">'+t('exclu : {why}',{why:esc(e.why)})+'</span>' : '<span class="pill '+e.status+'">'+STXT(e.status)+'</span>';
      tb+='<tr tabindex="0" data-id="'+esc(s.id)+'" class="'+cls+'"'+(s.id===sel?' aria-current="true"':'')+'><td><span style="font-weight:500">'+esc(s.id)+'</span> <span class="muted" style="font-size:13px">'+esc(t(s.fmt))+' · '+esc(t(s.fam))+(s.swir?' · 400–1700 nm':'')+'</span></td>'
        +'<td class="n num"><span class="lbl">'+t('Résolution')+' </span>'+n(s.w)+' × '+n(s.h)+'</td><td class="n num"><span class="lbl">'+t('Pixel')+' </span>'+n(s.p,2)+' µm</td><td><span class="lbl">'+t('Obturateur')+' </span>'+(s.sh==='global'?t('global'):t('roulant'))+'</td>'
        +'<td class="n num"><span class="lbl">'+t('Px/défaut')+' </span>'+n(e.ppd,1)+'<span class="bar" aria-hidden="true"><i style="width:'+pct+'%"></i></span></td><td class="n num"><span class="lbl">'+t('Grandissement')+' </span>'+n(e.m,4)+'×'+(e.portrait?' ↻':'')+'</td><td>'+verdict+'</td>'+(inp.showPrice?'<td class="n num"><span class="lbl">'+t('Caméra')+' </span>'+priceCell(s,inp)+'</td>':'')+'</tr>';
    });
    tb+='</tbody></table></div><div class="notes">'+(inp.showPrice?'<p class="note">'+t('Prix indicatif hors taxes, en euros, d\'une caméra monochrome de même capteur : moyenne des prix publics relevés le {date} chez {n} fabricants de caméras industrielles au total (nombre de fabricants et fourchette de chaque capteur dans l\'infobulle du prix). Interface, couleur, volume et remises changent le prix : à confirmer par devis.',{n:C.PRICE_MAKERS,date:priceDate()})+'</p>':'')+'<p class="note">'+t('↻ : capteur tourné de 90° pour mieux couvrir le champ. La barre atteint la moitié à la valeur exigée.')+'</p></div>';
    h += sec('c-capteurs', t('Capteurs possibles'), t('{id} retenu, {n} autres',{id:esc(shortId),n:n(ranked.length-1)}), tb);

    var showBrand=$('showBrand').checked;
    var kindShort = esc(lc(t(C.KIND_LABEL[lt.kind]===C.KIND_LABEL.standard?'Standard':C.KIND_LABEL[lt.kind])));
    var ob = '<p class="sub">'+t('Neutre, valable pour toute marque')+'</p><div class="spec">';
    ob += '<div><span class="cap">'+t('Type conseillé')+'</span><span class="big">'+esc(ltLabel)+'</span>'+flagsHtml(soft(lt.reasons))
      +(lt.alt.length?'<p class="note">'+t('Alternative : {list}.',{list:lt.alt.map(function(k){return esc(t(C.KIND_LABEL[k]))}).join(', ')})+'</p>':'')+'</div>';
    ob += '<div><span class="cap">'+(sp.kind==='telecentrique'?t('Grandissement'):t('Focale'))+'</span><span class="big">'+(sp.kind==='telecentrique'?'≈ '+n(sp.m,3)+'×':'≈ '+n(sp.f,1)+' mm')+'</span>'
      +'<dl class="kv"><dt>'+t('Grandissement')+'</dt><dd>'+n(sp.m,4)+'×</dd>'
      +(sp.kind!=='telecentrique'?'<dt>'+t('Séries voisines')+'</dt><dd>'+(sp.fBelow?sp.fBelow+' mm':'-')+' · '+(sp.fAbove?sp.fAbove+' mm':'-')+'</dd>':'<dt>'+t('Distance de travail')+'</dt><dd>'+t('≈ {wd} mm, imposée',{wd:n(inp.wd,0)})+'</dd>')
      +'<dt>'+t('Cercle d\'image')+'</dt><dd>≥ '+n(sp.circleMin,1)+' mm (≈ '+n(sp.inch,2)+'")</dd></dl></div>';
    ob += '<div><span class="cap">'+t('Résolution')+'</span><span class="big">≥ '+n(sp.nuK,0)+' lp/mm</span>'
      +'<dl class="kv"><dt>'+t('Pour {k} px/défaut',{k:n(sp.kEff)})+'</dt><dd>'+n(sp.nuK,0)+' lp/mm</dd>'
      +'<dt>'+t('Pixel effectif max.')+'</dt><dd>'+n(sp.pitchEq,2)+' µm</dd>'
      +'<dt>'+t('Nyquist du capteur')+'</dt><dd>'+n(sp.nuN,0)+' lp/mm</dd>'
      +'<dt>'+t('Défaut seul (2 px)')+'</dt><dd>'+n(sp.nuReq,0)+' lp/mm</dd>'
      +'<dt>'+t('Côté objet')+'</dt><dd>'+n(sp.objLpmm,1)+' lp/mm</dd></dl></div>';
    ob += '<div><span class="cap">'+t('Ouverture')+'</span><span class="big">f/'+n(inp.nom,1)+'</span>'
      +'<dl class="kv"><dt>'+t('Effective')+'</dt><dd>f/'+n(sp.nEff,1)+'</dd><dt>'+t('Coupure à {l} nm',{l:n(inp.lambda)})+'</dt><dd>'+n(sp.cutoff,0)+' lp/mm</dd><dt>'+t('Contraste au Nyquist')+'</dt><dd>'+n(sp.mtfNyq*100,0)+' %</dd>'
      +(sp.dof?'<dt>'+t('Profondeur de champ')+'</dt><dd>'+n(sp.dof.total,1)+' mm</dd>':'')+'</dl>'
      +flagsHtml(soft([apFlag]))
      +'</div></div>';
    h += sec('c-objectif', t('Objectif'), (sp.kind==='telecentrique' ? kindShort+' ≈ '+n(sp.m,3)+'×' : kindShort+' ≈ '+n(sp.f,1)+' mm')+', ≥ '+n(sp.nuK,0)+' lp/mm', ob);

    var cat=catalog(), prim=C.matchCatalog(ev, inp, cat, [lt.kind]), alts=lt.alt.length?C.matchCatalog(ev, inp, cat, lt.alt):[], nImp=imported.length;
    var cb = '<p class="sub">'+(nImp?t('{n} références importées. ',{n:n(nImp)}):'')+t('Une carte par spécification, aucune marque mise en avant.')+'</p>';
    if(!prim.length) cb+='<div class="empty">'+t('Aucun objectif du catalogue ne correspond ({type}, cercle d\'image ≥ {d} mm).',{type:esc(lc(ltLabel)),d:n(ev.dims.D,1)})+(nImp?'':t(' Importez votre gamme en CSV dans les options avancées.'))+'</div>';
    else cb+='<div class="lenses">'+prim.slice(0,6).map(function(r){return lensCard(r,showBrand,ev)}).join('')+'</div>'+(prim.length>6?'<p class="note">'+t('{n} autres spécifications non affichées.',{n:prim.length-6})+'</p>':'');
    if(alts.length) cb+=fold('c-cat-alt', t('Alternatives : {list} ({n})',{list:lt.alt.map(function(k){return esc(t(C.KIND_LABEL[k]))}).join(', '),n:alts.length}), '<div class="lenses">'+alts.slice(0,6).map(function(r){return lensCard(r,showBrand,ev)}).join('')+'</div>', 'inner');
    h += sec('c-catalogue', t('Objectifs du catalogue : {type}',{type:esc(lc(ltLabel))}), prim.length ? (prim.length>1?t('{n} spécifications',{n:n(prim.length)}):t('1 spécification')) : t('aucune correspondance'), cb);

    var f=L.filter;
    var lb = '<p class="sub">'+esc(t(L.mat.label))+' · '+n(L.lam)+' nm ('+esc(t(L.from))+')</p><div class="spec">';
    lb += '<div><span class="cap">'+t('À observer')+'</span><dl class="kv">'+L.bands.map(function(b){ return '<dt>'+(b.lam!=null?n(b.lam)+' nm':n(b.lo)+'–'+n(b.hi)+' nm')+'</dt><dd style="text-align:left;font-family:var(--font)">'+esc(t(b.role))+'</dd>'; }).join('')+'</dl>'
      +'<ul class="flags" style="margin-top:8px">'+L.bands.map(function(b){return '<li class="info">'+esc(t(b.why))+'</li>'}).join('')+'</ul></div>';
    lb += '<div><span class="cap">'+t('Filtre · {need}',{need:esc(f.need)})+'</span><span class="big">'+esc(f.name)+'</span>'
      +'<dl class="kv">'+(f.kind==='longpass'?'<dt>'+t('Coupure')+'</dt><dd>≥ '+n(f.cut,0)+' nm</dd>':'<dt>'+t('Centre')+'</dt><dd>'+n(f.c0,0)+' nm</dd><dt>'+t('Largeur mi-hauteur')+'</dt><dd>≥ '+n(f.bmin,0)+' nm</dd>')
      +'<dt>'+t('Décalage en bord')+'</dt><dd>'+(L.telecentric?'≈ 0':'−'+n(L.shift,1))+' nm</dd><dt>'+t('Angle de champ')+'</dt><dd>'+(L.telecentric?'≈ 0':n(L.thetaDeg,1))+'°</dd></dl>'
      +'<p class="note">'+esc(f.text)+'</p></div>';
    lb += '<div><span class="cap">'+t('Polarisation')+'</span><span class="big">'+(L.pol.use?t('Conseillée'):t('Inutile'))+'</span>'+(L.pol.use?'<p class="note">'+esc(L.pol.text)+'</p>':'<p class="note">'+t('Aucun reflet ni matière transparente signalés. Cochez « Reflets gênants » si la surface brille.')+'</p>')+'</div>';
    lb += '</div><div class="notes">'+flagsHtml(soft(L.flags).concat(L.notes.map(function(m){return {t:'info',m:m}})));
    lb += '<ul class="srcs">'+L.src.concat(inp.showPrice?['prix']:[]).map(function(k){var s=C.SRC[k]; return s?'<li><a href="'+s.u+'" target="_blank" rel="noopener noreferrer">'+esc(t(s.t))+'</a></li>':''}).join('')+'</ul>';
    lb += '<p class="note">'+t('Le décalage vers le bleu suit λ = λ₀ √(1 − (sin θ ÷ n*)²) avec n* ≈ 2 supposé, une valeur indicative : la fiche du filtre donne la valeur exacte.')+'</p></div>';
    h += sec('c-lumiere', t('Lumière et filtre'), n(L.lam)+' nm, '+t('filtre {need}',{need:esc(lc(f.need))})+(L.pol.use?', '+t('polarisation'):''), lb);

    if(E) h += envSection(E, inp);

    h += sec('c-contraste', t('Contraste'), t('{p} % au Nyquist',{p:n(sp.mtfNyq*100,0)}), '<p class="sub">'+t('Contraste limité par la diffraction')+' · '+t('f/{a}, f/{b} effectif, {l} nm',{a:n(inp.nom,1),b:n(sp.nEff,1),l:n(inp.lambda)})+'</p>'+chartSvg(sp)
      +'<div class="legend"><span class="l1">'+t('contraste théorique sans aberration')+'</span><span class="l2">'+t('Nyquist du capteur')+'</span><span class="l3">'+t('fréquence requise pour le défaut')+'</span></div>'
      +'<p class="note">'+t('Un objectif réel reste sous cette courbe : c\'est le plafond de la physique. Contraste théorique de {p} % au Nyquist.',{p:n(sp.mtfNyq*100,0)})+'</p>');
    var rows = [
      row(t('Pixels requis'),t('N = FOV × k ÷ défaut'),t('= {a} × {k} ÷ {d} mm = {n} px (largeur)',{a:n(inp.fovH),k:n(req.kEff),d:n(inp.defect/1000,3),n:n(req.nH)})),
      row(t('Grandissement maximal'),'m = min(L<sub>h</sub> ÷ FOV<sub>h</sub>, L<sub>v</sub> ÷ FOV<sub>v</sub>)','= '+n(ev.m,4)+'×'),
      (sp.f?row(t('Focale'),'f = WD × m ÷ (1 + m)','= '+n(inp.wd)+' × '+n(ev.m,4)+' ÷ '+n(1+ev.m,4)+' = '+n(sp.f,2)+' mm'):''),
      row(t('Pixel côté objet'),'p<sub>obj</sub> = pixel ÷ m','= '+n(ev.sensor.p,2)+' ÷ '+n(ev.m,4)+' = '+n(ev.pixObj,1)+' µm'),
      row(t('Résolution requise'),t('ν = 1000 ÷ (2 × p<sub>équiv</sub>), p<sub>équiv</sub> = défaut × m ÷ k'),t('= {v} lp/mm côté image',{v:n(sp.nuK,1)})),
      row(t('Fréquence de Nyquist'),'ν<sub>N</sub> = 1000 ÷ (2 × pixel)','= '+n(sp.nuN,1)+' lp/mm'),
      row(t('Ouverture effective'),'N<sub>eff</sub> = N × (1 + m)','= '+n(inp.nom,1)+' × '+n(1+ev.m,3)+' = '+n(sp.nEff,2)),
      row(t('Coupure de diffraction'),'ν<sub>c</sub> = 1 ÷ (λ × N<sub>eff</sub>)',t('= {v} lp/mm à {l} nm',{v:n(sp.cutoff,0),l:n(inp.lambda)})),
      row(t('Erreur de perspective'),'Δ = FOV × Δz ÷ WD',t('= {a} mm, soit {b} px',{a:n(lt.perr,2),b:n(lt.perrPx,1)})),
      row(t('Décalage du filtre'),'Δλ = λ₀ (1 − √(1 − (sin θ ÷ n*)²))',t('= {a} nm à {b}°',{a:n(L.shift,1),b:n(L.thetaDeg,1)}))
    ].filter(Boolean);
    h += sec('c-calculs', t('Détail des calculs'), t('formules pas à pas'), '<div class="calc">'+rows.join('')+'</div>');
    out.innerHTML = h;
    out.classList.toggle('anim', animNext); animNext = false;
  }
  /* Environnement et boîtier : affiché seulement si l'option est cochée */
  function envSection(E, inp){
    var B=E.housing, T=E.thermal, mm=function(v){ return n(v,0)+' mm'; }, FIT={ok:'ok',juste:'warn',trop:'bad'};
    var h='<p class="sub">'+esc(E.expoLabel)+' · '+t('{a} à {b} °C',{a:n(E.tMin),b:n(E.tMax)})+'</p>';
    h+='<div class="grid g4">'
      +'<div class="cell"><span class="cap">'+t('Protection requise')+'</span><span class="v">'+esc(E.ip.code)+'</span><span class="n">'+esc(B.material)+'</span></div>'
      +'<div class="cell"><span class="cap">'+t('Caméra')+'</span><span class="v">'+esc(E.camera.v)+'</span><span class="n">'+esc(E.camera.head)+'</span></div>'
      +'<div class="cell"><span class="cap">'+t('Objectif')+'</span><span class="v">'+esc(E.lens.v)+'</span><span class="n">'+esc(E.lens.head)+'</span></div>'
      +'<div class="cell"><span class="cap">'+t('Éclairage')+'</span><span class="v">'+esc(E.light.v)+'</span><span class="n">'+esc(E.light.head)+'</span></div></div>';
    var li=function(a){ return flagsHtml(a.map(function(m){return {t:'info',m:m};})); };
    h+='<div class="spec">'
      +'<div><span class="cap">'+t('Protection requise')+'</span><p class="env-txt">'+esc(E.ip.text)+'</p><p class="note">'+esc(E.ip.explain)+'</p></div>'
      +'<div><span class="cap">'+t('Caméra')+'</span><p class="env-txt">'+esc(E.camera.text)+'</p><p class="note">'+esc(E.camera.typ)+'</p></div>'
      +'<div><span class="cap">'+t('Objectif')+'</span>'+li(E.lens.items)+'</div>'
      +'<div><span class="cap">'+t('Éclairage')+'</span>'+li(E.light.items)+'</div></div>';
    h+='<h3 class="sub-h">'+t('Boîtier')+' <span>'+t('Cahier des charges estimé pour choisir un boîtier')+'</span></h3><div class="spec">';
    h+='<div><span class="cap">'+t('Dimensions intérieures minimales')+'</span><span class="big">'+n(B.L)+' × '+n(B.W)+' × '+n(B.H)+' mm</span>'
      +'<dl class="kv"><dt>'+t('Caméra')+'</dt><dd>'+n(B.cam.w)+' × '+n(B.cam.h)+' × '+n(B.cam.l)+' mm</dd>'
      +'<dt>'+t('Objectif')+'</dt><dd>⌀ '+n(B.lens.d)+' × '+mm(B.lens.l)+'</dd>'
      +(B.filter+B.pol?'<dt>'+t('Filtre et polariseur')+'</dt><dd>'+mm(B.filter+B.pol)+'</dd>':'')
      +'<dt>'+t('Jeu avant le hublot')+'</dt><dd>'+mm(B.gap)+'</dd>'
      +'<dt>'+t('Connecteurs droits et câbles')+'</dt><dd>'+mm(B.rear)+'</dd>'
      +'<dt>'+t('Marge latérale')+'</dt><dd>'+t('{v} mm par côté',{v:n(B.side)})+'</dd>'
      +'<dt>'+t('Extérieur estimé')+'</dt><dd>'+n(B.ext.L)+' × '+n(B.ext.W)+' × '+n(B.ext.H)+' mm</dd></dl>'
      +'<p class="note">'+t('Longueur × largeur × hauteur. Caméra : {c}. Objectif : {o}.',{c:esc(B.cam.label),o:esc(B.lens.how)})+'</p></div>';
    h+='<div><span class="cap">'+t('Hublot')+'</span><span class="big">≥ '+mm(B.win.ap)+'</span>'
      +'<dl class="kv"><dt>'+t('Ouverture utile')+'</dt><dd>≥ '+mm(B.win.ap)+'</dd><dt>'+t('Épaisseur')+'</dt><dd>≈ '+mm(B.win.thick)+'</dd><dt>'+t('Demi-angle de champ')+'</dt><dd>'+n(B.win.half,1)+'°</dd></dl>'
      +'<p class="env-txt" style="margin-top:8px">'+esc(B.win.mat)+'</p><p class="note">'+esc(B.win.note)+'</p></div>';
    h+='<div><span class="cap">'+t('Gestion thermique')+'</span><span class="big">'+esc(T.head)+'</span>'+li(T.items)+'</div>';
    h+='<div><span class="cap">'+t('Matière, fixation, câbles')+'</span><dl class="kv kv-text"><dt>'+t('Matière')+'</dt><dd>'+esc(B.material)+'</dd><dt>'+t('Fixation')+'</dt><dd>'+esc(B.mount)+'</dd><dt>'+t('Passages')+'</dt><dd>'+esc(B.glandsText)+'</dd></dl></div>';
    h+='<div><span class="cap">'+t('Encombrement disponible')+'</span>'+(B.fit
      ?'<span class="big">'+n(B.fit.space.L)+' × '+n(B.fit.space.W)+' × '+n(B.fit.space.H)+' mm</span><div><span class="pill '+FIT[B.fit.status]+'">'+(B.fit.status==='ok'?t('compatible'):B.fit.status==='juste'?t('compatible de justesse'):t('insuffisant'))+'</span></div><p class="note">'+esc(B.fit.text)+'</p>'
      :'<span class="big">'+t('Non renseigné')+'</span><p class="note">'+t('Saisissez la longueur, la largeur et la hauteur disponibles pour vérifier que le boîtier tient.')+'</p>')+'</div>';
    h+='</div><div class="notes">'+flagsHtml(soft(E.flags).concat(E.notes.map(function(m){return {t:'info',m:m}})))
      +fold('c-env-cdc', t('Cahier des charges du boîtier'), '<pre class="spec-txt">'+esc(E.spec)+'</pre>', 'inner')+'</div>';
    return sec('c-env', t('Environnement et boîtier'), esc(E.ip.code)+', '+n(B.L)+' × '+n(B.W)+' × '+n(B.H)+' mm', h);
  }
  window.LumenAnimate = function(){ animNext = true; render(); };
  function setMsg(t){ $('csvMsg').textContent=t; }
  function loadCsv(text){
    var r=C.parseCatalog(text);
    imported=r.entries;
    setMsg((r.entries.length>1?t('{n} références chargées',{n:r.entries.length}):t('{n} référence chargée',{n:r.entries.length}))+(r.errors.length?t('. {n} erreur(s) : {list}',{n:r.errors.length,list:r.errors.slice(0,3).join(' ')}):'.'));
    render();
  }
  document.addEventListener('input', function(e){ if(e.target.closest && e.target.closest('#form') && e.target.id!=='csvText' && e.target.id!=='csvFile' && e.target.id!=='appQ'){ render(); } });
  document.addEventListener('change', function(e){
    if(e.target.id==='csvFile' && e.target.files && e.target.files[0]){ var fr=new FileReader(); fr.onload=function(){ $('csvText').value=String(fr.result); loadCsv(String(fr.result)); }; fr.readAsText(e.target.files[0]); }
  });
  document.addEventListener('click', function(e){
    if(!e.target.closest) return;
    var p=e.target.closest('#appList [data-p]'); if(p){ selectApp(p.dataset.p); return; }
    var tk=e.target.closest('[data-task]'); if(tk){ $('task').value=tk.dataset.task; syncTask(); render(); return; }
    if(e.target.id==='csvLoad'){ loadCsv($('csvText').value); return; }
    if(e.target.id==='csvTpl'){ $('csvText').value=C.CSV_TEMPLATE; setMsg(t('Modèle collé : remplacez par vos lignes puis chargez.')); return; }
    if(e.target.id==='csvClear'){ imported=[]; $('csvText').value=''; setMsg(t('Aucun catalogue importé.')); render(); return; }
    var tr=e.target.closest('#out tr[data-id]'); if(tr){ sel=tr.dataset.id; picked=true; animNext=true; OPEN['c-capteurs']=true; render(); var r2=document.querySelector('#out tr[data-id="'+(window.CSS&&CSS.escape?CSS.escape(sel):sel)+'"]'); if(r2) r2.focus({preventScroll:true}); return; }
  });
  document.addEventListener('keydown', function(e){
    if(e.key!=='Enter' && e.key!==' ') return;
    var row=e.target.closest && e.target.closest('#out tr[data-id]'); if(row){ e.preventDefault(); row.click(); }
  });
  function refreshApp(){ buildFams(); $('appQ').value=curLabel(); if(!$('appList').hidden) buildList(); }
  window.LumenCalc = {
    state: function(){ return last; },
    load: function(o){ apply(Object.assign({app:'',appDesc:''}, ENV_DEF, o)); $('appDescW').classList.toggle('hidden', $('app').value!=='autre'); $('appQ').value=curLabel(); if(o._sensor){ sel=o._sensor; picked=true; } else picked=false; render(); },
    /* choisir une application comme depuis la liste (tests, liens) */
    app: function(k){ selectApp(k); },
    /* les 27 applications, groupées par famille, libellés français (onglet Composants) */
    apps: function(){ return APPS.map(function(g){ return { f:g.f, t:g.t, s:g.s, items:g.items.map(function(x){ return [x[0], x[1]]; }) }; }); },
    /* réglages d'une application (base + exemple), pour l'Optique conseillée */
    preset: function(k){ return PRESETS[k] ? Object.assign({}, BASE, PRESETS[k]) : null; },
    /* changement de langue : listes construites en JS, puis résultats */
    rerender: function(){ buildMaterials(); refreshApp(); render(); }
  };
  refreshApp();
  render();
})();
