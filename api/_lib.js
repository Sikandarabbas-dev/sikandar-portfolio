const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

function supabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase environment variables are missing. Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.end(JSON.stringify(body));
}
function readBody(req) {
  return new Promise((resolve,reject)=>{
    let s=''; req.on('data',c=>{s+=c; if(s.length>3_500_000){reject(new Error('Request too large'));req.destroy();}});
    req.on('end',()=>{try{resolve(s?JSON.parse(s):{});}catch(e){reject(new Error('Invalid JSON'));}});
    req.on('error',reject);
  });
}
function tokenFor(username) {
  const secret=process.env.ADMIN_TOKEN_SECRET;
  if(!secret) throw new Error('ADMIN_TOKEN_SECRET is not configured.');
  const payload=Buffer.from(JSON.stringify({u:username,exp:Date.now()+12*60*60*1000})).toString('base64url');
  const sig=crypto.createHmac('sha256',secret).update(payload).digest('base64url');
  return payload+'.'+sig;
}
function verifyToken(token) {
  try {
    const [payload,sig]=String(token||'').split('.');
    const expected=crypto.createHmac('sha256',process.env.ADMIN_TOKEN_SECRET||'').update(payload).digest('base64url');
    if(!payload||!sig||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(expected))) return null;
    const d=JSON.parse(Buffer.from(payload,'base64url').toString());
    return d.exp>Date.now()?d.u:null;
  } catch(e){return null;}
}
// Admin session cookie: HttpOnly (not readable by page scripts), Secure, SameSite=Strict, sent only to /api/admin.
const COOKIE='sa_admin';
function sessionCookie(token){
  return COOKIE+'='+(token||'')+'; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age='+(token?12*60*60:0);
}
function readToken(req){
  const h=req.headers['x-token'];
  if(h) return String(h);
  const m=String(req.headers.cookie||'').match(new RegExp('(?:^|;\\s*)'+COOKIE+'=([^;]+)'));
  return m?m[1]:'';
}
async function ensureAdmin(db) {
  const {data,error}=await db.from('admin_users').select('username').limit(1);
  if(error) throw error;
  if(data && data.length) return;
  const username=process.env.ADMIN_USERNAME;
  const password=process.env.ADMIN_PASSWORD;
  if(!username||!password) throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD in Vercel environment variables.');
  const hash=await bcrypt.hash(password,12);
  const r=await db.from('admin_users').insert({username,password_hash:hash,is_default:true});
  if(r.error) throw r.error;
}
function localContent() {
  return JSON.parse(fs.readFileSync(path.join(process.cwd(),'data/content.json'),'utf8'));
}
function localProjects() {
  try { return require('./_work-defaults'); } catch(e){ return []; }
}
module.exports={supabase,send,readBody,tokenFor,verifyToken,sessionCookie,readToken,ensureAdmin,localContent,localProjects,bcrypt};
