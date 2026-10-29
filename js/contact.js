(function(){
var S=window.SITE,MAIL=(S&&S.settings.email)||'sikandar.info5@gmail.com';
var f=document.getElementById('cf'),m=document.getElementById('cf-msg');
if(S&&S.services){var sel=f.elements.type;sel.innerHTML='<option value="">Select a service...</option>';S.services.forEach(function(x){var o=document.createElement('option');o.textContent=x.t;sel.appendChild(o)});var o=document.createElement('option');o.textContent='Other';sel.appendChild(o)}
f.addEventListener('submit',function(e){e.preventDefault();
var d=new FormData(f),bad=null;
['name','email','type','message'].forEach(function(k){var el=f.elements[k],v=(d.get(k)||'').trim();
var ok=v&&(k!=='email'||/^\S+@\S+\.\S+$/.test(v));el.classList.toggle('err',!ok);if(!ok&&!bad)bad=el});
if(bad){m.className='cf-msg bad';m.textContent='Please fill in the highlighted fields.';bad.focus();return}
var g=function(k){return(d.get(k)||'').trim()};
var body='Name: '+g('name')+'\nEmail: '+g('email')+'\nCompany: '+(g('company')||'Not specified')+'\nService needed: '+g('type')+'\nBudget: '+(g('budget')||'Not specified')+'\n\n'+g('message');
location.href='mailto:'+MAIL+'?subject='+encodeURIComponent(g('subject')||('Project enquiry from '+g('name')))+'&body='+encodeURIComponent(body);
m.className='cf-msg ok';m.textContent='Your email app should open with the message ready to send. If it doesn’t, email '+MAIL+' directly.'});
f.addEventListener('input',function(e){e.target.classList.remove('err')});
})();
