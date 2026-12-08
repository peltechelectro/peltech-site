function toggleMenu(){
  document.getElementById('mobileMenu').classList.toggle('open');
}

/* Google Analytics (GA4) — se incarca doar dupa consimtamant explicit */
const GA_ID='G-ZHV9T4CBHB';
const SITE_ROOT=((document.currentScript&&document.currentScript.src)||'').replace(/script\.js(\?.*)?$/,'');

function loadGA(){
  if(window.gaLoaded)return;
  window.gaLoaded=true;
  const s=document.createElement('script');
  s.async=true;
  s.src='https://www.googletagmanager.com/gtag/js?id='+GA_ID;
  document.head.appendChild(s);
  window.dataLayer=window.dataLayer||[];
  window.gtag=function(){dataLayer.push(arguments);};
  gtag('js',new Date());
  gtag('config',GA_ID);
}

function showCookieBanner(){
  let banner=document.getElementById('cookie-banner');
  if(banner){banner.classList.add('visible');return;}
  banner=document.createElement('div');
  banner.id='cookie-banner';
  banner.className='cookie-banner';
  banner.innerHTML='<p>Folosim Google Analytics pentru a înțelege cum este vizitat acest site. Poți accepta sau refuza — detalii în <a href="'+SITE_ROOT+'politica-de-confidentialitate.html">Politica de confidențialitate</a>.</p>'
    +'<div class="cookie-banner-actions">'
    +'<button class="cookie-btn cookie-btn-decline" id="cookie-decline">Refuz</button>'
    +'<button class="cookie-btn cookie-btn-accept" id="cookie-accept">Accept</button>'
    +'</div>';
  document.body.appendChild(banner);
  document.getElementById('cookie-accept').onclick=function(){
    try{localStorage.setItem('cookie-consent','granted');}catch(e){}
    banner.classList.remove('visible');
    loadGA();
  };
  document.getElementById('cookie-decline').onclick=function(){
    try{localStorage.setItem('cookie-consent','denied');}catch(e){}
    banner.classList.remove('visible');
  };
  requestAnimationFrame(function(){banner.classList.add('visible');});
}

(function initConsent(){
  let consent=null;
  try{consent=localStorage.getItem('cookie-consent');}catch(e){}
  if(consent==='granted'){loadGA();}
  else if(consent!=='denied'){showCookieBanner();}
})();

document.addEventListener('DOMContentLoaded',function(){
  document.querySelectorAll('.footer-links').forEach(function(el){
    const a=document.createElement('a');
    a.href='#';
    a.textContent='Cookie-uri';
    a.onclick=function(e){
      e.preventDefault();
      try{localStorage.removeItem('cookie-consent');}catch(err){}
      showCookieBanner();
    };
    el.appendChild(a);
  });
});

async function sendForm(){
  const name=document.getElementById('f-name').value.trim();
  const phone=document.getElementById('f-phone').value.trim();
  if(!name||!phone){alert('Completați cel puțin numele și telefonul.');return;}
  const hp=document.getElementById('f-website');
  if(hp&&hp.value){document.getElementById('form-success').style.display='block';return;}
  if(!document.getElementById('f-consent').checked){alert('Trebuie să fii de acord cu prelucrarea datelor pentru a trimite formularul.');return;}
  const btn=document.getElementById('f-send')||document.querySelector('.contact-form .btn-primary');
  btn.disabled=true;btn.textContent='Se trimite...';
  try{
    const res=await fetch('https://api.web3forms.com/submit',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        access_key:'99f18de4-05e8-460c-b213-b780659f9429',
        subject:'Cerere ofertă nouă — PELTECH',
        botcheck:'',
        name,
        phone:phone,
        email:document.getElementById('f-email').value.trim()||'(necompletat)',
        'Tip lucrare':document.getElementById('f-type').value||'(nespecificat)',
        'Dimensiune':(document.getElementById('f-size')||{}).value?.trim()||'(nespecificat)',
        'Localitate':(document.getElementById('f-loc')||{}).value?.trim()||'(nespecificat)',
        message:document.getElementById('f-msg').value.trim()||'(fără mesaj)'
      })
    });
    const d=await res.json();
    if(d.success){
      document.getElementById('form-success').style.display='block';
      ['f-name','f-phone','f-email','f-type','f-msg','f-size','f-loc'].forEach(id=>{const e=document.getElementById(id);if(e)e.value='';});
      if(window.wizReset)setTimeout(window.wizReset,4000);
      document.getElementById('f-consent').checked=false;
    }else{
      alert('Eroare la trimitere. Contactați-ne telefonic.');
    }
  }catch(e){
    alert('Eroare la trimitere. Contactați-ne telefonic.');
  }
  btn.disabled=false;btn.textContent='Trimite cererea →';
}

// Scroll: nav opacity + parallax
const nav=document.getElementById('navbar');
const heroBg=document.querySelector('.hero-bg');
const heroGrid=document.querySelector('.hero-grid');
const heroImg=document.querySelector('.hero-img img');
const parallaxEls=document.querySelectorAll('.parallax-bg');

let rafPending=false;

function updateScroll(){
  rafPending=false;
  const scrollY=window.scrollY;

  nav.style.background=scrollY>100?'rgba(17,17,17,0.98)':'rgba(17,17,17,0.92)';

  if(window.innerWidth>900){
    if(heroBg) heroBg.style.transform=`translateY(${scrollY*0.3}px)`;
    if(heroGrid) heroGrid.style.transform=`translateY(${scrollY*0.15}px)`;
    if(heroImg) heroImg.style.transform=`translateY(${scrollY*0.2}px)`;
    parallaxEls.forEach(el=>{
      const rect=el.getBoundingClientRect();
      const offset=(rect.top+rect.height/2-window.innerHeight/2)*0.15;
      el.style.transform=`translateY(${offset}px)`;
    });
  }
}

window.addEventListener('scroll',()=>{
  if(!rafPending){
    rafPending=true;
    requestAnimationFrame(updateScroll);
  }
},{passive:true});

// Counter animation
function animateCounter(el){
  const target=parseInt(el.dataset.target);
  const suffix=el.dataset.suffix||'';
  const duration=1800;
  const step=target/duration*16;
  let current=0;
  const timer=setInterval(()=>{
    current+=step;
    if(current>=target){
      current=target;
      clearInterval(timer);
    }
    el.textContent=Math.floor(current)+suffix;
  },16);
}

// Intersection Observer: counters + fade-in sections
const observer=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      if(entry.target.classList.contains('hero-stat-num')&&entry.target.dataset.target){
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
      if(entry.target.classList.contains('fade-in-section')){
        entry.target.classList.add('visible');
      }
    }
  });
},{threshold:0.05,rootMargin:'0px 0px 80px 0px'});

document.querySelectorAll('.hero-stat-num[data-target]').forEach(el=>observer.observe(el));
document.querySelectorAll('.fade-in-section').forEach(el=>observer.observe(el));

// Title reveal
const titleObserver=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      titleObserver.unobserve(entry.target);
    }
  });
},{threshold:0.1,rootMargin:'0px 0px 60px 0px'});
document.querySelectorAll('.section-title').forEach(el=>titleObserver.observe(el));

// Staggered service cards
const cardObserver=new IntersectionObserver((entries)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      cardObserver.unobserve(entry.target);
    }
  });
},{threshold:0,rootMargin:'0px 0px 120px 0px'});

document.querySelectorAll('.service-card').forEach((card,i)=>{
  card.style.transitionDelay=`${i*0.06}s`;
  cardObserver.observe(card);
});

// Close mobile menu on outside click
document.addEventListener('click',e=>{
  const menu=document.getElementById('mobileMenu');
  const hamburger=document.querySelector('.hamburger');
  if(menu.classList.contains('open')&&!menu.contains(e.target)&&!hamburger.contains(e.target)){
    menu.classList.remove('open');
  }
});


/* ===== MINI CALCULATOR PV (homepage) ===== */
(function(){
  const k=document.getElementById('mc-kwh'); if(!k) return;
  const YIELD=1150, PRICE=1.30, SURPLUS=0.40, PANEL=450;
  const fmt=n=>Math.round(n).toLocaleString('ro-RO');
  const r500=n=>Math.round(n/500)*500;
  let phase='mono', last={};
  function calc(){
    const kwh=+k.value, annual=kwh*12;
    const kwp=Math.max(3,Math.ceil(annual/YIELD*2)/2);
    const prod=kwp*YIELD, self=Math.min(prod*0.35,annual);
    const save=self*PRICE+Math.max(0,prod-self)*SURPLUS;
    const pan=Math.ceil(kwp*1000/PANEL);
    const lo=3000*kwp+3000, hi=4250*kwp+3250;
    const pct=(kwh-k.min)/(k.max-k.min)*100;
    k.style.setProperty('--p',pct+'%');
    document.getElementById('mc-kwh-v').textContent=fmt(kwh);
    document.getElementById('mc-bill').textContent=fmt(kwh*PRICE);
    document.getElementById('mc-kwp').innerHTML=String(kwp).replace('.',',')+'<small> kWp</small>';
    document.getElementById('mc-pan').textContent=pan;
    document.getElementById('mc-prod').innerHTML=fmt(prod)+'<small> kWh</small>';
    document.getElementById('mc-save').innerHTML=fmt(save)+'<small> lei</small>';
    document.getElementById('mc-cost').textContent=fmt(r500(lo))+' – '+fmt(r500(hi))+' lei';
    const w=document.getElementById('mc-warn');
    if(phase==='mono'&&kwp>6){w.style.display='block';w.textContent='Peste ~6 kWp se recomandă racordare trifazată — verificăm la vizită.';}else w.style.display='none';
    document.getElementById('mc-full').href='calculator-fotovoltaic.html?kwh='+kwh+'&faza='+phase;
    last={kwh,kwp,pan,prod};
  }
  k.addEventListener('input',calc);
  document.querySelectorAll('.mc-toggle button').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('.mc-toggle button').forEach(x=>x.classList.remove('on'));
    b.classList.add('on'); phase=b.dataset.phase; calc();
  }));
  document.getElementById('mc-cta').addEventListener('click',()=>{
    if(window.wizPick) window.wizPick('Sistem fotovoltaic',{
      size:last.kwh+' kWh/lună',
      msg:'Din calculatorul rapid: ~'+String(last.kwp).replace('.',',')+' kWp ('+last.pan+' panouri), racordare '+(phase==='tri'?'trifazată':'monofazată')+'.'
    });
    document.getElementById('contact').scrollIntoView({behavior:'smooth'});
  });
  calc();
})();

/* ===== OFERTA IN 3 PASI ===== */
(function(){
  const wiz=document.getElementById('wiz'); if(!wiz) return;
  const steps=wiz.querySelectorAll('.wiz-step'), lbls=wiz.querySelectorAll('.wiz-steps-lbl span');
  const SIZE={
    'Instalație electrică rezidențială':['Suprafață aproximativă (m²)','ex. 120','Casă sau apartament — câteva detalii'],
    'Instalație electrică comercială':['Suprafață aproximativă (m²)','ex. 300','Spațiu comercial — câteva detalii'],
    'Sistem fotovoltaic':['Consum lunar (kWh) sau factură (lei)','ex. 400 kWh','Fotovoltaic — câteva detalii'],
    'Tablou electric':['Câte circuite / ce tip (mono, tri)?','ex. trifazat, 12 circuite','Tablou electric — câteva detalii'],
    'Iluminat LED':['Suprafață sau număr de corpuri','ex. 60 m² / 20 spoturi','Iluminat — câteva detalii'],
    'Altele':['Ce anume?','ex. priză nouă, depanare','Spune-ne câteva detalii']
  };
  function go(n){
    if(n===3){ /* nimic obligatoriu la pasul 2 */ }
    steps.forEach(s=>s.classList.toggle('on',+s.dataset.step===n));
    lbls.forEach((l,i)=>l.classList.toggle('on',i<n));
    document.getElementById('wiz-bar').style.width=(n/3*100)+'%';
    const f=wiz.querySelector('.wiz-step.on input:not([type=hidden]):not([type=checkbox]),.wiz-step.on .wiz-tile');
    if(f&&window.innerWidth>900) f.focus({preventScroll:true});
  }
  function pick(v,pre){
    document.getElementById('f-type').value=v;
    wiz.querySelectorAll('.wiz-tile').forEach(t=>t.classList.toggle('sel',t.dataset.v===v));
    const c=SIZE[v]||SIZE['Altele'];
    document.getElementById('f-size-lbl').textContent=c[0];
    document.getElementById('f-size').placeholder=c[1];
    document.getElementById('wiz-q2').textContent=c[2];
    if(pre){ if(pre.size) document.getElementById('f-size').value=pre.size; if(pre.msg) document.getElementById('f-msg').value=pre.msg; }
    go(2);
  }
  wiz.querySelectorAll('.wiz-tile').forEach(t=>t.addEventListener('click',()=>pick(t.dataset.v)));
  wiz.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(+b.dataset.go)));
  window.wizPick=pick;
  window.wizReset=()=>{wiz.querySelectorAll('.wiz-tile').forEach(t=>t.classList.remove('sel'));document.getElementById('form-success').style.display='none';go(1);};
  go(1);
})();

/* ===== HARTA ZONA DESERVITA ===== */
(function(){
  const svg=document.getElementById('zona-svg'); if(!svg) return;
  const NS='http://www.w3.org/2000/svg';
  const C={lat:45.7489,lon:21.2087};
  const LON0=20.45, LAT0=46.50, PX=3.4; // px/km
  const KX=111.32*Math.cos(45.75*Math.PI/180), KY=111.0;
  const P=(lat,lon)=>[ (lon-LON0)*KX*PX+20, (LAT0-lat)*KY*PX+20 ];
  const COL={TM:'#F7931E',AR:'#f2f0eb',CS:'#9a9a9a'};
  const T=[
    ['Timișoara',45.7489,21.2087,'TM',1],['Otelec',45.6100,20.8500,'TM'],['Dumbrăvița',45.7956,21.2414,'TM'],
    ['Giroc',45.6942,21.2369,'TM'],['Moșnița Nouă',45.7194,21.3250,'TM'],['Ghiroda',45.7639,21.3000,'TM'],
    ['Săcălaz',45.7592,21.1178,'TM'],['Sânmihaiu Român',45.7050,21.0890,'TM'],['Lugoj',45.6886,21.9031,'TM'],
    ['Jimbolia',45.7914,20.7172,'TM'],['Sânnicolau Mare',46.0722,20.6294,'TM'],['Deta',45.3906,21.2244,'TM'],
    ['Buziaș',45.6489,21.6061,'TM'],['Recaș',45.8000,21.5108,'TM'],['Făget',45.8500,22.1800,'TM'],
    ['Arad',46.1866,21.3123,'AR'],['Lipova',46.0917,21.6911,'AR'],['Pecica',46.1700,21.0700,'AR'],
    ['Ineu',46.4333,21.8333,'AR'],['Curtici',46.3500,21.3000,'AR'],
    ['Reșița',45.3008,21.8892,'CS'],['Caransebeș',45.4214,22.2219,'CS'],['Oravița',45.0333,21.6853,'CS'],
    ['Bocșa',45.3750,21.7100,'CS'],['Anina',45.0800,21.8500,'CS']
  ];
  const km=(a,b,c,d)=>{const R=6371,r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return Math.round(2*R*Math.asin(Math.sqrt(x)));};
  const el=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);(p||svg).appendChild(e);return e;};
  const [cx,cy]=P(C.lat,C.lon);
  // grid + inele de distanta
  [50,100].forEach(r=>{
    el('circle',{cx,cy,r:r*PX,class:'zr'});
    const t=el('text',{x:cx+4,y:cy-r*PX-6,class:'zr-t'}); t.textContent=r+' km';
  });
  // eticheta judete
  [['TIMIȘ',45.86,21.55],['ARAD',46.33,21.55],['CARAȘ-SEVERIN',45.18,22.0]].forEach(([n,la,lo])=>{
    const [x,y]=P(la,lo); const t=el('text',{x,y,class:'zj','text-anchor':'middle'}); t.textContent=n;
  });
  const info=document.getElementById('zona-info');
  const lines=el('g',{});
  const dots=[];
  T.forEach(([n,la,lo,j,main])=>{
    const [x,y]=P(la,lo);
    const g=el('g',{class:'zd'+(main?' main':''),tabindex:0,role:'button','aria-label':n,'data-j':j});
    el('circle',{cx:x,cy:y,r:main?14:9,class:'zhit'},g);
    if(main){ el('circle',{cx:x,cy:y,r:10,class:'zp'},g); }
    el('circle',{cx:x,cy:y,r:main?7:4.5,fill:COL[j],class:'zdot'},g);
    const t=el('text',{x:x+(main?12:8),y:y+4,class:'zl-t'+(main?' main':'')},g); t.textContent=n;
    const d=main?0:km(C.lat,C.lon,la,lo);
    const show=()=>{
      dots.forEach(o=>o.g.classList.remove('act')); g.classList.add('act');
      lines.innerHTML='';
      if(!main){ el('line',{x1:cx,y1:cy,x2:x,y2:y,class:'zline'},lines); }
      info.innerHTML=main?'<strong>Timișoara</strong> — baza noastră':'<strong>'+n+'</strong> — ~'+d+' km de Timișoara';
    };
    g.addEventListener('mouseenter',show); g.addEventListener('click',show); g.addEventListener('focus',show);
    dots.push({g,j});
  });
  document.querySelectorAll('.zona-legend .zl').forEach(b=>b.addEventListener('click',()=>{
    document.querySelectorAll('.zona-legend .zl').forEach(x=>x.classList.remove('on')); b.classList.add('on');
    const j=b.dataset.j;
    dots.forEach(o=>o.g.classList.toggle('dim',j!=='all'&&o.j!==j&&!o.g.classList.contains('main')));
  }));
})();
