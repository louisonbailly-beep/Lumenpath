/* Vision Path : navigation, comptes (Supabase Auth), projets, accords, administration.
   Règles : aucun mot de passe envoyé par e-mail (lien de vérification puis choix du mot de passe),
   admin protégé par double authentification (TOTP), actions sensibles journalisées. */
(function(){
  var $=function(i){return document.getElementById(i)};
  var DEMO=!!window.LUMENPATH_DEMO;
  var CFG=window.LUMENPATH_SUPABASE||{};
  var BASE=location.origin+location.pathname;
  var sb=null, session=null, profile=null, recovery=false, admFactor=null, linkError='';
  var PROTECTED={calculateur:1,optique:1,composants:1,compte:1};
  var I=window.I18N, t=function(x,v){ return I.t(x,v); };
  var curView='home', curTab=null;

  /* ---------- Utilitaires ---------- */
  function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var toastT;
  function toast(m){ var t=$('toast'); t.textContent=m; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(function(){t.hidden=true},3500); }
  function busy(form,on){ [].forEach.call(form.querySelectorAll('button[type=submit]'),function(b){b.disabled=on}); }
  function fr(err){
    var m=(err&&(err.message||err.error_description))||String(err||'');
    var map=[
      [/invalid login credentials/i,'Adresse ou mot de passe incorrect.'],
      [/email not confirmed/i,'Adresse pas encore confirmée : ouvrez le lien reçu par e-mail.'],
      [/rate limit|too many|security purposes/i,'Trop de demandes en peu de temps. Réessayez dans quelques minutes.'],
      [/password should be|weak password|at least/i,'Mot de passe trop faible : 12 caractères minimum, mélangez lettres, chiffres et symboles.'],
      [/same password|different from the old/i,'Choisissez un mot de passe différent de l\'ancien.'],
      [/invalid totp|invalid code|expired/i,'Code incorrect ou expiré. Saisissez le code affiché maintenant dans l\'application.'],
      [/signups not allowed|not allowed for otp/i,'Les inscriptions sont fermées pour le moment.'],
      [/failed to fetch|network/i,'Connexion au serveur impossible. Vérifiez votre réseau.'],
      [/error sending/i,'L\'e-mail n\'a pas pu être envoyé. Réessayez plus tard ou contactez l\'administrateur.'],
      [/not authorized|not allowed to send/i,'Cette adresse ne peut pas encore recevoir nos e-mails : l\'envoi est en cours de configuration. Contactez l\'administrateur.'],
      [/email address .* is invalid|invalid email|unable to validate email/i,'Adresse e-mail refusée. Vérifiez-la, ou utilisez votre adresse professionnelle.'],
      [/user already registered|already been registered/i,'Un compte existe déjà avec cette adresse. Connectez-vous ou utilisez « Mot de passe oublié ».'],
      [/otp_expired|link is invalid|has expired/i,'Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.']
    ];
    for(var i=0;i<map.length;i++) if(map[i][0].test(m)) return t(map[i][1]);
    return m||t('Une erreur est survenue.');
  }
  function log(action, detail){ if(sb&&session) sb.rpc('log_action',{p_action:action,p_detail:detail||null}).then(function(){},function(){}); }
  function pwSet(){ var u=session&&session.user; return !!(u&&u.user_metadata&&u.user_metadata.pw_set); }
  function isAdmin(){ return profile&&profile.role==='admin'; }
  function date(d){ try{ return new Date(d).toLocaleString(I.locale,{dateStyle:'short',timeStyle:'short'}); }catch(e){ return d; } }

  /* stockage de session : appareil (localStorage) ou onglet seulement (sessionStorage) */
  function remember(){ try{ return localStorage.getItem('lp_remember')!=='0'; }catch(e){ return true; } }
  var storage={
    getItem:function(k){ try{ return localStorage.getItem(k)||sessionStorage.getItem(k); }catch(e){ return null; } },
    setItem:function(k,v){ try{ if(remember()){ localStorage.setItem(k,v); sessionStorage.removeItem(k); } else { sessionStorage.setItem(k,v); localStorage.removeItem(k); } }catch(e){} },
    removeItem:function(k){ try{ localStorage.removeItem(k); sessionStorage.removeItem(k); }catch(e){} }
  };

  /* ---------- Navigation ---------- */
  function route(){
    var h=location.hash.replace(/^#\/?/,'');
    if(/access_token=|error=|type=/.test(h)) h='';
    var view='home', tab=null;
    if(h==='connexion') view='login';
    else if(h==='mot-de-passe-oublie') view='forgot';
    else if(h==='inscription') view='signup';
    else if(h==='mot-de-passe') view='password';
    else if(h==='admin') view='admin-login';
    else if(h==='admin/tableau') view='admin';
    else if(PROTECTED[h]){ view='app'; tab=h; }

    if(DEMO){
      if(view==='login'||view==='signup'||view==='forgot'||view==='password'){ toast(t('Démonstration : l\'inscription fonctionne sur le site en ligne.')); return go('calculateur'); }
      if(view==='admin-login') return go('admin/tableau');
      if(tab==='compte') return go('calculateur');
    } else {
      var ok=session&&pwSet();
      if((view==='app'||view==='admin')&&!session) return go('connexion');
      if((view==='app'||view==='admin')&&session&&!pwSet()) return go('mot-de-passe');
      if(view==='admin'&&!(isAdmin()&&session.aal2)) return go('admin');
      if(view==='password'&&!session) return go('connexion');
      if(view==='password'&&ok&&!recovery) return go('calculateur');
      if((view==='login'||view==='signup')&&ok) return go('calculateur');
    }
    show(view, tab);
  }
  function go(h){ if(location.hash==='#/'+h) route(); else location.hash='#/'+h; }
  function setTitle(){
    var view=curView, tab=curTab;
    document.title = {home:'Vision Path',login:t('Connexion · Vision Path'),signup:t('Créer un accès · Vision Path'),forgot:t('Mot de passe oublié · Vision Path'),password:t('Mot de passe · Vision Path'),'admin-login':t('Administration · Vision Path'),admin:t('Administration · Vision Path')}[view] || t({calculateur:'Calculateur complet',optique:'Optique conseillée',composants:'Composants et projet',compte:'Mon compte'}[tab])+' · Vision Path';
  }
  function setPwCap(){ $('pwCap').textContent=recovery?t('Nouveau mot de passe'):t('Étape 3 sur 3 · Mot de passe'); }
  function show(view, tab){
    curView=view; curTab=tab;
    [].forEach.call(document.querySelectorAll('[data-view]'),function(el){ el.hidden=el.dataset.view!==view; });
    if(view==='app'){
      [].forEach.call(document.querySelectorAll('[data-tab-view]'),function(el){ el.hidden=el.dataset.tabView!==tab; });
      [].forEach.call(document.querySelectorAll('[data-tab]'),function(el){ el.classList.toggle('on',el.dataset.tab===tab); });
      if(tab==='compte') loadAccount();
      if(tab==='composants') loadComposants();
      if(tab==='calculateur'&&window.LumenAnimate) window.LumenAnimate();
      if(tab==='optique'&&window.LumenOptique&&window.LumenOptique.animate) window.LumenOptique.animate();
    }
    if(view==='admin') loadAdmin();
    if(view==='password'){ $('pwMail').textContent=session&&session.user.email||''; setPwCap(); }
    if(view==='login'){ $('loginMsg').textContent=linkError; $('loginMsg').className='msg'+(linkError?' bad':''); linkError=''; }
    if(view==='admin-login') resetAdminForm();
    setTitle();
    adminTimer(view==='admin');
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',route);
  document.addEventListener('click',function(e){
    if(!e.target.closest) return;
    var s=e.target.closest('[data-scroll]'); if(s){ e.preventDefault(); var t=$(s.dataset.scroll); if(t) t.scrollIntoView({behavior:'smooth'}); return; }
    if(e.target.closest('[data-logout]')){ logout(); return; }
    var a=e.target.closest('[data-act]'); if(a) act(a.dataset.act);
  });

  function setWho(){
    var w=$('whoTxt');
    if(DEMO){ w.textContent=t('Visiteur démo'); return; }
    var p=profile||{}; w.textContent=((p.prenom||'')+' '+(p.nom||'')).trim()+(p.societe?' · '+p.societe:'');
    if(!w.textContent) w.textContent=session&&session.user.email||'';
  }
  function loadProfile(){
    if(!session){ profile=null; return Promise.resolve(); }
    return sb.from('profiles').select('*').eq('id',session.user.id).maybeSingle().then(function(r){ profile=r.data||null; setWho(); });
  }
  function refreshSession(s){
    session=s||null;
    if(session){ var aal=null; try{ aal=JSON.parse(atob(session.access_token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).aal; }catch(e){} session.aal2=aal==='aal2'; }
    return loadProfile();
  }
  function logout(){
    if(DEMO){ go(''); return; }
    log('deconnexion');
    sb.auth.signOut().then(function(){ session=null; profile=null; recovery=false; go('connexion'); });
  }

  /* ---------- Copier, enregistrer ---------- */
  function copy(text){
    var done=function(){ toast(t('Spécification copiée.')); }, fail=function(){ toast(t('Copie refusée par le navigateur : sélectionnez le texte.')); };
    try{ navigator.clipboard.writeText(text).then(done,fail); }catch(e){ fail(); }
  }
  function act(a){
    var calc=a.indexOf('calc')>0, st=calc?window.LumenCalc.state():window.LumenOptique.state();
    if(!st) return;
    if(a.indexOf('copy')===0) return copy(st.spec);
    if(DEMO) return toast(t('Démonstration : l\'enregistrement des projets fonctionne sur le site en ligne.'));
    var name=window.prompt(t('Nom du projet'), st.title||t('Projet'));
    if(name===null) return;
    sb.from('projects').insert({ tool:calc?'calculateur':'optique', name:name.trim()||st.title, inputs:st.inputs, results:{ summary:st.summary, spec:st.spec } })
      .then(function(r){ if(r.error) return toast(fr(r.error)); log('projet_enregistre',{tool:calc?'calculateur':'optique'}); toast(t('Projet enregistré. Retrouvez-le dans « Mon compte ».')); });
  }

  /* ---------- Connexion ---------- */
  $('loginForm').addEventListener('submit',function(e){
    e.preventDefault(); var f=this, em=$('l_email').value.trim(), pw=$('l_pw').value; $('l_err').textContent='';
    if(!em||!pw){ $('l_err').textContent=t('Saisissez votre adresse et votre mot de passe.'); return; }
    try{ localStorage.setItem('lp_remember',$('l_remember').checked?'1':'0'); }catch(x){}
    busy(f,true);
    sb.auth.signInWithPassword({email:em,password:pw}).then(function(r){
      busy(f,false);
      if(r.error){ $('l_err').textContent=fr(r.error); return; }
      $('l_pw').value='';
      var p=pwSet()?Promise.resolve():sb.auth.updateUser({data:{pw_set:true}});
      return Promise.resolve(p).then(function(){ return sb.auth.getSession(); }).then(function(s){ return refreshSession(s.data.session); }).then(function(){ log('connexion'); go('calculateur'); });
    });
  });

  /* ---------- Mot de passe oublié ---------- */
  $('forgotForm').addEventListener('submit',function(e){
    e.preventDefault(); var f=this, em=$('fg_email').value.trim(); $('fg_err').textContent=''; $('fg_ok').textContent='';
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)){ $('fg_err').textContent=t('Saisissez une adresse e-mail valide.'); return; }
    busy(f,true);
    sb.auth.resetPasswordForEmail(em,{redirectTo:BASE}).then(function(r){
      busy(f,false);
      if(r.error){ $('fg_err').textContent=fr(r.error); return; }
      $('fg_ok').textContent=t('Si un compte existe pour cette adresse, un lien vient d\'être envoyé. Il est à usage unique.');
    });
  });

  /* ---------- Inscription ---------- */
  var regData=null;
  function rv(id){ return $(id).value.trim(); }
  function rerr(id,m){ $('e_'+id).textContent=m||''; return !m; }
  function regStep(n){
    $('regStep1').hidden=n!==1; $('regStep2').hidden=n!==2;
    [].forEach.call($('regTl').children,function(li,i){ li.className=i+1===n?'on':(i+1<n?'done':''); });
  }
  function sendLink(){
    return sb.auth.signInWithOtp({ email:regData.email, options:{ shouldCreateUser:true, emailRedirectTo:BASE,
      data:{ prenom:regData.prenom, nom:regData.nom, societe:regData.societe, departement:regData.dept, telephone:regData.tel } } });
  }
  $('regForm').addEventListener('submit',function(e){
    e.preventDefault(); var f=this, ok=true;
    ok=rerr('prenom',rv('r_prenom')?'':t('Renseignez votre prénom.'))&&ok;
    ok=rerr('nom',rv('r_nom')?'':t('Renseignez votre nom.'))&&ok;
    ok=rerr('societe',rv('r_societe')?'':t('Renseignez le nom de la société.'))&&ok;
    ok=rerr('dept',$('r_dept').value?'':t('Choisissez votre département.'))&&ok;
    ok=rerr('email',/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rv('r_email'))?'':t('Saisissez une adresse e-mail valide, par exemple prenom.nom@societe.com.'))&&ok;
    var tel=rv('r_tel'); ok=rerr('tel',!tel||/^\+?[0-9 ().-]{7,20}$/.test(tel)?'':t('Numéro non reconnu : chiffres, espaces et un + éventuel.'))&&ok;
    ok=rerr('cgu',$('r_cgu').checked?'':t('Cochez la case pour continuer.'))&&ok;
    rerr('reg','');
    if(!ok) return;
    regData={prenom:rv('r_prenom'),nom:rv('r_nom'),societe:rv('r_societe'),dept:$('r_dept').value,email:rv('r_email').toLowerCase(),tel:tel};
    busy(f,true);
    sendLink().then(function(r){
      busy(f,false);
      if(r.error){ rerr('reg',fr(r.error)); return; }
      $('regSentTo').textContent=regData.email; $('regResendMsg').textContent=''; regStep(2);
    });
  });
  $('regBack').addEventListener('click',function(){ regStep(1); });
  $('regResend').addEventListener('click',function(){
    var b=this; b.disabled=true;
    sendLink().then(function(r){ b.disabled=false; $('regResendMsg').textContent=r.error?fr(r.error):t('Nouveau lien envoyé. Le précédent ne fonctionne plus.'); });
  });

  /* ---------- Choix du mot de passe ---------- */
  function score(p){ var s=0; if(p.length>=12)s++; if(p.length>=16)s++; if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++; if(/\d/.test(p)&&/[^A-Za-z0-9]/.test(p))s++; return p.length<12?Math.min(s,1):s; }
  function pwHint(){
    var v=$('pw1').value, s=score(v);
    [].forEach.call(document.querySelectorAll('.meter i'),function(b,i){ b.className=i<s?'on'+s:''; });
    $('pwHint').textContent=!v?t('Mélangez majuscules, minuscules, chiffres et symboles, ou choisissez une longue phrase.'):(s<=1?t('Trop court ou trop simple.'):s===2?t('Correct. Ajoutez de la longueur pour plus de sécurité.'):t('Bon niveau.'));
  }
  $('pw1').addEventListener('input',pwHint);
  $('pwForm').addEventListener('submit',function(e){
    e.preventDefault(); var f=this, a=$('pw1').value, b=$('pw2').value, ok=true;
    $('e_pw1').textContent=a.length<12?t('12 caractères minimum.'):''; if(a.length<12) ok=false;
    $('e_pw2').textContent=a!==b?t('Les deux mots de passe sont différents.'):''; if(a!==b) ok=false;
    $('e_pw').textContent='';
    if(!ok) return;
    busy(f,true);
    sb.auth.updateUser({password:a,data:{pw_set:true}}).then(function(r){
      busy(f,false);
      if(r.error){ $('e_pw').textContent=fr(r.error); return; }
      $('pw1').value=''; $('pw2').value='';
      var was=recovery; recovery=false;
      return sb.auth.getSession().then(function(s){ return refreshSession(s.data.session); }).then(function(){
        log(was?'mot_de_passe_reinitialise':'compte_active'); toast(was?t('Mot de passe modifié.'):t('Votre accès est activé.')); go('calculateur');
      });
    });
  });

  /* ---------- Administration : connexion avec double authentification ---------- */
  var admStage='creds';
  function resetAdminForm(){
    var signedAdmin=session&&isAdmin()&&pwSet();
    admStage=signedAdmin?'mfa':'creds';
    $('a_err').textContent='';
    if(signedAdmin) prepareMfa(); else { $('admCreds').hidden=false; $('admEnroll').hidden=true; $('admCodeW').hidden=true; $('admBtn').textContent=t('Se connecter'); }
  }
  function prepareMfa(){
    $('admCreds').hidden=true; $('admCodeW').hidden=false; $('admBtn').textContent=t('Valider le code');
    return sb.auth.mfa.listFactors().then(function(r){
      if(r.error){ $('a_err').textContent=fr(r.error); return; }
      var verified=(r.data.totp||[]).filter(function(f){return f.status==='verified'})[0];
      if(verified){ admFactor=verified.id; $('admEnroll').hidden=true; setTimeout(function(){$('a_code').focus()},0); return; }
      var stale=(r.data.all||[]).filter(function(f){return f.status!=='verified'});
      return Promise.all(stale.map(function(f){ return sb.auth.mfa.unenroll({factorId:f.id}); })).then(function(){
        return sb.auth.mfa.enroll({factorType:'totp',friendlyName:'Vision Path admin'});
      }).then(function(en){
        if(en.error){ $('a_err').textContent=fr(en.error); return; }
        admFactor=en.data.id; $('admQr').src=en.data.totp.qr_code; $('admSecret').textContent=en.data.totp.secret; $('admEnroll').hidden=false;
      });
    });
  }
  $('admForm').addEventListener('submit',function(e){
    e.preventDefault(); var f=this; $('a_err').textContent='';
    if(admStage==='creds'){
      var em=$('a_email').value.trim(), pw=$('a_pw').value;
      if(!em||!pw){ $('a_err').textContent=t('Saisissez l\'adresse et le mot de passe.'); return; }
      try{ localStorage.setItem('lp_remember','0'); }catch(x){}
      busy(f,true);
      sb.auth.signInWithPassword({email:em,password:pw}).then(function(r){
        if(r.error){ busy(f,false); $('a_err').textContent=fr(r.error); return; }
        $('a_pw').value='';
        return (pwSet()?Promise.resolve():sb.auth.updateUser({data:{pw_set:true}})).then(function(){ return sb.auth.getSession(); }).then(function(s){ return refreshSession(s.data.session); }).then(function(){
          busy(f,false);
          if(!isAdmin()){ log('connexion_admin_refusee'); return sb.auth.signOut().then(function(){ session=null; profile=null; $('a_err').textContent=t('Ce compte n\'a pas les droits d\'administration.'); }); }
          admStage='mfa'; return prepareMfa();
        });
      });
    } else {
      var code=$('a_code').value.replace(/\s/g,'');
      if(!/^\d{6}$/.test(code)){ $('a_err').textContent=t('Saisissez les 6 chiffres affichés dans l\'application.'); return; }
      busy(f,true);
      sb.auth.mfa.challengeAndVerify({factorId:admFactor,code:code}).then(function(r){
        busy(f,false);
        if(r.error){ $('a_err').textContent=fr(r.error); return; }
        $('a_code').value='';
        return sb.auth.getSession().then(function(s){ return refreshSession(s.data.session); }).then(function(){ log('connexion_admin'); go('admin/tableau'); });
      });
    }
  });
  /* déconnexion après 30 minutes d'inactivité en administration */
  var admT=null, admOn=false;
  function admBump(){ if(!admOn) return; clearTimeout(admT); admT=setTimeout(function(){ toast(t('Session administrateur fermée après 30 minutes d\'inactivité.')); log('deconnexion_inactivite'); sb.auth.signOut().then(function(){ session=null; profile=null; go('admin'); }); }, 30*60*1000); }
  function adminTimer(on){ admOn=on; if(on) admBump(); else clearTimeout(admT); }
  ['click','keydown','scroll','pointermove'].forEach(function(ev){ document.addEventListener(ev,admBump,{passive:true}); });

  /* ---------- Tableau de bord admin ---------- */
  var AUDIT_LABEL={connexion:'connexion',connexion_admin:'connexion administrateur',connexion_admin_refusee:'connexion administrateur refusée',compte_active:'compte activé',
    mot_de_passe_reinitialise:'mot de passe réinitialisé',projet_enregistre:'projet enregistré',projet_supprime:'projet supprimé',accord_donne:'accord donné',accord_retire:'accord retiré',
    profil_modifie:'profil modifié',deconnexion:'déconnexion',deconnexion_inactivite:'déconnexion après inactivité',bot_role_modifie:'rôle modifié (Telegram)',bot_compte_bloque:'compte bloqué (Telegram)',bot_compte_debloque:'compte débloqué (Telegram)',
    demande_projet:'demande de projet envoyée',demande_statut:'statut de demande modifié'};
  var admUsers=[], admCons={}, admAuditRows=null;
  function renderAudit(){
    if(!admAuditRows) return;
    $('admAudit').innerHTML=admAuditRows.length?admAuditRows.map(function(a){ return '<li>'+esc(date(a.at))+' · '+esc(t(a.label||AUDIT_LABEL[a.action]||a.action.replace(/_/g,' ')))+' · '+esc(a.name)+(a.ip?' · '+esc(a.ip):'')+'</li>'; }).join(''):'<li>'+t('Aucune entrée pour l\'instant.')+'</li>';
  }
  /* Démonstration : tableau de bord rempli d'exemples fictifs, sans base de données */
  function loadAdminDemo(){
    $('admWho').textContent=t('Aperçu (démonstration)');
    var now=Date.now(), d=function(h){ return new Date(now-h*3600e3).toISOString(); };
    admUsers=[
      {id:'d1',prenom:'Camille',nom:'Exemple',societe:'Société A',departement:'Qualité',role:'admin',created_at:d(400)},
      {id:'d2',prenom:'Julien',nom:'Exemple',societe:'Société B',departement:'Bureau d\'études',role:'editeur_catalogue',created_at:d(120)},
      {id:'d3',prenom:'Sarah',nom:'Exemple',societe:'Société C',departement:'Intégration, projets',role:'utilisateur',created_at:d(30)},
      {id:'d4',prenom:'Marc',nom:'Exemple',societe:'Société D',departement:'Production',role:'utilisateur',created_at:d(5)}
    ];
    admCons={d2:['ia','bureau_etudes'],d3:['ia']};
    $('stUsers').textContent='4'; $('stAdmins').textContent='2'; $('stIa').textContent='2'; $('stBe').textContent='1';
    var A=[[0.2,'connexion admin','Camille Exemple'],[3,'projet enregistré','Sarah Exemple'],[5,'compte activé','Marc Exemple'],[26,'accord donné','Julien Exemple']];
    admAuditRows=A.map(function(a){ return {at:d(a[0]),label:a[1],name:a[2]}; });
    renderAudit();
    renderUsers();
    admReqDemo();
  }
  function loadAdmin(){
    if(DEMO) return loadAdminDemo();
    var p=profile||{}; $('admWho').textContent=((p.prenom||'')+' '+(p.nom||'')).trim()||t('Administrateur');
    Promise.all([
      sb.from('profiles').select('*').order('created_at',{ascending:false}),
      sb.from('consents').select('*'),
      sb.from('audit_log').select('*').order('at',{ascending:false}).limit(12)
    ]).then(function(r){
      var err=r[0].error||r[1].error||r[2].error; if(err){ toast(fr(err)); }
      admUsers=r[0].data||[]; admCons={};
      (r[1].data||[]).forEach(function(c){ if(c.granted){ (admCons[c.user_id]=admCons[c.user_id]||[]).push(c.kind); } });
      $('stUsers').textContent=admUsers.length;
      $('stAdmins').textContent=admUsers.filter(function(u){return u.role!=='utilisateur'}).length;
      $('stIa').textContent=(r[1].data||[]).filter(function(c){return c.granted&&c.kind==='ia'}).length;
      $('stBe').textContent=(r[1].data||[]).filter(function(c){return c.granted&&c.kind==='bureau_etudes'}).length;
      var names={}; admUsers.forEach(function(u){ names[u.id]=((u.prenom||'')+' '+(u.nom||'')).trim(); });
      var au=r[2].data||[];
      admAuditRows=au.map(function(a){ return {at:a.at,action:a.action,name:names[a.actor]||'—',ip:a.ip}; });
      renderAudit();
      renderUsers();
    });
    loadAdminReqs();
  }
  var ROLE={utilisateur:['utilisateur',''],editeur_catalogue:['éditeur catalogue','neutral'],admin:['administrateur','ok']};
  function renderUsers(){
    var q=$('admQ').value.trim().toLowerCase();
    var rows=admUsers.filter(function(u){ return !q||[u.prenom,u.nom,u.societe,u.departement,u.telephone].join(' ').toLowerCase().indexOf(q)>=0; });
    $('admRows').innerHTML=rows.length?rows.map(function(u){
      var r=ROLE[u.role]||[u.role,''], c=(admCons[u.id]||[]).map(function(k){return k==='ia'?t('IA'):t('mise en relation')}).join(' · ')||t('aucun');
      return '<tr><td><div style="font-weight:500">'+esc((u.prenom+' '+u.nom).trim()||'—')+'</div>'+(u.telephone?'<div class="mono muted" style="font-size:12px">'+esc(u.telephone)+'</div>':'')+'</td><td>'+esc(t(u.societe))+'</td><td class="muted">'+esc(t(u.departement))+'</td><td><span class="pill '+r[1]+'">'+esc(t(r[0]))+'</span></td><td class="num muted">'+esc(c)+'</td><td class="num muted">'+esc(date(u.created_at))+'</td></tr>';
    }).join(''):'<tr><td colspan="6" class="muted">'+(q?t('Aucun utilisateur pour cette recherche.'):t('Aucun utilisateur.'))+'</td></tr>';
  }
  $('admQ').addEventListener('input',renderUsers);

  /* ---------- Mon compte : projets, accords, profil ---------- */
  var projects=[], projectsLoaded=false;
  function renderProjects(){
    if(!projectsLoaded) return;
    $('accProjects').innerHTML=projects.length?'<div class="scroll"><table class="t cards"><thead><tr><th>'+t('Projet')+'</th><th>'+t('Outil')+'</th><th>'+t('Date')+'</th><th></th></tr></thead><tbody>'+projects.map(function(x){
      return '<tr><td style="font-weight:500;white-space:normal">'+esc(x.name||t('Sans nom'))+'</td><td class="muted"><span class="lbl">'+t('Outil')+' </span>'+(x.tool==='optique'?t('optique conseillée'):t('calculateur complet'))+'</td><td class="num muted"><span class="lbl">'+t('Date')+' </span>'+esc(date(x.created_at))+'</td><td class="n"><button class="btn sm" type="button" data-open="'+x.id+'">'+t('Ouvrir')+'</button> <button class="btn sm ghost" type="button" data-del="'+x.id+'">'+t('Supprimer')+'</button></td></tr>';
    }).join('')+'</tbody></table></div>':'<div class="empty">'+t('Aucun projet. Utilisez « Enregistrer le projet » dans un calculateur.')+'</div>';
  }
  function loadAccount(){
    var p=profile||{};
    $('accName').textContent=((p.prenom||'')+' '+(p.nom||'')).trim()||t('Mon compte');
    $('accSub').textContent=[session&&session.user.email,p.societe,p.departement].filter(Boolean).join(' · ');
    $('ac_prenom').value=p.prenom||''; $('ac_nom').value=p.nom||''; $('ac_societe').value=p.societe||''; $('ac_dept').value=p.departement||''; $('ac_tel').value=p.telephone||'';
    sb.from('projects').select('id,tool,name,inputs,created_at').order('created_at',{ascending:false}).then(function(r){
      projects=r.data||[]; projectsLoaded=true;
      renderProjects();
    });
    sb.from('consents').select('*').then(function(r){
      var g={}; (r.data||[]).forEach(function(c){ g[c.kind]=c.granted; });
      [].forEach.call(document.querySelectorAll('[data-consent]'),function(cb){ cb.checked=!!g[cb.dataset.consent]; });
    });
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest) return;
    var o=e.target.closest('[data-open]');
    if(o){ var x=projects.filter(function(p){return p.id===o.dataset.open})[0]; if(!x) return;
      if(x.tool==='optique'){ window.LumenOptique.load(x.inputs); go('optique'); } else { window.LumenCalc.load(x.inputs); go('calculateur'); } return; }
    var d=e.target.closest('[data-del]');
    if(d){ if(!window.confirm(t('Supprimer ce projet ? Cette action est définitive.'))) return;
      sb.from('projects').delete().eq('id',d.dataset.del).then(function(r){ if(r.error) return toast(fr(r.error)); log('projet_supprime'); loadAccount(); }); }
  });
  document.addEventListener('change',function(e){
    var cb=e.target.closest&&e.target.closest('[data-consent]'); if(!cb) return;
    $('accConsentMsg').textContent=t('Enregistrement…');
    sb.from('consents').upsert({user_id:session.user.id,kind:cb.dataset.consent,granted:cb.checked,updated_at:new Date().toISOString()}).then(function(r){
      if(r.error){ cb.checked=!cb.checked; $('accConsentMsg').textContent=fr(r.error); return; }
      log(cb.checked?'accord_donne':'accord_retire',{kind:cb.dataset.consent}); $('accConsentMsg').textContent=cb.checked?t('Accord enregistré.'):t('Accord retiré.');
    });
  });
  $('accForm').addEventListener('submit',function(e){
    e.preventDefault(); var f=this; busy(f,true); $('accMsg').textContent='';
    var v={prenom:$('ac_prenom').value.trim(),nom:$('ac_nom').value.trim(),societe:$('ac_societe').value.trim(),departement:$('ac_dept').value.trim(),telephone:$('ac_tel').value.trim()||null};
    sb.from('profiles').update(v).eq('id',session.user.id).then(function(r){
      busy(f,false); if(r.error){ $('accMsg').textContent=fr(r.error); return; }
      log('profil_modifie'); loadProfile().then(loadAccount); $('accMsg').textContent=t('Profil enregistré.');
    });
  });

  /* ---------- Composants : demande de projet et de sourcing ----------
     Les libellés sont enregistrés en français (clés des dictionnaires) : le tableau de bord
     et le bot Telegram les lisent tels quels ; l'interface les affiche traduits avec t(). */
  var RQ_ENV=[['','Choisir…'],['propre','Intérieur propre'],['poussiere','Atelier poussiéreux'],['projections','Projections d\'eau ou d\'huile'],['lavage','Lavage haute pression'],['exterieur','Extérieur'],['autre','Autre']];
  var RQ_ECH=[['','Choisir…'],['1m','Moins d\'un mois'],['1-3m','1 à 3 mois'],['3-6m','3 à 6 mois'],['6m+','Plus de 6 mois'],['adefinir','À définir']];
  var RQ_BUD=[['','Choisir…'],['lt5k','Moins de 5 000 €'],['5-15k','5 000 à 15 000 €'],['15-50k','15 000 à 50 000 €'],['gt50k','Plus de 50 000 €'],['adefinir','À définir']];
  var RQ_COMPS=['Caméra','Objectif','Filtre','Éclairage','Câbles et connectique','Boîtier / protection','Support et fixation mécanique','PC industriel / carte d\'acquisition','Logiciel de vision','Intégration et mise en service'];
  var RQ_LEVEL=[['conseil','Conseil uniquement','Nous étudions votre besoin et vous recommandons les composants.'],['sourcing','Sourcing des composants','Nous sélectionnons, chiffrons et fournissons les composants.'],['integration','Sourcing et aide à l\'intégration','Nous fournissons les composants et vous aidons à les mettre en service.']];
  var RQ_PREF=[['email','E-mail'],['telephone','Téléphone'],['visio','Visioconférence']];
  var RQ_STATUS=[['nouvelle','nouvelle','neutral'],['en_cours','en cours','warn'],['devis_envoye','devis envoyé','ok'],['close','close','']];
  var RQ_TOOL={calculateur:'Calculateur complet',optique:'Optique conseillée',projet:'Projet enregistré'};
  function fk(s){ s=String(s||'').trim(); return I.key(s)||s; }
  /* les 27 applications du calculateur, lues dans ses puces (libellés français) */
  var RQ_APPS=[].map.call(document.querySelectorAll('#form .pgrp'),function(g){
    return { t:fk(g.querySelector('.pgrp-t').textContent), items:[].map.call(g.querySelectorAll('[data-p]'),function(c){ return [c.dataset.p,fk(c.textContent)]; }).filter(function(x){ return x[0]!=='autre'; }) };
  }).filter(function(g){ return g.items.length; });
  var RQ_APP_LABEL={}; RQ_APPS.forEach(function(g){ g.items.forEach(function(x){ RQ_APP_LABEL[x[0]]=x[1]; }); });
  function lookup(list,k,col){ for(var i=0;i<list.length;i++) if(list[i][0]===k) return list[i][col||1]; return null; }
  function rqOpts(list){ return list.map(function(o){ return '<option value="'+esc(o[0])+'">'+esc(t(o[1]))+'</option>'; }).join(''); }
  function rqFill(id,html){ var el=$(id), v=el.value; el.innerHTML=html; el.value=v; if(el.selectedIndex<0) el.selectedIndex=0; }
  function rqPill(s){ var x=RQ_STATUS.filter(function(r){ return r[0]===s; })[0]||[s,s,'']; return '<span class="pill '+x[2]+'">'+esc(t(x[1]))+'</span>'; }
  function rqLevel(so){ return so?(lookup(RQ_LEVEL,so.level)||so.level||'oui'):null; }

  function rqBuild(){
    rqFill('rq_app','<option value="">'+esc(t('Choisir une application…'))+'</option>'+RQ_APPS.map(function(g){ return '<optgroup label="'+esc(t(g.t))+'">'+rqOpts(g.items)+'</optgroup>'; }).join('')+'<optgroup label="'+esc(t('Votre besoin'))+'"><option value="autre">'+esc(t('Autre application…'))+'</option></optgroup>');
    rqFill('rq_env',rqOpts(RQ_ENV)); rqFill('rq_echeance',rqOpts(RQ_ECH)); rqFill('rq_budget',rqOpts(RQ_BUD));
    var keep=function(name){ var m={}; [].forEach.call(document.querySelectorAll('[name='+name+']'),function(i){ m[i.value]=i.checked; }); return m; };
    var c=keep('rq_comp'), l=keep('rq_level'), p=keep('rq_pref');
    var lv=Object.keys(l).filter(function(k){return l[k]})[0]||'sourcing', pf=Object.keys(p).filter(function(k){return p[k]})[0]||'email';
    $('rqComps').innerHTML=RQ_COMPS.map(function(x){ return '<label class="opt opt-c"><input type="checkbox" name="rq_comp" value="'+esc(x)+'"'+(c[x]?' checked':'')+'><span class="opt-b"><b>'+esc(t(x))+'</b></span></label>'; }).join('');
    $('rqLevels').innerHTML=RQ_LEVEL.map(function(x){ return '<label class="opt"><input type="radio" name="rq_level" value="'+x[0]+'"'+(lv===x[0]?' checked':'')+'><span class="opt-b"><b>'+esc(t(x[1]))+'</b><span class="opt-d">'+esc(t(x[2]))+'</span></span></label>'; }).join('');
    /* I18N.apply ne traduit pas les zones de texte : leurs exemples sont posés ici */
    $('rq_desc').placeholder=t('Ce que le poste doit contrôler, les pièces, les défauts recherchés, l\'existant sur la ligne…');
    $('rq_constraints').placeholder=t('Fournisseurs référencés, matériel déjà en place, normes, délais d\'approvisionnement…');
    $('rqPref').innerHTML=RQ_PREF.map(function(x){ return '<label class="rchip"><input type="radio" name="rq_pref" value="'+x[0]+'"'+(pf===x[0]?' checked':'')+'><span>'+esc(t(x[1]))+'</span></label>'; }).join('');
  }
  function radio(name){ var r=document.querySelector('[name='+name+']:checked'); return r?r.value:''; }

  /* calcul joint : aperçu du calcul en cours ou d'un projet enregistré */
  var rqProjects=[], rqRows=[], rqLoaded=false;
  function specHead(s,n){ return String(s||'').split('\n').filter(function(l){ return l.trim(); }).slice(0,n).join('\n'); }
  function prevHtml(st,none){ return st?'<span class="opt-t">'+esc(st.title||'')+'</span><pre>'+esc(specHead(st.spec,3))+'</pre>':esc(none); }
  function curCalc(tool){ var m=tool==='optique'?window.LumenOptique:window.LumenCalc; return m&&m.state?m.state():null; }
  function rqProject(){ var id=$('rq_proj').value; return rqProjects.filter(function(p){ return p.id===id; })[0]||null; }
  function rqCalcRefresh(){
    var c=curCalc('calculateur'), o=curCalc('optique');
    $('rq_calcC').disabled=!c; $('rq_calcCPrev').innerHTML=prevHtml(c,t('Aucun calcul en cours.'));
    $('rq_calcO').disabled=!o; $('rq_calcOPrev').innerHTML=prevHtml(o,t('Aucun calcul en cours.'));
    rqFill('rq_proj',rqProjects.map(function(p){ return '<option value="'+esc(p.id)+'">'+esc((p.name||t('Sans nom'))+' · '+date(p.created_at))+'</option>'; }).join(''));
    $('rq_calcP').disabled=!rqProjects.length;
    var pr=rqProject();
    $('rq_calcPPrev').innerHTML=!rqProjects.length?esc(DEMO?t('Disponible sur le site en ligne, avec vos projets enregistrés.'):t('Aucun projet enregistré.')):
      (radio('rq_calc')==='projet'&&pr?prevHtml({title:pr.name||t('Sans nom'),spec:pr.results&&pr.results.spec},''):esc(t('Projets enregistrés : {n}',{n:rqProjects.length})));
    var on=document.querySelector('[name=rq_calc]:checked'); if(!on||on.disabled) document.querySelector('[name=rq_calc][value=aucun]').checked=true;
    $('rq_projW').hidden=radio('rq_calc')!=='projet';
  }
  function rqCalcSnapshot(){
    var k=radio('rq_calc');
    if(k==='calculateur'||k==='optique'){ var s=curCalc(k); return s?{tool:k,title:s.title||null,spec:s.spec||null,summary:s.summary||null,inputs:s.inputs||null}:null; }
    if(k==='projet'){ var p=rqProject(); return p?{tool:'projet',title:p.name||null,spec:(p.results&&p.results.spec)||null,summary:(p.results&&p.results.summary)||null,inputs:p.inputs||null}:null; }
    return null;
  }

  function rqSrcToggle(){ var on=$('rq_src').checked; $('rqSrcBox').hidden=!on; $('rqSrcCard').classList.toggle('on',on); if(!on) rqErr('rq_comps',''); }
  function rqAppToggle(){ var o=$('rq_app').value==='autre'; $('rq_appOtherW').hidden=!o; $('rq_appOther').required=o; if(!o) rqErr('rq_appOther',''); }
  function rqErr(id,m){ var e=$('e_'+id), f=$(id); if(e) e.textContent=m||''; if(f){ if(m) f.setAttribute('aria-invalid','true'); else f.removeAttribute('aria-invalid'); } return !m; }
  function rqPrefill(){
    var p=profile||{}, set=function(id,v){ if(!$(id).value&&v) $(id).value=v; };
    set('rq_prenom',p.prenom); set('rq_nom',p.nom); set('rq_societe',p.societe); set('rq_fonction',p.departement); set('rq_tel',p.telephone);
    var last=rqRows[0]&&rqRows[0].contact; if(last){ set('rq_pays',last.pays); set('rq_fonction',last.fonction); }
    if(!DEMO) $('rq_email').value=session&&session.user.email||'';
  }
  function rqRenderList(){
    if(!rqLoaded) return;
    if(!rqRows.length){ $('rqList').innerHTML='<div class="empty">'+esc(t('Aucune demande pour l\'instant. Vos demandes envoyées apparaîtront ici, avec leur statut.'))+'</div>'; return; }
    $('rqList').innerHTML='<div class="scroll"><table class="t cards rq-list-t"><thead><tr><th>'+t('Projet')+'</th><th>'+t('Application')+'</th><th>'+t('Sourcing')+'</th><th>'+t('Date')+'</th><th>'+t('Statut')+'</th></tr></thead><tbody>'+rqRows.map(function(r){
      var p=r.project||{}, lv=rqLevel(r.sourcing);
      return '<tr><td style="font-weight:500;white-space:normal">'+esc(p.name||t('Sans nom'))+'</td><td class="muted" style="white-space:normal"><span class="lbl">'+t('Application')+' </span>'+esc(t(p.application||'—'))+'</td><td class="muted" style="white-space:normal"><span class="lbl">'+t('Sourcing')+' </span>'+esc(lv?t(lv):t('non'))+'</td><td class="num muted"><span class="lbl">'+t('Date')+' </span>'+esc(date(r.created_at))+'</td><td>'+rqPill(r.status)+'</td></tr>';
    }).join('')+'</tbody></table></div>';
  }
  function loadComposants(){
    rqCalcRefresh();
    if(DEMO){ rqLoaded=true; rqRows=[]; rqRenderList(); rqPrefill(); return; }
    if(!sb||!session) return;
    rqPrefill();
    sb.from('projects').select('id,tool,name,inputs,results,created_at').order('created_at',{ascending:false}).then(function(r){ rqProjects=r.data||[]; rqCalcRefresh(); });
    sb.from('project_requests').select('id,created_at,status,contact,project,sourcing').eq('owner',session.user.id).order('created_at',{ascending:false}).then(function(r){
      if(r.error){ $('rqList').innerHTML='<div class="empty">'+esc(fr(r.error))+'</div>'; return; }
      rqRows=r.data||[]; rqLoaded=true; rqRenderList(); rqPrefill();
    });
  }
  function rqReset(){
    ['rq_name','rq_appOther','rq_desc','rq_postes','rq_cadence','rq_constraints'].forEach(function(id){ $(id).value=''; });
    ['rq_app','rq_env','rq_echeance','rq_budget'].forEach(function(id){ $(id).selectedIndex=0; });
    document.querySelector('[name=rq_calc][value=aucun]').checked=true;
    [].forEach.call(document.querySelectorAll('[name=rq_comp]'),function(i){ i.checked=false; });
    document.querySelector('[name=rq_level][value=sourcing]').checked=true;
    document.querySelector('[name=rq_pref][value=email]').checked=true;
    $('rq_src').checked=true; $('rq_consent').checked=false;
    rqAppToggle(); rqSrcToggle(); rqCalcRefresh();
  }
  var EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, TEL=/^\+?[0-9 ().-]{7,20}$/;
  $('rq_app').addEventListener('change',rqAppToggle);
  $('rq_src').addEventListener('change',rqSrcToggle);
  $('rqCalc').addEventListener('change',rqCalcRefresh);
  $('rqForm').addEventListener('input',function(e){ if(e.target.id&&e.target.getAttribute('aria-invalid')) rqErr(e.target.id,''); if(e.target.name==='rq_comp') rqErr('rq_comps',''); });
  $('rqForm').addEventListener('change',function(e){ if(e.target.id==='rq_consent'&&e.target.checked) rqErr('rq_consent',''); if(e.target.name==='rq_level'&&e.target.value==='conseil') rqErr('rq_comps',''); });
  $('rqForm').addEventListener('submit',function(e){
    e.preventDefault(); var f=this, bad=[], v=function(id){ return $(id).value.trim(); };
    var chk=function(id,m){ if(!rqErr(id,m)) bad.push(id); };
    var src=$('rq_src').checked, level=radio('rq_level'), pref=radio('rq_pref'), app=$('rq_app').value, tel=v('rq_tel'), postes=v('rq_postes');
    var comps=[].filter.call(document.querySelectorAll('[name=rq_comp]'),function(i){ return i.checked; }).map(function(i){ return i.value; });
    chk('rq_prenom',v('rq_prenom')?'':t('Renseignez votre prénom.'));
    chk('rq_nom',v('rq_nom')?'':t('Renseignez votre nom.'));
    chk('rq_societe',v('rq_societe')?'':t('Renseignez le nom de la société.'));
    chk('rq_email',EMAIL.test(v('rq_email'))?'':t('Saisissez une adresse e-mail valide.'));
    chk('rq_tel',tel&&!TEL.test(tel)?t('Numéro non reconnu : chiffres, espaces et un + éventuel.'):(!tel&&src&&pref==='telephone'?t('Indiquez un numéro pour être rappelé par téléphone.'):''));
    chk('rq_name',v('rq_name')?'':t('Donnez un nom à votre projet.'));
    chk('rq_app',app?'':t('Choisissez une application, ou « Autre application… ».'));
    if(app==='autre') chk('rq_appOther',v('rq_appOther')?'':t('Précisez l\'application.'));
    chk('rq_desc',v('rq_desc').length>=10?'':t('Décrivez votre projet en quelques phrases.'));
    chk('rq_postes',!postes||(/^\d+$/.test(postes)&&+postes>=1&&+postes<=999)?'':t('Indiquez un nombre entier entre 1 et 999.'));
    if(src&&level!=='conseil'&&!comps.length){ rqErr('rq_comps',t('Cochez au moins un composant, ou choisissez « Conseil uniquement ».')); bad.push('rqComps'); } else rqErr('rq_comps','');
    chk('rq_consent',$('rq_consent').checked?'':t('Cochez la case pour envoyer la demande.'));
    $('rqMsg').className='msg'; $('rqMsg').innerHTML='';
    if(bad.length){ var first=$(bad[0]); var fo=first.matches('input,select,textarea')?first:first.querySelector('input'); first.scrollIntoView({block:'center',behavior:'smooth'}); if(fo) fo.focus({preventScroll:true}); return; }
    var opt=function(id,list){ var k=$(id).value; return k?lookup(list,k):null; };
    var row={
      contact:{ prenom:v('rq_prenom'), nom:v('rq_nom'), societe:v('rq_societe'), fonction:v('rq_fonction')||null, email:v('rq_email').toLowerCase(), telephone:tel||null, pays:v('rq_pays')||null },
      project:{ name:v('rq_name'), application:app==='autre'?v('rq_appOther'):RQ_APP_LABEL[app], application_key:app, description:v('rq_desc'), postes:postes?+postes:null, cadence:v('rq_cadence')||null,
        environnement:opt('rq_env',RQ_ENV), echeance:opt('rq_echeance',RQ_ECH), budget:opt('rq_budget',RQ_BUD), lang:I.lang },
      sourcing:src?{ components:comps, level:level, constraints:v('rq_constraints')||null, contact_pref:pref }:null,
      calc:rqCalcSnapshot()
    };
    if(DEMO){ toast(t('Démonstration : l\'envoi des demandes fonctionne sur le site en ligne.')); return; }
    busy(f,true);
    sb.from('project_requests').insert(row).select('id').single().then(function(r){
      busy(f,false);
      if(r.error){ $('rqMsg').className='msg bad'; $('rqMsg').textContent=fr(r.error); return; }
      var id=r.data&&r.data.id, p=row.project, lv=rqLevel(row.sourcing);
      log('demande_projet',{id:id,sourcing:!!row.sourcing});
      $('rqMsg').className='msg ok';
      $('rqMsg').innerHTML='<b>'+esc(t('Demande envoyée.'))+'</b> '+esc(t('Nous étudions « {name} » et revenons vers vous rapidement.',{name:p.name}))
        +'<ul class="rq-sum">'+[['Application',t(p.application)],['Postes',p.postes],['Sourcing',lv?t(lv)+(row.sourcing.components.length?' · '+t('composants : {n}',{n:row.sourcing.components.length}):''):t('non')],['Calcul joint',row.calc?(row.calc.title||t(RQ_TOOL[row.calc.tool])):null]].filter(function(x){ return x[1]; }).map(function(x){ return '<li>'+esc(t('{k} : {v}',{k:t(x[0]),v:x[1]}))+'</li>'; }).join('')+'</ul>';
      rqReset();
      $('rqMsg').scrollIntoView({block:'center',behavior:'smooth'});
      rqRows.unshift({id:id,created_at:new Date().toISOString(),status:'nouvelle',contact:row.contact,project:row.project,sourcing:row.sourcing}); rqLoaded=true; rqRenderList();
      loadComposants();
    });
  });
  rqBuild(); rqAppToggle(); rqSrcToggle();
  if(DEMO){ $('rq_email').readOnly=false; $('rq_email').placeholder='prenom.nom@societe.com'; $('rq_emailHint').hidden=true; }

  /* ---------- Administration : demandes de projet ---------- */
  var admReqs=[], admReqOpen={};
  function kv(rows){ rows=rows.filter(function(r){ return r[1]!=null&&r[1]!==''; }); return rows.length?'<dl class="kv">'+rows.map(function(r){ return '<dt>'+esc(t(r[0]))+'</dt><dd>'+(r[2]?r[1]:esc(r[1]))+'</dd>'; }).join('')+'</dl>':'<p class="muted">—</p>'; }
  function renderAdminReqs(){
    var n=function(s){ return admReqs.filter(function(r){ return r.status===s; }).length; };
    $('stRqNew').textContent=n('nouvelle'); $('stRqCur').textContent=n('en_cours'); $('stRqQuote').textContent=n('devis_envoye');
    $('stRqSrc').textContent=admReqs.filter(function(r){ return r.sourcing; }).length;
    $('admReqNav').textContent=n('nouvelle'); $('admReqNav').hidden=!n('nouvelle');
    $('admReqRows').innerHTML=admReqs.length?admReqs.map(function(r){
      var c=r.contact||{}, p=r.project||{}, so=r.sourcing, lv=rqLevel(so), open=!!admReqOpen[r.id], did='rqd-'+r.id, who=((c.prenom||'')+' '+(c.nom||'')).trim()||'—';
      var main='<tr class="rq-row'+(open?' sel':'')+'" data-rqrow="'+esc(r.id)+'">'
        +'<td class="num muted c-date"><span class="lbl">'+t('Date')+' </span>'+esc(date(r.created_at))+'</td>'
        +'<td class="c-who" style="white-space:normal"><span class="lbl">'+t('Client')+' </span><span style="font-weight:500">'+esc(who)+'</span>'+(c.societe?'<div class="muted" style="font-size:13px">'+esc(t(c.societe))+'</div>':'')+'</td>'
        +'<td class="c-proj" style="white-space:normal"><button type="button" class="rq-tg" aria-expanded="'+open+'" aria-controls="'+did+'">'+esc(p.name?t(p.name):t('Sans nom'))+'</button></td>'
        +'<td class="muted" style="white-space:normal"><span class="lbl">'+t('Application')+' </span>'+esc(t(p.application||'—'))+'</td>'
        +'<td class="muted" style="white-space:normal"><span class="lbl">'+t('Sourcing')+' </span>'+esc(lv?t(lv):t('non'))+'</td>'
        +'<td class="num muted"><span class="lbl">'+t('Postes')+' </span>'+esc(p.postes||'—')+'</td>'
        +'<td class="muted" style="white-space:normal"><span class="lbl">'+t('Échéance')+' </span>'+esc(p.echeance?t(p.echeance):'—')+'</td>'
        +'<td class="c-st">'+rqPill(r.status)+'</td></tr>';
      var cl=r.calc, comps=so&&Array.isArray(so.components)?so.components:[];
      var det='<tr class="rq-det" id="'+did+'"'+(open?'':' hidden')+'><td colspan="8"><div class="rq-det-in">'
        +'<div class="rq-det-g">'
        +'<div><h3>'+t('Contact')+'</h3>'+kv([['Nom et prénom',who],['Société',c.societe?t(c.societe):null],['Fonction',c.fonction?t(c.fonction):null],['E-mail',c.email?'<a href="mailto:'+esc(c.email)+'">'+esc(c.email)+'</a>':null,1],['Téléphone',c.telephone?'<a href="tel:'+esc(String(c.telephone).replace(/[^0-9+]/g,''))+'">'+esc(c.telephone)+'</a>':null,1],['Pays',c.pays?t(c.pays):null],['Langue',p.lang?String(p.lang).toUpperCase():null]])+'</div>'
        +'<div><h3>'+t('Projet')+'</h3>'+kv([['Application',p.application?t(p.application):null],['Postes',p.postes],['Cadence',p.cadence],['Environnement',p.environnement?t(p.environnement):null],['Échéance',p.echeance?t(p.echeance):null],['Budget',p.budget?t(p.budget):null]])+'</div>'
        +'<div><h3>'+t('Sourcing')+'</h3>'+(so?kv([['Niveau',t(lv)],['Contact',so.contact_pref?t(lookup(RQ_PREF,so.contact_pref)||so.contact_pref):null]])
            +(comps.length?'<div class="chips rq-tags">'+comps.map(function(x){ return '<span class="pill neutral">'+esc(t(x))+'</span>'; }).join('')+'</div>':'')
            +(so.constraints?'<p class="rq-txt"><span class="muted">'+esc(t('Contraintes d\'achat'))+'</span>\n'+esc(t(so.constraints))+'</p>':''):'<p class="muted">'+esc(t('Pas de sourcing demandé.'))+'</p>')+'</div>'
        +'</div>'
        +(p.description?'<div><h3>'+t('Description')+'</h3><p class="rq-txt">'+esc(t(p.description))+'</p></div>':'')
        +(cl?'<div><h3>'+t('Calcul joint')+'</h3><p class="muted" style="font-size:14px">'+esc(t(RQ_TOOL[cl.tool]||cl.tool||''))+(cl.title?' · '+esc(t(cl.title)):'')+'</p>'+(cl.spec?'<pre class="spec-txt">'+esc(t(cl.spec))+'</pre>':'')+'</div>':'')
        +'<div class="rq-st"><label class="f" for="rqs-'+esc(r.id)+'">'+t('Statut de la demande')+'<select id="rqs-'+esc(r.id)+'" data-rqs="'+esc(r.id)+'">'+RQ_STATUS.map(function(s){ return '<option value="'+s[0]+'"'+(s[0]===r.status?' selected':'')+'>'+esc(t(s[1]))+'</option>'; }).join('')+'</select></label><span class="muted" id="rqm-'+esc(r.id)+'" role="status"></span>'
        +(r.updated_at&&r.updated_at!==r.created_at?'<span class="muted" style="font-size:13px">'+esc(t('Mise à jour le {d}',{d:date(r.updated_at)}))+'</span>':'')+'</div>'
        +'</div></td></tr>';
      return main+det;
    }).join(''):'<tr><td colspan="8" class="muted">'+t('Aucune demande pour l\'instant.')+'</td></tr>';
  }
  function loadAdminReqs(){
    sb.from('project_requests').select('*').order('created_at',{ascending:false}).limit(200).then(function(r){
      if(r.error){ toast(fr(r.error)); return; }
      admReqs=r.data||[]; renderAdminReqs();
    });
  }
  function admReqDemo(){
    var now=Date.now(), d=function(h){ return new Date(now-h*3600e3).toISOString(); };
    admReqs=[
      {id:'ex1',created_at:d(2),updated_at:d(2),status:'nouvelle',
        contact:{prenom:'Sarah',nom:'Exemple',societe:'Société C',fonction:'Intégration, projets',email:'sarah.exemple@example.com',telephone:'+33 1 23 45 67 89',pays:'France'},
        project:{name:'Contrôle des bouchons, ligne 2 (exemple)',application:'Présence / absence',application_key:'presence',description:'Exemple fictif : vérifier la présence et le serrage des bouchons sur des flacons de 50 ml, avant étiquetage.',postes:2,cadence:'120 pièces/min',environnement:'Lavage haute pression',echeance:'1 à 3 mois',budget:'5 000 à 15 000 €',lang:'fr'},
        sourcing:{components:['Caméra','Objectif','Éclairage','Boîtier / protection'],level:'integration',constraints:'Exemple : boîtier inox IP69K imposé.',contact_pref:'telephone'},
        calc:{tool:'calculateur',title:'Présence / absence',spec:'Exemple de spécification\nChamp 100 × 80 mm · distance 300 mm\nObjectif 16 mm, f/5,6',summary:null,inputs:null}},
      {id:'ex2',created_at:d(50),updated_at:d(20),status:'en_cours',
        contact:{prenom:'Marc',nom:'Exemple',societe:'Société D',fonction:'Production',email:'marc.exemple@example.com',telephone:null,pays:'Belgique'},
        project:{name:'Lecture DataMatrix sur pièces usinées (exemple)',application:'DataMatrix',application_key:'code',description:'Exemple fictif : lire des codes DataMatrix gravés laser sur des pièces en aluminium.',postes:1,cadence:null,environnement:'Atelier poussiéreux',echeance:'3 à 6 mois',budget:'À définir',lang:'fr'},
        sourcing:{components:[],level:'conseil',constraints:null,contact_pref:'visio'},calc:null}
    ];
    renderAdminReqs();
  }
  document.addEventListener('click',function(e){
    if(!e.target.closest) return;
    var row=e.target.closest('[data-rqrow]'); if(!row||e.target.closest('a,select,.rq-det')) return;
    var id=row.dataset.rqrow; admReqOpen[id]=!admReqOpen[id];
    var det=$('rqd-'+id), b=row.querySelector('.rq-tg');
    det.hidden=!admReqOpen[id]; row.classList.toggle('sel',!!admReqOpen[id]); b.setAttribute('aria-expanded',String(!!admReqOpen[id]));
  });
  document.addEventListener('change',function(e){
    var s=e.target.closest&&e.target.closest('[data-rqs]'); if(!s) return;
    var id=s.dataset.rqs, st=s.value, r=admReqs.filter(function(x){ return x.id===id; })[0]; if(!r) return;
    var done=function(){ r.status=st; r.updated_at=new Date().toISOString(); renderAdminReqs(); var n=$('rqs-'+id); if(n) n.focus(); var m=$('rqm-'+id); if(m) m.textContent=DEMO?t('Exemple : statut modifié sans enregistrement.'):t('Statut enregistré.'); };
    if(DEMO) return done();
    s.disabled=true;
    sb.from('project_requests').update({status:st,updated_at:new Date().toISOString()}).eq('id',id).select('id').then(function(res){
      s.disabled=false;
      if(res.error||!(res.data&&res.data.length)){ s.value=r.status; var m=$('rqm-'+id); if(m) m.textContent=res.error?fr(res.error):t('Modification refusée : reconnectez-vous en administration.'); return; }
      log('demande_statut',{id:id,status:st}); done();
    });
  });

  /* ---------- Langue : textes posés par ce script, calculateurs, titre ---------- */
  I.onChange(function(){
    if(window.LumenCalc&&window.LumenCalc.rerender) window.LumenCalc.rerender();
    if(window.LumenOptique&&window.LumenOptique.rerender) window.LumenOptique.rerender();
    setWho(); setTitle();
    if(curView==='password') setPwCap();
    if($('pw1').value) pwHint();
    if(curView==='admin'){ renderUsers(); renderAudit(); renderAdminReqs(); if(DEMO) $('admWho').textContent=t('Aperçu (démonstration)'); }
    rqBuild(); rqCalcRefresh(); rqRenderList();
    if(curView==='app'&&curTab==='compte'){ renderProjects(); if(!((profile||{}).prenom||(profile||{}).nom)) $('accName').textContent=t('Mon compte'); }
  });

  /* ---------- Démarrage ---------- */
  if(DEMO){
    $('demoBand').hidden=false; setWho();
    $('admDemo').hidden=false;
    document.querySelector('.app-head .tabs').insertAdjacentHTML('beforeend','<a href="#/admin/tableau"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/></svg>'+t('Aperçu admin')+'</a>');
    [].forEach.call(document.querySelectorAll('[data-logout],[data-tab="compte"]'),function(el){ el.hidden=true; });
    route(); return;
  }
  if(!window.supabase||!CFG.url||!CFG.anonKey){ document.body.insertAdjacentHTML('afterbegin','<div class="demo-band">'+t('Le service de comptes est indisponible pour le moment. Les calculateurs restent accessibles après connexion une fois le service rétabli.')+'</div>'); route(); return; }
  var fromLink=/access_token=/.test(location.hash);
  var hp=new URLSearchParams(location.hash.replace(/^#\/?/,''));
  if(hp.get('type')==='recovery') recovery=true;
  if(hp.get('error_description')) linkError=hp.get('error_code')==='otp_expired'?t('Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.'):t('Lien invalide. Demandez-en un nouveau.');
  sb=window.supabase.createClient(CFG.url,CFG.anonKey,{auth:{flowType:'implicit',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storage:storage}});
  sb.auth.onAuthStateChange(function(ev,s){
    if(ev==='PASSWORD_RECOVERY'){ recovery=true; refreshSession(s).then(function(){ go('mot-de-passe'); }); }
    else if(ev==='TOKEN_REFRESHED'||ev==='USER_UPDATED'){ session=s; if(s){ refreshSession(s); } }
    else if(ev==='SIGNED_OUT'){ session=null; profile=null; }
  });
  sb.auth.getSession().then(function(r){ return refreshSession(r.data.session); }).then(function(){
    if(linkError) return go('connexion');
    if(session&&(recovery||!pwSet())) return go('mot-de-passe');
    if(fromLink&&session) return go('calculateur');
    route();
  });
})();
