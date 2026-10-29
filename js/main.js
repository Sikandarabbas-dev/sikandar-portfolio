(function(){
var $=function(s,c){return(c||document).querySelector(s)};
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><clipPath id="blob" clipPathUnits="objectBoundingBox"><path d="M0.14,0.06 C0.30,0 0.50,-0.01 0.68,0.01 C0.88,0.03 1,0.13 0.98,0.30 C0.96,0.46 0.88,0.56 0.78,0.64 C0.66,0.74 0.60,0.88 0.46,0.97 C0.30,1.04 0.06,0.98 0.01,0.80 C-0.03,0.62 0.02,0.40 0.08,0.24 C0.10,0.16 0.11,0.10 0.14,0.06Z"/></clipPath></svg>');
var yr=$('#yr');if(yr)yr.textContent=new Date().getFullYear();
var bg=$('.burger'),mn=$('#menu');
if(bg)bg.addEventListener('click',function(){var o=mn.classList.toggle('open');bg.setAttribute('aria-expanded',o)});
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
document.querySelectorAll('.rv').forEach(function(el){io.observe(el)});
document.querySelectorAll('.stats div').forEach(function(el,i){el.style.transitionDelay=(i%6)*.08+'s'});
var co=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;co.unobserve(e.target);
var el=e.target,to=+el.dataset.to,d=+(el.dataset.d||0),s=el.dataset.s||'',t0=null;
function f(t){t0=t0||t;var p=Math.min((t-t0)/1800,1),v=to*(1-Math.pow(1-p,3));el.textContent=v.toFixed(d)+(p===1?s:'');if(p<1)requestAnimationFrame(f)}
requestAnimationFrame(f)})},{threshold:.6});
document.querySelectorAll('[data-to]').forEach(function(el){co.observe(el)});
var sl=$('#slider');
if(sl){var tr=$('.track',sl),n=tr.children.length,i=0,dots=$('.dots',sl),tm;
function go(x){i=(x+n)%n;tr.style.transform='translateX(-'+i*100+'%)';[].forEach.call(dots.children,function(b,j){b.classList.toggle('on',j===i)})}
function auto(){clearInterval(tm);tm=setInterval(function(){go(i+1)},5500)}
for(var k=0;k<n;k++){(function(k){var b=document.createElement('button');b.setAttribute('aria-label','Testimonial '+(k+1));b.onclick=function(){go(k);auto()};dots.appendChild(b)})(k)}
go(0);auto()}
var mt=$('#brands');
if(mt){var h=mt.innerHTML;while(mt.scrollWidth<window.innerWidth*1.2&&mt.children.length<60)mt.innerHTML+=h;mt.innerHTML+=mt.innerHTML}
})();
