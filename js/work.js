(function(){
var CN={dm:'Digital Marketing',gd:'Graphic Design',wd:'Web Development'};
function E(t){var d=document.createElement('div');d.textContent=t==null?'':t;return d.innerHTML}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1});
function card(p,i){var href='case-study.html?slug='+encodeURIComponent(p.slug),label='Read Case Study ↗';
return'<article class="wk-card" style="--d:'+(i%3)*.09+'s"><a class="wk-img" href="'+href+'" aria-label="'+E(label+': '+p.title)+'">'+(p.cover?'<img src="'+E(p.cover)+'" alt="" loading="lazy">':'<span class="wk-ph t'+(i%6+1)+'"></span>')+'<span class="wk-ov"><span class="wk-btn">'+label+'</span></span></a><div class="wk-body"><small>'+CN[p.category]+'</small><h4><a href="'+href+'">'+E(p.title)+'</a></h4><p>'+E(p.short)+'</p><a class="wk-link" href="'+href+'">View Case Study →</a></div></article>'}
fetch((window.SITE_BASE||'/')+'api/work?v='+Date.now()).then(function(r){return r.json()}).then(function(list){
['dm','gd','wd'].forEach(function(c){var g=document.getElementById('wk-'+c),items=list.filter(function(p){return p.category===c});
g.innerHTML=items.length?items.map(card).join(''):'<p class="wk-empty">Projects coming soon.</p>';
[].forEach.call(g.querySelectorAll('.wk-card'),function(el){io.observe(el)})})}).catch(function(){
['dm','gd','wd'].forEach(function(c){document.getElementById('wk-'+c).innerHTML='<p class="wk-empty">Projects could not be loaded right now.</p>'})});
var tabs=document.getElementById('wtabs'),ind=tabs.querySelector('.ind'),all=document.getElementById('wkall'),cur='all',tm;
function mv(b){ind.style.width=b.offsetWidth+'px';ind.style.height=b.offsetHeight+'px';ind.style.transform='translate('+b.offsetLeft+'px,'+b.offsetTop+'px)'}
function show(c){[].forEach.call(all.querySelectorAll('.wk-sec'),function(s){s.hidden=!(c==='all'||s.dataset.cat===c)})}
tabs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b||b.dataset.c===cur)return;tabs.querySelector('.on').classList.remove('on');b.classList.add('on');mv(b);cur=b.dataset.c;all.classList.add('out');clearTimeout(tm);tm=setTimeout(function(){show(cur);all.classList.remove('out')},260)});
window.addEventListener('resize',function(){mv(tabs.querySelector('.on'))});
mv(tabs.querySelector('.on'));(document.fonts&&document.fonts.ready||Promise.resolve()).then(function(){mv(tabs.querySelector('.on'))});
})();
