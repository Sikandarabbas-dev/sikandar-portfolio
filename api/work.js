const {supabase,send,localProjects}=require('./_lib');
// A project reaches the public list once it has something of its own to show — a cover image, a live
// site or a repository. Until then it is still a draft in all but name: it would render as an empty
// frame. The record is left untouched, so it stays editable in the admin panel and appears here by
// itself as soon as one of the three is filled in.
const publishable=p=>!!(p&&(p.cover||p.url||p.repo));
const listed=p=>p.status==='published'&&publishable(p);
module.exports=async(req,res)=>{
 if(req.method!=='GET') return send(res,405,{error:'Method not allowed'});
 try{
  const db=supabase(); const {data,error}=await db.from('site_projects').select('data').order('created_at',{ascending:true});
  if(error) throw error;
  const all=(data||[]).map(x=>x.data);
  const {data:meta}=await db.from('site_meta').select('value').eq('key','projects_initialized').maybeSingle();
  const projects=meta?.value===true?all:(all.length?all:localProjects());
  const slug=req.query?.slug;
  if(slug) {
   const p=projects.find(x=>x.slug===slug && x.status==='published');
   return p?send(res,200,p):send(res,404,{error:'Not found'});
  }
  return send(res,200,projects.filter(listed).map(p=>({slug:p.slug,title:p.title,category:p.category,short:p.short,cover:p.cover,url:p.url||'',repo:p.repo||''})));
 }catch(e){
  const all=localProjects(); const slug=req.query?.slug;
  if(slug){const p=all.find(x=>x.slug===slug&&x.status==='published');return p?send(res,200,p):send(res,404,{error:'Not found'});}
  return send(res,200,all.filter(listed).map(p=>({slug:p.slug,title:p.title,category:p.category,short:p.short,cover:p.cover,url:p.url||'',repo:p.repo||''})));
 }
};
