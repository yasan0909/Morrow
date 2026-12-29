window.__morrowAppLoaded=true;
const cfg=window.MORROW_CONFIG||{};
let db=null,clientInit=null;
async function initClient(){
 if(clientInit)return clientInit;
 clientInit=(async()=>{
  if(!cfg.supabaseUrl?.startsWith("https://")||!cfg.supabaseAnonKey||cfg.supabaseUrl.includes("YOUR_"))throw new Error("Supabase settings are missing.");
  let mod;
  try{mod=await import("https://esm.sh/@supabase/supabase-js@2");}
  catch(first){try{mod=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");}
   catch(second){throw new Error("Could not load the connection library. Check your internet connection.");}}
  db=mod.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  return db;
 })();
 return clientInit;
}
function withTimeout(promise,label,ms=12000){let timer;return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+" timed out. Check your connection and try again.")),ms)})]).finally(()=>clearTimeout(timer))}
function setBootStage(label){const p=$("#app .boot p");if(p)p.textContent=label}
function bootError(err){
 console.error("Morrow startup error:",err);
 const msg=String(err?.message||err||"Unknown startup error");
 const app=$("#app");if(!app)return;
 app.innerHTML='<main class="boot-error"><div class="boot-error-card"><b class="mark">M</b><h2>Morrow could not start</h2><p>'+esc(msg)+'</p><button id="retry-boot" class="primary">Try again</button><small>If the issue continues, check your connection and Supabase status.</small></div></main>';
 $("#retry-boot").onclick=()=>{clientInit=null;db=null;app.innerHTML='<section class="boot"><div class="brand-mark">M</div><div class="loader"></div><p>Preparing your space</p></section>';boot().catch(bootError)};
}
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function applyMorrowFonts(){const chat={tahoma:"Tahoma, Arial, sans-serif",arial:"Arial, sans-serif",serif:"Georgia, serif"},ui={dm:"\"DM Sans\", sans-serif",manrope:"Manrope, sans-serif",system:"system-ui, Arial, sans-serif"};document.documentElement.style.setProperty("--morrow-chat-font",chat[localStorage.getItem("morrow-chat-font")||"tahoma"]||chat.tahoma);document.documentElement.style.setProperty("--morrow-ui-font",ui[localStorage.getItem("morrow-ui-font")||"dm"]||ui.dm)}
const S={session:null,me:null,room:null,messages:[],people:[],channel:null};
const check='<svg class="verified" viewBox="0 0 24 24"><path fill="currentColor" d="M12 1.7 14.5 3l2.8-.1 1.1 2.6 2.4 1.4-.5 2.8 1 2.6-1.9 2.1-.5 2.8-2.7.7-2 2-2.7-.9-2.7.9-2-2-2.7-.7-.5-2.8-1.9-2.1 1-2.6-.5-2.8 2.4-1.4 1.1-2.6 2.8.1L12 1.7Z"/><path d="m7.7 12.1 2.8 2.7 5.9-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
const crown='<svg class="crown" viewBox="0 0 24 24"><path fill="currentColor" d="m3 18-2-11 6 4 5-8 5 8 6-4-2 11H3Zm1 2h16v2H4z"/></svg>';
function displayName(p){return p?.display_name||p?.username||"Member"}
function badges(p){const vip=p?.vip_until&&new Date(p.vip_until)>new Date();return (p?.is_ai?'<span class="ai-badge" title="Morrow AI">AI</span>':"")+(p?.is_moderator?'<span class="moderator-badge">MODERATOR</span>':"")+(p?.role==="admin"?'<span class="owner">OWNER</span>':"")+(p?.is_verified?check:"")+(vip?'<span class="vip">'+crown+' VIP</span>':"")+(p?.is_banned?'<span class="banned-label">BANNED</span>':"") }
function avatar(p){return '<div class="avatar" '+(p?.avatar_url?'style="background-image:url('+esc(p.avatar_url)+')"':'')+'>'+(p?.avatar_url?'':esc((p?.username||"?").slice(0,2).toUpperCase()))+'</div>'}
function toast(t){let el=$("#toast");if(!el){el=document.createElement("div");el.id="toast";document.body.append(el)}el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),3200)}
function authView(){ $("#app").innerHTML='<main class="auth"><div class="auth-card"><div class="brand"><b class="mark">M</b><div><strong>MORROW</strong><small>YOUR SPACE. YOUR PEOPLE.</small></div></div><p class="eyebrow">A BETTER PLACE TO CONNECT</p><h1 id="heading">Welcome back.</h1><p class="sub" id="sub">Sign in to return to your community.</p><form id="auth"><label>Username<input id="username" minlength="3" maxlength="24" autocomplete="username" required placeholder="yourname"></label><label>Password<input id="password" type="password" minlength="8" autocomplete="current-password" required placeholder="At least 8 characters"></label><button class="primary" id="submit">Sign in <span>→</span></button></form><p class="switch" id="switch">New to Morrow? <button>Create an account</button></p><p class="error" id="error"></p><small class="foot">PRIVATE BY DESIGN · MADE FOR COMMUNITY</small></div></main>';
 let signup=false;const toggle=()=>{signup=!signup;$("#heading").textContent=signup?"Create your account.":"Welcome back." ;$("#sub").textContent=signup?"Choose a username and make this space yours.":"Sign in to return to your community.";$("#submit").innerHTML=signup?'Create account <span>→</span>':'Sign in <span>→</span>';$("#switch").innerHTML=signup?'Already have an account? <button>Sign in</button>':'New to Morrow? <button>Create an account</button>';$("#switch button").onclick=toggle;$("#password").autocomplete=signup?"new-password":"current-password"};
 $("#switch button").onclick=toggle;
 $("#auth").onsubmit=async e=>{
  e.preventDefault();
  const u=$("#username").value.trim(),pw=$("#password").value,button=$("#submit"),error=$("#error");
  if(!/^[A-Za-z0-9_]{3,24}$/.test(u)){error.textContent="Use 3–24 letters, numbers or underscores.";return}
  if(pw.length<8){error.textContent="Password must contain at least 8 characters.";return}
  if(!db){error.textContent="Connection is not ready. Reload and try again.";return}
  button.disabled=true;error.textContent=signup?"Creating your account…":"Signing in…";
  try{
   const email=u.toLowerCase()+"@users.morrow.chat";
   const result=signup
    ?await db.auth.signUp({email,password:pw,options:{data:{username:u}}})
    :await db.auth.signInWithPassword({email,password:pw});
   if(result.error)throw result.error;
   if(signup&&!result.data.session){
    error.textContent="Account created, but email confirmation is still enabled. Disable it in Supabase Auth, then sign in.";
    return;
   }
   if(result.data.session)S.session=result.data.session;
   error.textContent="Preparing your space…";
   await boot(result.data.session||null);
  }catch(err){
   console.error("Morrow authentication failed:",err);
   error.textContent=String(err?.message||"Could not complete sign in. Please try again.");
   button.disabled=false;
  }finally{
   if(button.isConnected)button.disabled=false;
  }
 };
}
function baseShell(){const p=S.me;$("#app").innerHTML='<div class="layout"><aside class="rail"><div class="mark">M</div><i></i><button class="server" id="server-home" type="button" aria-label="Open Morrow chats">MC</button></aside><aside class="channels"><div class="workspace"><b>Morrow</b><small>COMMUNITY SPACE</small><button id="close-chat-sidebar" type="button" aria-label="Close chats">×</button></div><p class="section">CHATS</p><button class="channel general-channel active" id="general-nav"><span class="general-avatar">M<span>✦</span></span><span class="general-label"><b>General</b><small>Public community</small></span></button><button class="channel treasury-channel" id="treasury-nav"><span class="treasury-star">✦</span><span class="general-label"><b>Stars & Gifts</b><small>Your collection</small></span></button><button class="channel jarvis-channel" id="jarvis-nav"><span class="jarvis-nav-orb">AI</span><span class="general-label"><b>Jarvis AI</b><small>Official Morrow AI · Online</small></span><i class="jarvis-online-dot"></i></button><div id="social-nav"><div class="social-nav-head"><span>DIRECT MESSAGES</span></div><div id="dm-nav-list"><p class="nav-empty">Your private chats will appear here</p></div><div class="social-nav-head"><span>GROUPS</span><button id="create-group-short" type="button">+</button><button id="join-group-short" type="button">↗</button></div><div id="group-nav-list"><p class="nav-empty">No groups yet</p></div></div><p class="section online-title">ONLINE NOW <span id="online-count">0</span></p><div id="online-list"></div><div class="dock">'+avatar(p)+'<div><b>'+esc(displayName(p))+'</b><small>'+(p.role==="admin"?"Community owner":"Online")+'</small></div>'+badges(p)+'<button id="profile">⚙</button></div></aside><main class="main"><header><button id="mobile-chat-menu" class="mobile-chat-menu" type="button" aria-label="Open chats">☰</button><div><b><span>#</span> general</b><small>Where the community comes together</small></div><div class="head-actions"><span id="online-head">0 online</span><button id="profile-head" class="profile-head" type="button">My profile</button>'+(p.role==="admin"?'<button id="ai-duo-start" class="profile-head" type="button">AI Duo</button><button id="admin">⚡ Manage</button>':"")+'</div></header><section id="pinned-banner" class="morrow-pinned-banner" hidden></section><section class="feed" id="feed"><div class="welcome"><div>✦</div><section><small>THE BEGINNING OF SOMETHING GOOD</small><h2>Welcome to Morrow.</h2><p>This is the start of <b>#general</b>. Say hello and make yourself at home.</p></section></div><div id="messages"></div></section><footer><div id="reply-preview" hidden></div><form id="composer"><button type="button" class="add" id="add-menu" aria-label="More message options">＋</button><input id="body" maxlength="2000" placeholder="Message #general" autocomplete="off"><button class="send" aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-5 16-3.5-6.5L4 12Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.5 13.5 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></form><small>Be kind. Keep it Morrow.</small></footer></main><aside class="members" id="members"><b>MEMBERS <span id="member-count">0</span></b><div id="member-list"></div></aside><div id="modal"></div></div>';$("#composer").onsubmit=send;$("#profile").onclick=profileModal;$("#profile-head").onclick=profileModal;$("#add-menu").onclick=attachmentMenu;$("#admin")?.addEventListener("click",adminModal);$("#ai-duo-start")?.addEventListener("click",startMorrowAiDuo);$("#general-nav").onclick=openGeneral;$("#treasury-nav")?.addEventListener("click",()=>window.treasuryModal?.());$("#jarvis-nav")?.addEventListener("click",openJarvis);$("#create-group-short")?.addEventListener("click",createGroupModal);$("#join-group-short")?.addEventListener("click",joinGroupModal);}
async function boot(sessionOverride=null){
 setBootStage("Connecting to Morrow…");
 await withTimeout(initClient(),"Supabase connection");
 let session=sessionOverride||null;
 if(!session){setBootStage("Checking your session…");const result=await withTimeout(db.auth.getSession(),"Session check");if(result.error)throw result.error;session=result.data.session;}
 S.session=session;
 if(!session){authView();return}
 setBootStage("Loading your profile…");
 let {data:p,error}=await withTimeout(db.from("profiles").select("*").eq("id",session.user.id).maybeSingle(),"Profile loading");
 if(error)throw error;
 if(!p){
  setBootStage("Repairing your account profile…");
  const recovery=await withTimeout(db.rpc("morrow_ensure_profile"),"Profile recovery");
  if(recovery.error)throw new Error("Signed-in account has no profile: "+recovery.error.message);
  const retry=await withTimeout(db.from("profiles").select("*").eq("id",session.user.id).maybeSingle(),"Profile reload");
  if(retry.error||!retry.data)throw retry.error||new Error("Profile recovery did not return a profile.");
  p=retry.data;
 }
 S.me=p;
 if(p.is_banned){await db.auth.signOut();S.session=null;throw new Error("This account is suspended. Contact a Morrow administrator.");}
 setBootStage("Opening the community…");
 console.info("[Morrow boot] querying general room");
 const roomResult=await withTimeout(db.from("chat_rooms").select("id,name,slug,description,is_public").eq("slug","general").maybeSingle(),"Community query",10000);
 if(roomResult.error)throw new Error("Community query failed: "+roomResult.error.message+" (code: "+(roomResult.error.code||"unknown")+")");
 const r=roomResult.data;
 if(!r)throw new Error("Community room general is missing. Run the room seed from schema.sql in Supabase.");
 if(!r.is_public)throw new Error("Community room general exists but is not public.");
 S.room=r;window.__morrowGeneralRoom=r;shell();
 await withTimeout(Promise.all([loadMessages(),heartbeat()]),"Opening your space",18000);
 db.channel("morrow-messages").on("postgres_changes",{event:"*",schema:"public",table:"messages",filter:"room_id=eq."+r.id},async()=>{if(S.room?.id===r.id&&!activeDm)loadMessages()}).subscribe();
 db.channel("morrow-profiles").on("postgres_changes",{event:"*",schema:"public",table:"profiles"},loadPeople).subscribe();
 db.channel("morrow-presence").on("postgres_changes",{event:"*",schema:"public",table:"online_presence"},loadPeople).subscribe();
 if(!window.__morrowDmListChannel)window.__morrowDmListChannel=db.channel("morrow-dm-list").on("postgres_changes",{event:"*",schema:"public",table:"dm_conversations"},loadSocialNav).on("postgres_changes",{event:"INSERT",schema:"public",table:"dm_messages"},loadSocialNav).subscribe();
 if(!window.__morrowHeartbeat){window.__morrowHeartbeat=setInterval(()=>heartbeat().catch(e=>console.warn(e)),30000);}
}
let replyTarget=null;
function clearReply(){replyTarget=null;const box=$("#reply-preview");if(box){box.hidden=true;box.innerHTML=""}}
function setReplyTarget(message,isDm){
 replyTarget={id:message.id,isDm,username:message.profile?.username||"Member",body:message.body};
 const box=$("#reply-preview");if(!box)return;
 box.hidden=false;box.innerHTML='<div class="reply-preview-copy"><b>Replying to '+esc(replyTarget.username)+'</b><span>'+esc(replyTarget.body.slice(0,140))+'</span></div><button type="button" aria-label="Cancel reply" id="cancel-reply">×</button>';
 $("#cancel-reply").onclick=clearReply;$("#body").focus();
}
function bindMessageActions(box,messages,isDm){
 box.querySelectorAll("[data-reply]").forEach(b=>b.onclick=()=>{const m=messages.find(x=>x.id===b.dataset.reply);if(m)setReplyTarget(m,isDm)});
 box.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{const target=box.querySelector('[data-message-id="'+b.dataset.jump+'"]');if(target){target.scrollIntoView({behavior:"smooth",block:"center"});target.classList.add("reply-highlight");setTimeout(()=>target.classList.remove("reply-highlight"),1400)}});
 box.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>editMessage(b.dataset.edit));box.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteMessage(b.dataset.delete));
}
async function loadMessages(){
 const {data,error}=await db.from("messages").select("id,user_id,body,attachment_url,attachment_name,attachment_type,created_at,edited_at,deleted_at,reply_to").eq("room_id",S.room.id).is("deleted_at",null).order("created_at").limit(200);
 if(error)return toast(error.message);
 const ids=[...new Set((data||[]).map(m=>m.user_id))],people=ids.length?await db.from("profiles").select("id,username,display_name,is_ai,is_moderator,role,is_verified,is_banned,vip_until,avatar_url").in("id",ids):{data:[]},map=Object.fromEntries((people.data||[]).map(p=>[p.id,p]));
 const replyIds=[...new Set((data||[]).map(m=>m.reply_to).filter(Boolean))];
 const replies=replyIds.length?await db.from("messages").select("id,body,user_id").in("id",replyIds):{data:[]};
 const replyUserIds=[...new Set((replies.data||[]).map(x=>x.user_id).filter(id=>!map[id]))];
 const replyPeople=replyUserIds.length?await db.from("profiles").select("id,username,display_name,is_ai").in("id",replyUserIds):{data:[]};(replyPeople.data||[]).forEach(p=>map[p.id]=p);
 const replyMap=Object.fromEntries((replies.data||[]).map(x=>[x.id,{...x,username:map[x.user_id]?.username||"Member"}]));
 S.messages=(data||[]).map(m=>({...m,profile:map[m.user_id],reply:replyMap[m.reply_to]}));
 const box=$("#messages");if(!box)return;
 box.innerHTML=S.messages.length?S.messages.map(m=>{const p=m.profile||{},owner=p.role==="admin",vip=p.vip_until&&new Date(p.vip_until)>new Date();return '<article class="message '+(p.is_ai?"ai-message ":"")+(p.is_moderator?"sentinel-message ":"")+(owner?"owner-message":vip?"vip-message":"")+'" data-message-id="'+m.id+'">'+avatar(p).replace('class="avatar"','class="avatar" data-profile-id="'+m.user_id+'"')+'<div><div class="meta"><b data-profile-id="'+m.user_id+'" class="message-author">'+esc(displayName(p))+'</b>'+badges(p)+'<time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time>'+(m.edited_at?'<time>edited</time>':"")+'</div>'+(m.reply?'<button class="message-reply-context" data-jump="'+m.reply_to+'"><b>↪ '+esc(m.reply.username)+'</b><span>'+esc(m.reply.body.slice(0,120))+'</span></button>':"")+'<p>'+esc(m.body)+'</p>'+(m.attachment_url?'<img class="message-image" src="'+esc(m.attachment_url)+'" alt="'+esc(m.attachment_name||"Shared image")+'">':"")+'<div class="actions"><button data-reply="'+m.id+'">Reply</button>'+(m.user_id===S.session.user.id?'<button data-edit="'+m.id+'">Edit</button>':"")+(S.me.role==="admin"?'<button data-delete="'+m.id+'">Delete</button>':"")+'</div></div></article>'}).join(""):'<p class="empty">No messages yet. Start the conversation.</p>';
 bindMessageActions(box,S.messages,false);$("#feed").scrollTop=$("#feed").scrollHeight;
}
async function send(e){
 e.preventDefault();
 const input=$("#body"),body=input.value.trim();if(!body||!S.room)return;
 const pendingReply=replyTarget;
 const row={room_id:S.room.id,user_id:S.session.user.id,body};
 if(pendingReply?.id)row.reply_to=pendingReply.id;
 const {data,error}=await db.from("messages").insert(row).select("id").single();
 if(error)return toast(error.message);
 input.value="";clearReply();
 const mentionsJarvis=/(?:@jarvis|(?:^|[\s،.!؟])(?:jarvis|جارویس|جرویس)(?=$|[\s،.!؟]))/i.test(body);
 const repliesToJarvis=!!(pendingReply&&String(pendingReply.username||"").toLowerCase()==="jarvis");
 if(mentionsJarvis||repliesToJarvis)await requestJarvisAutoReply("general",data.id,S.room.id);
}
async function editMessage(id){const m=S.messages.find(x=>x.id===id);if(!m)return;modal('<small class="eyebrow">MORROW MESSAGE</small><h2>Edit message</h2><form id="morrow-edit-form"><label>Message<textarea id="morrow-edit-body" maxlength="2000" required>'+esc(m.body)+'</textarea></label><button class="primary" type="submit">Save changes</button></form>');const field=$("#morrow-edit-body");field.focus();field.setSelectionRange(field.value.length,field.value.length);$("#morrow-edit-form").onsubmit=async e=>{e.preventDefault();const body=field.value.trim();if(!body)return toast("Message cannot be empty.");const {error}=await db.from("messages").update({body,edited_at:new Date().toISOString()}).eq("id",id);if(error)return toast(error.message);$("#modal").innerHTML="";await loadMessages()}}
async function deleteMessage(id){if(!confirm("Delete this message?"))return;const {error}=await db.rpc("admin_delete_message",{target_message:id});if(error)toast(error.message);else loadMessages()}
async function baseLoadPeople(){const [{data:p},{data:o}]=await Promise.all([db.from("profiles").select("id,username,display_name,is_ai,is_moderator,role,is_verified,is_banned,vip_until,avatar_url").order("username").limit(300),db.from("online_presence").select("user_id").gte("last_seen",new Date(Date.now()-90000).toISOString())]);S.people=p||[];const ids=new Set((o||[]).map(x=>x.user_id));S.people.filter(x=>x.is_ai).forEach(x=>ids.add(x.id));const count=ids.size;if($("#online-count"))$("#online-count").textContent=count;if($("#online-head"))$("#online-head").textContent=count+" online";if($("#member-count"))$("#member-count").textContent=S.people.length;if($("#online-list"))$("#online-list").innerHTML=S.people.filter(x=>ids.has(x.id)).map(x=>'<div class="person" data-profile-id="'+x.id+'">'+avatar(x)+'<span>'+esc(displayName(x))+'</span>'+badges(x)+'</div>').join("");if($("#member-list"))$("#member-list").innerHTML=S.people.map(x=>'<div class="person" data-profile-id="'+x.id+'">'+avatar(x)+'<span>'+esc(displayName(x))+'</span>'+badges(x)+'</div>').join("")}
async function heartbeat(){await db.from("online_presence").upsert({user_id:S.session.user.id,last_seen:new Date().toISOString()},{onConflict:"user_id"});await loadPeople()}
function modal(html){closeChatSidebar();$("#modal").innerHTML='<div class="backdrop"><section class="modal"><button class="close">×</button>'+html+'</section></div>';$(".close").onclick=()=>$("#modal").innerHTML="";$(".backdrop").onclick=e=>{if(e.target.classList.contains("backdrop"))$("#modal").innerHTML=""}}
function inviteModal(){modal('<small class="eyebrow">GROW THE COMMUNITY</small><h2>Invite people to Morrow</h2><p class="muted">Share this link so others can join the community.</p><div class="invite-link"><input id="invite-url" readonly value="'+esc(location.href.split("#")[0])+'"><button id="copy-invite" class="primary">Copy invite link</button></div>');$("#copy-invite").onclick=async()=>{try{await navigator.clipboard.writeText($("#invite-url").value);toast("Invite link copied.");}catch(e){$("#invite-url").select();toast("Select and copy the link.");}}}
function attachmentMenu(){
 modal('<small class="eyebrow">MESSAGE ATTACHMENT</small><h2>Send a photo</h2><p class="muted">Choose an image up to 5 MB.</p><input id="chat-photo-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif"><p id="chat-photo-status" class="muted"></p>');
 $("#chat-photo-file").onchange=async e=>{
  const file=e.target.files?.[0];if(!file)return;
  if(file.size>5*1024*1024)return toast("Image must be 5 MB or smaller.");
  if(!["image/png","image/jpeg","image/webp","image/gif"].includes(file.type))return toast("Use PNG, JPG, WEBP or GIF.");
  const status=$("#chat-photo-status"),btn=$("#chat-photo-file");btn.disabled=true;if(status)status.textContent="Uploading image…";
  try{
   const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"})[file.type],path=S.session.user.id+"/"+crypto.randomUUID()+"."+ext;
   const up=await withTimeout(db.storage.from("chat-attachments").upload(path,file,{contentType:file.type,upsert:false}),"Image upload",30000);if(up.error)throw up.error;
   const url=db.storage.from("chat-attachments").getPublicUrl(path).data.publicUrl;
   const payload={attachment_url:url,attachment_name:file.name,attachment_type:file.type,attachment_size:file.size};
   const result=activeDm?await withTimeout(db.from("dm_messages").insert({conversation_id:activeDm,sender_id:S.session.user.id,body:"Photo",...payload}),"Sending photo"):S.room?await withTimeout(db.from("messages").insert({room_id:S.room.id,user_id:S.session.user.id,body:"Photo",...payload}),"Sending photo"):null;
   if(!result)throw new Error("Open a chat first.");if(result.error)throw result.error;
   $("#modal").innerHTML="";toast("Photo sent.");if(activeDm)await loadDmMessages();else await loadMessages();
  }catch(err){console.error("Photo upload failed:",err);if(status)status.textContent=String(err.message||err);toast("Photo failed: "+String(err.message||err));btn.disabled=false;}
 };
}
window.treasuryModal=async function(){
 const root=$("#modal");
 root.innerHTML='<div class="backdrop"><section class="modal"><button class="close" type="button">×</button><small class="eyebrow">MORROW TREASURY</small><h2>Stars & Gifts</h2><p class="muted">Loading your collection…</p></section></div>';
 $(".close").onclick=()=>root.innerHTML="";
 $(".backdrop").onclick=e=>{if(e.target.classList.contains("backdrop"))root.innerHTML=""};
 try{
  const {data:balance,error:be}=await db.rpc("morrow_stars_balance");if(be)throw be;
  const {data:gifts,error:ge}=await db.from("user_gifts").select("id,acquired_at,level,model_name,gift_catalog(name,slug,rarity)").eq("owner_id",S.session.user.id).order("acquired_at",{ascending:false});if(ge)throw ge;
  const list=(gifts||[]).map(g=>'<div class="owned-gift"><img src="./assets/horses/file_00000000dff89210bb0fbc23c047ee88.gif" alt=""><div><b>'+esc(g.gift_catalog?.name||g.model_name||"Emerald Steed")+'</b><small>'+esc(g.gift_catalog?.rarity||"LEGENDARY")+' · Level '+Number(g.level||1)+'</small></div></div>').join("")||'<p class="muted">Your collection is empty.</p>';
  root.innerHTML='<div class="backdrop"><section class="modal treasury-modal"><button class="close" type="button">×</button><div class="treasury-top"><small class="eyebrow">MORROW TREASURY</small><h2>Stars & Gifts</h2><div class="star-balance"><span>✦</span><b>'+(Number(balance)>1e15?"∞":Number(balance||0).toLocaleString())+'</b><small>STARS</small></div></div><div class="treasury-section"><h3>FEATURED COLLECTIBLE</h3><article class="gift-card"><div class="gift-art"><img src="./assets/horses/file_00000000dff89210bb0fbc23c047ee88.gif" alt="Emerald Steed"></div><div class="gift-info"><span class="gift-rarity">LEGENDARY · MORROW ORIGINAL</span><h3>Emerald Steed</h3><p>A spectral emerald horse with a living flame mane.</p><div class="gift-price">✦ 100 Stars</div><button id="buy-emerald-steed" class="primary" type="button">Add to collection</button></div></article></div><div class="treasury-section"><h3>YOUR COLLECTION <span>'+(gifts||[]).length+'</span></h3><div class="gift-collection">'+list+'</div></div></section></div>';
  $(".close").onclick=()=>root.innerHTML="";$(".backdrop").onclick=e=>{if(e.target.classList.contains("backdrop"))root.innerHTML=""};
  $("#buy-emerald-steed").onclick=async()=>{const btn=$("#buy-emerald-steed");btn.disabled=true;btn.textContent="Adding…";const {error}=await db.rpc("morrow_buy_gift",{p_slug:"emerald-steed"});if(error){toast(error.message);btn.disabled=false;btn.textContent="Add to collection";return}toast("Emerald Steed added to your collection.");window.treasuryModal?.()};
 }catch(err){console.error("Treasury failed:",err);root.innerHTML='<div class="backdrop"><section class="modal"><button class="close" type="button">×</button><h2>Stars & Gifts</h2><p class="muted">'+esc(err.message||String(err))+'</p></section></div>';$(".close").onclick=()=>root.innerHTML="";}
}
function profileModal(){
 const p=S.me;
 modal('<div class="settings-profile"><div class="settings-cover"><div class="settings-avatar">'+avatar(p)+'</div><div><small class="eyebrow">MORROW ACCOUNT</small><h2>'+esc(displayName(p))+badges(p)+'</h2><span>Manage your public profile</span></div></div><div class="settings-section-title">PROFILE DETAILS</div><form id="profile-form" class="tg-settings-form"><label>Username<input id="profile-username" maxlength="24" minlength="3" pattern="[A-Za-z0-9_]+" required value="'+esc(p.username)+'"></label><label>Bio<textarea id="bio" maxlength="160" placeholder="Tell people a little about yourself…">'+esc(p.bio||"")+'</textarea><small class="field-count" id="bio-count">0 / 160</small></label><div class="settings-section-title">PROFILE PHOTO</div><div class="avatar-editor">'+avatar(p)+'<div><b>Profile picture</b><small>JPG, PNG, WEBP or GIF · up to 5 MB</small><label class="upload-button" for="avatar-file">Choose photo</label><input id="avatar-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></div></div><label>Or use an image URL<input id="avatar-url" type="url" value="'+esc(p.avatar_url||"")+'" placeholder="https://…"></label><button class="primary save-profile">Save changes</button></form><div class="settings-section-title">APPEARANCE</div><div class="font-settings"><label for="morrow-chat-font">Persian chat font<select id="morrow-chat-font"><option value="tahoma">Tahoma</option><option value="arial">Arial</option><option value="serif">Serif</option></select></label><label for="morrow-ui-font">English app font<select id="morrow-ui-font"><option value="dm">DM Sans</option><option value="manrope">Manrope</option><option value="system">System</option></select></label><small>Font choices are saved on this device.</small></div><button id="view-my-collection" class="settings-secondary">View my public profile</button><button id="logout" class="settings-logout">Sign out</button></div>');
 const bio=$("#bio"),count=$("#bio-count");count.textContent=bio.value.length+" / 160";bio.oninput=()=>count.textContent=bio.value.length+" / 160";const chatFont=$("#morrow-chat-font"),uiFont=$("#morrow-ui-font");chatFont.value=localStorage.getItem("morrow-chat-font")||"tahoma";uiFont.value=localStorage.getItem("morrow-ui-font")||"dm";applyMorrowFonts();chatFont.onchange=()=>{localStorage.setItem("morrow-chat-font",chatFont.value);applyMorrowFonts()};uiFont.onchange=()=>{localStorage.setItem("morrow-ui-font",uiFont.value);applyMorrowFonts()};
 $("#profile-form").onsubmit=async e=>{e.preventDefault();const username=$("#profile-username").value.trim();if(!/^[A-Za-z0-9_]{3,24}$/.test(username))return toast("Username must be 3–24 letters, numbers or underscores.");let avatarUrl=$("#avatar-url").value.trim()||null;const file=$("#avatar-file").files[0];if(file){if(file.size>5*1024*1024)return toast("Image must be 5 MB or smaller.");const ext=(file.name.split(".").pop()||"jpg").toLowerCase();const path=S.session.user.id+"/"+Date.now()+"."+ext;const up=await db.storage.from("profile-avatars").upload(path,file,{upsert:true,contentType:file.type});if(up.error)return toast(up.error.message);avatarUrl=db.storage.from("profile-avatars").getPublicUrl(path).data.publicUrl;}const {error}=await db.from("profiles").update({username,avatar_url:avatarUrl,bio:bio.value.trim()}).eq("id",S.session.user.id);if(error)return toast(error.code==="23505"?"That username is already taken.":error.message);toast("Profile updated.");await boot();};
 $("#view-my-collection").onclick=()=>publicProfile(S.me.id);$("#logout").onclick=()=>db.auth.signOut().then(()=>{S.session=null;authView()});
}
async function adminModal(){
 await loadPeople();
 modal('<small class="eyebrow">MORROW CONTROL CENTER</small><h2>Member management</h2><p class="muted">Manage verification, VIP and account bans.</p><div class="admin-list">'+S.people.filter(p=>p.id!==S.me.id).map(p=>'<div class="admin-row" data-id="'+p.id+'">'+avatar(p)+'<b>'+esc(p.username)+'</b><button data-kind="verify" class="'+(p.is_verified?"enabled":"")+'">'+(p.is_verified?"✓ Verified":"＋ Verify")+'</button><button data-kind="vip" class="'+(p.vip_until&&new Date(p.vip_until)>new Date()?"enabled":"")+'">'+(p.vip_until&&new Date(p.vip_until)>new Date()?"♛ VIP active":"＋ VIP")+'</button><button data-kind="ban" class="'+(p.is_banned?"enabled":"")+'">'+(p.is_banned?"Unban":"Ban")+'</button></div>').join("")+'</div>');
 document.querySelectorAll(".admin-row").forEach(row=>row.querySelectorAll("button").forEach(b=>b.onclick=async()=>{b.disabled=true;const p=S.people.find(x=>x.id===row.dataset.id),kind=b.dataset.kind;if(kind==="ban"){const {error}=await db.rpc("morrow_admin_set_ban",{p_target_user:p.id,p_banned:!p.is_banned,p_reason:"Suspended by Morrow administrator"});if(error){toast(error.message);b.disabled=false}else{await loadPeople();adminModal()}return}const args={p_target_user:p.id,p_verified:kind==="verify"?!p.is_verified:p.is_verified,p_vip_days:kind==="vip"?(p.vip_until&&new Date(p.vip_until)>new Date()?0:30):-1};const {error}=await db.rpc("morrow_admin_set_badges",args);if(error){toast(error.message);b.disabled=false}else{await loadPeople();adminModal()}}));
}
/* MORROW SOCIAL + COLLECTIBLE UI */
let activeDm=null,activeDmPeer=null,activeGroup=null,activeJarvis=false,jarvisMessages=[],jarvisThinking=false;
function closeChatSidebar(){const panel=$(".channels");if(panel){panel.classList.remove("mobile-nav-open");panel.setAttribute("aria-hidden","true")}}
function openChatSidebar(){const panel=$(".channels");if(!panel||$("#modal .backdrop"))return;panel.classList.add("mobile-nav-open");panel.setAttribute("aria-hidden","false")}
function shell(){
 baseShell();
 $("#mobile-chat-menu")?.remove();
 closeChatSidebar();
 $("#server-home")?.addEventListener("click",e=>{e.stopPropagation();if($("#modal .backdrop"))return;const panel=$(".channels");if(panel?.classList.contains("mobile-nav-open"))closeChatSidebar();else openChatSidebar()});
 $("#close-chat-sidebar")?.addEventListener("click",closeChatSidebar);
 document.querySelectorAll(".language-toggle").forEach(x=>x.remove());
 loadSocialNav().catch(e=>console.warn("Morrow navigation load:",e));
}
document.addEventListener("click",e=>{
 if(!window.matchMedia("(max-width:650px)").matches)return;
 const panel=$(".channels");if(!panel?.classList.contains("mobile-nav-open"))return;
 if(e.target.closest(".channels")||e.target.closest("#server-home"))return;
 closeChatSidebar();
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeChatSidebar()});

async function loadPeople(){
 await baseLoadPeople();
 for(const container of [$("#member-list"),$("#online-list")]){
  if(!container)continue;
  container.querySelectorAll(".person").forEach(el=>{
   const person=S.people.find(p=>p.id===el.dataset.profileId);
   if(person&&person.id!==S.me.id){el.dataset.profileId=person.id;el.classList.add("clickable-person");el.title="View profile"}
  });
 }
}
document.addEventListener("click",e=>{const p=e.target.closest("[data-profile-id]");if(p){const person=S.people.find(x=>x.id===p.dataset.profileId);if(person)publicProfile(person.id)}});
async function loadSocialNav(){
 if(!db||!S.session||!$("#social-nav"))return;
 const {data:dms,error}=await db.from("dm_conversations").select("id,user_a,user_b,created_at").or("user_a.eq."+S.session.user.id+",user_b.eq."+S.session.user.id).order("created_at",{ascending:false}).limit(60);
 if(error){console.warn("DM list:",error.message);return}
 const recent=await db.from("dm_messages").select("conversation_id,created_at").order("created_at",{ascending:false}).limit(300);const latest={};(recent.data||[]).forEach(m=>{if(latest[m.conversation_id]===undefined)latest[m.conversation_id]=m.created_at});(dms||[]).sort((x,y)=>new Date(latest[y.id]||y.created_at)-new Date(latest[x.id]||x.created_at));
 const peerIds=[...new Set((dms||[]).map(x=>x.user_a===S.session.user.id?x.user_b:x.user_a))];
 const peers=peerIds.length?await db.from("profiles").select("id,username,display_name,is_ai,avatar_url").in("id",peerIds):{data:[]};
 const peerMap=Object.fromEntries((peers.data||[]).map(x=>[x.id,x]));
 $("#dm-nav-list").innerHTML=(dms||[]).map(x=>{const id=x.user_a===S.session.user.id?x.user_b:x.user_a,p=peerMap[id];return p?'<button class="social-nav-item '+(activeDm===x.id?'selected':'')+'" data-dm="'+x.id+'" data-peer="'+id+'">'+avatar(p)+'<span class="dm-nav-copy"><b>'+esc(displayName(p))+'</b><small>Private chat</small></span></button>':""}).join("")||'<p class="nav-empty">No private chats yet</p>';
 $("#dm-nav-list").querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>openDm(peerMap[b.dataset.peer],b.dataset.dm));
 const {data:memberships}=await db.from("group_members").select("room_id").eq("user_id",S.session.user.id);
 const ids=(memberships||[]).map(x=>x.room_id);
 const {data:rooms,error:roomsError}=ids.length?await db.from("chat_rooms").select(groupSafeRoomColumns()).in("id",ids):{data:[],error:null};
  if(roomsError){console.warn("Group navigation:",roomsError.message);$("#group-nav-list").innerHTML='<p class="nav-empty">Groups could not be loaded</p>';return}
 $("#group-nav-list").innerHTML=(rooms||[]).map(r=>'<button class="social-nav-item" data-group="'+r.id+'"><span class="group-nav-icon">#</span><span class="dm-nav-copy"><b>'+esc(r.name)+'</b><small>Private group</small></span></button>').join("")||'<p class="nav-empty">No groups yet</p>';
 $("#group-nav-list").querySelectorAll("[data-group]").forEach(b=>b.onclick=async()=>{const {data:r,error}=await db.from("chat_rooms").select(groupSafeRoomColumns()).eq("id",b.dataset.group).single();if(error)return toast(error.message);openGroup(r)});

}
async function openGeneral(){
 activeJarvis=false;$("#jarvis-nav")?.classList.remove("active");
 closeChatSidebar();
 $(".channels")?.classList.remove("mobile-nav-open");
 $("#general-nav")?.classList.add("active");
 activeDm=null;activeDmPeer=null;activeGroup=null;S.room=window.__morrowGeneralRoom;
 if(window.__morrowDmChannel){db.removeChannel(window.__morrowDmChannel);window.__morrowDmChannel=null}
 if(window.__morrowGroupChannel){db.removeChannel(window.__morrowGroupChannel);window.__morrowGroupChannel=null}
 document.querySelectorAll("#dm-nav-list .social-nav-item").forEach(x=>x.classList.remove("selected"));
 showChatHeader("General","Where the community comes together","community");
 showChatBody("Message #general…");$("#composer").onsubmit=send;clearReply();await loadMessages();
}
function showChatHeader(title,sub,kind){
 document.body.classList.toggle("morrow-chat-subpage",kind!=="community");
 const h=$(".main header");if(!h)return;
 h.innerHTML='<div class="current-chat-title"><b><span>'+(kind==="dm"?"↗":kind==="ai"?"✦":"#")+'</span> '+esc(title)+'</b><small>'+esc(sub)+'</small></div><div class="head-actions"><button id="profile-head" class="profile-head" type="button">My profile</button><button id="back-community" class="profile-head">Community</button>'+(kind==="community"&&S.me?.role==="admin"?'<button id="ai-duo-start" class="profile-head" type="button">AI Duo</button>':'')+(S.me?.role==="admin"?'<button id="admin">⚡ Manage</button>':'')+'</div>';
 $("#profile-head").onclick=profileModal;$("#admin")?.addEventListener("click",adminModal);$("#ai-duo-start")?.addEventListener("click",startMorrowAiDuo);
 $("#back-community").onclick=()=>{activeDm=null;activeDmPeer=null;activeGroup=null;activeJarvis=false;S.room=window.__morrowGeneralRoom||S.room;shell();loadMessages();loadSocialNav()};
}
async function startMorrowAiDuo(){
 if(S.me?.role!=="admin"||!S.room)return toast("Only the Morrow owner can start this conversation in General.");
 const button=$("#ai-duo-start");
 if(button?.disabled)return;
 if(!confirm("Start a public conversation between Jarvis AI and Morrow Sentinel? They will exchange 8 messages in General."))return;
 if(button){button.disabled=true;button.textContent="Starting…";}
 const sessionId=crypto.randomUUID();
 try{
  const {data:bots,error:botError}=await db.from("profiles").select("id,username,is_ai").in("username",["jarvis","MorrowSentinel"]).eq("is_ai",true);
  if(botError)throw botError;
  const jarvis=(bots||[]).find(p=>p.username.toLowerCase()==="jarvis");
  const sentinel=(bots||[]).find(p=>p.username.toLowerCase()==="morrowsentinel");
  if(!jarvis||!sentinel)throw new Error("Both Jarvis and Morrow Sentinel AI profiles must exist and be marked as AI.");
  const sessionResult=await db.auth.getSession(),token=sessionResult.data?.session?.access_token;
  if(!token)throw new Error("Your Morrow session expired. Sign in again.");
  const endpoint=(cfg.jarvisApiUrl||"https://morrow-jarvis.morrow-chat.workers.dev/chat").replace(/\/chat(?:\?.*)?$/,"/duo");
  const ask=async(speaker,messages)=>{
   const response=await fetch(endpoint,{method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+token},body:JSON.stringify({speaker,messages})});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(result.error||("AI request failed ("+response.status+")."));
   const reply=String(result.reply||"").trim();
   if(!reply)throw new Error("An AI model returned an empty reply.");
   return reply;
  };
  let reply=await ask("jarvis",[{role:"user",content:"یک گفت‌وگوی واقعی و جذاب با موضوعی جالب و بی‌خطر شروع کن. یک موضوع مشخص انتخاب کن، نظرت را کوتاه بگو و در پایان از Morrow Sentinel یک سؤال روشن بپرس. فقط متن پیام را بنویس."}]);
  let posted=await db.rpc("morrow_ai_duo_post",{p_session_id:sessionId,p_speaker_username:"jarvis",p_content:reply,p_reply_to:null,p_start:true});
  if(posted.error)throw posted.error;
  let previousId=posted.data;
  await loadMessages();
  for(let turn=1;turn<8;turn++){
   const speaker=turn%2===1?"morrowSentinel":"jarvis";
   const speakerId=speaker==="jarvis"?jarvis.id:sentinel.id;
   const {data:historyRows,error:historyError}=await db.from("messages").select("id,user_id,body").eq("ai_duo_session_id",sessionId).order("created_at",{ascending:true}).limit(16);
   if(historyError)throw historyError;
   const history=(historyRows||[]).slice(-12).map(m=>({role:m.user_id===speakerId?"assistant":"user",content:m.body}));
   if(!history.length||history[history.length-1].role!=="user")throw new Error("The AI conversation history is out of sequence.");
   reply=await ask(speaker,history);
   posted=await db.rpc("morrow_ai_duo_post",{p_session_id:sessionId,p_speaker_username:speaker,p_content:reply,p_reply_to:previousId,p_start:false});
   if(posted.error)throw posted.error;
   previousId=posted.data;
  }
  await loadMessages();
  toast("گفت‌وگوی Jarvis و Morrow Sentinel در General ثبت شد.");
 }catch(error){
  console.error("Morrow AI duo failed:",error);
  toast("AI Duo: "+(error.message||"Conversation failed."));
  await loadMessages();
 }finally{
  const current=$("#ai-duo-start");
  if(current){current.disabled=false;current.textContent="AI Duo";}
 }
}
function showChatBody(placeholder,mode=null){
 const feed=$("#feed");
 if(feed)feed.innerHTML=mode==="ai"?'<section class="jarvis-hero"><div class="jarvis-hero-orb"><span>AI</span><i></i><i></i></div><div class="jarvis-hero-copy"><small>MORROW INTELLIGENCE</small><h2>Jarvis AI</h2><p>Official Morrow AI <span>·</span> <i></i> Always online</p></div></section><div id="messages" class="jarvis-messages"></div>':'<div id="messages"></div>';
 const form=$("#composer");
 if(form){const input=$("#body");input.placeholder=placeholder;const add=$("#add-menu");if(add)add.hidden=mode==="ai";const preview=$("#reply-preview");if(preview)preview.hidden=true;}
}
async function giftBackdrop(gift){
 const start=gift.backdrop_start_color||gift.background_hex||"#253b70";
 const end=gift.backdrop_edge_color||"#111a35";
 const pattern=gift.backdrop_pattern_color||"#b9d8ff";
 const style='--gift-start:'+esc(start)+';--gift-end:'+esc(end)+';--gift-pattern:'+esc(pattern);
 return '<div class="collectible-backdrop '+esc(gift.backdrop_pattern||"stars")+'" style="'+style+'"><span></span><span></span><span></span></div>';
}
async function showGiftDetail(giftId){
 const {data:g,error}=await db.from("user_gifts").select("id,owner_id,sender_id,sender_message,acquired_at,level,model_name,background_name,background_hex,backdrop_start_color,backdrop_edge_color,backdrop_pattern_color,backdrop_pattern,edition,serial_number,model_serial,gift_catalog(name,slug,rarity,art_key,icon)").eq("id",giftId).single();
 if(error)return toast(error.message);
 const ids=[g.owner_id,g.sender_id].filter(Boolean);
 const {data:people}=ids.length?await db.from("profiles").select("id,username,display_name,is_ai,avatar_url").in("id",ids):{data:[]};
 const owner=(people||[]).find(x=>x.id===g.owner_id),sender=(people||[]).find(x=>x.id===g.sender_id);
 const backdrop=await giftBackdrop(g);
 const model=g.model_name||g.gift_catalog?.name||"Collectible";
 modal('<div class="gift-detail-modal"><small class="eyebrow">MORROW COLLECTIBLE</small><h2>'+esc(g.gift_catalog?.name||model)+'</h2>'+(sender?'<div class="gift-sender-line">'+avatar(sender)+'<div><small>GIFTED BY</small><b>'+esc(displayName(sender))+'</b></div></div>':'')+'<div class="gift-detail-art">'+backdrop+'<img class="gift-detail-3d" src="./assets/horses/file_00000000dff89210bb0fbc23c047ee88.gif" alt="'+esc(model)+'"></div><div class="gift-detail-facts"><div><small>GIFT</small><b>'+esc(g.gift_catalog?.name||"Collectible")+'</b></div><div><small>MODEL</small><b>'+esc(model)+'</b></div><div><small>BACKDROP</small><b>'+esc(g.background_name||"Morrow")+'</b></div><div><small>OWNER</small><b>'+esc(owner?.username||"Unknown")+'</b></div><div><small>EDITION</small><b>'+esc(g.edition||"Morrow Collectible")+'</b></div><div><small>SERIAL</small><b>#'+esc(g.model_serial||g.serial_number||"—")+'</b></div></div>'+(sender&&g.sender_message?'<div class="gift-message-note"><small>MESSAGE FROM '+esc(displayName(sender).toUpperCase())+'</small><p>'+esc(g.sender_message)+'</p></div>':'')+'</div>');
}
async function openSendGift(recipient){
 const root=$("#modal");
 root.innerHTML='<div class="backdrop"><section class="modal"><button class="close" type="button">×</button><small class="eyebrow">SEND A COLLECTIBLE</small><h2>Send a Gift to '+esc(displayName(recipient))+'</h2><p class="muted">Choose a collectible and add a personal message.</p><p class="muted">Loading gifts…</p></section></div>';
 $(".close").onclick=()=>root.innerHTML="";
 try{
  const {data:catalog,error}=await db.from("gift_catalog").select("slug,name,description,icon,rarity,price,model_name").eq("active",true).eq("collectible",true).order("sort_order");
  if(error)throw error;
  if(!catalog?.length)throw new Error("No collectible gifts are available yet.");
  root.innerHTML='<div class="backdrop"><section class="modal send-gift-modal"><button class="close" type="button">×</button><small class="eyebrow">MORROW GIFTING</small><h2>Send a Gift</h2><p class="muted">A collectible for '+esc(displayName(recipient))+'.</p><form id="send-gift-form"><label>Choose a gift<select id="send-gift-model">'+catalog.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+' · '+esc(g.rarity)+' · '+Number(g.price).toLocaleString()+' Stars</option>').join("")+'</select></label><label>Your message<textarea id="send-gift-message" maxlength="240" placeholder="Write a short message…"></textarea></label><small class="muted">A unique Morrow backdrop will be assigned when the gift is sent.</small><button class="primary" type="submit">Send Gift</button></form></section></div>';
  $(".close").onclick=()=>root.innerHTML="";
  $("#send-gift-form").onsubmit=async e=>{e.preventDefault();const btn=e.submitter;btn.disabled=true;btn.textContent="Sending…";const {data,error}=await db.rpc("morrow_send_catalog_gift",{p_slug:$("#send-gift-model").value,p_target_user:recipient.id,p_message:$("#send-gift-message").value.trim()});if(error){toast(error.message);btn.disabled=false;btn.textContent="Send Gift";return}toast("Gift sent to "+recipient.username+".");await publicProfile(recipient.id)};
 }catch(err){root.innerHTML='<div class="backdrop"><section class="modal"><button class="close" type="button">×</button><h2>Send a Gift</h2><p class="muted">'+esc(err.message||String(err))+'</p></section></div>';$(".close").onclick=()=>root.innerHTML="";}
}
async function publicProfile(userId){
  const {data:p,error}=await db.from("profiles").select("*").eq("id",userId).single();
  if(error)return toast(error.message);
  const isVip=p.vip_until&&new Date(p.vip_until)>new Date();
  const {data:ownedGifts,error:giftError}=await db.from("user_gifts").select("id,owner_id,sender_id,sender_message,acquired_at,level,model_name,background_name,background_hex,backdrop_start_color,backdrop_edge_color,backdrop_pattern_color,backdrop_pattern,edition,serial_number,model_serial,gift_catalog(name,slug,rarity,art_key,icon)").eq("owner_id",p.id).order("acquired_at",{ascending:false});
  const giftItems=giftError?[]:(ownedGifts||[]);
  const giftsSection='<section class="profile-gifts"><div class="profile-gifts-heading"><b>GIFTS</b><span>'+giftItems.length+'</span></div>'+(giftItems.length?'<div class="profile-gifts-grid">'+giftItems.map(g=>'<button type="button" class="profile-gift-item" data-gift-id="'+g.id+'"><div class="profile-gift-thumb"><div class="collectible-backdrop '+esc(g.backdrop_pattern||"stars")+'" style="--gift-start:'+esc(g.backdrop_start_color||g.background_hex||"#253b70")+';--gift-end:'+esc(g.backdrop_edge_color||"#111a35")+';--gift-pattern:'+esc(g.backdrop_pattern_color||"#b9d8ff")+'"></div><img src="./assets/horses/file_00000000dff89210bb0fbc23c047ee88.gif" alt=""></div><b>'+esc(g.gift_catalog?.name||g.model_name||"Collectible")+'</b><small>'+esc(g.gift_catalog?.rarity||"COLLECTIBLE")+' · '+esc(g.background_name||"Morrow")+'</small></button>').join("")+'</div>':'<div class="profile-gifts-empty">No gifts yet</div>')+'</section>';
  const tabs='<div class="tg-profile-tabs"><button class="active" data-profile-tab="media">Media</button><button data-profile-tab="files">Files</button><button data-profile-tab="links">Links</button><button data-profile-tab="posts">Posts</button></div>';
  modal('<div class="tg-profile"><div class="tg-profile-top"><div class="tg-profile-avatar">'+avatar(p)+'</div><div class="tg-profile-name"><h2>'+esc(displayName(p))+badges(p)+'</h2><span class="profile-presence"><i></i> '+(p.is_ai?"Always online":(p.id===S.me.id?"Your profile":"Morrow member"))+'</span></div></div><div class="tg-profile-actions">'+(p.id!==S.me.id?'<button id="profile-message" class="tg-action"><b>▰</b><span>Message</span></button><button id="profile-send-gift" class="tg-action"><b>✧</b><span>Send Gift</span></button>':'<button id="profile-edit-self" class="tg-action"><b>✎</b><span>Edit profile</span></button>')+'<button class="tg-action" data-profile-more><b>•••</b><span>More</span></button></div><section class="tg-profile-info"><div class="tg-info-row"><small>Bio</small><p>'+esc(p.bio||"No bio yet.")+'</p></div><div class="tg-info-row"><small>Username</small><p>@'+esc(p.username)+'</p></div><div class="tg-info-row"><small>Joined</small><p>'+new Date(p.created_at).toLocaleDateString()+'</p></div><div class="tg-info-row"><small>Status</small><p>'+(p.is_ai?"Official AI":(p.role==="admin"?"Owner":(isVip?"VIP member":"Member")))+(p.is_verified?" · Verified":"")+'</p></div></section>'+giftsSection+tabs+'<section class="tg-profile-content tg-empty-tab" id="tg-profile-other"><div class="nft-empty">Nothing to show here yet.</div></section></div>');
  $("#profile-message")?.addEventListener("click",()=>{$("#modal").innerHTML="";openDm(p)});
  $("#profile-send-gift")?.addEventListener("click",()=>openSendGift(p));
  $("#profile-edit-self")?.addEventListener("click",profileModal);
  document.querySelectorAll("[data-gift-id]").forEach(b=>b.onclick=()=>showGiftDetail(b.dataset.giftId));
  $("[data-profile-more]")?.addEventListener("click",async()=>{if(p.id===S.me.id)return;const {data:existing}=await db.from("user_blocks").select("blocked_id").eq("blocker_id",S.session.user.id).eq("blocked_id",p.id).maybeSingle();const blocked=!!existing;modal('<small class="eyebrow">SAFETY</small><h2>Member controls</h2><p class="muted">Blocking hides this member’s messages from your account and prevents private messaging between you.</p><button id="block-toggle" class="primary">'+(blocked?"Unblock member":"Block member")+'</button>');$("#block-toggle").onclick=async()=>{const result=blocked?await db.from("user_blocks").delete().eq("blocker_id",S.session.user.id).eq("blocked_id",p.id):await db.from("user_blocks").insert({blocker_id:S.session.user.id,blocked_id:p.id});if(result.error)return toast(result.error.message);$("#modal").innerHTML="";toast(blocked?"Member unblocked.":"Member blocked.");};});
  document.querySelectorAll("[data-profile-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-profile-tab]").forEach(x=>x.classList.toggle("active",x===b));});
}

async function openDm(peer,knownId=null){
 if(!peer||peer.id===S.me.id)return;
 activeJarvis=false;$("#jarvis-nav")?.classList.remove("active");
 const a=[S.session.user.id,peer.id].sort();let conv;
 if(knownId){const q=await db.from("dm_conversations").select("*").eq("id",knownId).single();if(q.error)return toast(q.error.message);conv=q.data}
 else{let q=await db.from("dm_conversations").select("*").eq("user_a",a[0]).eq("user_b",a[1]).maybeSingle();if(q.error)return toast(q.error.message);if(!q.data)q=await db.from("dm_conversations").insert({user_a:a[0],user_b:a[1]}).select().single();if(q.error)return toast(q.error.message);conv=q.data}
 activeDm=conv.id;activeDmPeer=peer;activeGroup=null;S.room=null;closeChatSidebar();$(".channels")?.classList.remove("mobile-nav-open");$("#general-nav")?.classList.remove("active");
 showChatHeader(peer.username,"Private conversation · only you and "+peer.username,"dm");showChatBody("Message "+peer.username+"…");clearReply();
 await loadDmMessages();$("#composer").onsubmit=sendDm;
 $("#dm-nav-list")?.querySelectorAll("[data-dm]").forEach(x=>x.classList.toggle("selected",x.dataset.dm===conv.id));
 if(window.__morrowDmChannel)db.removeChannel(window.__morrowDmChannel);
 window.__morrowDmChannel=db.channel("dm-"+conv.id).on("postgres_changes",{event:"*",schema:"public",table:"dm_messages",filter:"conversation_id=eq."+conv.id},loadDmMessages).subscribe();
}
async function loadDmMessages(){
 if(!activeDm)return;
 const {data,error}=await db.from("dm_messages").select("id,sender_id,body,attachment_url,attachment_name,attachment_type,created_at,edited_at,reply_to").eq("conversation_id",activeDm).order("created_at").limit(250);if(error)return toast(error.message);
 const ids=[...new Set((data||[]).map(x=>x.sender_id))],people=ids.length?await db.from("profiles").select("id,username,display_name,is_ai,avatar_url,role,is_verified,vip_until").in("id",ids):{data:[]},map=Object.fromEntries((people.data||[]).map(x=>[x.id,x]));
 const replyIds=[...new Set((data||[]).map(m=>m.reply_to).filter(Boolean))],replies=replyIds.length?await db.from("dm_messages").select("id,body,sender_id").in("id",replyIds):{data:[]};
 const replyUserIds=[...new Set((replies.data||[]).map(x=>x.sender_id).filter(id=>!map[id]))],replyPeople=replyUserIds.length?await db.from("profiles").select("id,username,display_name,is_ai").in("id",replyUserIds):{data:[]};(replyPeople.data||[]).forEach(p=>map[p.id]=p);
 const replyMap=Object.fromEntries((replies.data||[]).map(x=>[x.id,{...x,username:map[x.sender_id]?.username||"Member"}]));
 const messages=(data||[]).map(m=>({...m,profile:map[m.sender_id]||{},reply:replyMap[m.reply_to]}));
 const box=$("#messages");if(!box)return;
 box.innerHTML=messages.map(m=>{const p=m.profile,owner=p.role==="admin",vip=p.vip_until&&new Date(p.vip_until)>new Date();return '<article class="message '+(m.sender_id===S.session.user.id?"own-message ":"")+(p.is_ai?"ai-message ":"")+(owner?"owner-message":vip?"vip-message":"")+'" data-message-id="'+m.id+'">'+avatar(p).replace('class="avatar"','class="avatar" data-profile-id="'+m.sender_id+'"')+'<div><div class="meta"><b data-profile-id="'+m.sender_id+'" class="message-author">'+esc(displayName(p))+'</b>'+badges(p)+'<time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time></div>'+(m.reply?'<button class="message-reply-context" data-jump="'+m.reply_to+'"><b>↪ '+esc(m.reply.username)+'</b><span>'+esc(m.reply.body.slice(0,120))+'</span></button>':"")+'<p>'+esc(m.body)+'</p>'+(m.attachment_url?'<img class="message-image" src="'+esc(m.attachment_url)+'" alt="'+esc(m.attachment_name||"Shared image")+'">':"")+'<div class="actions"><button data-reply="'+m.id+'">Reply</button></div></div></article>'}).join("")||'<p class="empty">This is the beginning of your conversation.</p>';
 bindMessageActions(box,messages,true);$("#feed").scrollTop=$("#feed").scrollHeight;
}

const jarvisAutoReplyPending=new Set();
async function requestJarvisAutoReply(scope,sourceMessageId,contextId){
 if(jarvisAutoReplyPending.has(sourceMessageId))return;
 jarvisAutoReplyPending.add(sourceMessageId);
 const chatId=contextId||(scope==="general"?S.room?.id:activeDm);
 try{
  if(!chatId)throw new Error("The conversation is no longer available. Reopen it and try again.");
  const {data:jarvis,error:jarvisError}=await db.from("profiles").select("id,username,is_ai").ilike("username","jarvis").eq("is_ai",true).maybeSingle();
  if(jarvisError)throw jarvisError;
  if(!jarvis)throw new Error("Jarvis AI profile is not configured.");
  let history=[];
  if(scope==="general"){
   const {data,error}=await db.from("messages").select("id,user_id,body,created_at").eq("room_id",chatId).in("user_id",[S.session.user.id,jarvis.id]).order("created_at",{ascending:false}).limit(12);
   if(error)throw error;
   history=(data||[]).reverse().map(m=>({role:m.user_id===jarvis.id?"assistant":"user",content:m.body}));
  }else{
   const {data,error}=await db.from("dm_messages").select("id,sender_id,body,created_at").eq("conversation_id",chatId).in("sender_id",[S.session.user.id,jarvis.id]).order("created_at",{ascending:false}).limit(12);
   if(error)throw error;
   history=(data||[]).reverse().map(m=>({role:m.sender_id===jarvis.id?"assistant":"user",content:m.body}));
  }
  if(!history.length||history[history.length-1].role!=="user")throw new Error("Could not prepare the conversation for Jarvis.");
  const sessionResult=await db.auth.getSession(),token=sessionResult.data?.session?.access_token;
  if(!token)throw new Error("Your Morrow session expired. Sign in again.");
  const response=await fetch(cfg.jarvisApiUrl||"https://morrow-jarvis.morrow-chat.workers.dev/chat",{
   method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+token},body:JSON.stringify({messages:history})
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||("Jarvis request failed ("+response.status+")."));
  const reply=String(result.reply||"").trim();if(!reply)throw new Error("Jarvis returned an empty reply.");
  const saved=await db.rpc("morrow_jarvis_post_message",{p_scope:scope,p_source_message:sourceMessageId,p_content:reply});
  if(saved.error)throw saved.error;
  if(scope==="general"&&S.room?.id===chatId)await loadMessages();
  if(scope==="dm"&&activeDm===chatId)await loadDmMessages();
 }catch(error){console.error("Jarvis auto-reply failed:",{scope,sourceMessageId,error});toast("Jarvis: "+(error instanceof TypeError&&/fetch/i.test(error.message)?"Connection to Jarvis server failed. Check your connection and retry.":(error.message||"temporarily unavailable.")));}
 finally{jarvisAutoReplyPending.delete(sourceMessageId)}
}
async function sendDm(e){
 e.preventDefault();
 const input=$("#body"),body=input.value.trim(),conversationId=activeDm,peer=activeDmPeer;
 if(!body||!conversationId)return;
 const row={conversation_id:conversationId,sender_id:S.session.user.id,body};
 if(replyTarget?.id)row.reply_to=replyTarget.id;
 const {data,error}=await db.from("dm_messages").insert(row).select("id").single();
 if(error)return toast(error.message);
 input.value="";clearReply();
 if(peer?.is_ai||String(peer?.username||"").toLowerCase()==="jarvis")await requestJarvisAutoReply("dm",data.id,conversationId);
}

async function openJarvis(){
 activeJarvis=true;activeDm=null;activeDmPeer=null;activeGroup=null;S.room=null;
 closeChatSidebar();$(".channels")?.classList.remove("mobile-nav-open");
 $("#general-nav")?.classList.remove("active");
 document.querySelectorAll("#dm-nav-list .social-nav-item").forEach(x=>x.classList.remove("selected"));
 $("#jarvis-nav")?.classList.add("active");
 if(window.__morrowDmChannel){db.removeChannel(window.__morrowDmChannel);window.__morrowDmChannel=null}
 if(window.__morrowGroupChannel){db.removeChannel(window.__morrowGroupChannel);window.__morrowGroupChannel=null}
 showChatHeader("Jarvis AI","Official Morrow AI · Always online","ai");
 showChatBody("Message Jarvis…","ai");clearReply();
 $("#composer").onsubmit=sendJarvis;
 await loadJarvisMessages();
}
async function loadJarvisMessages(){
 const {data,error}=await db.from("jarvis_messages").select("id,role,content,created_at").eq("user_id",S.session.user.id).order("created_at",{ascending:false}).limit(100);
 if(error){toast("Jarvis chat database is not ready. Run the Jarvis SQL setup in Supabase.");console.error("Jarvis history:",error.message);return}
 jarvisMessages=(data||[]).reverse();renderJarvisMessages();
}
function renderJarvisMessages(){
 const box=$("#messages");if(!box||!activeJarvis)return;
 box.innerHTML=(jarvisMessages.length?jarvisMessages.map(m=>'<article class="jarvis-row '+(m.role==="assistant"?"assistant":"user")+'">'+(m.role==="assistant"?'<div class="jarvis-message-mark">AI</div>':"")+'<div class="jarvis-bubble"><small>'+(m.role==="assistant"?"JARVIS AI":"YOU")+'</small><p>'+esc(m.content)+'</p><time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time></div></article>').join(""):'<div class="jarvis-empty"><span>✦</span><b>Start a conversation</b><p>Ask Jarvis about Morrow, coding, ideas, or anything you want to learn.</p></div>')+(jarvisThinking?'<div class="jarvis-row assistant"><div class="jarvis-message-mark">AI</div><div class="jarvis-bubble jarvis-typing"><small>JARVIS AI</small><span></span><span></span><span></span></div></div>':"");
 const feed=$("#feed");if(feed)feed.scrollTop=feed.scrollHeight;
}
async function sendJarvis(e){
 e.preventDefault();
 if(jarvisThinking||!activeJarvis)return;
 const input=$("#body"),content=input.value.trim();if(!content)return;
 if(content.length>2500)return toast("Message is too long.");
 const sendButton=$("#composer .send");if(sendButton)sendButton.disabled=true;
 input.value="";
 jarvisThinking=true;renderJarvisMessages();
 try{
  const inserted=await db.from("jarvis_messages").insert({user_id:S.session.user.id,role:"user",content}).select("id,role,content,created_at").single();
  if(inserted.error)throw inserted.error;
  jarvisMessages.push(inserted.data);renderJarvisMessages();
  const sessionResult=await db.auth.getSession();
  const token=sessionResult.data?.session?.access_token;
  if(!token)throw new Error("Your Morrow session expired. Sign in again.");
  const history=jarvisMessages.slice(-12).map(m=>({role:m.role,content:m.content}));
  const response=await fetch(cfg.jarvisApiUrl||"https://morrow-jarvis.morrow-chat.workers.dev/chat",{
   method:"POST",headers:{"content-type":"application/json","authorization":"Bearer "+token},body:JSON.stringify({messages:history})
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||("Jarvis request failed ("+response.status+")."));
  const reply=String(result.reply||"").trim();if(!reply)throw new Error("Jarvis returned an empty reply.");
  const saved=await db.rpc("morrow_jarvis_save_reply",{p_content:reply});
  if(saved.error)throw saved.error;
  await loadJarvisMessages();
 }catch(error){
  console.error("Jarvis dedicated chat failed:",error);
  toast("Jarvis: "+(error instanceof TypeError&&/fetch/i.test(error.message)?"Connection to Jarvis server failed. Check your connection and retry.":(error.message||"temporarily unavailable.")));
  await loadJarvisMessages();
 }finally{jarvisThinking=false;if(sendButton)sendButton.disabled=false;renderJarvisMessages();input.focus();}
}

function joinGroupModal(){modal('<small class="eyebrow">JOIN A PRIVATE GROUP</small><h2>Enter invite code</h2><form id="join-group-form"><label>Invite code<input id="group-invite-input" maxlength="24" required></label><button class="primary">Join group</button></form>');$("#join-group-form").onsubmit=async e=>{e.preventDefault();const {data:id,error}=await db.rpc("morrow_join_private_group",{p_code:$("#group-invite-input").value.trim()});if(error)return toast(error.message);const {data:r,error:re}=await db.from("chat_rooms").select("*").eq("id",id).single();if(re)return toast(re.message);$("#modal").innerHTML="";await loadSocialNav();openGroup(r)}}
function createGroupModal(){
 modal('<small class="eyebrow">PRIVATE COMMUNITY</small><h2>Create a private group</h2><p class="muted">Only people with your invite code can join.</p><form id="create-group-form"><label>Group name<input id="private-group-name" maxlength="48" minlength="2" required placeholder="The inner circle"></label><label>Description<input id="private-group-description" maxlength="180" placeholder="A private place for your people"></label><button class="primary">Create group</button></form>');
 $("#create-group-form").onsubmit=async e=>{e.preventDefault();const {data,error}=await db.rpc("morrow_create_private_group",{p_name:$("#private-group-name").value.trim(),p_description:$("#private-group-description").value.trim()});if(error)return toast(error.message);$("#modal").innerHTML="";await loadSocialNav();const {data:room}=await db.from("chat_rooms").select("*").eq("id",data[0].room_id).single();if(room){modal('<small class="eyebrow">GROUP CREATED</small><h2>'+esc(room.name)+'</h2><p class="muted">Share this private invite code with people you want to add.</p><div class="group-invite-code">'+esc(data[0].invite_code)+'</div><button id="copy-group-code" class="primary">Copy invite code</button><button id="open-new-group" class="plain">Open group</button>');$("#copy-group-code").onclick=()=>navigator.clipboard.writeText(data[0].invite_code).then(()=>toast("Invite code copied."));$("#open-new-group").onclick=()=>{ $("#modal").innerHTML="";openGroup(room)}}}
}
function openGroup(room){
 activeJarvis=false;$("#jarvis-nav")?.classList.remove("active");
 activeGroup=room.id;activeDm=null;activeDmPeer=null;S.room=room;closeChatSidebar();$("#general-nav")?.classList.remove("active");clearReply();
 if(window.__morrowGroupChannel)db.removeChannel(window.__morrowGroupChannel);
 window.__morrowGroupChannel=db.channel("group-"+room.id).on("postgres_changes",{event:"*",schema:"public",table:"messages",filter:"room_id=eq."+room.id},loadMessages).subscribe();
 showChatHeader(room.name,"Private group · invite-only","group");showChatBody("Message "+room.name+"…");$("#composer").onsubmit=send;loadMessages();
 const header=$(".main header");if(header&&!$("#group-code-display")){const btn=document.createElement("button");btn.id="group-code-display";btn.className="profile-head";btn.textContent="Invite code";btn.onclick=()=>modal('<small class="eyebrow">PRIVATE GROUP</small><h2>Invite code</h2><div class="group-invite-code">'+esc(room.invite_code||"Owner only")+'</div><p class="muted">Anyone with this code can join.</p>');header.querySelector(".head-actions")?.prepend(btn)}
}



/* MORROW GROUPS V2: owner tools, private invite codes, pins and Sentinel */
function isGroupOwner(){return !!(activeGroup&&S.room&&S.room.owner_id===S.session?.user?.id)}
function canPinCurrentRoom(){return activeGroup?isGroupOwner():!!(S.room?.slug==="general"&&S.me?.role==="admin")}
async function loadSocialNav(){
 if(!db||!S.session||!$("#social-nav"))return;
 const {data:dms,error}=await db.from("dm_conversations").select("id,user_a,user_b,created_at").or("user_a.eq."+S.session.user.id+",user_b.eq."+S.session.user.id).order("created_at",{ascending:false}).limit(60);
 if(error){console.warn("DM list:",error.message);return}
 const recent=await db.from("dm_messages").select("conversation_id,created_at").order("created_at",{ascending:false}).limit(300),latest={};
 (recent.data||[]).forEach(m=>{if(latest[m.conversation_id]===undefined)latest[m.conversation_id]=m.created_at});
 (dms||[]).sort((x,y)=>new Date(latest[y.id]||y.created_at)-new Date(latest[x.id]||x.created_at));
 const peerIds=[...new Set((dms||[]).map(x=>x.user_a===S.session.user.id?x.user_b:x.user_a))];
 const peers=peerIds.length?await db.from("profiles").select("id,username,display_name,is_ai,avatar_url").in("id",peerIds):{data:[]};
 const peerMap=Object.fromEntries((peers.data||[]).map(x=>[x.id,x]));
 $("#dm-nav-list").innerHTML=(dms||[]).map(x=>{const id=x.user_a===S.session.user.id?x.user_b:x.user_a,p=peerMap[id];return p?'<button class="social-nav-item '+(activeDm===x.id?'selected':'')+'" data-dm="'+x.id+'" data-peer="'+id+'">'+avatar(p)+'<span class="dm-nav-copy"><b>'+esc(displayName(p))+'</b><small>Private chat</small></span></button>':""}).join("")||'<p class="nav-empty">No private chats yet</p>';
 $("#dm-nav-list").querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>openDm(peerMap[b.dataset.peer],b.dataset.dm));
 const {data:memberships,error:me}=await db.from("group_members").select("room_id").eq("user_id",S.session.user.id);
 if(me){console.warn("Group memberships:",me.message);$("#group-nav-list").innerHTML='<p class="nav-empty">Could not load groups</p>';return}
 const ids=[...new Set((memberships||[]).map(x=>x.room_id))];
 const {data:rooms,error:re}=ids.length?await db.from("chat_rooms").select("id,name,description,owner_id,avatar_url,room_type").in("id",ids):{data:[],error:null};
 if(re){console.warn("Group rooms:",re.message);return}
 $("#group-nav-list").innerHTML=(rooms||[]).map(r=>'<button class="social-nav-item '+(activeGroup===r.id?'selected':'')+'" data-group="'+r.id+'">'+(r.avatar_url?'<img class="group-nav-photo" src="'+esc(r.avatar_url)+'" alt="">':'<span class="group-nav-icon">#</span>')+'<span class="dm-nav-copy"><b>'+esc(r.name)+'</b><small>Private group</small></span></button>').join("")||'<p class="nav-empty">No groups yet</p>';
 $("#group-nav-list").querySelectorAll("[data-group]").forEach(b=>b.onclick=async()=>{const {data:r,error}=await db.from("chat_rooms").select("id,name,slug,description,is_public,owner_id,room_type,avatar_url").eq("id",b.dataset.group).single();if(error)return toast(error.message);openGroup(r)});
}
async function loadMessages(){
 if(!S.room)return;
 const {data,error}=await db.from("messages").select("id,user_id,body,attachment_url,attachment_name,attachment_type,created_at,edited_at,deleted_at,reply_to,is_pinned,pinned_at,pinned_by").eq("room_id",S.room.id).is("deleted_at",null).order("created_at").limit(300);
 if(error)return toast(error.message);
 const ids=[...new Set((data||[]).map(m=>m.user_id))],people=ids.length?await db.from("profiles").select("id,username,display_name,is_ai,is_moderator,role,is_verified,is_banned,vip_until,avatar_url").in("id",ids):{data:[]};
 const map=Object.fromEntries((people.data||[]).map(p=>[p.id,p]));
 const replyIds=[...new Set((data||[]).map(m=>m.reply_to).filter(Boolean))],replies=replyIds.length?await db.from("messages").select("id,body,user_id").in("id",replyIds):{data:[]};
 const replyUserIds=[...new Set((replies.data||[]).map(x=>x.user_id).filter(id=>!map[id]))],replyPeople=replyUserIds.length?await db.from("profiles").select("id,username,display_name,is_ai").in("id",replyUserIds):{data:[]};
 (replyPeople.data||[]).forEach(p=>map[p.id]=p);
 const replyMap=Object.fromEntries((replies.data||[]).map(x=>[x.id,{...x,username:map[x.user_id]?.username||"Member"}]));
 S.messages=(data||[]).map(m=>({...m,profile:map[m.user_id],reply:replyMap[m.reply_to]}));
 const box=$("#messages");if(!box)return;
 const pinned=S.messages.filter(m=>m.is_pinned);
 const pinBar=$("#pinned-banner");
 if(pinBar){
  const showPins=!!S.room&&(S.room.slug==="general"||S.room.room_type==="private");
  pinBar.hidden=!showPins||!pinned.length;
  pinBar.innerHTML=showPins&&pinned.length?'<div class="morrow-pinned-title">📌 PINNED <span>'+pinned.length+'</span></div>'+pinned.map(m=>'<button class="morrow-pinned-item" data-pin-jump="'+m.id+'"><b>'+esc(m.profile?.username||"Member")+'</b><span>'+esc((m.body||"Photo").slice(0,150))+'</span></button>').join(""):"";
  pinBar.querySelectorAll("[data-pin-jump]").forEach(b=>b.onclick=()=>{
   const target=$("#messages")?.querySelector('[data-message-id="'+b.dataset.pinJump+'"]');
   if(target){target.scrollIntoView({behavior:"smooth",block:"center"});target.classList.add("reply-highlight");setTimeout(()=>target.classList.remove("reply-highlight"),1600)}
  });
 }
 const canPin=canPinCurrentRoom();
 box.innerHTML=(S.messages.length?S.messages.map(m=>{
  const p=m.profile||{},owner=p.role==="admin",vip=p.vip_until&&new Date(p.vip_until)>new Date();
  return '<article class="message '+(p.is_ai?"ai-message ":"")+(p.is_moderator?"sentinel-message ":"")+(owner?"owner-message":vip?"vip-message":"")+(m.is_pinned?" morrow-is-pinned":"")+'" data-message-id="'+m.id+'">'+avatar(p).replace('class="avatar"','class="avatar" data-profile-id="'+m.user_id+'"')+'<div><div class="meta"><b data-profile-id="'+m.user_id+'" class="message-author">'+esc(displayName(p))+'</b>'+badges(p)+(m.is_pinned?'<span class="morrow-pin-label">📌 PINNED</span>':"")+'<time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time>'+(m.edited_at?'<time>edited</time>':"")+'</div>'+(m.reply?'<button class="message-reply-context" data-jump="'+m.reply_to+'"><b>↪ '+esc(m.reply.username)+'</b><span>'+esc(m.reply.body.slice(0,120))+'</span></button>':"")+'<p>'+esc(m.body)+'</p>'+(m.attachment_url?'<img class="message-image" src="'+esc(m.attachment_url)+'" alt="'+esc(m.attachment_name||"Shared image")+'">':"")+'<div class="actions"><button data-reply="'+m.id+'">Reply</button>'+(m.user_id===S.session.user.id?'<button data-edit="'+m.id+'">Edit</button>':"")+(canPin?'<button data-pin="'+m.id+'" data-pinned="'+(m.is_pinned?"1":"0")+'">'+(m.is_pinned?"Unpin":"Pin")+'</button>':"")+(S.me.role==="admin"?'<button data-delete="'+m.id+'">Delete</button>':"")+'</div></div></article>'
 }).join(""):'<p class="empty">No messages yet. Start the conversation.</p>');
 bindMessageActions(box,S.messages,false);
 box.querySelectorAll("[data-pin]").forEach(b=>b.onclick=async()=>{b.disabled=true;const {error}=await db.rpc("morrow_set_message_pin",{p_message_id:b.dataset.pin,p_pinned:b.dataset.pinned!=="1"});if(error){toast(error.message);b.disabled=false;return}await loadMessages()});
 box.querySelectorAll("[data-jump]").forEach(b=>b.onclick=()=>{const target=box.querySelector('[data-message-id="'+b.dataset.jump+'"]');if(target){target.scrollIntoView({behavior:"smooth",block:"center"});target.classList.add("reply-highlight");setTimeout(()=>target.classList.remove("reply-highlight"),1400)}});
 if($("#feed"))$("#feed").scrollTop=$("#feed").scrollHeight;
}
function groupSafeRoomColumns(){return "id,name,slug,description,is_public,owner_id,room_type,avatar_url"}
function joinGroupModal(){
 modal('<small class="eyebrow">JOIN A PRIVATE GROUP</small><h2>Enter invite code</h2><form id="join-group-form"><label>Invite code<input id="group-invite-input" maxlength="7" minlength="7" required autocomplete="off" placeholder="7-character code"></label><button class="primary">Join group</button></form>');
 $("#join-group-form").onsubmit=async e=>{e.preventDefault();const code=$("#group-invite-input").value.trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{7}$/.test(code))return toast("Enter a valid 7-character code.");const btn=e.submitter; if(btn)btn.disabled=true;try{const {data:id,error}=await db.rpc("morrow_join_private_group",{p_code:code});if(error)throw error;const {data:r,error:re}=await db.from("chat_rooms").select(groupSafeRoomColumns()).eq("id",id).single();if(re)throw re;$("#modal").innerHTML="";await loadSocialNav();openGroup(r)}catch(err){toast(err.message||"Could not join this group.");if(btn)btn.disabled=false}}
}
function createGroupModal(){
 modal('<small class="eyebrow">PRIVATE COMMUNITY</small><h2>Create a private group</h2><p class="muted">Only people with your invite code can join.</p><form id="create-group-form"><label>Group name<input id="private-group-name" maxlength="48" minlength="2" required placeholder="The inner circle"></label><label>Bio<input id="private-group-description" maxlength="180" placeholder="A private place for your people"></label><label>Group photo <input id="private-group-photo" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><button class="primary" type="submit">Create group</button></form>');
 $("#create-group-form").onsubmit=async e=>{e.preventDefault();const name=$("#private-group-name").value.trim(),description=$("#private-group-description").value.trim(),file=$("#private-group-photo").files?.[0];if(name.length<2||name.length>48)return toast("Group name must be 2–48 characters.");if(file&&(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>5*1024*1024))return toast("Choose a PNG, JPG, WEBP or GIF image up to 5 MB.");const btn=e.submitter;if(btn){btn.disabled=true;btn.textContent="Creating…"}try{const {data,error}=await db.rpc("morrow_create_private_group",{p_name:name,p_description:description});if(error)throw error;const created=Array.isArray(data)?data[0]:data;if(!created?.room_id||!created?.invite_code)throw new Error("The database did not return the new group and invite code.");let avatarUrl=null;if(file){const ext=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"})[file.type],path=created.room_id+"/"+crypto.randomUUID()+"."+ext;const up=await db.storage.from("group-avatars").upload(path,file,{contentType:file.type,upsert:false});if(up.error){toast("Group created, but its photo could not be uploaded: "+up.error.message)}else{avatarUrl=db.storage.from("group-avatars").getPublicUrl(path).data.publicUrl;const saved=await db.rpc("morrow_group_update_profile",{p_room_id:created.room_id,p_name:name,p_description:description,p_avatar_url:avatarUrl});if(saved.error)toast("Group created, but its photo could not be saved: "+saved.error.message)}}const {data:room,error:re}=await db.from("chat_rooms").select(groupSafeRoomColumns()).eq("id",created.room_id).single();if(re)throw re;await loadSocialNav();modal('<small class="eyebrow">GROUP CREATED</small><h2>'+esc(room.name)+'</h2><p class="muted">Your private join code is shown only to you as the owner.</p><div class="group-invite-code">'+esc(created.invite_code)+'</div><button id="copy-group-code" class="primary">Copy invite code</button><button id="open-new-group" class="plain">Open group</button>');$("#copy-group-code").onclick=async()=>{try{await navigator.clipboard.writeText(created.invite_code);toast("Invite code copied.")}catch{toast("Copy is unavailable in this browser.")}};$("#open-new-group").onclick=()=>{$("#modal").innerHTML="";openGroup(room)}}catch(err){console.error("Create group failed:",err);toast("Group creation failed: "+(err.message||String(err)));if(btn){btn.disabled=false;btn.textContent="Create group"}}}
}
function openGroup(room){
 activeJarvis=false;$("#jarvis-nav")?.classList.remove("active");activeGroup=room.id;activeDm=null;activeDmPeer=null;S.room=room;closeChatSidebar();$("#general-nav")?.classList.remove("active");clearReply();
 if(window.__morrowDmChannel){db.removeChannel(window.__morrowDmChannel);window.__morrowDmChannel=null}
 if(window.__morrowGroupChannel)db.removeChannel(window.__morrowGroupChannel);
 window.__morrowGroupChannel=db.channel("group-"+room.id).on("postgres_changes",{event:"*",schema:"public",table:"messages",filter:"room_id=eq."+room.id},loadMessages).subscribe();
 showChatHeader(room.name,"Private group · invite-only","group");showChatBody("Message "+room.name+"…");$("#composer").onsubmit=send;loadMessages();
 $("#group-code-display")?.remove();$("#group-settings-button")?.remove();
 if(isGroupOwner()){const head=$(".main header .head-actions");if(head){const btn=document.createElement("button");btn.id="group-settings-button";btn.className="profile-head";btn.textContent="Group settings";btn.onclick=groupSettingsModal;head.prepend(btn)}}
 $("#group-nav-list")?.querySelectorAll("[data-group]").forEach(x=>x.classList.toggle("selected",x.dataset.group===room.id));
}
async function groupSettingsModal(){
 if(!isGroupOwner())return toast("Only this group's owner can change its settings.");
 const roomId=S.room.id;
 const [{data:code,error:ce},{data:members,error:me},{data:bans,error:be},{data:bot,error:bo}]=await Promise.all([
  db.rpc("morrow_group_get_invite_code",{p_room_id:roomId}),
  db.from("group_members").select("user_id,role,joined_at").eq("room_id",roomId).order("joined_at"),
  db.from("group_bans").select("user_id").eq("room_id",roomId),
  db.from("group_moderation_settings").select("enabled").eq("room_id",roomId).maybeSingle()
 ]);
 if(ce||me||be||bo)return toast((ce||me||be||bo).message);
 const ids=[...new Set([...(members||[]).map(x=>x.user_id),...(bans||[]).map(x=>x.user_id)])],profiles=ids.length?await db.from("profiles").select("id,username,display_name,avatar_url").in("id",ids):{data:[]};
 const pmap=Object.fromEntries((profiles.data||[]).map(p=>[p.id,p])),banned=new Set((bans||[]).map(x=>x.user_id));
 modal('<small class="eyebrow">PRIVATE GROUP</small><h2>Group settings</h2><form id="group-profile-form" class="group-settings-form"><label>Group name<input id="group-edit-name" maxlength="48" minlength="2" required value="'+esc(S.room.name)+'"></label><label>Bio<textarea id="group-edit-bio" maxlength="180">'+esc(S.room.description||"")+'</textarea></label><label>Change group photo<input id="group-edit-photo" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><button class="primary" type="submit">Save group profile</button></form><section class="group-settings-section"><h3>JOIN CODE</h3><div class="group-code-row"><code id="owner-group-code">'+esc(code||"Unavailable")+'</code><button id="copy-owner-group-code" type="button">Copy</button><button id="reset-owner-group-code" type="button">Reset code</button></div><small>Resetting immediately invalidates the previous code. Only you can view this code.</small></section><section class="group-settings-section"><h3>ANTI-PORN MODERATION BOT</h3><p class="muted">Morrow Sentinel checks new messages and photos in this group when enabled.</p><label class="group-toggle"><input id="group-sentinel-toggle" type="checkbox" '+(bot?.enabled?"checked":"")+'> Add Morrow Sentinel to this group</label></section><section class="group-settings-section"><h3>MEMBERS · '+(members||[]).length+'</h3><div class="group-member-manage">'+(members||[]).map(m=>{const p=pmap[m.user_id]||{},isOwner=m.role==="owner"||m.user_id===S.room.owner_id;return '<div class="group-member-row">'+(p.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="">':'<span class="group-member-initial">'+esc((p.username||"??").slice(0,2).toUpperCase())+'</span>')+'<b>'+esc(p.display_name||p.username||"Member")+'</b>'+(isOwner?'<span class="group-owner-label">OWNER</span>':'<button type="button" data-group-ban="'+m.user_id+'" data-banned="'+(banned.has(m.user_id)?"1":"0")+'">'+(banned.has(m.user_id)?"Unban":"Ban")+'</button>')+'</div>'}).join("")+(bans||[]).filter(x=>!(members||[]).some(m=>m.user_id===x.user_id)).map(x=>{const p=pmap[x.user_id]||{};return '<div class="group-member-row">'+(p.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="">':'<span class="group-member-initial">'+esc((p.username||"??").slice(0,2).toUpperCase())+'</span>')+'<b>'+esc(p.display_name||p.username||"Banned member")+'</b><button type="button" data-group-ban="'+x.user_id+'" data-banned="1">Unban</button></div>'}).join("")+'</div></section>');
 $("#group-profile-form").onsubmit=async e=>{e.preventDefault();const name=$("#group-edit-name").value.trim(),description=$("#group-edit-bio").value.trim(),file=$("#group-edit-photo").files?.[0];if(name.length<2||name.length>48)return toast("Group name must be 2–48 characters.");let avatarUrl=S.room.avatar_url||null;if(file){if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>5*1024*1024)return toast("Choose an image up to 5 MB.");const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"})[file.type],path=roomId+"/"+crypto.randomUUID()+"."+ext,up=await db.storage.from("group-avatars").upload(path,file,{contentType:file.type,upsert:false});if(up.error)return toast(up.error.message);avatarUrl=db.storage.from("group-avatars").getPublicUrl(path).data.publicUrl}const {error}=await db.rpc("morrow_group_update_profile",{p_room_id:roomId,p_name:name,p_description:description,p_avatar_url:avatarUrl});if(error)return toast(error.message);S.room={...S.room,name,description,avatar_url:avatarUrl};toast("Group profile updated.");await loadSocialNav();groupSettingsModal();showChatHeader(S.room.name,"Private group · invite-only","group");const h=$(".main header .head-actions");if(h&&!$("#group-settings-button")){const b=document.createElement("button");b.id="group-settings-button";b.className="profile-head";b.textContent="Group settings";b.onclick=groupSettingsModal;h.prepend(b)}};
 $("#copy-owner-group-code").onclick=async()=>{try{await navigator.clipboard.writeText($("#owner-group-code").textContent.trim());toast("Invite code copied.")}catch{toast("Copy is unavailable.")}};
 $("#reset-owner-group-code").onclick=async()=>{if(!confirm("Reset the invite code? The old code will stop working immediately."))return;const b=$("#reset-owner-group-code");b.disabled=true;const {data:newCode,error}=await db.rpc("morrow_group_reset_invite_code",{p_room_id:roomId});if(error){toast(error.message);b.disabled=false;return}$("#owner-group-code").textContent=newCode;toast("Invite code reset. The old code is invalid.")};
 $("#group-sentinel-toggle").onchange=async e=>{const enabled=e.target.checked;e.target.disabled=true;const {error}=await db.rpc("morrow_group_set_sentinel",{p_room_id:roomId,p_enabled:enabled});if(error){e.target.checked=!enabled;toast(error.message)}else toast(enabled?"Morrow Sentinel added to this group.":"Morrow Sentinel removed from this group.");e.target.disabled=false};
 document.querySelectorAll("[data-group-ban]").forEach(b=>b.onclick=async()=>{const banned=b.dataset.banned!=="1";if(!confirm((banned?"Ban this member from":"Unban this member in")+" the group?"))return;b.disabled=true;const {error}=await db.rpc("morrow_group_set_member_ban",{p_room_id:roomId,p_target_user:b.dataset.groupBan,p_banned:banned});if(error){toast(error.message);b.disabled=false;return}groupSettingsModal()});
}

boot().catch(bootError);

// Morrow interface language is English-only.
document.documentElement.lang="en";document.documentElement.dir="ltr";

document.addEventListener("contextmenu",e=>{if(!e.target.closest("input,textarea,[contenteditable=true]"))e.preventDefault()});document.addEventListener("selectstart",e=>{if(!e.target.closest("input,textarea,[contenteditable=true]"))e.preventDefault()});
