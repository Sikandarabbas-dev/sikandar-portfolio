(function(){
var S=window.SITE;if(!S)return;
var $$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))},$1=function(s){return document.querySelector(s)};
function E(t){var d=document.createElement('div');d.textContent=t==null?'':t;return d.innerHTML}
var set=S.settings,I=window.ICONS;
// NovaroX moved to novaroxdigital.com: a saved website link still on the old NovaroX domain is shown as the new one
if(/(^|\/\/|\.)novarox\.site/i.test(set.website||''))set.website='https://www.novaroxdigital.com';
function svg(n){return'<svg viewBox="0 0 24 24"><path d="'+(I[n]||I.star)+'"/></svg>'}
function mk(v){return E(v).replace(/\[\[(.+?)\]\]/g,'<em class="gl">$1</em>').replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')}
$$('[data-k]').forEach(function(e){var v=S.text[e.dataset.k];if(v!=null){if(/\[\[|\*\*/.test(v))e.innerHTML=mk(v);else e.textContent=v}});
$$('[data-img]').forEach(function(i){var k=i.dataset.img,v=S.images&&S.images[k];if(v){i.src=v;i.hidden=false;if(k==='footerbg')i.parentNode.classList.add('has-bg')}});
$$('.stats div').forEach(function(d,i){var s=S.stats&&S.stats[i];if(!s){d.hidden=true;return}var b=d.querySelector('b');b.dataset.to=s.to;b.dataset.d=s.d;d.querySelector('span').textContent=s.label});
var g=$1('.grid[data-dyn]');
if(g)g.innerHTML=S.featured.map(function(f,i){return'<a class="th t'+(i%6+1)+'" href="index.html#work"'+'>'+(f.img?'<img class="ph" src="'+E(f.img)+'" alt="">':'')+'<span>'+E(f.t)+'</span><i aria-hidden="true">↗</i></a>'}).join('');
var br=$1('#brands');
if(br){var bl=(S.brandLogos||[]).filter(function(b){return b&&b.img});
 // One pass of the row; js/main.js repeats it to fill the screen and then doubles it, which is
 // what lets the marquee wrap without a visible seam.
 br.innerHTML=bl.map(function(b){return'<span class="bz"><img src="'+E(cimg(b.img))+'" alt="'+E(b.n||'')+'" decoding="async"></span>'}).join('');
 br.dataset.count=bl.length;}
var sv=$1('.sv[data-dyn]:not(.aw)');
if(sv)sv.innerHTML=S.services.map(function(s,i){return'<article class="rv" style="--d:'+(i%3)*.1+'s">'+svg(s.icon)+'<h4>'+E(s.t)+'</h4><p>'+E(s.d)+'</p>'+(s.price?'<b class="price">'+E(s.price)+'</b>':'')+'<a href="#contact">Discuss this service</a></article>'}).join('');
function short(u){return(u||'').replace(/^https?:\/\/(www\.)?/,'').replace(/\/$/,'')}
$$('[data-ci]').forEach(function(a){var k=a.dataset.ci,h,t;
if(k==='email'){h='mailto:'+set.email;t=set.email}else if(k==='wa'){h='https://wa.me/'+set.wa;t=set.waText}else if(k==='linkedin'){h=set.linkedin;t=short(set.linkedin)}else{h=set.website;t=(set.website||'').replace(/^https?:\/\//,'').replace(/\/$/,'')}
a.href=h;var sp=a.querySelector('span');if(sp&&sp.childNodes.length>1)sp.lastChild.textContent=t});
function P(p){return'<svg viewBox="0 0 24 24"><path d="'+p+'"/></svg>'}
var L=[[set.linkedin,'LinkedIn',P('M4 9v11M4 4.5v.01M9 20V9m0 4c0-2.5 2-4 4.5-4S18 10.5 18 13v7')],[set.website,'Website',P('M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18')],[set.email&&'mailto:'+set.email,'Email',P('M3 6h18v12H3zM3 7l9 7 9-7')],[set.wa&&'https://wa.me/'+set.wa,'WhatsApp',P('M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8L4 20zM9 9c0 3 3 6 6 6l1-1.5-2-1-1 .7c-.8-.3-1.7-1.2-2-2l.7-1-1-2z')],[set.instagram,'Instagram','Ig'],[set.facebook,'Facebook','Fb'],[set.behance,'Behance','Be'],[set.dribbble,'Dribbble','Dr']];
var sh=L.filter(function(l){return l[0]}).map(function(l){return'<a href="'+E(l[0])+'" target="_blank" rel="noopener" aria-label="'+l[1]+'">'+l[2]+'</a>'}).join('');
$$('.soc').forEach(function(s){s.innerHTML=sh});

function ini(n){return E((n||'?').trim().charAt(0).toUpperCase())}
var rw=$1('#rvwrap');
if(rw&&S.reviews){var cs=$$('.rv-col',rw),hs=['','',''];
S.reviews.forEach(function(r,i){hs[i%3]+='<article class="rc"><p>'+E(r.t)+'</p><div class="who">'+(r.img?'<img src="'+E(r.img)+'" alt="">':'<b>'+ini(r.n)+'</b>')+'<span><strong>'+E(r.n)+'</strong><small>'+E(r.r)+'</small></span></div></article>'});
cs.forEach(function(c,i){c.innerHTML=hs[i]?'<div class="rv-track">'+hs[i]+hs[i]+'</div>':''})}
var fq=$1('#faqlist');
if(fq&&S.faq){fq.innerHTML=S.faq.map(function(f){return'<div class="faq-i"><button class="faq-q" aria-expanded="false"><span>'+E(f.q)+'</span><i>+</i></button><div class="faq-a"><div><p>'+E(f.a)+'</p></div></div></div>'}).join('');
fq.addEventListener('click',function(e){var b=e.target.closest('.faq-q');if(!b)return;var it=b.parentNode,o=!it.classList.contains('open');$$('.faq-i.open',fq).forEach(function(x){x.classList.remove('open');x.firstChild.setAttribute('aria-expanded','false')});if(o){it.classList.add('open');b.setAttribute('aria-expanded','true')}})}
var up=document.createElement('button');up.className='fab up';up.setAttribute('aria-label','Back to top');up.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';up.onclick=function(){window.scrollTo({top:0,behavior:'smooth'})};
var wa=document.createElement('a');wa.className='fab wa';wa.href='https://wa.me/'+set.wa;wa.target='_blank';wa.rel='noopener';wa.setAttribute('aria-label','Chat on WhatsApp');wa.innerHTML='<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/></svg>';
document.body.appendChild(up);document.body.appendChild(wa);
window.addEventListener('scroll',function(){up.classList.toggle('show',window.scrollY>500)},{passive:true});
// ---------------------------------------------------------------- Certifications
// Cards come from the admin's "acards" list. Each may carry an image (img), a verification
// link (url) and a kind (certificate / education / experience / recognition). Entries with no
// title, organisation or date are skipped entirely, so the grid always matches the real count.
var CKIND={certificate:'Certificate',education:'Education',event:'Conference / Event',meetup:'Meetup',award:'Award',experience:'Experience',recognition:'Achievement'};
var CGROUPS=[
  ['certificate','Professional certifications',['certificate']],
  ['education','Education',['education']],
  ['event','Conferences & events',['event']],
  ['meetup','Meetups & participation',['meetup']],
  ['award','Awards & achievements',['award','recognition']],
  ['experience','Experience & documents',['experience']]
];
function cimg(v){v=String(v||'');return /^https?:\/\//i.test(v)?v:(v?(window.SITE_BASE||'')+v:'')}
function ckind(c){
  var k=String(c.kind||'').toLowerCase();
  if(CKIND[k])return k;
  var t=(c.t||'')+' '+(c.o||'');
  if(/\b(bs|bsc|ba|ms|msc|mphil|phd|bachelor|master|degree|university college)\b/i.test(t))return 'education';
  if(/experience letter|internship letter|employment/i.test(t))return 'experience';
  if(/\bmeetup\b|networking session/i.test(t))return 'meetup';
  if(/conference|summit|symposium|seminar|webinar|\bexpo\b|jury member/i.test(t))return 'event';
  if(/award|championship|winner|runner-up|trophy|medal/i.test(t))return 'award';
  if(/recognition|participation|appreciation|founded|followers|projects completed/i.test(t))return 'recognition';
  return 'certificate';
}
var ac=$1('#abcerts');
if(ac){
  var list=(S.acards||[]).filter(function(c){return c&&(c.t||c.o||c.y)});
  var groups=CGROUPS.map(function(g){
    var want=g[2];
    return{key:g[0],label:g[1],items:list.filter(function(c){return want.indexOf(ckind(c))>-1})};
  }).filter(function(g){return g.items.length});
  var idx=0;
  ac.innerHTML=groups.map(function(g){
    return'<section class="cert-grp"><h3 class="cert-gh mono">'+E(g.label)+' <span>'+String(g.items.length).padStart(2,'0')+'</span></h3><div class="cert-row">'+g.items.map(function(c){
      var src=cimg(c.img),logo=cimg(c.logo),art=cimg(c.art),n=idx++;
      var label=(c.t||'Credential')+(c.o?' — '+c.o:'');
      var media=logo
        ? '<span class="cc-shot cc-logo"><img src="'+E(logo)+'" alt="'+E(c.o||c.t||'')+' logo" loading="lazy" decoding="async"></span>'
        : src
        ? '<button class="cc-shot" type="button" '+(c.doc?'data-doc="'+E(cimg(c.doc))+'" data-doct="'+E(label)+'"':'data-cv="'+n+'"')+' aria-label="View the '+E(label)+' document"><img src="'+E(src)+'" alt="'+E(label)+'" loading="lazy" decoding="async"><span class="cc-zoom mono" aria-hidden="true">View</span></button>'
        : art
        ? '<span class="cc-shot cc-art"><img src="'+E(art)+'" alt="Illustration for '+E(label)+'" loading="lazy" decoding="async"><span class="cc-tag mono">Illustration</span></span>'
        : '<span class="cc-shot cc-noimg" aria-hidden="true"><span class="ci2">'+svg(c.icon)+'</span></span>';
      return'<article class="cc rv" data-i="'+n+'">'+media+
        '<div class="cc-m"><span class="cc-kind mono">'+E(CKIND[ckind(c)])+'</span>'+
        '<h4>'+E(c.t)+'</h4>'+(c.o?'<p>'+E(c.o)+'</p>':'')+
        '<div class="cc-f">'+(c.y?'<b class="mono">'+E(c.y)+'</b>':'')+
        (c.url?'<a class="cc-v mono" href="'+E(c.url)+'" target="_blank" rel="noopener">'+E(c.urlLabel||'Verify')+' &#8599;</a>':'')+
        (c.doc&&!src?'<button class="cc-v mono" type="button" data-doc="'+E(cimg(c.doc))+'" data-doct="'+E(label)+'">View document</button>':'')+'</div></div></article>';
    }).join('')+'</div></section>';
  }).join('');
  if(!groups.length)ac.innerHTML='<p class="wk-empty">Certifications will appear here soon.</p>';
  var cc=$1('.cert-count');if(cc)cc.textContent=String(list.length).padStart(2,'0')+(list.length===1?' entry':' entries');

  // full-document viewer
  var shots=[].slice.call(ac.querySelectorAll('.cc-shot[data-cv]'));
  if(shots.length||ac.querySelector('[data-doc]')){
    var v=document.createElement('div');
    v.className='cert-view';v.hidden=true;v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','Certificate');
    v.innerHTML='<button class="cv-x" type="button" aria-label="Close">&#215;</button><button class="cv-p" type="button" aria-label="Previous">&#8249;</button><button class="cv-n" type="button" aria-label="Next">&#8250;</button><figure class="cv-fig"><img alt=""><iframe class="cv-doc" title="Document" hidden></iframe><figcaption></figcaption></figure>';
    document.body.appendChild(v);
    var vi=v.querySelector('img'),vd=v.querySelector('.cv-doc'),vc=v.querySelector('figcaption'),at=0,last=null;
    function show(){v.hidden=false;document.documentElement.classList.add('cv-open');v.querySelector('.cv-x').focus()}
    function open(i){
      at=(i+shots.length)%shots.length;
      var im=shots[at].querySelector('img');
      vd.hidden=true;vd.removeAttribute('src');vi.hidden=false;
      v.querySelector('.cv-p').hidden=shots.length<2;v.querySelector('.cv-n').hidden=shots.length<2;
      vi.src=im.src;vi.alt=im.alt;vc.textContent=im.alt;
      show();
    }
    // A document is read in place. #toolbar=0 asks the browser's built-in PDF viewer to leave out its
    // download and print controls; it is a request to the viewer, not a guarantee, and the file is
    // still being sent to the reader's machine in order to be shown at all.
    function openDoc(src,label){
      vi.hidden=true;vi.removeAttribute('src');
      v.querySelector('.cv-p').hidden=true;v.querySelector('.cv-n').hidden=true;
      vd.src=src+'#toolbar=0&navpanes=0&statusbar=0&view=FitH';vd.hidden=false;
      vd.setAttribute('title',label||'Document');vc.textContent=label||'';
      show();
    }
    document.addEventListener('click',function(e){
      var b=e.target.closest&&e.target.closest('[data-doc]');
      if(!b)return;
      e.preventDefault();last=b;openDoc(b.getAttribute('data-doc'),b.getAttribute('data-doct'));
    });
    function close(){v.hidden=true;vd.removeAttribute('src');document.documentElement.classList.remove('cv-open');if(last)last.focus()}
    shots.forEach(function(b,i){b.addEventListener('click',function(){last=b;open(i)})});
    v.querySelector('.cv-x').addEventListener('click',close);
    v.querySelector('.cv-p').addEventListener('click',function(){open(at-1)});
    v.querySelector('.cv-n').addEventListener('click',function(){open(at+1)});
    v.addEventListener('click',function(e){if(e.target===v)close()});
    document.addEventListener('keydown',function(e){
      if(v.hidden)return;
      if(e.key==='Escape')close();
      else if(e.key==='ArrowLeft')open(at-1);
      else if(e.key==='ArrowRight')open(at+1);
    });
    if(shots.length<2){v.querySelector('.cv-p').hidden=true;v.querySelector('.cv-n').hidden=true}
    v.setAttribute('aria-label','Certificate or document');
  }
}
$$('.fcg').forEach(function(fc){var showE=set.showEmpty!=='no';
fc.innerHTML=(S.achv||[]).map(function(c,i){var em=!(c.t||c.o||c.y||c.bt||c.bd);if(em&&!showE)return'';
return'<div class="fc rv'+(em?' empty':'')+'" style="transition-delay:'+(i%2)*.08+'s" tabindex="0"><div class="fci"><div class="ff"><span class="ci2">'+svg(c.icon)+'</span><div><h4>'+E(c.t)+'</h4><p>'+E(c.o)+'</p></div>'+(c.y?'<b>'+E(c.y)+'</b>':'')+'</div><div class="fb"><h5>'+E(c.bt)+'</h5><p>'+E(c.bd)+'</p></div></div></div>'}).join('');
fc.addEventListener('click',function(e){var c=e.target.closest('.fc');if(c&&!c.classList.contains('empty'))c.classList.toggle('flip')})});
})();
