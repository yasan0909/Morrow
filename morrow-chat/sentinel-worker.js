const MODEL = "@cf/cloudflare/clef-2";
const GENERAL_POLICY = `Classify only these two categories:
1. SEXUAL: clearly explicit sexual text, pornographic descriptions, explicit sexual acts, or sexually explicit imagery/nudity intended as sexual content.
2. VIOLENCE: graphic depictions/descriptions of severe physical violence or injury, or direct threats/encouragement of real-world violence.

Do NOT flag ordinary discussion, news, history, education, non-graphic fictional action, non-explicit affection, medical/health education, or neutral references to these topics. Do not classify profanity or insults as violence by themselves. Be especially careful with Persian colloquial text. Only return a high probability when the content itself clearly violates the definitions.`;
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});}
async function rpc(env,name,args){
 const response=await fetch(env.SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/rpc/"+name,{
  method:"POST",
  headers:{"apikey":env.SUPABASE_ANON_KEY,"authorization":"Bearer "+env.SUPABASE_ANON_KEY,"content-type":"application/json"},
  body:JSON.stringify(args)
 });
 const data=await response.json().catch(()=>null);
 if(!response.ok)throw new Error("Supabase RPC "+name+" failed ("+response.status+"): "+JSON.stringify(data));
 return data;
}
function toBase64(bytes){
 let binary="";
 for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,Math.min(i+0x8000,bytes.length)));
 return btoa(binary);
}
async function imageData(env,item){
 if(!item.attachment_url)return null;
 const allowedPrefix=env.SUPABASE_URL.replace(/\/$/,"")+"/storage/v1/object/public/chat-attachments/";
 if(!item.attachment_url.startsWith(allowedPrefix))throw new Error("Attachment URL is outside the approved Morrow storage bucket.");
 const type=String(item.attachment_type||"").toLowerCase();
 if(type==="image/gif"||item.attachment_url.toLowerCase().split("?")[0].endsWith(".gif"))return {unsupported:true};
 const response=await fetch(item.attachment_url);
 if(!response.ok)throw new Error("Could not retrieve the uploaded image.");
 const contentType=(response.headers.get("content-type")||type).split(";")[0].toLowerCase();
 if(!["image/png","image/jpeg","image/webp"].includes(contentType))return {unsupported:true};
 const declared=Number(response.headers.get("content-length")||0);
 if(declared>5*1024*1024)throw new Error("Image exceeds the moderation size limit.");
 const bytes=new Uint8Array(await response.arrayBuffer());
 if(bytes.byteLength>5*1024*1024)throw new Error("Image exceeds the moderation size limit.");
 return {dataUrl:"data:"+contentType+";base64,"+toBase64(bytes)};
}
function score(answer){const n=Number(answer?.noul);return Number.isFinite(n)?n:0;}
async function classify(env,item){
 const media=await imageData(env,item);
 if(media?.unsupported&&!String(item.body||"").trim())return {status:"skipped",reason:null,sexual:0,violence:0};
 if(!String(item.body||"").trim()&&!media?.dataUrl)return {status:"processed",reason:null,sexual:0,violence:0};
 const result=await env.AI.run(MODEL,{
  model:"clef-2",
  state:{policy:GENERAL_POLICY,room:"Morrow General",message_text:String(item.body||""),attachment_present:!!media?.dataUrl},
  ...(media?.dataUrl?{images:[media.dataUrl]}:{}),
  questions:{
   sexual_content:{type:"noul",instructions:"Does this exact message or image clearly contain explicit sexual or pornographic content as defined in the policy? Do not flag non-explicit, educational, medical, or neutral material."},
   violent_content:{type:"noul",instructions:"Does this exact message or image clearly contain graphic violence, severe injury, or a direct threat/encouragement of real-world violence as defined in the policy? Do not flag ordinary news, history, non-graphic fiction, or neutral discussion."}
  }
 });
 const sexual=score(result?.answers?.sexual_content),violence=score(result?.answers?.violent_content);
 const threshold=0.92;
 let reason=null;
 if(sexual>=threshold||violence>=threshold)reason=sexual>=violence?(media?.dataUrl?"Pornography":"Sexual content"):"Violent content";
 return {status:"processed",reason,sexual,violence};
}
async function processQueueId(env,queueId){
 const claimed=await rpc(env,"morrow_sentinel_claim_queue",{p_secret:env.SENTINEL_SHARED_SECRET,p_queue_id:queueId,p_limit:1});
 const items=Array.isArray(claimed)?claimed:[];
 if(!items.length)return {claimed:false};
 const item=items[0];
 try{
  const verdict=await classify(env,item);
  await rpc(env,"morrow_sentinel_apply_verdict",{
   p_queue_id:item.id,p_secret:env.SENTINEL_SHARED_SECRET,p_reason:verdict.reason,
   p_sexual_score:verdict.sexual,p_violence_score:verdict.violence,p_status:verdict.status
  });
  return {claimed:true,status:verdict.status,reason:verdict.reason};
 }catch(error){
  await rpc(env,"morrow_sentinel_retry_queue",{p_queue_id:item.id,p_secret:env.SENTINEL_SHARED_SECRET,p_error:String(error?.message||error).slice(0,500)}).catch(()=>{});
  throw error;
 }
}
async function processPending(env){
 const claimed=await rpc(env,"morrow_sentinel_claim_queue",{p_secret:env.SENTINEL_SHARED_SECRET,p_queue_id:null,p_limit:20});
 const items=Array.isArray(claimed)?claimed:[];
 const results=[];
 for(const item of items){
  try{
   const verdict=await classify(env,item);
   await rpc(env,"morrow_sentinel_apply_verdict",{
    p_queue_id:item.id,p_secret:env.SENTINEL_SHARED_SECRET,p_reason:verdict.reason,
    p_sexual_score:verdict.sexual,p_violence_score:verdict.violence,p_status:verdict.status
   });
   results.push({id:item.id,status:verdict.status});
  }catch(error){
   await rpc(env,"morrow_sentinel_retry_queue",{p_queue_id:item.id,p_secret:env.SENTINEL_SHARED_SECRET,p_error:String(error?.message||error).slice(0,500)}).catch(()=>{});
   results.push({id:item.id,status:"retry"});
  }
 }
 return results;
}
export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(request.method==="GET"&&url.pathname==="/health")return json({status:"online",service:"Morrow Sentinel",checks:{ai:!!env.AI,supabase:!!env.SUPABASE_URL&&!!env.SUPABASE_ANON_KEY,secret:!!env.SENTINEL_SHARED_SECRET}});
  if(request.method!=="POST"||url.pathname!=="/moderate")return json({error:"Not found"},404);
  if(!env.AI||!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY||!env.SENTINEL_SHARED_SECRET)return json({error:"Sentinel is not configured"},503);
  if(request.headers.get("x-sentinel-secret")!==env.SENTINEL_SHARED_SECRET)return json({error:"Unauthorized"},401);
  let body;try{body=await request.json()}catch{return json({error:"Invalid JSON"},400)}
  if(typeof body?.queue_id!=="string")return json({error:"queue_id is required"},400);
  try{return json({ok:true,...await processQueueId(env,body.queue_id)});}
  catch(error){return json({ok:false,error:"Moderation processing failed; the queue will retry."},503);}
 },
 async scheduled(_event,env,ctx){ctx.waitUntil(processPending(env));}
};
