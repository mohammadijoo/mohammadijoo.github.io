/* NOVA portfolio interface. All original English/Persian page content is retained
   in its HTML. This JS handles DOM positioning, navigation and visual effects;
   it does NOT translate page content. */
(() => {
  'use strict';
  const doc = document;
  const fa = doc.documentElement.lang.toLowerCase().startsWith('fa');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, scope = doc) => scope.querySelector(selector);
  const $$ = (selector, scope = doc) => Array.from(scope.querySelectorAll(selector));
  const make = (tag, cls, text) => { const node = doc.createElement(tag); if (cls) node.className = cls; if (text !== undefined) node.textContent = text; return node; };

  function addOriginallyRenderedEnglishProjects() {
    const grid = $('#projects .project-grid');
    if (!grid || grid.dataset.staticProjects === 'true') return;
    /* The existing English page created these academy cards in its old JS.
       Retain the same cards, wording and URLs when replacing that script. */
    const academies = [
      ['🤖','CaaT Academy','Free browser-native academy for control engineering, automation, and robotics, with structured courses, hands-on lessons, simulations, practical code, and engineering-focused learning paths.','https://mohammadijoo.github.io/CaaT_Academy'],
      ['♾️','DevOps Academy','Structured DevOps learning academy covering the delivery stack from Linux, Git, testing, and CI/CD through containers, Kubernetes, infrastructure automation, security, observability, and cloud platforms.','https://mohammadijoo.github.io/DevOps_Academy'],
      ['🗄️','Big Data Academy','Comprehensive data engineering academy covering relational and NoSQL databases, distributed systems, Hadoop and Spark, streaming, orchestration, lakehouse technologies, cloud data platforms, and analytics.','https://mohammadijoo.github.io/Big_Data_Academy']
    ];
    if (!grid.querySelector('[data-academy-project]')) {
      const frag = doc.createDocumentFragment();
      for (const [icon,title,description,url] of academies) {
        const card = make('article','project-card');
        card.dataset.academyProject = title;
        card.append(make('div','project-icon',icon),make('h3','',title),make('p','',description));
        const link = make('a','', 'Open Academy'); link.href=url; link.target='_blank';link.rel='noopener';card.append(link);frag.append(card);
      }
      grid.prepend(frag);
    }
    const unified = {
      '3D Robotic Manipulator Simulator':['Unified 3D simulation project for a 3-DOF RRR robotic manipulator implemented in 9 programming languages. It demonstrates forward and inverse kinematics, interactive 3D visualization, robotics mathematics, and comparable implementation patterns across multiple programming ecosystems.','https://github.com/mohammadijoo/Manipulator3D'],
      'Plotting Playground in Multiple Languages':['Unified scientific and engineering plotting playground implemented in 9 programming languages, with reproducible visualization examples, practical charting workflows, and language-specific approaches collected in a single repository.','https://github.com/mohammadijoo/Plotting_Playground'],
      'ODE & PDE Solvers in Multiple Languages':['Unified numerical simulation collection implemented in 9 programming languages for ordinary and partial differential equations, including heat-equation simulation, nonlinear dynamics, inverted-pendulum control, numerical integration, plots, animations, and reproducible engineering outputs.','https://github.com/mohammadijoo/ODE_PDE_Solvers']
    };
    for(const card of $$('.project-card', grid)) {
      const title=$('h3',card)?.textContent.trim(); const item=unified[title];if(!item)continue;
      const p=$('p',card); if(p)p.textContent=item[0];
      const link=make('a','', 'View Repository');link.href=item[1];link.target='_blank';link.rel='noopener';
      const old=$('.project-links',card)||$('a',card);if(old)old.replaceWith(link);else card.append(link);
    }
  }

  function buildNavigation() {
    const sidebar=$('#sidebar');const main=$('main.content');const hero=$('#home');
    if(!sidebar||!main||!hero)return;
    const profile=$('.profile',sidebar),nav=$('.side-nav',sidebar),footer=$('.sidebar-footer',sidebar);
    const switcher=$('.language-switcher',sidebar);
    const header=make('header','site-header');header.id='novaHeader';
    const brand=make('a','site-brand');brand.href='#home'; brand.innerHTML='AM<span class="brand-dot">.</span><small>PORTFOLIO</small>';brand.setAttribute('aria-label',fa?'بازگشت به خانه':'Back to home');header.append(brand);
    const linkNodes=$$('a.nav-link',nav);
    const menu=make('details','nav-more');const summary=make('summary','');summary.append(make('span','nav-more-label',fa?'بیشتر':'Explore'));menu.append(summary);
    const dropdown=make('div','nav-dropdown');
    linkNodes.forEach((link,i)=>{if(i>=6)dropdown.append(link);});
    menu.append(dropdown);
    nav.append(menu);header.append(nav);
    const right=make('div','site-header-end');
    let langSwitch=switcher;
    if(!langSwitch) {
      langSwitch=make('div','language-switcher');langSwitch.setAttribute('aria-label','Language');
      for (const [code,url] of [['EN','index.html'],['FA','index-fa.html']]) {
        const a=make('a','language-flag',code);a.href=url;a.lang=code.toLowerCase();a.hreflang=code.toLowerCase();langSwitch.append(a);
      }
    }
    $$('.language-flag',langSwitch).forEach(a=>{const en=a.getAttribute('href')==='index.html';a.classList.toggle('active',en!==fa);if(en!==fa)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
    right.append(langSwitch);
    const contact=make('a','header-cta',fa?'تماس با من ↗':'Let’s talk ↗');contact.href='#contact';right.append(contact);
    const toggle=make('button','mobile-nav-toggle',fa?'فهرست ☰':'Menu ☰');toggle.type='button';toggle.setAttribute('aria-label',fa?'باز کردن فهرست':'Open navigation');toggle.setAttribute('aria-expanded','false');right.append(toggle);
    header.append(right);doc.body.insertBefore(header,doc.body.firstChild);
    const close=()=>{header.classList.remove('nav-open');toggle.setAttribute('aria-expanded','false')};
    toggle.addEventListener('click',()=>{const isOpen=header.classList.toggle('nav-open');toggle.setAttribute('aria-expanded',String(isOpen))});
    $$('a[href^="#"]',nav).forEach(a=>a.addEventListener('click',()=>{close();menu.open=false}));
    doc.addEventListener('keydown',e=>{if(e.key==='Escape'){close();menu.open=false}});
    doc.addEventListener('click',e=>{if(!header.contains(e.target)){close();menu.open=false}});

    const picture=make('div','hero-portrait');const card=make('div','portrait-card');
    card.append(make('div','portrait-fallback','AM'));
    const img=$('img',profile);if(img){img.loading='eager';img.decoding='async';card.append(img);img.addEventListener('error',()=>{img.style.display='none'})}
    const label=make('div','portrait-label');const name=$('h1',profile);const subtitle=$('p',profile);
    if(name){name.classList.add('portrait-name');label.append(name)}
    if(subtitle){subtitle.classList.add('portrait-role');label.append(subtitle)}
    card.append(label);picture.append(card);
    const socials=$('.social-links',profile);if(socials){socials.className='hero-profile-links';picture.append(socials)}
    hero.append(picture);
    if(footer){footer.className='nova-footer';main.after(footer)}
    sidebar.remove();
    // Existing secondary navigation and biography have been moved, not removed.
  }

  function sectionIndex() {
    const sections=$$('main.content > section[id]');
    const symbols={about:'✦',experience:'✳',projects:'✧',skills:'❈',education:'✺',publication:'◈',lifestyle:'✻',courses:'✸',contact:'◇',donations:'✴'};
    sections.forEach(section=>{const heading=$('.section-heading',section);if(heading){delete heading.dataset.index;heading.dataset.glyph=symbols[section.id]||'✦';}});
    const links=Array.from(doc.querySelectorAll('.side-nav a[href^="#"]'));
    const navSections=links.map(link=>doc.getElementById(link.hash.slice(1))).filter(Boolean);
    const more=$('.nav-more');
    let raf=false;
    const update=()=>{
      // Match the actual fixed-header edge, not a percentage of the viewport.
      const boundary=($('#novaHeader')?.getBoundingClientRect().bottom||0)+2;
      let target='home';
      for(const section of navSections){
        if(section.getBoundingClientRect().top<=boundary)target=section.id;
      }
      const atBottom=window.scrollY>0&&window.scrollY+window.innerHeight>=doc.documentElement.scrollHeight-2;
      if(atBottom&&navSections.length)target=navSections[navSections.length-1].id;
      for(const link of links){
        const active=link.hash==='#'+target;
        link.classList.toggle('active',active);
        if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
      }
      if(more)more.classList.toggle('has-active',!!$('.nav-dropdown a.active',more));
      const toTop=$('#backToTop');if(toTop)toTop.classList.toggle('visible',window.scrollY>600);
      raf=false;
    };
    window.addEventListener('scroll',()=>{if(!raf){raf=true;requestAnimationFrame(update)}},{passive:true});
    window.addEventListener('resize',update);update();
  }

  function courseSearch() {
    const cards=$$('#courses .cards > article.card');const place=$('#courses .courses-original-content');
    if(!cards.length||!place)return;
    const tools=make('div','course-tools');const label=make('label','',fa?'جستجو میان دوره‌ها':'Browse the course archive');
    const search=make('input','course-search');search.type='search';search.autocomplete='off';search.spellcheck=false;
    search.placeholder=fa?'نام درس یا موضوع را بنویسید…':'Search courses, fields, topics…';
    search.setAttribute('aria-label',fa?'جستجوی دوره‌ها':'Search courses');
    const counter=make('span','course-count');const wrap=make('div','');wrap.append(label,search);tools.append(wrap,counter);
    const cardList=$('#courses .cards');cardList.parentElement.insertBefore(tools,cardList);
    const items=cards.map(card=>({card,blob:card.textContent.toLocaleLowerCase()}));
    const apply=()=>{const q=search.value.trim().toLocaleLowerCase();let shown=0;
      for(const {card,blob} of items){const yes=!q||blob.includes(q);card.classList.toggle('is-filtered-out',!yes);if(yes)shown++}
      counter.textContent=fa?`${shown} از ${cards.length} دسته`:`${shown} / ${cards.length} categories`;
    };
    search.addEventListener('input',apply);apply();
  }

  function skillBars() {
    const bars=$$('.progress-bar');const set=bar=>{
      const n=Math.max(0,Math.min(100,Number(bar.dataset.progress||bar.getAttribute('aria-valuenow')||0)));
      bar.style.setProperty('width',n+'%','important');
    };
    if(!('IntersectionObserver' in window)||reduceMotion){bars.forEach(set);return}
    const io=new IntersectionObserver(entries=>{for(const x of entries){if(x.isIntersecting){set(x.target);io.unobserve(x.target)}}},{threshold:.06,rootMargin:'0px 0px 80px 0px'});
    bars.forEach(bar=>{bar.style.setProperty('width','0%','important');io.observe(bar)});
  }

  async function heroParticles(){
    if(reduceMotion)return;
    const hero=$('#home');if(!hero)return;
    const canvas=make('canvas','');canvas.id='hero-mesh';canvas.setAttribute('aria-hidden','true');hero.prepend(canvas);
    let visible=true,alive=true;
    const io='IntersectionObserver' in window?new IntersectionObserver(([entry])=>visible=entry.isIntersecting,{threshold:0}):null;
    io?.observe(hero);
    if(!window.WebGLRenderingContext){fallbackCanvas(canvas,hero,()=>visible);return;}
    try{
      // The page is static. Three.js is loaded only when a capable browser can use it.
      const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js');
      const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(43,1,.1,100);camera.position.z=9;
      const group=new THREE.Group();scene.add(group);group.position.set(fa?2:-2,0,0);
      // Deconstructed wireframe geometry: a mathematical orbit, not a stock background video.
      const material=new THREE.MeshBasicMaterial({color:0xa68cff,wireframe:true,transparent:true,opacity:.34});
      const poly=new THREE.Mesh(new THREE.IcosahedronGeometry(2.25,2),material);group.add(poly);
      const rings=[];
      [2.75,3.36,3.9].forEach((radius,i)=>{
        const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.007,3,160),new THREE.MeshBasicMaterial({color:i===1?0x67e8df:0xa68cff,transparent:true,opacity:i===1?.49:.25}));
        ring.rotation.set(.5+i*.17,.42+i*.25,.34+i*.18);group.add(ring);rings.push(ring);
      });
      const count=140;const vertices=new Float32Array(count*3);
      for(let i=0;i<count;i++){const t=i*3;vertices[t]=(Math.random()-.5)*13;vertices[t+1]=(Math.random()-.5)*8;vertices[t+2]=(Math.random()-.5)*6}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(vertices,3));
      const stars=new THREE.Points(geo,new THREE.PointsMaterial({color:0xa4d2f5,size:.026,sizeAttenuation:true,transparent:true,opacity:.62}));scene.add(stars);
      let tx=0,ty=0,last=0;const timer=new THREE.Clock();
      const size=()=>{const r=hero.getBoundingClientRect();if(r.width===0||r.height===0)return;
        renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
        group.position.x=(fa?1:-1)*(r.width>900?2.25:r.width>700?.7:0);group.scale.setScalar(r.width>600?1:.7)
      };
      const ro='ResizeObserver' in window?new ResizeObserver(size):null;ro?.observe(hero);
      window.addEventListener('resize',size,{passive:true});size();
      hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/Math.max(r.width,1)-.5;ty=(e.clientY-r.top)/Math.max(r.height,1)-.5},{passive:true});
      const animate=(t)=>{if(!alive)return;requestAnimationFrame(animate);if(!visible||doc.hidden||t-last<30)return;last=t;
        const elapsed=timer.getElapsedTime();poly.rotation.y=elapsed*.09+tx*.21;poly.rotation.x=elapsed*.07+ty*.17;
        rings.forEach((ring,i)=>{ring.rotation.z+=.0015*(i%2?1:-1);ring.rotation.y+=.0007});
        group.position.y=Math.sin(elapsed*.45)*.16;renderer.render(scene,camera);
      };
      requestAnimationFrame(animate);
      window.addEventListener('pagehide',()=>{alive=false;ro?.disconnect();io?.disconnect();geo.dispose();poly.geometry.dispose();material.dispose();rings.forEach(r=>{r.geometry.dispose();r.material.dispose()});renderer.dispose()},{once:true});
    }catch(err){
      // WebGL unavailable / offline CDN: retain the graceful native canvas orbit.
      fallbackCanvas(canvas,hero,()=>visible);
    }
  }

  function fallbackCanvas(canvas,hero,isVisible){
    const ctx=canvas.getContext('2d');if(!ctx)return;
    let w=0,h=0,last=0,t=0;const particles=[];
    function resize(){const r=hero.getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);particles.length=0;
      for(let i=0;i<Math.min(90,Math.max(25,Math.round(w/16)));i++)particles.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.5+.2,a:Math.random()*.45+.1})}
    if('ResizeObserver' in window)new ResizeObserver(resize).observe(hero);else window.addEventListener('resize',resize,{passive:true});resize();
    const frame=ms=>{requestAnimationFrame(frame);if(!isVisible()||doc.hidden||ms-last<35)return;last=ms;t+=.009;
      ctx.clearRect(0,0,w,h);const x=w*(w>900?(fa?.76:.24):w>700?(fa?.6:.4):.5),y=h*.48,r=Math.min(320,w*.28);
      for(let i=0;i<3;i++){ctx.save();ctx.translate(x,y);ctx.rotate(t*(i%2?1:-1)*.15+i*.32);
        ctx.beginPath();ctx.ellipse(0,0,r*(.75+i*.2),r*(.28+i*.11),-.4,0,Math.PI*2);ctx.lineWidth=.9;
        ctx.strokeStyle=i===1?'rgba(103,232,223,.24)':'rgba(166,140,255,.2)';ctx.stroke();ctx.restore();}
      for(const p of particles){ctx.beginPath();ctx.arc(p.x+Math.sin(t+p.y)*5,p.y+Math.cos(t+p.x)*6,p.r,0,Math.PI*2);ctx.fillStyle=`rgba(171,202,248,${p.a})`;ctx.fill()}
    };requestAnimationFrame(frame);
  }

  function start(){
    if(doc.body.classList.contains('nova'))return;
    doc.body.classList.add('nova');
    addOriginallyRenderedEnglishProjects();buildNavigation();sectionIndex();courseSearch();skillBars();heroParticles();
    const top=$('#backToTop');if(top){top.addEventListener('click',()=>window.scrollTo({top:0,behavior:reduceMotion?'instant':'smooth'}))}
    const skip=make('a','nova-skip',fa?'رفتن به محتوای اصلی':'Skip to main content');skip.href='#about';doc.body.prepend(skip);
    if(window.location.hash){setTimeout(()=>{const id=decodeURIComponent(window.location.hash.slice(1));doc.getElementById(id)?.scrollIntoView({block:'start',behavior:'instant'})},25)}
  }
  if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
