const {supabase,send,localProjects}=require('./_lib');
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
  return send(res,200,projects.filter(p=>p.status==='published').map(p=>({slug:p.slug,title:p.title,category:p.category,short:p.short,cover:p.cover,url:p.url||'',repo:p.repo||''})));
 }catch(e){
  const all=localProjects(); const slug=req.query?.slug;
  if(slug){const p=all.find(x=>x.slug===slug&&x.status==='published');return p?send(res,200,p):send(res,404,{error:'Not found'});}
  return send(res,200,all.filter(p=>p.status==='published').map(p=>({slug:p.slug,title:p.title,category:p.category,short:p.short,cover:p.cover,url:p.url||'',repo:p.repo||''})));
 }
};
