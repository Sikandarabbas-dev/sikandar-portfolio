(function(){
var bars=document.querySelectorAll('.bar i');
var o=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);
var el=e.target,i=[].indexOf.call(bars,el);el.style.transitionDelay=i*.12+'s';el.style.width=el.dataset.v+'%'})},{threshold:.6});
bars.forEach(function(b){o.observe(b)});
})();
