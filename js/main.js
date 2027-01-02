const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const nav=$('#nav'),lk=$('#links'),bg=$('#bg');
addEventListener('scroll',()=>nav.classList.toggle('s',scrollY>40),{passive:true});
bg.onclick=()=>{const o=lk.classList.toggle('o');bg.classList.toggle('o',o);bg.setAttribute('aria-expanded',o);bg.setAttribute('aria-label',o?'Close menu':'Open menu')};
$$('#links a').forEach(a=>a.addEventListener('click',()=>{lk.classList.remove('o');bg.classList.remove('o')}));
const secs=['home','approach','services','experience','stories','about','contact'].map(i=>document.getElementById(i));
new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'}).observe&&secs.forEach(s=>new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#links a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')=='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'}).observe(s));
const steps=$('#steps');
if(steps){
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.style.setProperty('--w','100%');o.unobserve(e.target)}}),{threshold:.4}).observe(steps);
}
const ok=!matchMedia('(prefers-reduced-motion:reduce)').matches;
const servicesGrid=$('#svc');
if(servicesGrid){
  if(!ok){
    servicesGrid.classList.add('is-active');
  }else{
    const servicesObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          servicesGrid.classList.add('is-active');
          servicesObserver.unobserve(entry.target);
        }
      });
    },{threshold:.14});
    servicesObserver.observe(servicesGrid);
  }
}
const approachTimeline=$('.approach-timeline');
if(approachTimeline){
  if(!ok){
    approachTimeline.classList.add('is-active');
  }else{
    const approachObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          approachTimeline.classList.add('is-active');
          approachObserver.unobserve(entry.target);
        }
      });
    },{threshold:.22});
    approachObserver.observe(approachTimeline);
  }
}
if(ok)addEventListener('mousemove',e=>{if(innerWidth>900)$('#par').style.translate=`${(e.clientX/innerWidth-.5)*-16}px ${(e.clientY/innerHeight-.5)*-12}px`});
$$('[data-m]').forEach(a=>a.addEventListener('click',e=>{if(innerWidth<=1000||true){const s=a.closest('.sv');if(!s.classList.contains('o')){e.preventDefault();$$('.sv').forEach(x=>x.classList.remove('o'));s.classList.add('o');a.textContent='Enquire about this'}}}));
const D=[[['Business',70],['Tax & GST',55],['Travel',38],['Shopping',30],['Everyday',22]],[['Business',64],['Tax & GST',60],['Travel',45],['Shopping',26],['Everyday',28]],[['Business',58],['Tax & GST',62],['Travel',50],['Shopping',34],['Everyday',30]]];
const bars=$('#bars');
const draw=i=>{if(bars)bars.innerHTML=D[i].map(r=>`<div class="bar"><span>${r[0]}</span><em style="--v:${r[1]}%"></em></div>`).join('')};draw(0);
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
const fm=$('#fm'),res=$('#res');
const rules={n:v=>v.trim().length>1||'Enter your full name.',e:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)||'Enter a valid email address, like name@example.com.',p:v=>/^[+\d][\d\s()-]{7,16}$/.test(v.trim())||'Enter a valid phone number, 8 to 16 digits.'};
const check=(id)=>{const el=document.getElementById(id),r=rules[id](el.value);el.classList.toggle('bad',r!==true);el.setAttribute('aria-invalid',r!==true);el.parentNode.querySelector('.err').textContent=r===true?'':r;return r===true};
Object.keys(rules).forEach(id=>document.getElementById(id).addEventListener('blur',()=>check(id)));
fm.addEventListener('submit',async e=>{e.preventDefault();res.style.display='none';
const v=Object.keys(rules).map(check).every(Boolean),k=$('#k').checked;$('#k').closest('.f').querySelector('.err').textContent=k?'':'Please agree to continue.';
if(!v||!k){(fm.querySelector('.bad')||$('#k')).focus();return}
const b=$('#sb');b.disabled=true;b.textContent='Sending…';
const data=new FormData(fm);
const payload={
  name:data.get('name'),
  email:data.get('email'),
  phone:data.get('phone'),
  requirements:data.get('additionalInformation'),
  consent:k,
  website:data.get('website')
};
try{
  console.info('[consultation] API request started', {endpoint:'/api/consultation'});
  const response=await fetch('/api/consultation',{
    method:'POST',
    headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(payload)
  });
  console.info('[consultation] API response received', {status:response.status});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||'We could not submit your request. Please try again.');
  res.className='res success';
  res.textContent='Thank you. Your consultation request has been received. Our team will contact you soon.';
  res.style.display='block';
  fm.reset();
  b.textContent='Request Received';
  b.disabled=true;
  fm.querySelectorAll('.err').forEach(el=>el.textContent='');
  fm.querySelectorAll('.bad').forEach(el=>el.classList.remove('bad'));
}catch(error){
  res.className='res error';
  res.textContent=error.message||'We could not send your request. Please try again or email support.payperk@gmail.com.';
  res.style.display='block';
  b.disabled=false;
  b.textContent='Request a Confidential Consultation';
}});
