(function(){
var A=window.ADMIN;if(!A)return;
var X=A.X,IMG=A.IMG,api=A.api,toast=A.toast,W=null,E=null,isNew=false,busy=false;
var CN={dm:'Digital Marketing',wd:'Web Development',gd:'Graphic Designing',ab:'AI Business Solutions'};
var CORDER=['dm','wd','gd','ab'];
A.NAV.splice(2,0,['work','Work Page']);A.TITLES.work='Work Page';
var od=A.V.dash;A.V.dash=function(){var h=od(),i=h.lastIndexOf('</div>');return h.slice(0,i)+'<button class="tile" data-go="work"><b>Work Page</b><span>Projects &amp; case studies'+(W?' ('+W.length+')':'')+'</span></button>'+h.slice(i)};
function blank(c){return{id:'',slug:'',title:'',category:c||'dm',status:'draft',short:'',cover:'',overview:'',objectives:'',role:'',strategy:'',process:'',results:'',tools:[],toolsText:'',gallery:[],url:'',repo:''}}
function load(){if(busy)return;busy=true;api('work_list').then(function(r){W=r.projects;busy=false;A.render()}).catch(function(e){busy=false;W=[];toast(e.error||'Could not load projects',true);A.render()})}
function saveList(list,msg){return api('work_save',{projects:list}).then(function(r){W=r.projects;toast(msg||'Saved. The website is updated.');return r}).catch(function(e){toast(e.error||'Save failed',true);throw e})}
function thumb(p){return'<span class="wth"'+(p.cover?' style="background-image:url(\''+X(IMG(p.cover))+'\')"':'')+'></span>'}
function row(p){var i=W.indexOf(p);return'<div class="wrow"><div class="wmain">'+thumb(p)+'<div><b>'+X(p.title)+'</b><span class="pill '+p.status+'">'+(p.status==='published'?'Published':'Draft')+'</span></div></div><div class="wbtn"><button class="ghost" data-wa="edit" data-id="'+p.id+'">Edit</button><button class="ghost" data-wa="prev" data-id="'+p.id+'">Preview</button><button class="ghost" data-wa="pub" data-id="'+p.id+'">'+(p.status==='published'?'Unpublish':'Publish')+'</button><button class="ghost" data-wa="up" data-id="'+p.id+'">↑</button><button class="ghost" data-wa="dn" data-id="'+p.id+'">↓</button><button class="del" data-wa="del" data-id="'+p.id+'">Delete</button></div></div>'}
function listView(){return CORDER.map(function(c){var items=W.filter(function(p){return p.category===c});return'<section class="card"><div class="hd"><h3>'+CN[c]+' <small>('+items.length+')</small></h3><button data-wa="new" data-c="'+c+'">+ Add project</button></div>'+(items.length?items.map(row).join(''):'<p class="hint">No projects yet in this category.</p>')+'</section>'}).join('')}
function T(l,k,rows,h){return'<label>'+l+'<textarea data-wp="'+k+'" rows="'+(rows||4)+'">'+X(E[k])+'</textarea>'+(h?'<small class="hint">'+h+'</small>':'')+'</label>'}
function I(l,k,ph){return'<label>'+l+'<input data-wp="'+k+'" value="'+X(E[k])+'"'+(ph?' placeholder="'+ph+'"':'')+'></label>'}
function formView(){var g=E.gallery.map(function(s,i){return'<div class="gth"><img src="'+IMG(s)+'" alt=""><span><button class="ghost" data-wa="gl" data-i="'+i+'">←</button><button class="ghost" data-wa="gr" data-i="'+i+'">→</button><button class="del" data-wa="grm" data-i="'+i+'">✕</button></span></div>'}).join('');
return'<section class="card"><div class="hd"><h3>'+(isNew?'New project':'Edit project')+'</h3><button class="ghost" data-wa="cancel">← Back to list</button></div>'+
'<div class="grid2">'+I('Project title','title')+I('Web address name (slug)','slug','created from the title if left empty')+
'<label>Category<select data-wp="category">'+CORDER.map(function(c){return'<option value="'+c+'"'+(E.category===c?' selected':'')+'>'+CN[c]+'</option>'}).join('')+'</select></label>'+
'<label>Status<select data-wp="status"><option value="draft"'+(E.status==='draft'?' selected':'')+'>Draft (hidden from visitors)</option><option value="published"'+(E.status==='published'?' selected':'')+'>Published (visible)</option></select></label></div>'+
T('Short description (shown on the project card)','short',2)+
'<div class="img"><span>Cover image</span><div class="pv">'+(E.cover?'<img src="'+IMG(E.cover)+'" alt="">':'<em>No cover yet (a colored placeholder is shown)</em>')+'</div><div class="row"><button data-wa="cover">Upload / change cover</button>'+(E.cover?'<button class="ghost" data-wa="crm">Remove</button>':'')+'</div></div>'+
'</section><section class="card"><h3>Case study</h3>'+T('Overview','overview',5)+T('Objectives / problem statement','objectives',4)+T('My role and responsibilities','role',4)+T('Strategy','strategy',4)+T('Process and implementation','process',5)+T('Results or outcomes (leave empty to hide)','results',4)+
I('Tools and technologies (separate with commas)','toolsText','e.g. Meta Ads Manager, Figma, WordPress')+I('Live project link (optional)','url','https://')+I('GitHub repository link (optional)','repo','https://github.com/…')+'</section>'+
'<section class="card"><div class="hd"><h3>Image gallery <small>('+E.gallery.length+')</small></h3><button data-wa="gal">+ Upload images</button></div><p class="hint">You can select several images at once.</p><div class="gals">'+(g||'<p class="hint">No gallery images yet.</p>')+'</div></section>'+
'<section class="card"><div class="wbtn"><button data-wa="fsave" data-s="draft" class="ghost">Save as draft</button><button data-wa="fsave" data-s="published">Save &amp; publish</button><button class="ghost" data-wa="fprev">Save &amp; preview</button></div><p class="hint">Preview opens the saved project in a new tab, even while it is still a draft. Only you can see drafts.</p></section>'}
A.V.work=function(){var t=A.TEXTS('work','Work page text');if(W===null){load();return t+'<section class="card"><p>Loading projects…</p></section>'}
if(E)return formView();return t+'<section class="card"><h3>Projects</h3><p class="hint">Publish or unpublish, reorder with ↑ ↓, preview or edit. Changes here go live immediately. The page-text boxes above use the “Save changes” button.</p></section>'+listView()};
function byId(id){return W.filter(function(p){return p.id===id})[0]}
function prep(){E.tools=(E.toolsText||'').split(',').map(function(s){return s.trim()}).filter(Boolean);var o=JSON.parse(JSON.stringify(E));delete o.toolsText;return o}
function persist(status,andPreview){if(!E.title.trim()){toast('Please enter a project title',true);return}if(status)E.status=status;var o=prep(),list=W.map(function(p){return p}).slice();
if(isNew)list.push(o);else list=list.map(function(p){return p.id===o.id?o:p});
saveList(list,status==='published'?'Published. It is now live on the Work page.':'Saved.').then(function(){var saved=isNew?W[W.length-1]:byId(o.id);if(andPreview){E=JSON.parse(JSON.stringify(saved));E.toolsText=(E.tools||[]).join(', ');isNew=false;window.open('../case-study.html?slug='+encodeURIComponent(saved.slug)+'&preview=1&token='+encodeURIComponent(A.token()),'_blank');A.render()}else{E=null;A.render()}}).catch(function(){})}
function move(id,d){var p=byId(id),same=W.filter(function(x){return x.category===p.category}),j=same.indexOf(p)+d;if(j<0||j>=same.length)return;var q=same[j],a=W.indexOf(p),b=W.indexOf(q),l=W.slice();l[a]=q;l[b]=p;saveList(l,'Order updated.').then(function(){A.render()}).catch(function(){})}
function pick(multi,cb){var i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=!!multi;i.onchange=function(){var fs=[].slice.call(i.files);if(fs.length)cb(fs)};i.click()}
function up(files,done){var out=[],n=0;(function next(){if(n>=files.length)return done(out);var fd=new FormData();fd.append('file',files[n]);toast('Uploading '+(n+1)+' of '+files.length+'…');api('upload',fd,true).then(function(r){out.push(r.path);n++;next()}).catch(function(e){toast((e&&e.error)||'Upload failed',true);n++;next()})})()}
document.addEventListener('input',function(e){var t=e.target;if(E&&t.dataset&&t.dataset.wp)E[t.dataset.wp]=t.value});
document.addEventListener('click',function(e){var b=e.target.closest('[data-wa]');if(!b)return;var a=b.dataset.wa,id=b.dataset.id,i=+b.dataset.i;
if(a==='new'){E=blank(b.dataset.c);isNew=true;A.render()}
else if(a==='edit'){E=JSON.parse(JSON.stringify(byId(id)));E.toolsText=(E.tools||[]).join(', ');if(E.repo==null)E.repo='';isNew=false;A.render()}
else if(a==='cancel'){E=null;A.render()}
else if(a==='prev'){window.open('../case-study.html?slug='+encodeURIComponent(byId(id).slug)+'&preview=1&token='+encodeURIComponent(A.token()),'_blank')}
else if(a==='pub'){var p=byId(id),l=W.map(function(x){var c=JSON.parse(JSON.stringify(x));if(c.id===id)c.status=p.status==='published'?'draft':'published';return c});saveList(l,p.status==='published'?'Unpublished. Hidden from visitors.':'Published. Now live on the Work page.').then(function(){A.render()}).catch(function(){})}
else if(a==='up')move(id,-1);else if(a==='dn')move(id,1);
else if(a==='del'){var p2=byId(id);if(confirm('Delete “'+p2.title+'”? This cannot be undone.'))saveList(W.filter(function(x){return x.id!==id}),'Project deleted.').then(function(){A.render()}).catch(function(){})}
else if(a==='fsave')persist(b.dataset.s,false);else if(a==='fprev')persist(null,true);
else if(a==='cover')pick(false,function(f){up(f,function(o){if(o[0]){E.cover=o[0];toast('Cover uploaded. Remember to save the project.');A.render()}})});
else if(a==='crm'){E.cover='';A.render()}
else if(a==='gal')pick(true,function(f){up(f,function(o){E.gallery=E.gallery.concat(o);toast(o.length+' image(s) added. Remember to save the project.');A.render()})});
else if(a==='grm'){E.gallery.splice(i,1);A.render()}
else if(a==='gl'&&i>0){E.gallery.splice(i-1,0,E.gallery.splice(i,1)[0]);A.render()}
else if(a==='gr'&&i<E.gallery.length-1){E.gallery.splice(i+1,0,E.gallery.splice(i,1)[0]);A.render()}});
})();
