const {supabase,send,readBody,tokenFor,verifyToken,sessionCookie,readToken,ensureAdmin,bcrypt}=require('./_lib');
const {formidable}=require('formidable');
const fs=require('fs');
const crypto=require('crypto');
const config={api:{bodyParser:false}};
module.exports.config=config;
function cleanSlug(s){return String(s||'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,120);}
function imagePath(s){return typeof s==='string' && (/^https:\/\/[^"'<> ]+/i.test(s)||/^uploads\/[A-Za-z0-9._-]+$/.test(s)||/^assets\/[A-Za-z0-9._\/-]+$/.test(s))?s:'';}
function parseForm(req){return new Promise((resolve,reject)=>{const form=formidable({maxFileSize:8*1024*1024,maxFiles:1,allowEmptyFiles:false,filter:part=>/^image\/(jpeg|png|webp|gif)$/.test(part.mimetype||'')});form.parse(req,(err,fields,files)=>err?reject(err):resolve({fields,files}));});}
module.exports=async(req,res)=>{
 const act=String(req.query?.a||'');
 try{
  const db=supabase();
  if(act==='login'&&req.method==='POST'){
   const inb=await readBody(req); await ensureAdmin(db);
   // match the typed username against every admin row (previously only one arbitrary row was checked)
   const {data:rows,error}=await db.from('admin_users').select('*').limit(50);
   if(error) throw error;
   const name=String(inb.user||'').trim().toLowerCase(), data=(rows||[]).find(r=>String(r.username).toLowerCase()===name);
   if(data && String(inb.user||'').toLowerCase()===data.username.toLowerCase() && await bcrypt.compare(String(inb.pass||''),data.password_hash)){
    const token=tokenFor(data.username); res.setHeader('Set-Cookie',sessionCookie(token));
    return send(res,200,{ok:1,token,user:data.username,default:!!data.is_default});
   }
   await new Promise(r=>setTimeout(r,500)); return send(res,401,{error:'Wrong username or password'});
  }
  if(act==='me'&&req.method==='POST'){
   const tok=readToken(req), u=verifyToken(tok);
   if(!u) return send(res,200,{auth:false,token:'',default:false});
   const {data,error}=await db.from('admin_users').select('username,is_default').eq('username',u).maybeSingle();
   if(error) throw error;
   if(!data) res.setHeader('Set-Cookie',sessionCookie(''));
   return send(res,200,{auth:!!data,token:data?tok:'',user:data?data.username:'',default:!!data?.is_default});
  }
  if(act==='logout'){res.setHeader('Set-Cookie',sessionCookie(''));return send(res,200,{ok:1});}
  if(act==='upload'&&req.method==='POST'){
   const u=verifyToken(readToken(req)); if(!u) return send(res,401,{error:'Please log in again'});
   const {files}=await parseForm(req); const file=Array.isArray(files.file)?files.file[0]:files.file;
   if(!file) return send(res,400,{error:'Please upload a JPG, PNG, WEBP or GIF image'});
   const buf=fs.readFileSync(file.filepath);
   const mime=file.mimetype||'image/jpeg'; const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'})[mime];
   if(!ext) return send(res,400,{error:'Please upload a JPG, PNG, WEBP or GIF image'});
   const name=Date.now()+'-'+crypto.randomBytes(5).toString('hex')+'.'+ext;
   const {error}=await db.storage.from('portfolio-images').upload(name,buf,{contentType:mime,upsert:false});
   if(error) throw error;
   const {data}=db.storage.from('portfolio-images').getPublicUrl(name);
   return send(res,200,{ok:1,path:data.publicUrl});
  }
  const u=verifyToken(readToken(req));
  if(!u) return send(res,401,{error:'Please log in again'});
  const {data:admin,error:ae}=await db.from('admin_users').select('*').eq('username',u).maybeSingle();
  if(ae) throw ae; if(!admin) return send(res,401,{error:'Please log in again'});
  if(act==='save'&&req.method==='POST'){
   const body=await readBody(req);
   if(!body||!body.settings||!body.text||!Array.isArray(body.services)||!Array.isArray(body.projects)) return send(res,400,{error:'Invalid content data'});
   const {error}=await db.from('site_content').upsert({id:1,data:body,updated_at:new Date().toISOString()},{onConflict:'id'});
   if(error) throw error;
   return send(res,200,{ok:1});
  }
  if(act==='work_list'&&req.method==='POST'){
   const {data,error}=await db.from('site_projects').select('data').order('created_at',{ascending:true});
   if(error) throw error;
   const {data:meta}=await db.from('site_meta').select('value').eq('key','projects_initialized').maybeSingle();
   return send(res,200,{projects:meta?.value===true?(data||[]).map(x=>x.data):((data||[]).length?(data||[]).map(x=>x.data):require('./_lib').localProjects())});
  }
  if(act==='work_save'&&req.method==='POST'){
   const body=await readBody(req), list=body.projects;
   if(!Array.isArray(list)||list.length>300) return send(res,400,{error:'Invalid data'});
   const clean=[],slugs=new Set();
   for(const p of list){
    if(!p||typeof p!=='object') continue;
    const title=String(p.title||'').trim().slice(0,140); if(!title) return send(res,400,{error:'Every project needs a title'});
    if(!['dm','gd','wd','ab'].includes(p.category)) return send(res,400,{error:'Choose a valid category for '+title});
    let slug=cleanSlug(p.slug)||cleanSlug(title),base=slug||'project',i=2; while(slugs.has(slug))slug=base+'-'+i++; slugs.add(slug);
    const url=/^https?:\/\/\S+$/i.test(p.url||'')?String(p.url).slice(0,1000):'';
    const repo=/^https?:\/\/\S+$/i.test(p.repo||'')?String(p.repo).slice(0,1000):'';
    clean.push({id:/^[a-f0-9]{6,16}$/i.test(p.id||'')?p.id:crypto.randomBytes(5).toString('hex'),slug,title,category:p.category,status:p.status==='published'?'published':'draft',short:String(p.short||'').slice(0,300),cover:imagePath(p.cover),overview:String(p.overview||'').slice(0,6000),objectives:String(p.objectives||'').slice(0,6000),role:String(p.role||'').slice(0,6000),strategy:String(p.strategy||'').slice(0,6000),process:String(p.process||'').slice(0,6000),results:String(p.results||'').slice(0,6000),tools:Array.isArray(p.tools)?p.tools.slice(0,30).map(x=>String(x).slice(0,60)):[],gallery:Array.isArray(p.gallery)?p.gallery.slice(0,40).map(imagePath).filter(Boolean):[],url,repo,updated:new Date().toISOString()});
   }
   const {error:de}=await db.from('site_projects').delete().neq('slug','__never_match__'); if(de) throw de;
   // created_at is the display order (the public API sorts by it): give each project its own increasing timestamp so ties can't scramble the order
   const t0=Date.now();
   if(clean.length){const rows=clean.map((p,i)=>({slug:p.slug,data:p,created_at:new Date(t0+i).toISOString()}));const {error:ie}=await db.from('site_projects').insert(rows);if(ie)throw ie;}
   const {error:me}=await db.from('site_meta').upsert({key:'projects_initialized',value:true},{onConflict:'key'});if(me)throw me;
   return send(res,200,{ok:1,projects:clean});
  }
  if(act==='password'&&req.method==='POST'){
   const body=await readBody(req), cur=String(body.cur||''), username=String(body.user||'').trim(), password=String(body.new||'');
   if(!await bcrypt.compare(cur,admin.password_hash)) return send(res,400,{error:'Current password is incorrect'});
   if(!/^[A-Za-z0-9_.-]{3,30}$/.test(username)) return send(res,400,{error:'Username: 3-30 letters or numbers'});
   if(password.length<8) return send(res,400,{error:'New password must be at least 8 characters'});
   const hash=await bcrypt.hash(password,12);
   const {error}=await db.from('admin_users').update({username,password_hash:hash,is_default:false}).eq('username',u);
   if(error) throw error;
   res.setHeader('Set-Cookie',sessionCookie('')); // the panel asks to log in again with the new details
   return send(res,200,{ok:1});
  }
  return send(res,400,{error:'Unknown action'});
 }catch(e){console.error(e);return send(res,500,{error:e.message||'Server error. Check Vercel logs and environment variables.'});}
};
module.exports.config=config;
