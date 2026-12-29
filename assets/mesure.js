/* Mesure d'audience : Google Analytics ne se charge qu'après accord du visiteur.
   Pour ne pas compter ses propres visites : ouvrir une fois le site avec ?moi=1 (annuler : ?moi=0). */
(function(){
  if(window.self!==window.top) return; // maquettes affichées dans une autre page
  var ID='G-JF396K2Y0E', CLE='mesure-choix', MOI='mesure-moi', SIX_MOIS=182*864e5, charge=false, choixSession=null;

  function lire(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}
  function ecrire(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function choix(){
    if(choixSession) return choixSession;
    var c=lire(CLE);
    return c&&(Date.now()-c.date)<SIX_MOIS?c.valeur:null;
  }

  var moi=new URLSearchParams(location.search).get('moi');
  if(moi==='1') ecrire(MOI,true);
  if(moi==='0') ecrire(MOI,false);
  var exclu=lire(MOI)===true;

  function demarrer(){
    if(charge||exclu) return;
    charge=true;
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    gtag('js',new Date());
    gtag('config',ID,{cookie_expires:33696000,allow_google_signals:false,allow_ad_personalization_signals:false});
    var s=document.createElement('script');
    s.async=true; s.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    document.head.appendChild(s);
  }

  function effacerCookies(){
    document.cookie.split(';').forEach(function(c){
      var n=c.split('=')[0].trim();
      if(n.indexOf('_ga')!==0) return;
      ['',';domain='+location.hostname,';domain=.'+location.hostname].forEach(function(d){
        document.cookie=n+'=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'+d;
      });
    });
  }

  function decider(valeur){
    choixSession=valeur;
    ecrire(CLE,{valeur:valeur,date:Date.now()});
    var b=document.getElementById('mesure'); if(b) b.remove();
    if(valeur==='oui') demarrer();
    else{ effacerCookies(); if(charge) location.reload(); }
  }

  function bandeau(){
    if(document.getElementById('mesure')) return;
    var b=document.createElement('section');
    b.id='mesure'; b.setAttribute('aria-label',"Mesure d'audience");
    b.innerHTML='<p>Puis-je compter votre visite ? Google Analytics me dit quelles pages sont lues. La mesure ne démarre qu\'avec votre accord.</p>'+
      '<div><button type="button" data-v="non">Refuser</button><button type="button" data-v="oui">Accepter</button></div>';
    b.addEventListener('click',function(e){var v=e.target.getAttribute('data-v'); if(v) decider(v);});
    document.body.appendChild(b);
  }

  function installer(){
    var st=document.createElement('style');
    st.textContent='#mesure{position:fixed;right:16px;bottom:16px;z-index:1000;box-sizing:border-box;width:min(400px,calc(100vw - 32px));padding:18px 20px;background:#fff;color:#0E0E10;border:1px solid #0E0E10;border-radius:2px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:400 15px/1.45 "Atkinson Hyperlegible Next",system-ui,sans-serif;text-align:left}'+
      '#mesure p{margin:0 0 14px;color:inherit;font:inherit}#mesure div{display:flex;gap:10px}'+
      '#mesure button{flex:1;min-height:44px;margin:0;padding:0 14px;border:2px solid #0E0E10;border-radius:2px;background:#fff;color:#0E0E10;font:700 15px/1 "Atkinson Hyperlegible Next",system-ui,sans-serif;cursor:pointer}'+
      '#mesure button:hover{background:#0E0E10;color:#fff}#mesure button:focus-visible{outline:3px solid #FF5A1F;outline-offset:2px}'+
      '.mesure-lien{background:none;border:0;padding:0;margin:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}'+
      '.mesure-pied{padding:16px;text-align:center;font:400 14px/1.4 system-ui,sans-serif}@media print{#mesure,.mesure-pied{display:none}}';
    document.head.appendChild(st);

    var lien=document.createElement('button');
    lien.type='button'; lien.className='mesure-lien'; lien.textContent="Mesure d'audience";
    lien.addEventListener('click',bandeau);
    var pied=document.querySelector('.foot nav');
    if(!pied){pied=document.createElement('div');pied.className='mesure-pied';document.body.appendChild(pied);}
    pied.appendChild(lien);

    document.addEventListener('click',function(e){
      if(!charge||!e.target.closest) return;
      var copie=e.target.closest('button'), t=copie?copie.textContent:'';
      if(/@/.test(t)) return gtag('event','contact_email');
      if(/\+33/.test(t)) return gtag('event','contact_telephone');
      var a=e.target.closest('a[href]');
      if(!a) return;
      var h=a.getAttribute('href'), n=null;
      if(h.indexOf('mailto:')===0) n='contact_email';
      else if(h.indexOf('tel:')===0) n='contact_telephone';
      else if(/linkedin\.com\/in\//.test(h)) n='contact_linkedin';
      else if(/drive\.google\.com\/file/.test(h)) n='cv_ouvert';
      if(n) gtag('event',n,{transport_type:'beacon'});
    },true);

    if(exclu) return;
    if(choix()==='oui') demarrer();
    else if(choix()===null) bandeau();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',installer); else installer();
})();
