(function(){
var CN={dm:'Digital Marketing',wd:'Web Development',gd:'Graphic Designing',ab:'AI Business Solutions'};
var q=new URLSearchParams(location.search),slug=q.get('slug'),pv=q.get('preview'),root=document.getElementById('cs');
function E(t){var d=document.createElement('div');d.textContent=t==null?'':t;return d.innerHTML}
function paras(t){return String(t).split(/\n{2,}|\n/).filter(function(x){return x.trim()}).map(function(x){return'<p>'+E(x.trim())+'</p>'}).join('')}
function sec(h,body){return body?'<section class="cs-sec rvv"><h3>'+h+'</h3><div class="cs-t">'+body+'</div></section>':''}
function nf(){document.title='Project not found | Sikandar Abbas';root.innerHTML='<div class="cs-nf"><h1>Project not found</h1><p>This case study does not exist or is not published yet.</p><a class="btn" href="index.html#work">← Back to Work</a></div>'}
if(!slug){nf();return}
fetch((window.SITE_BASE||'/')+'api/project?slug='+encodeURIComponent(slug)+(pv?'&preview=1&token='+encodeURIComponent(new URLSearchParams(location.search).get('token')||''):'')).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(p){
document.title=p.title+' | Sikandar Abbas';
var g=(p.gallery||[]).map(function(s){return'<button class="cs-g" data-src="'+E(s)+'" aria-label="Enlarge image"><img src="'+E(s)+'" alt="" loading="lazy"></button>'}).join('');
var tools=(p.tools||[]).map(function(t){return'<span class="chip">'+E(t)+'</span>'}).join('');
root.innerHTML=(p.status!=='published'?'<div class="cs-pv">Preview: this project is a draft and is not visible to the public yet.</div>':'')+
'<a class="cs-back" href="index.html#work">← Back to Work</a>'+
'<header class="cs-h"><small>'+CN[p.category]+'</small><h1>'+E(p.title)+'</h1>'+(p.short?'<p class="cs-lead">'+E(p.short)+'</p>':'')+(p.url?'<a class="btn" href="'+E(p.url)+'" target="_blank" rel="noopener noreferrer">Visit live project ↗</a>':'')+(p.repo?'<a class="btn btn-g" href="'+E(p.repo)+'" target="_blank" rel="noopener noreferrer">View the code ↗</a>':'')+'</header>'+
'<div class="cs-cover">'+(p.cover?'<img src="'+E(p.cover)+'" alt="'+E(p.title)+'">':'<span class="wk-ph t1"></span>')+'</div>'+
sec('Overview',paras(p.overview||''))+sec('Objectives',paras(p.objectives||''))+sec('My role',paras(p.role||''))+sec('Strategy',paras(p.strategy||''))+sec('Process &amp; implementation',paras(p.process||''))+
sec('Tools &amp; technologies',tools?'<div class="chips">'+tools+'</div>':'')+sec('Gallery',g?'<div class="cs-gal">'+g+'</div>':'')+sec('Results',paras(p.results||''))+
'<p class="cs-end"><a class="btn ghost" href="index.html#work">← Back to Work</a></p>';
var els=[].slice.call(root.querySelectorAll('.rvv')),io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.08});els.forEach(function(e){io.observe(e)});
var lb=document.getElementById('cslb'),li=lb.querySelector('img');
root.addEventListener('click',function(e){var b=e.target.closest('.cs-g');if(b){li.src=b.dataset.src;lb.hidden=false;document.getElementById('cslbx').focus()}});
function cl(){lb.hidden=true}document.getElementById('cslbx').onclick=cl;lb.addEventListener('click',function(e){if(e.target===lb)cl()});document.addEventListener('keydown',function(e){if(e.key==='Escape')cl()});
}).catch(nf);
})();
