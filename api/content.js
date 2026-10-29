const {supabase,send,localContent}=require('./_lib');
module.exports=async(req,res)=>{
 if(req.method!=='GET') return send(res,405,{error:'Method not allowed'});
 try{
  const db=supabase(); const {data,error}=await db.from('site_content').select('data').eq('id',1).maybeSingle();
  if(error) throw error;
  return send(res,200,data?.data||localContent());
 }catch(e){
  // Public pages remain renderable from the bundled defaults if backend isn't configured yet.
  try{return send(res,200,localContent());}catch(_){return send(res,500,{error:e.message||'Could not load content'});}
 }
};
