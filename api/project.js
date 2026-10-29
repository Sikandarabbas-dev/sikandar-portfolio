const {supabase,send,localProjects,verifyToken}=require('./_lib');
module.exports=async(req,res)=>{
 if(req.method!=='GET') return send(res,405,{error:'Method not allowed'});
 const slug=req.query?.slug; if(!slug) return send(res,400,{error:'Missing slug'});
 try{
  const db=supabase(); const {data,error}=await db.from('site_projects').select('data').eq('slug',slug).maybeSingle();
  if(error) throw error;
  let p=data?.data;
  if(!p) p=localProjects().find(x=>x.slug===slug);
  const admin=!!verifyToken(req.query?.token);
  return p&&(p.status==='published'||admin)?send(res,200,p):send(res,404,{error:'Not found'});
 }catch(e){
  const p=localProjects().find(x=>x.slug===slug);
  return p&&p.status==='published'?send(res,200,p):send(res,404,{error:'Not found'});
 }
};
