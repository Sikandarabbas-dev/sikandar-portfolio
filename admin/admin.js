(function(){
var fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?'+Object.keys(FONTS).map(function(k){return FONTS[k].q}).join('&')+'&display=swap';document.head.appendChild(fl);
var API='../api/admin',TOK='',USER='',C=null,cur='dash',dirty=false,isDef=false;
var $=function(s){return document.querySelector(s)};
var NAV=[['dash','Dashboard'],['home','Home Page'],['about','About Me Page'],['certs','Certifications'],['services','Services Page'],['contact','Contact & Social'],['footer','Footer'],['images','Images'],['theme','Colors & Fonts'],['security','Security']];
// Text keys that no longer appear anywhere on the website. Their saved values are kept in the
// database untouched; they are simply not offered for editing any more.
var RETIRED={about_7:1,about_8:1};
function IMG(s){s=String(s||'');return /^https?:\/\//i.test(s)?s:'../'+s}
function X(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function toast(m,bad){var t=$('#toast');t.textContent=m;t.className='show'+(bad?' bad':'');clearTimeout(toast.t);toast.t=setTimeout(function(){t.className=''},2800)}
function api(a,body,raw){return fetch(API+'?a='+a,{method:'POST',credentials:'same-origin',headers:Object.assign({'X-Token':TOK},raw?{}:{'Content-Type':'application/json'}),body:raw?body:JSON.stringify(body||{})}).then(function(r){return r.json().then(function(j){if(r.status===401&&a!=='login'){showLogin()}if(!r.ok)throw j;return j})})}
function get(p){return p.split('.').reduce(function(o,k){return o==null?o:o[k]},C)}
function set(p,v){var a=p.split('.'),o=C;for(var i=0;i<a.length-1;i++)o=o[a[i]];o[a[a.length-1]]=v}
function mark(d){dirty=d;$('#save').classList.toggle('dirty',d)}
function F(label,path,type,opts){var v=get(path);v=v==null?'':v;
if(type==='area')return'<label>'+label+'<textarea data-p="'+path+'" rows="3">'+X(v)+'</textarea></label>';
if(type==='sel')return'<label>'+label+'<select data-p="'+path+'">'+opts.map(function(o){return'<option value="'+o[0]+'"'+(o[0]===v?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label>';
if(type==='img')return'<div class="img"><span>'+label+'</span><div class="pv">'+(v?'<img src="'+IMG(v)+'" alt="">':'<em>No image yet</em>')+'</div><div class="row"><button data-act="upl" data-p="'+path+'">Upload / change</button>'+(v?'<button class="ghost" data-act="rmimg" data-p="'+path+'">Remove</button>':'')+'</div></div>';
return'<label>'+label+'<input data-p="'+path+'"'+(type==='num'?' type="number" step="any"':'')+' value="'+X(v)+'"></label>'}
function TEXTS(page,title){var ks=Object.keys(C.meta).filter(function(k){return C.meta[k].p===page&&!RETIRED[k]});
return'<section class="card"><h3>'+title+'</h3><p class="hint">Change the wording of this page. Tip: **text** makes words bold, and [[text]] makes the gold italic highlight word.</p>'+(ks.length?ks.map(function(k){var t=C.text[k]||'';return F(C.meta[k].l+' — <i>'+X(t.slice(0,32))+(t.length>32?'…':'')+'</i>','text.'+k,t.length>70?'area':'text')}).join(''):'<p>No editable text here.</p>')+'</section>'}
function LIST(name,title,fields,lab,hint){var arr=C[name];
return'<section class="card"><div class="hd"><h3>'+title+' <small>('+arr.length+')</small></h3><button data-act="add" data-n="'+name+'">+ Add new</button></div>'+(hint?'<p class="hint">'+hint+'</p>':'')+arr.map(function(it,i){return'<div class="it"><div class="ith"><b>'+(i+1)+'. '+X(lab(it)||'Untitled')+'</b><span><button class="ghost" data-act="up" data-n="'+name+'" data-i="'+i+'">↑</button><button class="ghost" data-act="dn" data-n="'+name+'" data-i="'+i+'">↓</button><button class="del" data-act="del" data-n="'+name+'" data-i="'+i+'">Remove</button></span></div><div class="grid2">'+fields.map(function(f){return F(f[1],name+'.'+i+'.'+f[0],f[2],f[3])}).join('')+'</div></div>'}).join('')+'</section>'}
var CATS=[['mkt','Digital Marketing & Paid Ads'],['des','Graphic Design & Branding'],['dev','AI Business Solutions & Web Development']];
var BLANK={services:{t:'New service',d:'',icon:'star',price:''},awards:{y:'',t:'New achievement',o:'',d:'',w:''},certs:{y:'',t:'New certificate',o:'',w:''},projects:{c:'mkt',t:'New project',s:'',d:'',img:''},featured:{t:'New category',img:''},acards:{icon:'award',t:'',o:'',y:'',img:'',art:'',logo:'',url:'',urlLabel:'',doc:'',kind:'certificate'},achv:{icon:'award',t:'',o:'',y:'',bt:'',bd:'',ab:'no'},edu:{t:'New education',o:'',y:''},reviews:{t:'',n:'New client',r:'',img:''},faq:{q:'New question',a:''}};
var V={
dash:function(){var tiles=[['home','Home Page','Text, stats, featured work, brands'],['about','About Me Page','Story, education, certificates, photo'],['services','Services Page',C.services.length+' services with prices'],['contact','Contact & Social','Email, WhatsApp, social links'],['footer','Footer','Footer text'],['images','Images','Profile photo and all thumbnails'],['theme','Colors & Fonts','Switch colors and font style'],['security','Security','Change username and password']];
return(isDef?'<div class="warn"><b>Change your login now.</b> You are still using the default username and password. Open <a href="#" data-go="security" style="color:#fff">Security</a> and set your own before the website goes live.</div>':'')+'<div class="tiles">'+tiles.map(function(t){return'<button class="tile" data-go="'+t[0]+'"><b>'+t[1]+'</b><span>'+t[2]+'</span></button>'}).join('')+'</div>'},
home:function(){return TEXTS('home','Home page text')+'<section class="card"><h3>Home stats <small>(the counters)</small></h3><p class="hint">A “+” is added automatically after each number.</p>'+C.stats.map(function(s,i){return'<div class="grid2">'+F('Number '+(i+1),'stats.'+i+'.to','num')+F('Label '+(i+1),'stats.'+i+'.label')+'</div>'}).join('')+'</section>'+LIST('featured','Featured work cards',[['t','Title','text'],['img','Thumbnail image','img']],function(i){return i.t},'These are the cards in the “Featured work” section on the Home page.')+LIST('reviews','Reviews (“Reviews that say more”)',[['t','Review text','area'],['n','Client name','text'],['r','Role / company','text'],['img','Photo (optional)','img']],function(i){return i.n},'They appear as moving cards. These are SAMPLE reviews with placeholder names. Replace them with real client reviews (with permission) before the website goes live. Without a photo, the first letter of the name is shown.')+LIST('faq','FAQ questions',[['q','Question','text'],['a','Answer','area']],function(i){return i.q})+'<section class="card"><h3>Brands row</h3><label>One brand name per line<textarea data-p="__brands" rows="6">'+X(C.brands.join('\n'))+'</textarea></label></section>'},
about:function(){return TEXTS('about','About Me page text')+LIST('edu','Education',[['t','Degree / programme','text'],['o','Institution','text'],['y','Year or status','text']],function(i){return i.t},'The first entry also appears in the About preview on the Home page.')+'<p class="hint">Certificates and awards are managed in <a href="#" data-go="certs" style="color:var(--a)">Certifications</a>. The About Me photo is changed in <a href="#" data-go="images" style="color:var(--a)">Images</a>.</p>'},
certs:function(){
 var KINDS=[['certificate','Certificate'],['education','Education'],['event','Conference / event'],['meetup','Meetup / participation'],['award','Award'],['recognition','Achievement / milestone'],['experience','Experience letter']];
 var n=(C.acards||[]).filter(function(c){return c.t||c.o||c.y}).length;
 return'<section class="card"><h3>Certifications, education and recognition</h3>'+
 '<p class="hint">Every entry with a title, organisation or date is shown on the website, grouped by its type: certifications, education, conferences, meetups, awards and experience. Empty entries are never shown, so there are no blank cards. Upload the certificate image and visitors can open the full document.</p>'+
 '<p class="hint"><b>'+n+'</b> entr'+(n===1?'y':'ies')+' currently visible.</p></section>'+
 LIST('acards','Entries',[
  ['t','Title','text'],
  ['o','Issued by / institution','text'],
  ['y','Date (small pill)','text'],
  ['kind','Type','sel',KINDS],
  ['img','Certificate or event image','img'],
  ['art','Illustration (optional — supporting artwork, used only when there is no certificate image; shown labelled and not clickable)','img'],
  ['logo','Brand logo (optional — shown instead of the image, and not clickable)','img'],
  ['url','Link (optional — verification or website)','text'],
  ['urlLabel','Text for that link (optional, defaults to “Verify”)','text'],
  ['doc','Original document link (optional, e.g. assets/docs/letter.pdf)','text'],
  ['icon','Icon (used when there is no image)','sel',Object.keys(ICONS).map(function(k){return[k,k]})]
 ],function(i){return i.t||'Empty entry'},'Use ↑ ↓ to set the order inside each group. Upload a clear image of the whole certificate — it is shown complete, never cropped.')},
services:function(){return TEXTS('services','Services page text')+LIST('services','Services',[['t','Service name','text'],['icon','Icon','sel',Object.keys(ICONS).map(function(k){return[k,k]})],['d','Description','area'],['price','Price (leave empty to hide)','text']],function(i){return i.t},'Type the price exactly as you want it shown, for example “From $200”. Leave it empty and no price appears.')},
contact:function(){return TEXTS('contact','Contact page text')+'<section class="card"><h3>Contact details & social links</h3><p class="hint">These update the Contact page, the footer icons and the contact form. Leave a link empty to hide its icon.</p><div class="grid2">'+F('Email','settings.email')+F('WhatsApp number (digits with country code, e.g. 923299865814)','settings.wa')+F('WhatsApp number as shown to visitors','settings.waText')+F('Website link','settings.website')+F('LinkedIn link','settings.linkedin')+F('Instagram link (optional)','settings.instagram')+F('Facebook link (optional)','settings.facebook')+F('Behance link (optional)','settings.behance')+F('Dribbble link (optional)','settings.dribbble')+'</div></section>'},
footer:function(){return TEXTS('footer','Footer text (shown on every page)')},
images:function(){var h='<section class="card"><h3>Profile photo (Home page)</h3><p class="hint">The photo on the right side of the Home page hero. Until you upload one, that area stays empty with just the soft glow. A photo with a dark or plain background blends in best.</p><div style="max-width:260px">'+F('Profile photo','images.profile','img')+'</div></section><section class="card"><h3>About Me photo (portrait, 3:4)</h3><p class="hint">A separate photo for the About Me page. Best size: a 3:4 portrait such as 900 × 1200 px. Until you upload one, that area stays empty with just the soft glow.</p><div style="max-width:260px">'+F('About Me photo','images.about','img')+'</div></section><section class="card"><h3>Home featured work thumbnails</h3><div class="grid2">'+C.featured.map(function(f,i){return F(f.t,'featured.'+i+'.img','img')}).join('')+'</div></section>';return h+'<section class="card"><h3>Footer background image (bottom of every page)</h3><p class="hint">The dark area at the bottom of every page. A dark layer is added automatically so the text stays easy to read.</p><div style="max-width:420px">'+F('Footer background image','images.footerbg','img')+'</div></section><section class="card"><h3>Home closing section background</h3><p class="hint">The big closing section at the bottom of the Home page.</p><div style="max-width:420px">'+F('Background image','images.ctabg','img')+'</div></section>'},
theme:function(){var fo=C.settings.font||'modern';return'<section class="card"><h3>Choose a color theme</h3><p class="hint">Click a theme and the whole website changes straight away.</p><div class="themes">'+Object.keys(THEMES).map(function(k){var t=THEMES[k];return'<button class="th'+(C.settings.theme===k?' on':'')+'" data-theme="'+k+'"><b>'+t.name+(C.settings.theme===k?' ✓':'')+'</b><div class="sw">'+['bg','cd','or','or2','tx'].map(function(c){return'<i style="background:'+t.v[c]+'"></i>'}).join('')+'</div></button>'}).join('')+'</div></section><section class="card"><h3>Choose a font style</h3><p class="hint">Works with any color theme. Click a style and the typography of the whole website changes straight away.</p><div class="themes">'+Object.keys(FONTS).map(function(k){var f=FONTS[k];return'<button class="th'+(fo===k?' on':'')+'" data-font="'+k+'"><b>'+f.name+(fo===k?' ✓':'')+'</b><span style="font-family:'+f.v.hd+';font-size:1.5rem;font-weight:'+f.v.hw+'">Aa Digital Marketer</span><span style="font-family:'+f.v.bd+';font-size:.9rem;color:var(--m)">Clear, readable body text.</span></button>'}).join('')+'</div></section>'},
security:function(){return'<section class="card"><h3>Change username & password</h3><p class="hint">Use at least 8 characters. After saving you will need to log in again.</p><label>Current password<input id="sp0" type="password" autocomplete="current-password"></label><label>New username<input id="sp1" value="'+X(USER)+'" autocomplete="username" autocapitalize="none" spellcheck="false"><small class="hint">Your current username is filled in. Change it only if you want a new one.</small></label><label>New password<input id="sp2" type="password" autocomplete="new-password"></label><label>Repeat new password<input id="sp3" type="password" autocomplete="new-password"></label><div><button data-act="pw">Update login</button></div></section>'}};
var TITLES={};NAV.forEach(function(n){TITLES[n[0]]=n[1]});
function render(){$('#ttl').textContent=TITLES[cur];$('#view').innerHTML=V[cur]();$('#nav').innerHTML=NAV.map(function(n){return'<button class="nb'+(n[0]===cur?' on':'')+'" data-go="'+n[0]+'" style="width:100%">'+n[1]+'</button>'}).join('');$('#save').style.display=(cur==='dash'||cur==='security'||cur==='theme')?'none':''}
function go(p){cur=p;render();window.scrollTo(0,0)}
function save(msg){return api('save',C).then(function(){mark(false);toast(msg||'Saved. Your website is updated.')}).catch(function(e){toast(e.error||'Save failed',true)})}
function upload(path){var i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=function(){var f=i.files[0];if(!f)return;var fd=new FormData();fd.append('file',f);toast('Uploading…');api('upload',fd,true).then(function(r){set(path,r.path);render();return save('Image uploaded and published.')}).catch(function(e){toast(e.error||'Upload failed',true)})};i.click()}
document.addEventListener('input',function(e){var t=e.target,p=t.dataset&&t.dataset.p;if(!p)return;
if(p==='__brands')C.brands=t.value.split('\n').map(function(s){return s.trim()}).filter(Boolean);else set(p,t.type==='number'?parseFloat(t.value)||0:t.value);mark(true)});
document.addEventListener('click',function(e){var b=e.target.closest('[data-act],[data-go],[data-theme],[data-font]');if(!b)return;
if(b.dataset.go){e.preventDefault();return go(b.dataset.go)}
if(b.dataset.theme){C.settings.theme=b.dataset.theme;render();return save('Theme applied to the whole website.')}
if(b.dataset.font){C.settings.font=b.dataset.font;render();return save('Font style applied to the whole website.')}
var a=b.dataset.act,n=b.dataset.n,i=+b.dataset.i;
if(a==='upl')return upload(b.dataset.p);
if(a==='rmimg'){set(b.dataset.p,'');render();return save('Image removed.')}
if(a==='add'){C[n].push(JSON.parse(JSON.stringify(BLANK[n])));mark(true);render()}
if(a==='del'&&confirm('Remove this item? It disappears from the website after you press Save.')){C[n].splice(i,1);mark(true);render()}
if(a==='up'&&i>0){C[n].splice(i-1,0,C[n].splice(i,1)[0]);mark(true);render()}
if(a==='dn'&&i<C[n].length-1){C[n].splice(i+1,0,C[n].splice(i,1)[0]);mark(true);render()}
if(a==='pw'){var n1=$('#sp2').value;if(n1!==$('#sp3').value)return toast('The two new passwords do not match',true);api('password',{cur:$('#sp0').value,user:$('#sp1').value,new:n1}).then(function(){toast('Login updated. Please log in again.');setTimeout(function(){location.reload()},1500)}).catch(function(e){toast(e.error||'Failed',true)})}});
$('#save').onclick=function(){save()};
$('#out').onclick=function(){api('logout').then(function(){location.reload()})};
window.addEventListener('beforeunload',function(e){if(dirty){e.preventDefault();e.returnValue=''}});
function showLogin(){$('#app').hidden=true;$('#login').hidden=false}
// content defaults load in the background (site-data.js data-async); wait for them before merging
function start(){return Promise.all([fetch('../api/content?v='+Date.now()).then(function(r){return r.json()}),window.SITE_READY]).then(function(a){var j=a[0];C=window.mergeDefaults?mergeDefaults(j):j;window.__ADMIN_C=C;$('#login').hidden=true;$('#app').hidden=false;render()})}
function busyLogin(on){var b=$('#lf button');b.disabled=on;b.textContent=on?'Logging in…':'Log in'}
function login(){if(location.protocol==='file:'){$('#le').textContent='This page was opened from your computer\'s files, so login cannot work. Deploy the website to Vercel and open /admin/ from the deployed domain.';busyLogin(false);return}
$('#le').textContent='';busyLogin(true);
api('login',{user:$('#lu').value.trim(),pass:$('#lp').value}).then(function(r){TOK=r.token;isDef=r.default;USER=r.user||'';$('#lp').value='';return start()}).then(function(){busyLogin(false)}).catch(function(e){busyLogin(false);$('#le').textContent=(e&&e.error)||'Could not reach the server. Check your internet connection and try again.'})}
$('#lf').onsubmit=function(e){e.preventDefault();window.__pendingLogin=false;login()};
if(location.protocol==='file:')$('#le').textContent='This page was opened from your computer\'s files, so login cannot work. Deploy the website to Vercel and open /admin/ from the deployed domain.';
// Log in was pressed before this script finished loading: sign in now with what was typed
if(window.__pendingLogin){window.__pendingLogin=false;login()}
else fetch(API+'?a=me',{credentials:'same-origin',method:'POST'}).then(function(r){return r.json()}).then(function(r){if(r.auth&&!TOK){TOK=r.token;isDef=r.default;USER=r.user||'';start()}}).catch(function(){$('#le').textContent='Cannot reach the Vercel API. Check deployment and Supabase environment variables.'});
window.ADMIN={api:api,toast:toast,X:X,IMG:IMG,token:function(){return TOK},render:render,go:go,V:V,NAV:NAV,TITLES:TITLES,TEXTS:TEXTS};
})();
