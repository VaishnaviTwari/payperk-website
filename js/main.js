const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nav=$('#nav'),lk=$('#links'),bg=$('#bg');
addEventListener('scroll',()=>nav.classList.toggle('s',scrollY>40),{passive:true});
bg.onclick=()=>{const o=lk.classList.toggle('o');bg.classList.toggle('o',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Close menu':'Open menu')};
$$('#links a').forEach(a=>a.addEventListener('click',()=>{lk.classList.remove('o');bg.classList.remove('o')}));
const secs=['home','approach','services','experience','stories','about','contact'].map(i=>document.getElementById(i));
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'}).observe&&secs.forEach(s=>new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'}).observe(s));
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.style.setProperty('--w','100%');o.unobserve(e.target)}}),{threshold:.4}).observe($('#steps'));
const ok=!matchMedia('(prefers-reduced-motion:reduce)').matches;
if(ok)addEventListener('mousemove',e=>{if(innerWidth>900)$('#par').style.translate=`${(e.clientX/innerWidth-.5)*-16}px ${(e.clientY/innerHeight-.5)*-12}px`});
$$('[data-m]').forEach(a=>a.addEventListener('click',e=>{if(innerWidth<=1000||true){const s=a.closest('.sv');if(!s.classList.contains('o')){e.preventDefault();$$('.sv').forEach(x=>x.classList.remove('o'));s.classList.add('o');a.textContent='Enquire about this'}}}));
const D=[[['Business',70],['Tax & GST',55],['Travel',38],['Shopping',30],['Everyday',22]],[['Business',64],['Tax & GST',60],['Travel',45],['Shopping',26],['Everyday',28]],[['Business',58],['Tax & GST',62],['Travel',50],['Shopping',34],['Everyday',30]]];
const draw=i=>{$('#bars').innerHTML=D[i].map(r=>`<div class="bar"><span>${r[0]}</span><em style="--v:${r[1]}%"></em></div>`).join('')};draw(0);
$$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.classList.remove('on'));b.classList.add('on');draw(+b.dataset.t)});
$$('[data-d]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();$('#dt').textContent=a.dataset.d;$('#dl').showModal()}));

// Consultation video: play while visible, pause when off-screen. Muted autoplay is supported by modern browsers.
const consultationVideo=$('#consultationVideo');
if(consultationVideo){
  const videoObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){consultationVideo.play().catch(()=>{});}
    else{consultationVideo.pause();}
  }),{threshold:.2});
  videoObserver.observe(consultationVideo);
}
// Form. Set ENDPOINT to a form backend URL (e.g. your API or a form service) to enable real submissions.
const ENDPOINT='';
const fm=$('#fm'),res=$('#res');
const rules={business:v=>v.trim().length>1||'Enter your business name.',n:v=>v.trim().length>1||'Enter your full name.',e:v=>/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(v)||'Enter a valid email address, like name@example.com.',p:v=>/^[+\\d][\\d\\s()-]{7,16}$/.test(v.trim())||'Enter a valid phone number, 8 to 16 digits.'};
const check=(id)=>{const el=document.getElementById(id),r=rules[id](el.value);el.classList.toggle('bad',r!==true);el.setAttribute('aria-invalid',r!==true);el.parentNode.querySelector('.err').textContent=r===true?'':r;return r===true};
Object.keys(rules).forEach(id=>document.getElementById(id).addEventListener('blur',()=>check(id)));
fm.addEventListener('submit',async e=>{e.preventDefault();res.style.display='none';
const v=Object.keys(rules).map(check).every(Boolean),k=$('#k').checked;$('#k').closest('.f').querySelector('.err').textContent=k?'':'Please agree to continue.';
if(!v||!k){(fm.querySelector('.bad')||$('#k')).focus();return}
const b=$('#sb');b.disabled=true;b.textContent='Sending…';
try{if(!ENDPOINT){await new Promise(r=>setTimeout(r,600));throw new Error('noep')}
const r=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(fm)))});if(!r.ok)throw 0;
fm.reset();res.textContent='Thank you. Our team will contact you to arrange your confidential consultation.'}
catch(x){res.textContent=x.message=='noep'?'Your details are valid, but this form is not connected to a backend yet, so nothing was sent. Set ENDPOINT in the page script to enable submissions.':'We could not send your enquiry. Please try again in a moment.'}
res.style.display='block';b.disabled=false;b.textContent='Request a Confidential Consultation'});
