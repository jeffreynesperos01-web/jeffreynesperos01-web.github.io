const films = [
 ['The Last Seat','Storytelling','Narrative short',45,43,'Dad always saved the same seat at the train station. One winter night, his child finally understands why.'],
 ['Inside a Smartphone','Explainers','Tech explainer',20,51,'A phone comes apart layer by layer, from the glass under your thumb to the processor beneath the screen.'],
 ['Procrastination','Storytelling','Animated comedy',40,48,'One email, a spotless desk and a blank subject line. A small act of avoidance turns into a surprisingly productive afternoon.'],
 ['Undersea Cables','Explainers','Motion graphics',45,43,'A voice message travels from New York to London as pulses of light beneath the Atlantic.'],
 ['Meet Anchor','Product','Product demo',25,48,'A client brief is buried in one of several inboxes. Anchor finds the email and starts a reply with the deadline already in place.'],
 ['Airbags','Explainers','Safety explainer',30,42,'The car stops. You don’t. A slow-motion breakdown shows how a seat belt and an airbag work together during a crash.']
].map(([title,group,category,seconds,position,description])=>({title,group,category,time:'0:'+seconds,position,description,path:''+title.replaceAll(' ','-')}));
const el = s=>document.querySelector(s);
const modal=el('dialog'),video=el('video'),grid=el('#gallery'),filters=document.querySelectorAll('.filters button');
let current,selection=films;
function watch(film){
 current=film;
 el('#title').textContent=film.title;
 el('#type').textContent=film.category+' · '+film.time;
 el('#desc').textContent=film.description;
 el('#fallback').hidden=true;
 el('#fallback').href=film.path+'.mp4';
 el('#next').textContent=matchMedia('(max-width:700px)').matches?'Play next':'Play next · '+following().title;
 video.setAttribute('aria-label',film.title);
 video.poster=film.path+'.webp';
 video.src=film.path+'.mp4';
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 video.play().catch(e=>{if(e.name==='NotSupportedError')el('#fallback').hidden=false});
}
function following(){
 const pool=selection.includes(current)&&selection.length>1?selection:films;
 return pool[(pool.indexOf(current)+1)%pool.length];
}
function render(filter){
 filters.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===filter)));
 selection=films.filter(x=>filter===filters[0]||x.group===filter.textContent);
 grid.replaceChildren(...selection.map(f=>{
 const b=document.createElement('button');
 b.className='card';
 b.setAttribute('aria-label','Play '+f.title+', '+f.time);
 b.innerHTML='<span class="cover"><img src="'+f.path+'.webp" alt="" style="object-position:center '+f.position+'%"><span class="icon"><svg width="17" height="17" aria-hidden="true"><use href="#play"/></svg></span><span class="duration">'+f.time+'</span></span><span class="meta"><strong>'+f.title+'</strong><small>'+f.category+'</small></span>';
 b.onclick=()=>watch(f);return b;
 }));
}
filters.forEach(btn=>btn.onclick=()=>render(btn));
render(filters[0]);
el('#featured').onclick=()=>watch(films[0]);
el('.close').onclick=()=>modal.close();
el('#next').onclick=()=>watch(following());
modal.onclick=e=>{if(e.target===modal)modal.close()};
modal.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
video.onerror=()=>{if(video.hasAttribute('src'))el('#fallback').hidden=false};
el('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(el('.email').textContent);el('#feedback').textContent='Email copied.'}
 catch{const range=document.createRange();range.selectNodeContents(el('.email'));getSelection().removeAllRanges();getSelection().addRange(range);el('#feedback').textContent='Email selected. Copy it to your clipboard.'}
};
