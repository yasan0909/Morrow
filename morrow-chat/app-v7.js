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
const S={session:null,me:null,room:null,messages:[],dmMessages:[],people:[],channel:null};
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
function baseShell(){const p=S.me;$("#app").innerHTML='<div class="layout"><aside class="rail"><div class="mark">M</div><i></i><button class="server" id="server-home" type="button" aria-label="Open Morrow chats">MC</button></aside><aside class="channels"><div class="workspace"><b>Morrow</b><small>COMMUNITY SPACE</small><button id="close-chat-sidebar" type="button" aria-label="Close chats">×</button></div><p class="section">CHATS</p><button class="channel general-channel active" id="general-nav"><span class="general-avatar">M<span>✦</span></span><span class="general-label"><b>General</b><small>Public community</small></span></button><button class="channel treasury-channel" id="treasury-nav"><span class="treasury-star">✦</span><span class="general-label"><b>Stars & Gifts</b><small>Your collection</small></span></button><button class="channel jarvis-channel" id="jarvis-nav"><span class="jarvis-nav-orb">AI</span><span class="general-label"><b>Jarvis AI</b><small>Official Morrow AI · Online</small></span><i class="jarvis-online-dot"></i></button><div id="social-nav"><div class="social-nav-head"><span>DIRECT MESSAGES</span></div><div id="dm-nav-list"><p class="nav-empty">Your private chats will appear here</p></div><div class="social-nav-head"><span>GROUPS</span><button id="create-group-short" type="button">+</button><button id="join-group-short" type="button">↗</button></div><div id="group-nav-list"><p class="nav-empty">No groups yet</p></div></div><p class="section online-title">ONLINE NOW <span id="online-count">0</span></p><div id="online-list"></div><div class="dock">'+avatar(p)+'<div><b>'+esc(displayName(p))+'</b><small>'+(p.role==="admin"?"Community owner":"Online")+'</small></div>'+badges(p)+'<button id="profile">⚙</button></div></aside><main class="main"><header><button id="mobile-chat-menu" class="mobile-chat-menu" type="button" aria-label="Open chats">☰</button><div><b><span>#</span> general</b><small>Where the community comes together</small></div><div class="head-actions"><button id="morrow-mentions-button" class="morrow-mentions-button" type="button" hidden aria-label="Unread mentions">@<i>0</i></button><span id="online-head">0 online</span><button id="profile-head" class="profile-head" type="button">My profile</button>'+(p.role==="admin"?'<button id="admin">⚡ Manage</button>':"")+'</div></header><section id="pinned-banner" class="morrow-pinned-banner" hidden></section><section class="feed" id="feed"><div class="welcome"><div>✦</div><section><small>THE BEGINNING OF SOMETHING GOOD</small><h2>Welcome to Morrow.</h2><p>This is the start of <b>#general</b>. Say hello and make yourself at home.</p></section></div><div id="messages"></div></section><footer><div id="reply-preview" hidden></div><form id="composer"><button type="button" class="add" id="add-menu" aria-label="More message options">＋</button><input id="body" maxlength="2000" placeholder="Message #general" autocomplete="off"><button class="send" aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-5 16-3.5-6.5L4 12Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m11.5 13.5 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></form><small>Be kind. Keep it Morrow.</small></footer></main><aside class="members" id="members"><b>MEMBERS <span id="member-count">0</span></b><div id="member-list"></div></aside><div id="modal"></div></div>';$("#composer").onsubmit=send;$("#profile").onclick=profileModal;$("#profile-head").onclick=profileModal;$("#morrow-mentions-button")?.addEventListener("click",openMentionInbox);$("#add-menu").onclick=attachmentMenu;$("#admin")?.addEventListener("click",adminModal);$("#general-nav").onclick=openGeneral;$("#treasury-nav")?.addEventListener("click",()=>window.treasuryModal?.());$("#jarvis-nav")?.addEventListener("click",openJarvis);$("#create-group-short")?.addEventListener("click",createGroupModal);$("#join-group-short")?.addEventListener("click",joinGroupModal);}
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
 S.room=r;window.__morrowGeneralRoom=r;shell();await refreshMentionBadge();
 await withTimeout(Promise.all([loadMessages(),heartbeat()]),"Opening your space",18000);
  const sharedShortId=new URLSearchParams(location.search).get("short");if(sharedShortId){let tries=0;const openShared=()=>{if(window.__morrowOpenShort)window.__morrowOpenShort(sharedShortId);else if(++tries<20)setTimeout(openShared,250)};openShared();}
 db.channel("morrow-messages").on("postgres_changes",{event:"*",schema:"public",table:"messages",filter:"room_id=eq."+r.id},async()=>{if(S.room?.id===r.id&&!activeDm)loadMessages()}).subscribe();
 db.channel("morrow-profiles").on("postgres_changes",{event:"*",schema:"public",table:"profiles"},loadPeople).subscribe();
 db.channel("morrow-presence").on("postgres_changes",{event:"*",schema:"public",table:"online_presence"},loadPeople).subscribe();
  if(!window.__morrowSocialEvents)window.__morrowSocialEvents=db.channel("morrow-social-events").on("postgres_changes",{event:"*",schema:"public",table:"message_reactions"},()=>{if(S.room&&!activeDm)refreshReactionRows("room")}).on("postgres_changes",{event:"*",schema:"public",table:"dm_message_reactions"},()=>{if(activeDm)refreshReactionRows("dm")}).on("postgres_changes",{event:"INSERT",schema:"public",table:"chat_mentions",filter:"recipient_id=eq."+S.session.user.id},refreshMentionBadge).subscribe();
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


function morrowLastSeenLabel(value,isAi=false){
 if(isAi)return "Online now";
 if(!value)return "Last seen a long time ago";
 const d=new Date(value);if(!Number.isFinite(d.getTime()))return "Last seen a long time ago";
 const now=new Date(),age=now-d;if(age>=0&&age<=90000)return "Online now";
 const time=d.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",hour12:false}),day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime(),days=Math.floor((day(now)-day(d))/86400000);
 if(days===0)return "Last seen at "+time;
 if(days===1)return "Last seen yesterday "+time;
 if(age>=90*86400000)return "Last seen a long time ago";
 if(age>=30*86400000)return "Last seen 1 month ago";
 if(age>=7*86400000)return "Last seen a week ago";
 return "Last seen "+Math.max(2,days)+" days ago";
}
function morrowIsOwner(){return String(S.me?.username||"").toLowerCase()==="morrow"}
function messageAttachmentMarkup(m){
 if(!m.attachment_url)return "";
 const type=String(m.attachment_type||""),name=String(m.attachment_name||"");
 if(type.startsWith("video/")&&name.startsWith("MORROW_SHORT:")){
  const id=name.slice("MORROW_SHORT:".length);
  return '<button type="button" class="morrow-short-share-card" data-open-short="'+esc(id)+'"><video src="'+esc(m.attachment_url)+'" muted playsinline preload="metadata"></video><span><b>▶ MORROW SHORT</b><small>'+esc(m.body||"Open this Short")+'</small><i>Tap to watch</i></span></button>';
 }
 if(type.startsWith("video/"))return '<video class="message-video" src="'+esc(m.attachment_url)+'" controls playsinline preload="metadata" controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback></video>';
 return '<img class="message-image" src="'+esc(m.attachment_url)+'" alt="'+esc(m.attachment_name||"Shared image")+'">';
}

const MORROW_REACTIONS=["🤣","❤️","🔥","👍","👎"];
function renderMentionText(value){
 const raw=String(value||"");
 return raw.split(/(@[A-Za-z0-9_]{3,24})/g).map(part=>{
  if(/^@[A-Za-z0-9_]{3,24}$/.test(part))return '<button type="button" class="morrow-mention-link" data-mention-user="'+esc(part.slice(1).toLowerCase())+'">'+esc(part)+'</button>';
  return esc(part);
 }).join("");
}
async function attachReactions(messages,scope){
 const ids=(messages||[]).map(m=>m.id).filter(Boolean);if(!ids.length)return;
 const table=scope==="dm"?"dm_message_reactions":"message_reactions",key=scope==="dm"?"dm_message_id":"message_id";
 const {data,error}=await db.from(table).select(key+",user_id,emoji").in(key,ids);
 if(error){console.warn("Message reactions:",error.message);return}
 const grouped={};(data||[]).forEach(r=>{const id=r[key];(grouped[id]||(grouped[id]=[])).push(r)});
 messages.forEach(m=>{m.reactions=grouped[m.id]||[]});
}
function renderReactionMarkup(rows,id,scope){
 const counts={};(rows||[]).forEach(r=>{counts[r.emoji]=(counts[r.emoji]||0)+1});
 const parts=MORROW_REACTIONS.filter(e=>counts[e]).map(e=>'<button type="button" class="morrow-reaction-chip '+((rows||[]).some(r=>r.emoji===e&&r.user_id===S.session.user.id)?"mine":"")+'" data-react="'+esc(e)+'" data-message="'+id+'" data-scope="'+scope+'"><span>'+e+'</span><b>'+counts[e]+'</b></button>');
 return '<div class="morrow-reaction-row">'+parts.join("")+'</div>';
}
async function refreshReactionRows(scope){
 const messages=scope==="dm"?S.dmMessages:S.messages;if(!messages?.length)return;const ids=messages.map(m=>m.id),table=scope==="dm"?"dm_message_reactions":"message_reactions",key=scope==="dm"?"dm_message_id":"message_id";
 const {data,error}=await db.from(table).select(key+",user_id,emoji").in(key,ids);if(error){console.warn("Reaction refresh:",error.message);return}
 const grouped={};(data||[]).forEach(r=>(grouped[r[key]]||(grouped[r[key]]=[])).push(r));
 messages.forEach(m=>{m.reactions=grouped[m.id]||[];const row=document.querySelector('[data-message-id="'+m.id+'"] .morrow-reaction-row');if(row){row.outerHTML=renderReactionMarkup(m.reactions,m.id,scope);const fresh=document.querySelector('[data-message-id="'+m.id+'"] .morrow-reaction-row');fresh?.querySelectorAll("[data-react]").forEach(btn=>btn.onclick=()=>toggleMessageReaction(m.id,scope,btn.dataset.react))}});
}
async function toggleMessageReaction(id,scope,emoji){
 const table=scope==="dm"?"dm_message_reactions":"message_reactions",key=scope==="dm"?"dm_message_id":"message_id",messages=scope==="dm"?S.dmMessages:S.messages,message=messages.find(x=>x.id===id);if(!message)return;
 const previous=(message.reactions||[]).filter(x=>x.user_id===S.session.user.id),same=previous.some(x=>x.emoji===emoji),next=(message.reactions||[]).filter(x=>x.user_id!==S.session.user.id);if(!same)next.push({[key]:id,user_id:S.session.user.id,emoji});message.reactions=next;
 const row=document.querySelector('[data-message-id="'+id+'"] .morrow-reaction-row');if(row){row.outerHTML=renderReactionMarkup(next,id,scope);const fresh=document.querySelector('[data-message-id="'+id+'"] .morrow-reaction-row');fresh?.querySelectorAll("[data-react]").forEach(btn=>btn.onclick=()=>toggleMessageReaction(id,scope,btn.dataset.react))}
 const result=same?await db.from(table).delete().eq(key,id).eq("user_id",S.session.user.id):await db.from(table).upsert({[key]:id,user_id:S.session.user.id,emoji},{onConflict:key+",user_id"});
 if(result.error){message.reactions=[...(message.reactions||[]).filter(x=>x.user_id!==S.session.user.id),...previous];const current=document.querySelector('[data-message-id="'+id+'"] .morrow-reaction-row');if(current)current.outerHTML=renderReactionMarkup(message.reactions,id,scope);return toast(result.error.message)}
}
async function openReactionPicker(id,scope,anchor){
 const old=document.querySelector(".morrow-reaction-picker");old?.remove();
 const picker=document.createElement("div");picker.className="morrow-reaction-picker";
 picker.innerHTML='<button type="button" class="morrow-reaction-close" aria-label="Close reactions">×</button>'+MORROW_REACTIONS.map(e=>'<button type="button" data-pick="'+e+'">'+e+'</button>').join("");
 document.body.append(picker);
 const rect=anchor?.getBoundingClientRect?.();
 if(rect){
  const width=picker.offsetWidth||190,height=picker.offsetHeight||42;
  const left=Math.max(9,Math.min(window.innerWidth-width-9,rect.left));
  const top=rect.top-height-7>=8?rect.top-height-7:Math.min(window.innerHeight-height-8,rect.bottom+7);
  picker.style.left=left+"px";picker.style.top=Math.max(8,top)+"px";
 }else{picker.style.left="12px";picker.style.top="12px";}
 picker.querySelector(".morrow-reaction-close").onclick=e=>{e.stopPropagation();picker.remove()};
 picker.querySelectorAll("[data-pick]").forEach(b=>b.onclick=async()=>{
  await toggleMessageReaction(id,scope,b.dataset.pick);picker.remove();
 });
 const close=e=>{if(!picker.contains(e.target)){picker.remove();document.removeEventListener("pointerdown",close,true)}};
 setTimeout(()=>document.addEventListener("pointerdown",close,true),0);
}
function bindReactionActions(box,scope){
 box.querySelectorAll(".message[data-message-id]").forEach(article=>article.addEventListener("click",e=>{if(e.target.closest("button,a,video,img,[data-profile-id]"))return;openReactionPicker(article.dataset.messageId,scope,article)}));
 box.querySelectorAll("[data-react-open]").forEach(b=>b.onclick=()=>openReactionPicker(b.dataset.reactOpen,scope,b));
 box.querySelectorAll("[data-react]").forEach(b=>b.onclick=async()=>{
  await toggleMessageReaction(b.dataset.message,scope,b.dataset.react);
 });
 box.querySelectorAll("[data-open-short]").forEach(b=>b.onclick=()=>window.__morrowOpenShort?.(b.dataset.openShort));
 box.querySelectorAll("[data-mention-user]").forEach(b=>b.onclick=async()=>{
  const {data:p,error}=await db.from("profiles").select("*").ilike("username",b.dataset.mentionUser).maybeSingle();
  if(error||!p)return toast("Member not found.");
  if(typeof publicProfile==="function")publicProfile(p.id);
 });
}
async function saveMessageMentions(body,messageId,scope,contextId){
 const names=[...new Set([...String(body||"").matchAll(/@([A-Za-z0-9_]{3,24})/g)].map(x=>x[1].toLowerCase()))];
 if(!names.length)return;
 const {data:people,error}=await db.from("profiles").select("id,username").or(names.map(n=>"username.ilike."+n).join(","));
 if(error)return console.warn("Mention lookup:",error.message);
 const recipients=(people||[]).filter(p=>p.id!==S.session.user.id);if(!recipients.length)return;
 const rows=recipients.map(p=>({recipient_id:p.id,mentioner_id:S.session.user.id,scope,message_id:messageId,room_id:scope==="room"?contextId:null,conversation_id:scope==="dm"?contextId:null}));
 const saved=await db.from("chat_mentions").insert(rows);if(saved.error)console.warn("Mention save:",saved.error.message);
}
async function refreshMentionBadge(){
 const b=document.getElementById("morrow-mentions-button");if(!b||!S.session)return;
 const {count,error}=await db.from("chat_mentions").select("id",{count:"exact",head:true}).eq("recipient_id",S.session.user.id).is("read_at",null);
 if(error){console.warn("Mention count:",error.message);return}
 const n=count||0;b.hidden=n===0;const badge=b.querySelector("i");if(badge)badge.textContent=n>99?"99+":String(n);
}
async function openMentionInbox(){
 const {data:item,error}=await db.from("chat_mentions").select("id,scope,message_id,room_id,conversation_id").eq("recipient_id",S.session.user.id).is("read_at",null).order("created_at",{ascending:false}).limit(1).maybeSingle();
 if(error)return toast(error.message);
 if(!item){await refreshMentionBadge();return}
 const upd=await db.from("chat_mentions").update({read_at:new Date().toISOString()}).eq("id",item.id).eq("recipient_id",S.session.user.id);
 if(upd.error)return toast(upd.error.message);
 await refreshMentionBadge();
 if(item.scope==="dm"){
  const {data:conv,error:ce}=await db.from("dm_conversations").select("id,user_a,user_b").eq("id",item.conversation_id).maybeSingle();
  if(ce||!conv)return toast(ce?.message||"Conversation not found.");
  const peerId=conv.user_a===S.session.user.id?conv.user_b:conv.user_a;
  const {data:peer,error:pe}=await db.from("profiles").select("*").eq("id",peerId).single();
  if(pe||!peer)return toast(pe?.message||"Member not found.");
  await openDm(peer,conv.id);
 }else{
  const {data:room,error:re}=await db.from("chat_rooms").select("id,name,slug,description,is_public,owner_id,room_type,avatar_url").eq("id",item.room_id).single();
  if(re||!room)return toast(re?.message||"Chat not found.");
  if(room.slug==="general")await openGeneral();else openGroup(room);
 }
 setTimeout(()=>{const target=document.querySelector('[data-message-id="'+item.message_id+'"]');if(target){target.scrollIntoView({behavior:"smooth",block:"center"});target.classList.add("reply-highlight");setTimeout(()=>target.classList.remove("reply-highlight"),1600)}},650);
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
 box.innerHTML=S.messages.length?S.messages.map(m=>{const p=m.profile||{},owner=p.role==="admin",vip=p.vip_until&&new Date(p.vip_until)>new Date();return '<article class="message '+(p.is_ai?"ai-message ":"")+(p.is_moderator?"sentinel-message ":"")+(owner?"owner-message":vip?"vip-message":"")+'" data-message-id="'+m.id+'">'+avatar(p).replace('class="avatar"','class="avatar" data-profile-id="'+m.user_id+'"')+'<div><div class="meta"><b data-profile-id="'+m.user_id+'" class="message-author">'+esc(displayName(p))+'</b>'+badges(p)+'<time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time>'+(m.edited_at?'<time>edited</time>':"")+'</div>'+(m.reply?'<button class="message-reply-context" data-jump="'+m.reply_to+'"><b>↪ '+esc(m.reply.username)+'</b><span>'+esc(m.reply.body.slice(0,120))+'</span></button>':"")+'<p>'+renderMentionText(m.body)+'</p>'+renderReactionMarkup(m.reactions,m.id,"room")+(m.attachment_url?(String(m.attachment_type||"").startsWith("video/")?(String(m.attachment_name||"").startsWith("MORROW_GIFT:")?'<video class="message-video morrow-gift-animation" src="'+esc(m.attachment_url)+'" autoplay muted loop playsinline preload="auto"></video>':'<video class="message-video" src="'+esc(m.attachment_url)+'" controls playsinline preload="metadata"></video>'):'<img class="message-image" src="'+esc(m.attachment_url)+'" alt="'+esc(m.attachment_name||"Shared image")+'">'):"")+'<div class="actions"><button data-reply="'+m.id+'">Reply</button>'+(m.user_id===S.session.user.id?'<button data-edit="'+m.id+'">Edit</button>':"")+(S.me.role==="admin"?'<button data-delete="'+m.id+'">Delete</button>':"")+'</div></div></article>'}).join(""):'<p class="empty">No messages yet. Start the conversation.</p>';
 bindMessageActions(box,S.messages,false);$("#feed").scrollTop=$("#feed").scrollHeight;
}
async function send(e){
 e.preventDefault();const input=$("#body"),body=input.value.trim();if(!body||!S.room||input.dataset.sending==="1")return;
 const pendingReply=replyTarget,roomId=S.room.id;input.dataset.sending="1";input.value="";clearReply();
 const row={room_id:roomId,user_id:S.session.user.id,body};if(pendingReply?.id)row.reply_to=pendingReply.id;
 const tempId="pending-"+crypto.randomUUID(),box=$("#messages");S.messages.push({id:tempId,user_id:S.session.user.id,body,created_at:new Date().toISOString(),profile:S.me,reactions:[]});
 if(box){const el=document.createElement("article");el.className="message own-message morrow-pending-message";el.dataset.messageId=tempId;el.innerHTML=avatar(S.me)+'<div><div class="meta"><b>'+esc(displayName(S.me))+'</b>'+badges(S.me)+'<small class="morrow-send-state">Sending…</small></div><p>'+renderMentionText(body)+'</p><div class="morrow-reaction-row"></div></div>';box.append(el);$("#feed").scrollTop=$("#feed").scrollHeight}
 try{const {data,error}=await withTimeout(db.from("messages").insert(row).select("id").single(),"Message send",12000);if(error)throw error;const el=document.querySelector('[data-message-id="'+tempId+'"]');if(el){el.dataset.messageId=data.id;el.classList.remove("morrow-pending-message");el.querySelector(".morrow-send-state")?.remove()}const local=S.messages.find(m=>m.id===tempId);if(local)local.id=data.id;saveMessageMentions(body,data.id,"room",roomId).then(refreshMentionBadge);const mentionsJarvis=/(?:@jarvis|(?:^|[\s،.!؟])(?:jarvis|جارویس|جرویس)(?=$|[\s،.!؟]))/i.test(body),repliesToJarvis=!!(pendingReply&&String(pendingReply.username||"").toLowerCase()==="jarvis");if(mentionsJarvis||repliesToJarvis)requestJarvisAutoReply("general",data.id,roomId).catch(err=>console.warn("Jarvis reply:",err))}
 catch(error){S.messages=S.messages.filter(m=>m.id!==tempId);document.querySelector('[data-message-id="'+tempId+'"]')?.remove();input.value=body;toast("Message not sent: "+(error.message||String(error)))}finally{delete input.dataset.sending}
}
async function editMessage(id){const m=S.messages.find(x=>x.id===id);if(!m)return;modal('<small class="eyebrow">MORROW MESSAGE</small><h2>Edit message</h2><form id="morrow-edit-form"><label>Message<textarea id="morrow-edit-body" maxlength="2000" required>'+esc(m.body)+'</textarea></label><button class="primary" type="submit">Save changes</button></form>');const field=$("#morrow-edit-body");field.focus();field.setSelectionRange(field.value.length,field.value.length);$("#morrow-edit-form").onsubmit=async e=>{e.preventDefault();const body=field.value.trim();if(!body)return toast("Message cannot be empty.");const {error}=await db.from("messages").update({body,edited_at:new Date().toISOString()}).eq("id",id);if(error)return toast(error.message);if(S.room)saveMessageMentions(body,id,"room",S.room.id).then(refreshMentionBadge);$("#modal").innerHTML="";await loadMessages()}}
async function deleteMessage(id){if(!await morrowConfirm("Delete this message?"))return;const {error}=await db.rpc("admin_delete_message",{target_message:id});if(error)toast(error.message);else loadMessages()}
async function baseLoadPeople(){const [{data:p},{data:o}]=await Promise.all([db.from("profiles").select("id,username,display_name,is_ai,is_moderator,role,is_verified,is_banned,vip_until,avatar_url").order("username").limit(300),db.from("online_presence").select("user_id").gte("last_seen",new Date(Date.now()-90000).toISOString())]);S.people=p||[];const ids=new Set((o||[]).map(x=>x.user_id));S.people.filter(x=>x.is_ai).forEach(x=>ids.add(x.id));const count=ids.size;if($("#online-count"))$("#online-count").textContent=count;if($("#online-head"))$("#online-head").textContent=count+" online";if($("#member-count"))$("#member-count").textContent=S.people.length;if($("#online-list"))$("#online-list").innerHTML=S.people.filter(x=>ids.has(x.id)).map(x=>'<div class="person" data-profile-id="'+x.id+'">'+avatar(x)+'<span>'+esc(displayName(x))+'</span>'+badges(x)+'</div>').join("");if($("#member-list"))$("#member-list").innerHTML=S.people.map(x=>'<div class="person" data-profile-id="'+x.id+'">'+avatar(x)+'<span>'+esc(displayName(x))+'</span>'+badges(x)+'</div>').join("")}
async function heartbeat(){await db.from("online_presence").upsert({user_id:S.session.user.id,last_seen:new Date().toISOString()},{onConflict:"user_id"});await loadPeople()}
function modal(html){closeChatSidebar();$("#modal").innerHTML='<div class="backdrop"><section class="modal"><button class="close">×</button>'+html+'</section></div>';$(".close").onclick=()=>$("#modal").innerHTML="";$(".backdrop").onclick=e=>{if(e.target.classList.contains("backdrop"))$("#modal").innerHTML=""}}
function morrowConfirm(message,title='Morrow says'){
 return new Promise(resolve=>{
  const root=$('#modal');let settled=false;
  const finish=value=>{if(settled)return;settled=true;root.innerHTML='';resolve(value)};
  root.innerHTML='<div class="backdrop morrow-confirm-backdrop"><section class="modal morrow-confirm-modal" role="dialog" aria-modal="true"><small class="eyebrow">MORROW NOTIFICATION</small><h2>'+esc(title)+'</h2><p>'+esc(message)+'</p><div class="morrow-confirm-actions"><button type="button" class="settings-secondary" id="morrow-confirm-cancel">Cancel</button><button type="button" class="primary" id="morrow-confirm-ok">Continue</button></div></section></div>';
  $('#morrow-confirm-cancel').onclick=()=>finish(false);$('#morrow-confirm-ok').onclick=()=>finish(true);
  root.querySelector('.morrow-confirm-backdrop').onclick=e=>{if(e.target.classList.contains('morrow-confirm-backdrop'))finish(false)};
 });
}
function inviteModal(){toast('Invite links are not available in Morrow.');}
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
 const root=$("#modal");root.innerHTML='<div class="backdrop"><section class="modal treasury-modal"><button class="close" type="button">×</button><small class="eyebrow">MORROW TREASURY</small><h2>Stars & Gifts</h2><p class="muted">Loading the collectible shop…</p></section></div>';
 $(".close").onclick=()=>root.innerHTML="";
 try{
  const [bal,cat,owned]=await Promise.all([db.rpc("morrow_stars_balance"),db.from("gift_catalog").select("id,slug,name,description,icon,rarity,price,art_key,model_name").eq("active",true).eq("collectible",true).order("sort_order",{ascending:true}),db.from("user_gifts").select("id,acquired_at,level,model_name,background_name,background_hex,backdrop_start_color,backdrop_edge_color,backdrop_pattern_color,backdrop_pattern,gift_catalog(name,slug,rarity,art_key)").eq("owner_id",S.session.user.id).order("acquired_at",{ascending:false})]);
  if(bal.error)throw bal.error;if(cat.error)throw cat.error;if(owned.error)throw owned.error;
  const catalog=cat.data||[],gifts=owned.data||[];
  const card=g=>'<article class="morrow-shop-card"><div class="morrow-shop-art">'+(["chrono-watch","dark-journal","cosmic-ring","morrow-droid"].includes(g.art_key)?'<video src="./assets/gifts/'+esc(g.art_key)+'.mp4" autoplay muted loop playsinline preload="auto" controlslist="nodownload" disablepictureinpicture></video>':/horse|emerald/i.test(String(g.art_key||"")+" "+String(g.slug||"")+" "+String(g.name||""))?'<img class="morrow-shop-horse-art" src="./assets/horses/file_00000000dff89210bb0fbc23c047ee88.gif" alt="'+esc(g.name)+'">' : '<span>'+esc(g.icon||"✦")+'</span>')+'</div><div class="morrow-shop-copy"><small>'+esc(String(g.rarity||"COLLECTIBLE").toUpperCase())+'</small><b>'+esc(g.name)+'</b><p>'+esc(g.description||"A Morrow collectible.")+'</p><strong>✦ '+Number(g.price||0).toLocaleString()+' Stars</strong><button class="primary" data-buy-morrow-gift="'+esc(g.slug)+'">Add to collection</button></div></article>';
  const list=gifts.map(g=>'<div class="owned-gift"><div class="owned-gift-art">'+(["chrono-watch","dark-journal","cosmic-ring","morrow-droid"].includes(g.gift_catalog?.art_key)?'<video src="./assets/gifts/'+esc(g.gift_catalog.art_key)+'.mp4" autoplay muted loop playsinline preload="metadata" controlslist="nodownload" disablepictureinpicture></video>':String(g.gift_catalog?.art_key||"").startsWith("horse-")?'<img src="./assets/horses/file_00000000dff89210bb0fbc23c047ee88.gif" alt="Morrow horse collectible">':'<span>✦</span>')+'</div><div><b>'+esc(g.gift_catalog?.name||g.model_name||"Collectible")+'</b><small>'+esc(g.gift_catalog?.rarity||"COLLECTIBLE")+' · Level '+Number(g.level||1)+'</small></div></div>').join("")||'<p class="muted">Your collection is empty.</p>';
  root.innerHTML='<div class="backdrop"><section class="modal treasury-modal"><button class="close" type="button">×</button><div class="treasury-top"><small class="eyebrow">MORROW TREASURY</small><h2>Stars & Gifts</h2><div class="star-balance"><span>✦</span><b>'+(Number(bal.data)>1e15?"∞":Number(bal.data||0).toLocaleString())+'</b><small>STARS</small></div></div><div class="treasury-section"><h3>COLLECTIBLE SHOP</h3><div class="morrow-shop-grid">'+(catalog.map(card).join("")||'<p class="muted">No collectibles are available right now.</p>')+'</div></div><div class="treasury-section"><h3>YOUR COLLECTION <span>'+gifts.length+'</span></h3><div class="gift-collection">'+list+'</div></div></section></div>';
  $(".close").onclick=()=>root.innerHTML="";$(".backdrop").onclick=e=>{if(e.target.classList.contains("backdrop"))root.innerHTML=""};
  root.querySelectorAll("[data-buy-morrow-gift]").forEach(btn=>btn.onclick=async()=>{btn.disabled=true;btn.textContent="Adding…";const {error}=await db.rpc("morrow_buy_gift",{p_slug:btn.dataset.buyMorrowGift});if(error){toast(error.message);btn.disabled=false;btn.textContent="Add to collection";return}toast("Collectible added to your collection.");window.treasuryModal?.()});
 }catch(err){console.error("Treasury failed:",err);root.innerHTML='<div class="backdrop"><section class="modal"><button class="close" type="button">×</button><h2>Stars & Gifts</h2><p class="muted">'+esc(err.message||String(err))+'</p></section></div>';$(".close").onclick=()=>root.innerHTML=""}
}
function profileModal(){
 const p=S.me;
 modal('<div class="settings-profile"><div class="settings-hero"><div class="settings-hero-glow"></div><div class="settings-avatar">'+avatar(p)+'</div><div class="settings-hero-copy"><small class="eyebrow">MORROW ACCOUNT</small><h2>'+esc(displayName(p))+badges(p)+'</h2><span>@'+esc(p.username)+'</span><p>Personalize your Morrow experience.</p></div><div class="settings-hero-mark">⚙</div></div><section class="settings-card"><div class="settings-card-heading"><span class="settings-card-icon">◈</span><div><b>Profile details</b><small>Your public identity on Morrow</small></div></div><form id="profile-form" class="tg-settings-form"><label>Username<input id="profile-username" maxlength="24" minlength="3" pattern="[A-Za-z0-9_]+" required value="'+esc(p.username)+'"></label><label>Bio<textarea id="bio" maxlength="160" placeholder="Tell people a little about yourself…">'+esc(p.bio||"")+'</textarea><small class="field-count" id="bio-count">0 / 160</small></label><div class="settings-subheading">PROFILE PHOTO</div><div class="avatar-editor">'+avatar(p)+'<div><b>Profile picture</b><small>JPG, PNG, WEBP or GIF · up to 5 MB</small><label class="upload-button" for="avatar-file">Choose photo</label><input id="avatar-file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" hidden></div></div><label>Image URL<input id="avatar-url" type="url" value="'+esc(p.avatar_url||"")+'" placeholder="https://…"></label><button class="primary save-profile">Save profile changes</button></form></section><section class="settings-card"><div class="settings-card-heading"><span class="settings-card-icon">Aa</span><div><b>Appearance</b><small>Choose the look and typography of the app</small></div></div><div class="font-settings"><label for="morrow-chat-font">Chat font<select id="morrow-chat-font"><option value="tahoma">Tahoma</option><option value="arial">Arial</option><option value="serif">Serif</option></select></label><label for="morrow-ui-font">Interface font<select id="morrow-ui-font"><option value="dm">DM Sans</option><option value="manrope">Manrope</option><option value="system">System</option></select></label><small>Font choices are saved on this device.</small></div></section><section class="settings-card settings-account-actions"><div class="settings-card-heading"><span class="settings-card-icon">◎</span><div><b>Account</b><small>Profile and session actions</small></div></div><button id="view-my-collection" class="settings-secondary">View my public profile <span>↗</span></button><button id="logout" class="settings-logout">Sign out <span>⇥</span></button></section></div>');
 const bio=$("#bio"),count=$("#bio-count");count.textContent=bio.value.length+" / 160";bio.oninput=()=>count.textContent=bio.value.length+" / 160";const chatFont=$("#morrow-chat-font"),uiFont=$("#morrow-ui-font");chatFont.value=localStorage.getItem("morrow-chat-font")||"tahoma";uiFont.value=localStorage.getItem("morrow-ui-font")||"dm";applyMorrowFonts();chatFont.onchange=()=>{localStorage.setItem("morrow-chat-font",chatFont.value);applyMorrowFonts()};uiFont.onchange=()=>{localStorage.setItem("morrow-ui-font",uiFont.value);applyMorrowFonts()};
 $("#profile-form").onsubmit=async e=>{e.preventDefault();const username=$("#profile-username").value.trim();if(!/^[A-Za-z0-9_]{3,24}$/.test(username))return toast("Username must be 3–24 letters, numbers or underscores.");let avatarUrl=$("#avatar-url").value.trim()||null;const file=$("#avatar-file").files[0];if(file){if(file.size>5*1024*1024)return toast("Image must be 5 MB or smaller.");const ext=(file.name.split(".").pop()||"jpg").toLowerCase();const path=S.session.user.id+"/"+Date.now()+"."+ext;const up=await db.storage.from("profile-avatars").upload(path,file,{upsert:true,contentType:file.type});if(up.error)return toast(up.error.message);avatarUrl=db.storage.from("profile-avatars").getPublicUrl(path).data.publicUrl;}const {error}=await db.from("profiles").update({username,avatar_url:avatarUrl,bio:bio.value.trim()}).eq("id",S.session.user.id);if(error)return toast(error.code==="23505"?"That username is already taken.":error.message);toast("Profile updated.");await boot();};
 $("#view-my-collection").onclick=()=>publicProfile(S.me.id);$("#logout").onclick=()=>db.auth.signOut().then(()=>{S.session=null;authView()});
 }
async function adminModal(){
 await loadPeople();const members=S.people.slice(),otherMembers=members.filter(p=>p.id!==S.me.id),followerMembers=members.some(p=>p.id===S.me.id)?members:[S.me,...members];
 const memberOptions=list=>list.map(p=>'<option value="'+p.id+'">'+esc(p.username||p.display_name||"Member")+'</option>').join("");
 modal('<div class="admin-control-head"><div class="admin-control-icon">✦</div><small class="eyebrow">MORROW CONTROL CENTER</small><h2>Member management</h2><p class="muted">Search a member, then manage Stars, Shorts followers and account status.</p></div><label class="admin-search-label"><span>FIND MEMBER</span><input id="admin-member-search" type="search" placeholder="Search username or display name…"></label><section class="admin-stars-panel"><div class="admin-stars-title"><span class="admin-stars-symbol">✦</span><div><b>Stars balance</b><small>Adjust a member’s wallet balance</small></div></div><label>Member<select id="admin-star-target">'+memberOptions(otherMembers)+'</select></label><div class="admin-stars-controls"><label>Amount<input id="admin-star-amount" type="number" min="1" max="1000000000" value="100"></label><label>Action<select id="admin-star-action"><option value="add">Add Stars</option><option value="remove">Remove Stars</option></select></label></div><button id="admin-star-apply" class="admin-star-apply">Apply Stars adjustment</button></section><section class="admin-stars-panel admin-followers-panel"><div class="admin-stars-title"><span class="admin-stars-symbol">♙</span><div><b>Shorts followers</b><small>Set the public follower count</small></div></div><label>Member<select id="admin-follow-target">'+memberOptions(followerMembers)+'</select></label><label>New follower total<input id="admin-follow-count" type="number" min="0" max="1000000000" step="1" value="0"></label><button id="admin-follow-apply" class="admin-star-apply">Set follower total</button><p class="admin-star-note">You can also adjust the official @Morrow account. Counts cannot be negative.</p></section><div class="admin-members-title">ALL MEMBERS <span>'+members.length+'</span></div><div class="admin-list">'+members.map(p=>'<div class="admin-row" data-id="'+p.id+'" data-search="'+esc((p.username+' '+(p.display_name||'')).toLowerCase())+'">'+avatar(p)+'<b>'+esc(p.username)+'</b><button data-kind="verify" class="'+(p.is_verified?'enabled':'')+'">'+(p.is_verified?'✓ Verified':'＋ Verify')+'</button><button data-kind="vip" class="'+(p.vip_until&&new Date(p.vip_until)>new Date()?'enabled':'')+'">'+(p.vip_until&&new Date(p.vip_until)>new Date()?'♛ VIP active':'＋ VIP')+'</button><button data-kind="ban" class="'+(p.is_banned?'enabled':'')+'">'+(p.is_banned?'Unban':'Ban')+'</button></div>').join('')+'</div>');
 const search=$("#admin-member-search");search.oninput=()=>{const q=search.value.trim().toLowerCase();let first=null;document.querySelectorAll(".admin-row").forEach(row=>{row.hidden=!row.dataset.search.includes(q);if(!row.hidden&&!first)first=row});if(first){const id=first.dataset.id;if($("#admin-star-target")&&[...$("#admin-star-target").options].some(o=>o.value===id))$("#admin-star-target").value=id;if($("#admin-follow-target")&&[...$("#admin-follow-target").options].some(o=>o.value===id))$("#admin-follow-target").value=id}};document.querySelectorAll(".admin-row").forEach(row=>row.addEventListener("click",e=>{if(e.target.closest("button"))return;const id=row.dataset.id;if($("#admin-star-target")&&[...$("#admin-star-target").options].some(o=>o.value===id))$("#admin-star-target").value=id;if($("#admin-follow-target")&&[...$("#admin-follow-target").options].some(o=>o.value===id))$("#admin-follow-target").value=id;document.querySelectorAll(".admin-row").forEach(x=>x.classList.toggle("selected",x===row))}));
 const apply=$("#admin-star-apply");apply.onclick=async()=>{const target=$("#admin-star-target").value,amount=Number($("#admin-star-amount").value),action=$("#admin-star-action").value;if(!Number.isSafeInteger(amount)||amount<1||amount>1000000000)return toast("Enter a whole number between 1 and 1,000,000,000.");if(!target)return toast("Select a member first.");if(!await morrowConfirm((action==="add"?"Add ":"Remove ")+amount.toLocaleString()+" Stars?"))return;apply.disabled=true;const {data,error}=await db.rpc("morrow_admin_adjust_stars",{p_target_user:target,p_amount:amount,p_add:action==="add"});apply.disabled=false;if(error)return toast("Stars adjustment failed: "+error.message);toast("Stars balance updated to "+Number(data).toLocaleString()+".")};
 const fa=$("#admin-follow-apply");fa.onclick=async()=>{const target=$("#admin-follow-target").value,count=Number($("#admin-follow-count").value);if(!target)return toast("Select a member first.");if(!Number.isSafeInteger(count)||count<0||count>1000000000)return toast("Enter a whole number from 0 to 1,000,000,000.");if(!await morrowConfirm("Set this member’s public follower total to "+count.toLocaleString()+"?"))return;fa.disabled=true;const {error}=await db.rpc("morrow_admin_set_followers_count",{p_target_user:target,p_target_count:count});fa.disabled=false;if(error)return toast("Follower total update failed: "+error.message);toast("Public follower total updated.")};
 document.querySelectorAll(".admin-row").forEach(row=>row.querySelectorAll("button").forEach(btn=>btn.onclick=async()=>{btn.disabled=true;const p=S.people.find(x=>x.id===row.dataset.id),kind=btn.dataset.kind;if(kind==="ban"){const {error}=await db.rpc("morrow_admin_set_ban",{p_target_user:p.id,p_banned:!p.is_banned,p_reason:"Suspended by Morrow administrator"});if(error){toast(error.message);btn.disabled=false}else{await loadPeople();adminModal()}return}const args={p_target_user:p.id,p_verified:kind==="verify"?!p.is_verified:p.is_verified,p_vip_days:kind==="vip"?(p.vip_until&&new Date(p.vip_until)>new Date()?0:30):-1};const {error}=await db.rpc("morrow_admin_set_badges",args);if(error){toast(error.message);btn.disabled=false}else{await loadPeople();adminModal()}}));
 }
/* MORROW SOCIAL + COLLECTIBLE UI */
let activeDm=null,activeDmPeer=null,activeGroup=null,activeJarvis=false,jarvisMessages=[],jarvisThinking=false,jarvisError=null;
function closeChatSidebar(){const panel=$(".channels");if(panel){panel.classList.remove("mobile-nav-open");panel.setAttribute("aria-hidden","true")}}
function openChatSidebar(){const panel=$(".channels");if(!panel||$("#modal .backdrop"))return;panel.classList.add("mobile-nav-open");panel.setAttribute("aria-hidden","false")}
function shell(){
 baseShell();
 $("#mobile-chat-menu")?.remove();
 closeChatSidebar();
 $("#server-home")?.addEventListener("click",e=>{e.stopPropagation();if($("#modal .backdrop"))return;const panel=$(".channels");if(panel?.classList.contains("mobile-nav-open"))closeChatSidebar();else openChatSidebar()});
 $("#close-chat-sidebar")?.addEventListener("click",closeChatSidebar);
 document.querySelectorAll(".language-toggle").forEach(x=>x.remove());
 window.__morrowEnsureShortsNav?.();loadSocialNav().catch(e=>console.warn("Morrow navigation load:",e));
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
 showChatBody("Message #general…");window.__morrowEnsureShortsNav?.();$("#composer").onsubmit=send;clearReply();await loadMessages();
}
function showChatHeader(title,sub,kind){
 document.body.classList.toggle("morrow-chat-subpage",kind!=="community");
 const h=$(".main header");if(!h)return;
 h.innerHTML='<div class="current-chat-title"><b><span>'+(kind==="dm"?"↗":kind==="ai"?"✦":"#")+'</span> '+esc(title)+'</b><small>'+esc(sub)+'</small></div><div class="head-actions"><button id="morrow-mentions-button" class="morrow-mentions-button" type="button" hidden aria-label="Unread mentions">@<i>0</i></button><button id="profile-head" class="profile-head" type="button">My profile</button><button id="back-community" class="profile-head">Community</button>'+(S.me?.role==="admin"?'<button id="admin">⚡ Manage</button>':'')+'</div>';
 $("#profile-head").onclick=profileModal;$("#morrow-mentions-button")?.addEventListener("click",openMentionInbox);refreshMentionBadge();$("#admin")?.addEventListener("click",adminModal);
 $("#back-community").onclick=()=>{activeDm=null;activeDmPeer=null;activeGroup=null;activeJarvis=false;S.room=window.__morrowGeneralRoom||S.room;shell();loadMessages();loadSocialNav()};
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
 const artKey=g.gift_catalog?.art_key||"";
 const isSignature=["chrono-watch","dark-journal","cosmic-ring","morrow-droid"].includes(artKey),isVideoGift=isSignature;
 const backdrop=isSignature?'<div class="signature-gift-detail-backdrop"></div>':await giftBackdrop(g);
 const model=g.model_name||g.gift_catalog?.name||"Collectible";
 const artwork=isVideoGift?'<video class="gift-detail-3d signature-gift-detail-video'+(artKey==="morrow-droid"?" morrow-droid-artwork":"")+'" src="./assets/gifts/'+esc(artKey)+'.mp4" autoplay muted loop playsinline preload="auto" controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback></video>':'<img class="gift-detail-3d" src="./assets/horses/file_00000000dff89210bb0fbc23c047ee88.gif" alt="'+esc(model)+'">';
 modal('<div class="gift-detail-modal"><small class="eyebrow">MORROW COLLECTIBLE</small><h2>'+esc(g.gift_catalog?.name||model)+'</h2>'+(sender?'<div class="gift-sender-line">'+avatar(sender)+'<div><small>GIFTED BY</small><b>'+esc(displayName(sender))+'</b></div></div>':'')+'<div class="gift-detail-art '+(isSignature?"signature-gift-detail":"")+'">'+backdrop+artwork+'</div><div class="gift-detail-facts"><div><small>GIFT</small><b>'+esc(g.gift_catalog?.name||"Collectible")+'</b></div><div><small>MODEL</small><b>'+esc(model)+'</b></div><div><small>BACKDROP</small><b>'+esc(isSignature?"Original artwork":(g.background_name||"Morrow"))+'</b></div><div><small>OWNER</small><b>'+esc(owner?.username||"Unknown")+'</b></div><div><small>EDITION</small><b>'+esc(g.edition||"Morrow Collectible")+'</b></div><div><small>SERIAL</small><b>#'+esc(g.model_serial||g.serial_number||"—")+'</b></div></div>'+(sender&&g.sender_message?'<div class="gift-message-note"><small>MESSAGE FROM '+esc(displayName(sender).toUpperCase())+'</small><p>'+esc(g.sender_message)+'</p></div>':'')+'</div>');
}
async function openSendGift(recipient){
 const root=$("#modal");
 root.innerHTML='<div class="backdrop"><section class="modal"><button class="close" type="button">×</button><small class="eyebrow">SEND A COLLECTIBLE</small><h2>Send a Gift to '+esc(displayName(recipient))+'</h2><p class="muted">Choose a collectible and add a personal message.</p><p class="muted">Loading gifts…</p></section></div>';
 $(".close").onclick=()=>root.innerHTML="";
 try{
  const {data:catalog,error}=await db.from("gift_catalog").select("slug,name,description,icon,rarity,price,model_name,art_key").eq("active",true).eq("collectible",true).order("sort_order");
  if(error)throw error;
  if(!catalog?.length)throw new Error("No collectible gifts are available yet.");
  root.innerHTML='<div class="backdrop"><section class="modal send-gift-modal"><button class="close" type="button">×</button><small class="eyebrow">MORROW GIFTING</small><h2>Send a Gift</h2><p class="muted">A collectible for '+esc(displayName(recipient))+'.</p><div class="morrow-gift-preview" id="morrow-gift-preview"></div><form id="send-gift-form"><label>Choose a gift<select id="send-gift-model">'+catalog.map(g=>'<option value="'+esc(g.slug)+'">'+esc(g.name)+' · '+Number(g.price).toLocaleString()+' Stars</option>').join("")+'</select></label><label>Your message<textarea id="send-gift-message" maxlength="240" placeholder="Write a short message…"></textarea></label><small class="muted">Original artwork, without an added decorative background.</small><button class="primary" type="submit">Send Gift</button></form></section></div>';
  $(".close").onclick=()=>root.innerHTML="";
  const giftVideoUrl=slug=>new URL("./assets/gifts/"+slug+".mp4",location.href).href;
  const previewGift=()=>{const slug=$("#send-gift-model").value,g=catalog.find(x=>x.slug===slug),box=$("#morrow-gift-preview");if(!box)return;box.innerHTML=["chrono-watch","dark-journal","cosmic-ring","morrow-droid"].includes(slug)?'<video src="'+giftVideoUrl(slug)+'" autoplay muted loop playsinline></video><b>'+esc(g?.name||"Morrow Gift")+'</b><small>'+Number(g?.price||0).toLocaleString()+' Stars</small>':'<div class="morrow-gift-fallback">'+esc(g?.icon||"✦")+'</div><b>'+esc(g?.name||"Collectible")+'</b><small>'+Number(g?.price||0).toLocaleString()+' Stars</small>'};
  $("#send-gift-model").onchange=previewGift;previewGift();
  $("#send-gift-form").onsubmit=async e=>{e.preventDefault();const btn=e.submitter,slug=$("#send-gift-model").value,g=catalog.find(x=>x.slug===slug);btn.disabled=true;btn.textContent="Sending…";const {error}=await db.rpc("morrow_send_catalog_gift",{p_slug:slug,p_target_user:recipient.id,p_message:$("#send-gift-message").value.trim()});if(error){toast(error.message);btn.disabled=false;btn.textContent="Send Gift";return}const body=displayName(S.me)+" یک هدیه به ارزش "+Number(g?.price||0).toLocaleString("fa-IR")+" استارز فرستاد.";try{await openDm(recipient);const {error:dmError}=await db.from("dm_messages").insert({conversation_id:activeDm,sender_id:S.session.user.id,body,attachment_url:giftVideoUrl(slug),attachment_name:"MORROW_GIFT:"+slug,attachment_type:"video/mp4"});if(dmError)throw dmError;await loadDmMessages();toast("Gift sent and delivered in Direct Messages.");}catch(err){console.error("Gift DM delivery:",err);toast("Gift was added to the recipient’s collection, but the DM notice could not be sent: "+(err.message||err));}await publicProfile(recipient.id)};
 }catch(err){root.innerHTML='<div class="backdrop"><section class="modal"><button class="close" type="button">×</button><h2>Send a Gift</h2><p class="muted">'+esc(err.message||String(err))+'</p></section></div>';$(".close").onclick=()=>root.innerHTML="";}
}
async function publicProfile(userId){
  const {data:p,error}=await db.from("profiles").select("*").eq("id",userId).single();
  if(error)return toast(error.message);
  const isVip=p.vip_until&&new Date(p.vip_until)>new Date();const {data:lastPresence}=await db.from("online_presence").select("last_seen").eq("user_id",p.id).maybeSingle();const seenLabel=morrowLastSeenLabel(lastPresence?.last_seen,p.is_ai);
  const {data:ownedGifts,error:giftError}=await db.from("user_gifts").select("id,owner_id,sender_id,sender_message,acquired_at,level,model_name,background_name,background_hex,backdrop_start_color,backdrop_edge_color,backdrop_pattern_color,backdrop_pattern,edition,serial_number,model_serial,gift_catalog(name,slug,rarity,art_key,icon)").eq("owner_id",p.id).order("acquired_at",{ascending:false});
  const giftItems=giftError?[]:(ownedGifts||[]);
  const giftsSection='<section class="profile-gifts" id="profile-gifts-panel" hidden><div class="profile-gifts-heading"><b>GIFTS</b><span>'+giftItems.length+'</span></div>'+(giftItems.length?'<div class="profile-gifts-grid">'+giftItems.map(g=>'<button type="button" class="profile-gift-item" data-gift-id="'+g.id+'"><div class="profile-gift-thumb">'+(["chrono-watch","dark-journal","cosmic-ring"].includes(g.gift_catalog?.art_key)?'<video src="./assets/gifts/'+esc(g.gift_catalog.art_key)+'.mp4" autoplay muted loop playsinline></video>':g.gift_catalog?.art_key==="morrow-droid"?'<video class="morrow-droid-artwork" src="./assets/gifts/morrow-droid.mp4" autoplay muted loop playsinline></video>':'<div class="collectible-backdrop '+esc(g.backdrop_pattern||"stars")+'" style="--gift-start:'+esc(g.backdrop_start_color||g.background_hex||"#253b70")+'"></div><img src="./assets/horses/file_00000000dff89210bb0fbc23c047ee88.gif" alt="">')+'</div><b>'+esc(g.gift_catalog?.name||g.model_name||"Collectible")+'</b><small>'+esc(g.gift_catalog?.rarity||"COLLECTIBLE")+' · '+esc(g.background_name||"Morrow")+'</small></button>').join("")+'</div>':'<div class="profile-gifts-empty">No gifts yet</div>')+'</section>';
  const tabs='<div class="tg-profile-tabs"><button class="active" data-profile-tab="posts">Posts</button><button data-profile-tab="gifts">Gifts · '+giftItems.length+'</button><button data-profile-tab="media">Media</button><button data-profile-tab="files">Files</button><button data-profile-tab="links">Links</button></div>';
  modal('<div class="tg-profile"><div class="tg-profile-top"><div class="tg-profile-avatar">'+avatar(p)+'</div><div class="tg-profile-name"><h2>'+esc(displayName(p))+badges(p)+'</h2><span class="profile-presence"><i></i> '+esc(seenLabel)+'</span></div></div><div class="tg-profile-actions">'+(p.id!==S.me.id?'<button id="profile-message" class="tg-action"><b>▰</b><span>Message</span></button><button id="profile-send-gift" class="tg-action"><b>✧</b><span>Send Gift</span></button>':'<button id="profile-edit-self" class="tg-action"><b>✎</b><span>Edit profile</span></button>')+'<button class="tg-action" data-profile-more><b>•••</b><span>More</span></button></div><section class="tg-profile-info"><div class="tg-info-row"><small>Bio</small><p>'+esc(p.bio||"No bio yet.")+'</p></div><div class="tg-info-row"><small>Username</small><p>@'+esc(p.username)+'</p></div><div class="tg-info-row"><small>Joined</small><p>'+new Date(p.created_at).toLocaleDateString()+'</p></div><div class="tg-info-row"><small>Status</small><p>'+(p.is_ai?"Official AI":(p.role==="admin"?"Owner":(isVip?"VIP member":"Member")))+(p.is_verified?" · Verified":"")+'</p></div></section>'+giftsSection+tabs+'<section class="tg-profile-content tg-empty-tab" id="tg-profile-other"><div class="nft-empty">Nothing to show here yet.</div></section></div>');
  $("#profile-message")?.addEventListener("click",()=>{$("#modal").innerHTML="";openDm(p)});
  $("#profile-send-gift")?.addEventListener("click",()=>openSendGift(p));
  $("#profile-edit-self")?.addEventListener("click",profileModal);
  document.querySelectorAll("[data-gift-id]").forEach(b=>b.onclick=()=>showGiftDetail(b.dataset.giftId));
  $("[data-profile-more]")?.addEventListener("click",async()=>{if(p.id===S.me.id)return;const {data:existing}=await db.from("user_blocks").select("blocked_id").eq("blocker_id",S.session.user.id).eq("blocked_id",p.id).maybeSingle();const blocked=!!existing;modal('<small class="eyebrow">SAFETY</small><h2>Member controls</h2><p class="muted">Blocking hides this member’s messages from your account and prevents private messaging between you.</p><button id="block-toggle" class="primary">'+(blocked?"Unblock member":"Block member")+'</button>');$("#block-toggle").onclick=async()=>{const result=blocked?await db.from("user_blocks").delete().eq("blocker_id",S.session.user.id).eq("blocked_id",p.id):await db.from("user_blocks").insert({blocker_id:S.session.user.id,blocked_id:p.id});if(result.error)return toast(result.error.message);$("#modal").innerHTML="";toast(blocked?"Member unblocked.":"Member blocked.");};});
  document.querySelectorAll("[data-profile-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-profile-tab]").forEach(x=>x.classList.toggle("active",x===b));const gifts=document.getElementById("profile-gifts-panel"),other=document.getElementById("tg-profile-other");if(gifts)gifts.hidden=b.dataset.profileTab!=="gifts";if(other)other.hidden=b.dataset.profileTab==="gifts";});
}

async function openDm(peer,knownId=null){
 if(!peer||peer.id===S.me.id)return;
 activeJarvis=false;$("#jarvis-nav")?.classList.remove("active");
 const a=[S.session.user.id,peer.id].sort();let conv;
 if(knownId){const q=await db.from("dm_conversations").select("*").eq("id",knownId).single();if(q.error)return toast(q.error.message);conv=q.data}
 else{let q=await db.from("dm_conversations").select("*").eq("user_a",a[0]).eq("user_b",a[1]).maybeSingle();if(q.error)return toast(q.error.message);if(!q.data)q=await db.from("dm_conversations").insert({user_a:a[0],user_b:a[1]}).select().single();if(q.error)return toast(q.error.message);conv=q.data}
 activeDm=conv.id;activeDmPeer=peer;activeGroup=null;S.room=null;closeChatSidebar();$(".channels")?.classList.remove("mobile-nav-open");$("#general-nav")?.classList.remove("active");
 showChatHeader(peer.username,"Private conversation · only you and "+peer.username,"dm");showChatBody("Message "+peer.username+"…");window.__morrowEnsureShortsNav?.();clearReply();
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
 const messages=(data||[]).map(m=>({...m,profile:map[m.sender_id]||{},reply:replyMap[m.reply_to]}));await attachReactions(messages,"dm");S.dmMessages=messages;
 const box=$("#messages");if(!box)return;
 box.innerHTML=messages.map(m=>{const p=m.profile,owner=p.role==="admin",vip=p.vip_until&&new Date(p.vip_until)>new Date(),isGift=String(m.attachment_name||"").startsWith("MORROW_GIFT:");if(isGift)return '<div class="morrow-system-gift" data-message-id="'+m.id+'"><small>MORROW · GIFT DELIVERY</small><p>'+esc(m.body)+'</p><div class="morrow-system-gift-art"><video src="'+esc(m.attachment_url)+'" autoplay muted loop playsinline preload="auto" controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback draggable="false"></video></div></div>';return '<article class="message '+(m.sender_id===S.session.user.id?"own-message ":"")+(p.is_ai?"ai-message ":"")+(owner?"owner-message":vip?"vip-message":"")+'" data-message-id="'+m.id+'">'+avatar(p).replace('class="avatar"','class="avatar" data-profile-id="'+m.sender_id+'"')+'<div><div class="meta"><b data-profile-id="'+m.sender_id+'" class="message-author">'+esc(displayName(p))+'</b>'+badges(p)+'<time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time></div>'+(m.reply?'<button class="message-reply-context" data-jump="'+m.reply_to+'"><b>↪ '+esc(m.reply.username)+'</b><span>'+esc(m.reply.body.slice(0,120))+'</span></button>':"")+'<p>'+renderMentionText(m.body)+'</p>'+renderReactionMarkup(m.reactions,m.id,"dm")+messageAttachmentMarkup(m)+'<div class="actions"><button data-reply="'+m.id+'">Reply</button></div></div></article>'}).join("")||'<p class="empty">This is the beginning of your conversation.</p>';
 bindMessageActions(box,messages,true);bindReactionActions(box,"dm");$("#feed").scrollTop=$("#feed").scrollHeight;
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
 e.preventDefault();const input=$("#body"),body=input.value.trim(),conversationId=activeDm,peer=activeDmPeer;if(!body||!conversationId||input.dataset.sending==="1")return;
 const pendingReply=replyTarget;input.dataset.sending="1";input.value="";clearReply();const row={conversation_id:conversationId,sender_id:S.session.user.id,body};if(pendingReply?.id)row.reply_to=pendingReply.id;
 const tempId="pending-"+crypto.randomUUID(),box=$("#messages");S.dmMessages.push({id:tempId,sender_id:S.session.user.id,body,created_at:new Date().toISOString(),profile:S.me,reactions:[]});
 if(box){const el=document.createElement("article");el.className="message own-message morrow-pending-message";el.dataset.messageId=tempId;el.innerHTML=avatar(S.me)+'<div><div class="meta"><b>'+esc(displayName(S.me))+'</b>'+badges(S.me)+'<small class="morrow-send-state">Sending…</small></div><p>'+renderMentionText(body)+'</p><div class="morrow-reaction-row"></div></div>';box.append(el);$("#feed").scrollTop=$("#feed").scrollHeight}
 try{const {data,error}=await withTimeout(db.from("dm_messages").insert(row).select("id").single(),"Message send",12000);if(error)throw error;const el=document.querySelector('[data-message-id="'+tempId+'"]');if(el){el.dataset.messageId=data.id;el.classList.remove("morrow-pending-message");el.querySelector(".morrow-send-state")?.remove()}const local=S.dmMessages.find(m=>m.id===tempId);if(local)local.id=data.id;saveMessageMentions(body,data.id,"dm",conversationId).then(refreshMentionBadge);if(peer?.is_ai||String(peer?.username||"").toLowerCase()==="jarvis")requestJarvisAutoReply("dm",data.id,conversationId).catch(err=>console.warn("Jarvis reply:",err))}
 catch(error){S.dmMessages=S.dmMessages.filter(m=>m.id!==tempId);document.querySelector('[data-message-id="'+tempId+'"]')?.remove();input.value=body;toast("Message not sent: "+(error.message||String(error)))}finally{delete input.dataset.sending}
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
 try{
  const {data,error}=await db.from("jarvis_messages").select("id,role,content,created_at").eq("user_id",S.session.user.id).order("created_at",{ascending:false}).limit(100);
  if(error)throw error;
  jarvisMessages=(data||[]).reverse();
  renderJarvisMessages();
  return true;
 }catch(error){
  console.error("Jarvis history:",error);
  jarvisError="Could not load Jarvis history: "+(error?.message||String(error));
  renderJarvisMessages();
  return false;
 }
}
function renderJarvisMessages(){
 const box=$("#messages");if(!box||!activeJarvis)return;
 const history=jarvisMessages.length?jarvisMessages.map(m=>'<article class="jarvis-row '+(m.role==="assistant"?"assistant":"user")+'">'+(m.role==="assistant"?'<div class="jarvis-message-mark">AI</div>':"")+'<div class="jarvis-bubble"><small>'+(m.role==="assistant"?"JARVIS AI":"YOU")+'</small><p>'+esc(m.content)+'</p><time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time></div></article>').join(""):'<div class="jarvis-empty"><span>✦</span><b>Start a conversation</b><p>Ask Jarvis about Morrow, coding, ideas, or anything you want to learn.</p></div>';
 const error=jarvisError?'<article class="jarvis-row assistant jarvis-error-row" role="alert" aria-live="assertive"><div class="jarvis-message-mark">!</div><div class="jarvis-bubble jarvis-error"><small>JARVIS ERROR · MESSAGE NOT COMPLETED</small><p>'+esc(jarvisError)+'</p><span class="jarvis-error-note">This error stays here until the next send attempt.</span></div></article>':"";
 const thinking=jarvisThinking?'<div class="jarvis-row assistant"><div class="jarvis-message-mark">AI</div><div class="jarvis-bubble jarvis-typing"><small>JARVIS AI</small><span></span><span></span><span></span></div></div>':"";
 box.innerHTML=history+error+thinking;
 const feed=$("#feed");if(feed)feed.scrollTop=feed.scrollHeight;
}
async function sendJarvis(e){
 e.preventDefault();
 if(jarvisThinking||!activeJarvis)return;
 const input=$("#body"),content=input.value.trim();if(!content)return;
 if(content.length>2500)return toast("Message is too long.");
 const sendButton=$("#composer .send");if(sendButton)sendButton.disabled=true;
 input.value="";
 jarvisError=null;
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
  const detail=String(error?.message||error||"Unknown error");
  await loadJarvisMessages();
  jarvisError=detail;
  renderJarvisMessages();
 }finally{jarvisThinking=false;if(sendButton)sendButton.disabled=false;renderJarvisMessages();input.focus();}
}

function joinGroupModal(){modal('<small class="eyebrow">JOIN A PRIVATE GROUP</small><h2>Enter invite code</h2><form id="join-group-form"><label>Invite code<input id="group-invite-input" maxlength="24" required></label><button class="primary">Join group</button></form>');$("#join-group-form").onsubmit=async e=>{e.preventDefault();const {data:id,error}=await db.rpc("morrow_join_private_group",{p_code:$("#group-invite-input").value.trim()});if(error)return toast(error.message);const {data:r,error:re}=await db.from("chat_rooms").select("*").eq("id",id).single();if(re)return toast(re.message);$("#modal").innerHTML="";await loadSocialNav();openGroup(r)}}
function createGroupModal(){
 modal('<small class="eyebrow">PRIVATE COMMUNITY</small><h2>Create a private group</h2><p class="muted">Only people with your invite code can join.</p><form id="create-group-form"><label>Group name<input id="private-group-name" maxlength="48" minlength="2" required placeholder="The inner circle"></label><label>Description<input id="private-group-description" maxlength="180" placeholder="A private place for your people"></label><button class="primary">Create group</button></form>');
 $("#create-group-form").onsubmit=async e=>{e.preventDefault();const {data,error}=await db.rpc("morrow_create_private_group",{p_name:$("#private-group-name").value.trim(),p_description:$("#private-group-description").value.trim()});if(error)return toast(error.message);$("#modal").innerHTML="";await loadSocialNav();const {data:room}=await db.from("chat_rooms").select("*").eq("id",data[0].room_id).single();if(room){modal('<small class="eyebrow">GROUP CREATED</small><h2>'+esc(room.name)+'</h2><p class="muted">Share this private invite code with people you want to add.</p><div class="group-invite-code">'+esc(data[0].invite_code)+'</div><button id="open-new-group" class="plain">Open group</button>');$("#open-new-group").onclick=()=>{ $("#modal").innerHTML="";openGroup(room)}}}
}
function openGroup(room){
 activeJarvis=false;$("#jarvis-nav")?.classList.remove("active");
 activeGroup=room.id;activeDm=null;activeDmPeer=null;S.room=room;closeChatSidebar();$("#general-nav")?.classList.remove("active");clearReply();
 if(window.__morrowGroupChannel)db.removeChannel(window.__morrowGroupChannel);
 window.__morrowGroupChannel=db.channel("group-"+room.id).on("postgres_changes",{event:"*",schema:"public",table:"messages",filter:"room_id=eq."+room.id},loadMessages).subscribe();
 showChatHeader(room.name,"Private group · invite-only","group");showChatBody("Message "+room.name+"…");window.__morrowEnsureShortsNav?.();$("#composer").onsubmit=send;loadMessages();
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
 S.messages=(data||[]).map(m=>({...m,profile:map[m.user_id],reply:replyMap[m.reply_to]}));await attachReactions(S.messages,"room");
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
  return '<article class="message '+(p.is_ai?"ai-message ":"")+(p.is_moderator?"sentinel-message ":"")+(owner?"owner-message":vip?"vip-message":"")+(m.is_pinned?" morrow-is-pinned":"")+'" data-message-id="'+m.id+'">'+avatar(p).replace('class="avatar"','class="avatar" data-profile-id="'+m.user_id+'"')+'<div><div class="meta"><b data-profile-id="'+m.user_id+'" class="message-author">'+esc(displayName(p))+'</b>'+badges(p)+(m.is_pinned?'<span class="morrow-pin-label">📌 PINNED</span>':"")+'<time>'+new Date(m.created_at).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})+'</time>'+(m.edited_at?'<time>edited</time>':"")+'</div>'+(m.reply?'<button class="message-reply-context" data-jump="'+m.reply_to+'"><b>↪ '+esc(m.reply.username)+'</b><span>'+esc(m.reply.body.slice(0,120))+'</span></button>':"")+'<p>'+renderMentionText(m.body)+'</p>'+renderReactionMarkup(m.reactions,m.id,"room")+messageAttachmentMarkup(m)+'<div class="actions"><button data-reply="'+m.id+'">Reply</button>'+(m.user_id===S.session.user.id?'<button data-edit="'+m.id+'">Edit</button>':"")+(canPin?'<button data-pin="'+m.id+'" data-pinned="'+(m.is_pinned?"1":"0")+'">'+(m.is_pinned?"Unpin":"Pin")+'</button>':"")+(S.me.role==="admin"?'<button data-delete="'+m.id+'">Delete</button>':"")+'</div></div></article>'
 }).join(""):'<p class="empty">No messages yet. Start the conversation.</p>');
 bindMessageActions(box,S.messages,false);bindReactionActions(box,"room");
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
 $("#create-group-form").onsubmit=async e=>{e.preventDefault();const name=$("#private-group-name").value.trim(),description=$("#private-group-description").value.trim(),file=$("#private-group-photo").files?.[0];if(name.length<2||name.length>48)return toast("Group name must be 2–48 characters.");if(file&&(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>5*1024*1024))return toast("Choose a PNG, JPG, WEBP or GIF image up to 5 MB.");const btn=e.submitter;if(btn){btn.disabled=true;btn.textContent="Creating…"}try{const {data,error}=await db.rpc("morrow_create_private_group",{p_name:name,p_description:description});if(error)throw error;const created=Array.isArray(data)?data[0]:data;if(!created?.room_id||!created?.invite_code)throw new Error("The database did not return the new group and invite code.");let avatarUrl=null;if(file){const ext=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"})[file.type],path=created.room_id+"/"+crypto.randomUUID()+"."+ext;const up=await db.storage.from("group-avatars").upload(path,file,{contentType:file.type,upsert:false});if(up.error){toast("Group created, but its photo could not be uploaded: "+up.error.message)}else{avatarUrl=db.storage.from("group-avatars").getPublicUrl(path).data.publicUrl;const saved=await db.rpc("morrow_group_update_profile",{p_room_id:created.room_id,p_name:name,p_description:description,p_avatar_url:avatarUrl});if(saved.error)toast("Group created, but its photo could not be saved: "+saved.error.message)}}const {data:room,error:re}=await db.from("chat_rooms").select(groupSafeRoomColumns()).eq("id",created.room_id).single();if(re)throw re;await loadSocialNav();modal('<small class="eyebrow">GROUP CREATED</small><h2>'+esc(room.name)+'</h2><p class="muted">Your private join code is shown only to you as the owner.</p><div class="group-invite-code">'+esc(created.invite_code)+'</div><button id="open-new-group" class="plain">Open group</button>');$("#open-new-group").onclick=()=>{$("#modal").innerHTML="";openGroup(room)}}catch(err){console.error("Create group failed:",err);toast("Group creation failed: "+(err.message||String(err)));if(btn){btn.disabled=false;btn.textContent="Create group"}}}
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
 modal('<small class="eyebrow">PRIVATE GROUP</small><h2>Group settings</h2><form id="group-profile-form" class="group-settings-form"><label>Group name<input id="group-edit-name" maxlength="48" minlength="2" required value="'+esc(S.room.name)+'"></label><label>Bio<textarea id="group-edit-bio" maxlength="180">'+esc(S.room.description||"")+'</textarea></label><label>Change group photo<input id="group-edit-photo" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><button class="primary" type="submit">Save group profile</button></form><section class="group-settings-section"><h3>JOIN CODE</h3><div class="group-code-row"><code id="owner-group-code">'+esc(code||"Unavailable")+'</code><button id="reset-owner-group-code" type="button">Reset code</button></div><small>Resetting immediately invalidates the previous code. Only you can view this code.</small></section><section class="group-settings-section"><h3>ANTI-PORN MODERATION BOT</h3><p class="muted">Morrow Sentinel checks new messages and photos in this group when enabled.</p><label class="group-toggle"><input id="group-sentinel-toggle" type="checkbox" '+(bot?.enabled?"checked":"")+'> Add Morrow Sentinel to this group</label></section><section class="group-settings-section"><h3>MEMBERS · '+(members||[]).length+'</h3><div class="group-member-manage">'+(members||[]).map(m=>{const p=pmap[m.user_id]||{},isOwner=m.role==="owner"||m.user_id===S.room.owner_id;return '<div class="group-member-row">'+(p.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="">':'<span class="group-member-initial">'+esc((p.username||"??").slice(0,2).toUpperCase())+'</span>')+'<b>'+esc(p.display_name||p.username||"Member")+'</b>'+(isOwner?'<span class="group-owner-label">OWNER</span>':'<button type="button" data-group-ban="'+m.user_id+'" data-banned="'+(banned.has(m.user_id)?"1":"0")+'">'+(banned.has(m.user_id)?"Unban":"Ban")+'</button>')+'</div>'}).join("")+(bans||[]).filter(x=>!(members||[]).some(m=>m.user_id===x.user_id)).map(x=>{const p=pmap[x.user_id]||{};return '<div class="group-member-row">'+(p.avatar_url?'<img src="'+esc(p.avatar_url)+'" alt="">':'<span class="group-member-initial">'+esc((p.username||"??").slice(0,2).toUpperCase())+'</span>')+'<b>'+esc(p.display_name||p.username||"Banned member")+'</b><button type="button" data-group-ban="'+x.user_id+'" data-banned="1">Unban</button></div>'}).join("")+'</div></section>');
 $("#group-profile-form").onsubmit=async e=>{e.preventDefault();const name=$("#group-edit-name").value.trim(),description=$("#group-edit-bio").value.trim(),file=$("#group-edit-photo").files?.[0];if(name.length<2||name.length>48)return toast("Group name must be 2–48 characters.");let avatarUrl=S.room.avatar_url||null;if(file){if(!/^image\/(png|jpeg|webp|gif)$/.test(file.type)||file.size>5*1024*1024)return toast("Choose an image up to 5 MB.");const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"})[file.type],path=roomId+"/"+crypto.randomUUID()+"."+ext,up=await db.storage.from("group-avatars").upload(path,file,{contentType:file.type,upsert:false});if(up.error)return toast(up.error.message);avatarUrl=db.storage.from("group-avatars").getPublicUrl(path).data.publicUrl}const {error}=await db.rpc("morrow_group_update_profile",{p_room_id:roomId,p_name:name,p_description:description,p_avatar_url:avatarUrl});if(error)return toast(error.message);S.room={...S.room,name,description,avatar_url:avatarUrl};toast("Group profile updated.");await loadSocialNav();groupSettingsModal();showChatHeader(S.room.name,"Private group · invite-only","group");const h=$(".main header .head-actions");if(h&&!$("#group-settings-button")){const b=document.createElement("button");b.id="group-settings-button";b.className="profile-head";b.textContent="Group settings";b.onclick=groupSettingsModal;h.prepend(b)}};
 
 $("#reset-owner-group-code").onclick=async()=>{if(!await morrowConfirm("Reset the invite code? The old code will stop working immediately."))return;const b=$("#reset-owner-group-code");b.disabled=true;const {data:newCode,error}=await db.rpc("morrow_group_reset_invite_code",{p_room_id:roomId});if(error){toast(error.message);b.disabled=false;return}$("#owner-group-code").textContent=newCode;toast("Invite code reset. The old code is invalid.")};
 $("#group-sentinel-toggle").onchange=async e=>{const enabled=e.target.checked;e.target.disabled=true;const {error}=await db.rpc("morrow_group_set_sentinel",{p_room_id:roomId,p_enabled:enabled});if(error){e.target.checked=!enabled;toast(error.message)}else toast(enabled?"Morrow Sentinel added to this group.":"Morrow Sentinel removed from this group.");e.target.disabled=false};
 document.querySelectorAll("[data-group-ban]").forEach(b=>b.onclick=async()=>{const banned=b.dataset.banned!=="1";if(!await morrowConfirm((banned?"Ban this member from":"Unban this member in")+" the group?"))return;b.disabled=true;const {error}=await db.rpc("morrow_group_set_member_ban",{p_room_id:roomId,p_target_user:b.dataset.groupBan,p_banned:banned});if(error){toast(error.message);b.disabled=false;return}groupSettingsModal()});
}

boot().catch(bootError);

// Morrow interface language is English-only.
document.documentElement.lang="en";document.documentElement.dir="ltr";

document.addEventListener("contextmenu",e=>{if(!e.target.closest("input,textarea,[contenteditable=true]"))e.preventDefault()});document.addEventListener("selectstart",e=>{if(!e.target.closest("input,textarea,[contenteditable=true]"))e.preventDefault()});


// ================= MORROW SHORTS v1 =================
(function installMorrowShorts(){
 if(window.__morrowShortsInstalled)return;window.__morrowShortsInstalled=true;
 let shortsRows=[],shortsIndex=0,shortsObserver=null,shortsMode="For you",activeShortTag=null;const shortsViewedThisSession=new Set();
 const fmt=n=>Number(n||0).toLocaleString();
 const safeTag=t=>String(t||"").replace(/^#/,"").toLowerCase().replace(/[^a-z0-9_\u0600-\u06ff]/g,"").slice(0,30);
 function shortsNav(){
  if(!document.body)return;
  let nav=document.getElementById("morrow-bottom-nav");
  if(!nav){nav=document.createElement("nav");nav.id="morrow-bottom-nav";nav.className="morrow-bottom-nav";nav.setAttribute("aria-label","Morrow navigation");nav.innerHTML='<button id="morrow-shorts-nav" class="morrow-bottom-action" type="button"><span class="shorts-brand-icon">▶</span><b>Morrow Shorts</b></button><button id="morrow-chats-nav" class="morrow-bottom-action" type="button"><span class="chats-brand-icon">▤</span><b>Chats</b></button>';document.body.append(nav)}
  document.getElementById("morrow-shorts-nav").onclick=()=>{const action=window.__morrowOpenShorts;if(typeof action!=="function"){toast("Shorts is still starting. Please try again.");return}Promise.resolve(action()).catch(error=>{console.error("Morrow Shorts open failed:",error);toast(error?.message||"Morrow Shorts could not open.")})};document.getElementById("morrow-chats-nav").onclick=closeShorts;window.__morrowEnsureShortsNav=shortsNav;
 }
 function shortsView(){
  let v=document.getElementById("morrow-shorts-view");if(v)return v;
  v=document.createElement("section");v.id="morrow-shorts-view";v.className="morrow-shorts-view";
  const main=document.querySelector(".main");if(!main)return null;main.append(v);return v;
 }
 function closeShorts(){
  const v=document.getElementById("morrow-shorts-view");if(v)v.hidden=true;
  const main=document.querySelector(".main");if(main){main.classList.remove("shorts-open");main.querySelector("header")?.removeAttribute("hidden");document.getElementById("pinned-banner")?.removeAttribute("hidden");document.getElementById("feed")?.removeAttribute("hidden");main.querySelector("footer")?.removeAttribute("hidden");}
  document.getElementById("morrow-chats-nav")?.classList.add("active");document.getElementById("morrow-shorts-nav")?.classList.remove("active");
 }
 async function openShorts(targetId=null){
  if(!db||!S.session)return toast("Sign in to open Morrow Shorts.");
  const main=document.querySelector(".main"),v=shortsView();if(!main||!v){toast("Morrow Shorts is unavailable in this view. Return to Chats and try again.");return;}
  main.classList.add("shorts-open");main.querySelector("header")?.setAttribute("hidden","");document.getElementById("pinned-banner")?.setAttribute("hidden","");document.getElementById("feed")?.setAttribute("hidden","");main.querySelector("footer")?.setAttribute("hidden","");
  v.hidden=false;v.style.display="flex";v.style.visibility="visible";v.style.opacity="1";document.getElementById("morrow-shorts-nav")?.classList.add("active");document.getElementById("morrow-chats-nav")?.classList.remove("active");
  v.innerHTML='<div class="shorts-topbar"><div><b>MORROW <span>SHORTS</span></b><small>Discover videos from the community</small></div><div class="shorts-top-actions"><button id="shorts-my-profile">My Shorts</button><button id="shorts-upload-open" class="shorts-upload-button">＋ Upload</button></div></div><div class="shorts-tabs"><button data-shorts-mode="For you" class="active">For you</button><button data-shorts-mode="Following">Following</button><button data-shorts-mode="Trending">Trending</button></div><div id="shorts-feed" class="shorts-feed"><div class="shorts-loading">Loading your feed…</div></div>';
  document.getElementById("shorts-upload-open").onclick=shortsUploadModal;
  document.getElementById("shorts-my-profile").onclick=()=>shortsProfile(S.me.id);
  v.querySelectorAll("[data-shorts-mode]").forEach(b=>b.onclick=()=>{shortsMode=b.dataset.shortsMode;activeShortTag=null;v.querySelectorAll("[data-shorts-mode]").forEach(x=>x.classList.toggle("active",x===b));loadShorts()});
  await loadShorts();
  if(targetId){const target=document.querySelector('.short-card[data-short-id="'+targetId+'"]');target?.scrollIntoView({behavior:"smooth",block:"start"});}
 }
 window.__morrowOpenShort=id=>openShorts(id);window.__morrowOpenShorts=()=>openShorts();
 async function loadShorts(){
  const box=document.getElementById("shorts-feed");if(!box)return;box.innerHTML='<div class="shorts-loading">Loading videos…</div>';
  let q=db.from("shorts_videos").select("id,user_id,title,description,hashtags,storage_path,video_url,created_at").order("created_at",{ascending:false}).limit(100);
  if(shortsMode==="Following"){const f=await db.from("shorts_follows").select("following_id").eq("follower_id",S.session.user.id);const ids=(f.data||[]).map(x=>x.following_id);if(!ids.length){box.innerHTML='<div class="shorts-empty">Follow creators to see their videos here.</div>';return}q=q.in("user_id",ids)}
  const {data,error}=await q;if(error){box.innerHTML='<div class="shorts-empty">Shorts could not load: '+esc(error.message)+'</div>';return}
  let rows=data||[];
  if(shortsMode==="For you"&&S.me?.role==="admin"){const own=await db.from("shorts_videos").select("id,user_id,title,description,hashtags,storage_path,video_url,created_at").eq("user_id",S.me.id).order("created_at",{ascending:false}).limit(500);if(!own.error){const seen=new Set(rows.map(x=>x.id));rows=[...(own.data||[]).filter(x=>!seen.has(x.id)),...rows]}}if(!rows.length){box.innerHTML='<div class="shorts-empty"><b>No videos yet</b><span>Be the first to publish a Short.</span><button id="shorts-empty-upload">Upload a video</button></div>';document.getElementById("shorts-empty-upload").onclick=shortsUploadModal;return}
  const ids=rows.map(x=>x.id),uids=[...new Set(rows.map(x=>x.user_id))];
  const [pr,lr,vr,ar,cr,fr,likedTags]=await Promise.all([
   db.from("profiles").select("id,username,display_name,avatar_url,is_verified,role").in("id",uids),
   db.from("shorts_likes").select("video_id,user_id").in("video_id",ids),
   db.from("shorts_views").select("video_id").in("video_id",ids),
   db.from("shorts_counter_adjustments").select("video_id,likes_delta,views_delta").in("video_id",ids),
   db.from("shorts_comments").select("video_id").in("video_id",ids),
   db.from("shorts_follows").select("following_id").eq("follower_id",S.session.user.id),
   db.from("shorts_likes").select("video_id").eq("user_id",S.session.user.id)
  ]);
  const profileMap=Object.fromEntries((pr.data||[]).map(x=>[x.id,x])),likedIds=new Set((lr.data||[]).filter(x=>x.user_id===S.session.user.id).map(x=>x.video_id)),following=new Set((fr.data||[]).map(x=>x.following_id));
  const counts=(arr)=>arr.reduce((m,x)=>(m[x.video_id]=(m[x.video_id]||0)+1,m),{});
  const likes=counts(lr.data||[]),views=counts(vr.data||[]),comments=counts(cr.data||[]),adjustments=Object.fromEntries((ar.data||[]).map(x=>[x.video_id,x]));
  let interests=[];const ownLiked=(likedTags.data||[]).map(x=>x.video_id);
  if(ownLiked.length){const lrows=await db.from("shorts_videos").select("hashtags").in("id",ownLiked);interests=(lrows.data||[]).flatMap(x=>x.hashtags||[])}
  rows.forEach(x=>{x._score=(x.user_id===S.me.id&&S.me?.role==="admin"?1000000000:0)+(x.hashtags||[]).reduce((n,t)=>n+(interests.includes(t)?3:0),0)+(following.has(x.user_id)?2:0)+(Math.log1p(views[x.id]||0)*.15)+(new Date(x.created_at).getTime()/1e13);});
  if(shortsMode==="For you")rows.sort((a,b)=>b._score-a._score);if(shortsMode==="Trending")rows.sort((a,b)=>(views[b.id]||0)+(likes[b.id]||0)*2-(views[a.id]||0)-(likes[a.id]||0)*2);
  shortsRows=rows.map(x=>({...x,profile:profileMap[x.user_id],liked:likedIds.has(x.id),following:following.has(x.user_id),likeCount:Math.max(0,(likes[x.id]||0)+(adjustments[x.id]?.likes_delta||0)),viewCount:Math.max(0,(views[x.id]||0)+(adjustments[x.id]?.views_delta||0)),commentCount:comments[x.id]||0}));
  let tagBar=document.getElementById("shorts-tagbar");if(!tagBar){tagBar=document.createElement("div");tagBar.id="shorts-tagbar";tagBar.className="shorts-tagbar";box.parentNode.insertBefore(tagBar,box)}
  const tagScores={};const dayAgo=Date.now()-86400000;shortsRows.forEach(x=>{if(new Date(x.created_at).getTime()>=dayAgo)(x.hashtags||[]).forEach(t=>tagScores[t]=(tagScores[t]||0)+(views[x.id]||0)+(likes[x.id]||0)*2+1)});
  const trending=Object.entries(tagScores).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);
  tagBar.innerHTML='<button data-short-tag-filter="" class="'+(!activeShortTag?'active':'')+'">All</button>'+trending.map(t=>'<button data-short-tag-filter="'+esc(t)+'" class="'+(activeShortTag===t?'active':'')+'">#'+esc(t)+'</button>').join("");
  tagBar.querySelectorAll("[data-short-tag-filter]").forEach(b=>b.onclick=()=>{activeShortTag=b.dataset.shortTagFilter||null;loadShorts()});
  if(activeShortTag)shortsRows=shortsRows.filter(x=>(x.hashtags||[]).includes(activeShortTag));
  if(activeShortTag&&!shortsRows.length){box.innerHTML='<div class="shorts-empty">No videos found for #'+esc(activeShortTag)+'.</div>';return}

  box.innerHTML=shortsRows.map((x,i)=>'<article class="short-card" data-short-id="'+x.id+'"><div class="short-video-wrap"><video class="short-video" src="'+esc(x.video_url)+'" playsinline muted loop preload="auto" controlslist="nodownload noplaybackrate noremoteplayback" disablepictureinpicture disableremoteplayback draggable="false"></video><div class="short-video-overlay"><span class="short-video-index">'+(i+1)+' / '+shortsRows.length+'</span><button class="short-sound" type="button" aria-label="Toggle sound">Sound off</button></div></div><div class="short-actions"><button data-short-like="'+x.id+'" class="'+(x.liked?'liked':'')+'"><b>♥</b><span>'+fmt(x.likeCount)+'</span></button><button data-short-comments="'+x.id+'"><b class="short-comment-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 11.5h8M8 15h5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></b><span>'+fmt(x.commentCount)+'</span></button><button data-short-share="'+x.id+'"><b>↗</b><span>Share</span></button><small class="short-view-count">◉ '+fmt(x.viewCount)+' views</small>'+(morrowIsOwner()?'<div class="short-owner-counter-tools"><span>OWNER COUNTERS</span><div><label>Likes <input type="number" min="0" step="1" inputmode="numeric" data-short-target="'+x.id+'" data-counter="likes" value="'+x.likeCount+'"></label><button type="button" data-short-set="'+x.id+'" data-counter="likes">Set</button></div><div><label>Views <input type="number" min="0" step="1" inputmode="numeric" data-short-target="'+x.id+'" data-counter="views" value="'+x.viewCount+'"></label><button type="button" data-short-set="'+x.id+'" data-counter="views">Set</button></div><div class="short-counter-steps"><button type="button" data-short-adjust="'+x.id+'" data-counter="likes" data-step="-1">−L</button><button type="button" data-short-adjust="'+x.id+'" data-counter="likes" data-step="1">+L</button><button type="button" data-short-adjust="'+x.id+'" data-counter="views" data-step="-1">−V</button><button type="button" data-short-adjust="'+x.id+'" data-counter="views" data-step="1">+V</button></div></div>':"") +((x.user_id===S.session.user.id||morrowIsOwner())?'<button class="short-delete-feed" data-short-delete="'+x.id+'" aria-label="Delete Short">Delete</button>':"") + '</div><div class="short-caption"><div class="short-creator">'+avatar(x.profile||{}).replace('class="avatar"','class="avatar" data-profile-id="'+x.user_id+'"')+'<button class="short-creator-name" data-short-profile="'+x.user_id+'">'+esc(displayName(x.profile||{}))+(x.profile?.is_verified?check:'')+'</button><button class="short-follow '+(x.following?'following':'')+'" data-short-follow="'+x.user_id+'">'+(x.following?'Following':'Follow')+'</button></div><b class="short-title">'+esc(x.title||"Untitled Short")+'</b><p>'+esc(x.description||"")+'</p><div class="short-tags">'+(x.hashtags||[]).map(t=>'<button data-short-tag="'+esc(t)+'">#'+esc(t)+'</button>').join("")+'</div></div></article>').join("");
  box.querySelectorAll("[data-short-like]").forEach(b=>b.onclick=()=>toggleShortLike(b.dataset.shortLike,b));
  box.querySelectorAll("[data-short-comments]").forEach(b=>b.onclick=()=>shortsComments(b.dataset.shortComments));
  box.querySelectorAll("[data-short-share]").forEach(b=>b.onclick=()=>shortsShare(b.dataset.shortShare));
  box.querySelectorAll("[data-short-delete]").forEach(b=>b.onclick=async()=>{b.disabled=true;await shortsDelete(b.dataset.shortDelete)});
  box.querySelectorAll("[data-short-adjust]").forEach(b=>b.onclick=()=>adjustShortCounter(b));
  box.querySelectorAll("[data-short-set]").forEach(b=>b.onclick=()=>setShortCounter(b));
  box.querySelectorAll("[data-short-follow]").forEach(b=>b.onclick=()=>toggleShortFollow(b.dataset.shortFollow,b));
  box.querySelectorAll("[data-short-profile]").forEach(b=>b.onclick=()=>shortsProfile(b.dataset.shortProfile));
  box.querySelectorAll("[data-short-tag]").forEach(b=>b.onclick=()=>{shortsMode="Trending";activeShortTag=b.dataset.shortTag;loadShorts()});
  box.querySelectorAll(".short-sound").forEach(b=>b.onclick=()=>{const video=b.closest(".short-card").querySelector("video");video.muted=!video.muted;b.textContent=video.muted?"Sound off":"Sound on"});
  if(shortsObserver)shortsObserver.disconnect();
  shortsObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{const video=entry.target.querySelector("video"),id=entry.target.dataset.shortId;if(entry.isIntersecting&&entry.intersectionRatio>.65){video.play().catch(()=>{});if(!shortsViewedThisSession.has(id)){shortsViewedThisSession.add(id);db.rpc("morrow_shorts_record_view",{p_video_id:id}).then(({data,error})=>{if(error){shortsViewedThisSession.delete(id);console.warn("Short view could not be recorded:",error);return}if(data){const item=shortsRows.find(x=>x.id===id);if(item){item.viewCount++;const label=entry.target.querySelector(".short-actions>small");if(label)label.textContent="◉ "+fmt(item.viewCount)+" views"}}}).catch(error=>{shortsViewedThisSession.delete(id);console.warn(error)})}}else video.pause()}),{threshold:[.25,.65,.9]});
  box.querySelectorAll(".short-card").forEach(el=>shortsObserver.observe(el));
 }
 async function adjustShortCounter(button){
  if(!morrowIsOwner()||button.disabled)return;
  const id=button.dataset.shortAdjust,kind=button.dataset.counter,step=Number(button.dataset.step);
  if(!id||!["likes","views"].includes(kind)||![-1,1].includes(step))return;
  button.disabled=true;
  const {data,error}=await db.rpc("morrow_adjust_short_counters",{p_video_id:id,p_counter:kind,p_delta:step});
  button.disabled=false;
  if(error)return toast("Counter update failed: "+error.message);
  const row=shortsRows.find(x=>x.id===id);
  if(row){if(kind==="likes")row.likeCount=Math.max(0,Number(data?.likes_count??row.likeCount+step));else row.viewCount=Math.max(0,Number(data?.views_count??row.viewCount+step));
   const card=button.closest(".short-card");const like=card?.querySelector("[data-short-like] span");if(like)like.textContent=fmt(row.likeCount);
   const views=card?.querySelector(".short-actions>small");if(views)views.textContent="◉ "+fmt(row.viewCount)+" views";
  }
  toast(kind==="likes"?"Public like count updated.":"Public view count updated.");
 }
 async function setShortCounter(button){
  if(!morrowIsOwner()||button.disabled)return;
  const id=button.dataset.shortSet,kind=button.dataset.counter,input=button.closest(".short-owner-counter-tools")?.querySelector('[data-short-target="'+id+'"][data-counter="'+kind+'"]');
  const target=Number(input?.value);
  if(!input||!Number.isSafeInteger(target)||target<0)return toast("Enter a valid number (0 or higher).");
  button.disabled=true;
  const {data,error}=await db.rpc("morrow_adjust_short_counters",{p_video_id:id,p_counter:kind,p_delta:0,p_target_count:target});
  button.disabled=false;
  if(error)return toast("Counter update failed: "+error.message);
  const row=shortsRows.find(x=>x.id===id);if(!row)return;
  if(kind==="likes")row.likeCount=Number(data?.likes_count??target);else row.viewCount=Number(data?.views_count??target);
  const card=button.closest(".short-card"),like=card?.querySelector("[data-short-like] span"),views=card?.querySelector(".short-actions>small");
  if(like)like.textContent=fmt(row.likeCount);if(views)views.textContent="◉ "+fmt(row.viewCount)+" views";
  if(input)input.value=String(target);toast("Public "+kind+" count set to "+fmt(target)+".");
 }
 async function toggleShortLike(id,button){
  const row=shortsRows.find(x=>x.id===id);if(!row||button.disabled)return;
  const wasLiked=row.liked;row.liked=!wasLiked;row.likeCount=Math.max(0,row.likeCount+(row.liked?1:-1));button.disabled=true;button.classList.toggle("liked",row.liked);button.querySelector("span").textContent=fmt(row.likeCount);
  const result=wasLiked?await db.from("shorts_likes").delete().eq("video_id",id).eq("user_id",S.session.user.id):await db.from("shorts_likes").upsert({video_id:id,user_id:S.session.user.id},{onConflict:"video_id,user_id",ignoreDuplicates:true});
  button.disabled=false;if(result.error){row.liked=wasLiked;row.likeCount=Math.max(0,row.likeCount+(wasLiked?1:-1));button.classList.toggle("liked",wasLiked);button.querySelector("span").textContent=fmt(row.likeCount);return toast(result.error.message)}
 }
 async function toggleShortFollow(id,button){
  if(id===S.session.user.id||button.disabled)return;const row=shortsRows.find(x=>x.user_id===id),wasFollowing=!!row?.following,next=!wasFollowing;if(row)row.following=next;button.disabled=true;button.classList.toggle("following",next);button.textContent=next?"Following":"Follow";
  const r=wasFollowing?await db.from("shorts_follows").delete().eq("follower_id",S.session.user.id).eq("following_id",id):await db.from("shorts_follows").upsert({follower_id:S.session.user.id,following_id:id},{onConflict:"follower_id,following_id",ignoreDuplicates:true});
  button.disabled=false;if(r.error){if(row)row.following=wasFollowing;button.classList.toggle("following",wasFollowing);button.textContent=wasFollowing?"Following":"Follow";return toast(r.error.message)}toast(next?"Following":"Unfollowed");
 }
 function shortsUploadModal(){
  modal('<div class="short-upload"><small class="eyebrow">MORROW SHORTS</small><h2>Upload a video</h2><p class="muted">MP4, WebM or MOV · Maximum 15 MB. Videos stay on your profile until you delete them.</p><form id="short-upload-form"><label>Video<input id="short-file" type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v" required></label><label>Title<input id="short-title" maxlength="90" placeholder="Give your video a title"></label><label>Description<textarea id="short-description" maxlength="500" placeholder="Tell people about your video"></textarea></label><label>Hashtags <small>(up to 5)</small><input id="short-tags" maxlength="180" placeholder="#football #gaming #morrow"></label><div class="short-upload-progress" hidden><div><b id="short-upload-percent">0%</b><span id="short-upload-size">0 MB / 0 MB</span></div><progress id="short-upload-bar" max="100" value="0"></progress></div><p id="short-upload-status" class="muted"></p><button class="primary" id="short-upload-submit" type="submit">Publish Short</button></form></div>');
  const form=document.getElementById("short-upload-form");let uploadInProgress=false;form.onsubmit=async e=>{
   e.preventDefault();if(uploadInProgress)return;const file=document.getElementById("short-file").files?.[0];if(!file)return;
   if(file.size>15*1024*1024)return toast("Video must be 15 MB or smaller.");
   const videoExt=/\.(mp4|webm|mov|m4v)$/i.test(file.name||"");if(!(String(file.type||"").startsWith("video/")||videoExt))return toast("Only video files (MP4, WebM or MOV) are supported.");
   const title=document.getElementById("short-title").value.trim(),description=document.getElementById("short-description").value.trim(),tags=[...new Set(document.getElementById("short-tags").value.split(/[\s,]+/).map(safeTag).filter(Boolean))].slice(0,5);
   const btn=document.getElementById("short-upload-submit"),prog=document.querySelector(".short-upload-progress"),bar=document.getElementById("short-upload-bar"),percent=document.getElementById("short-upload-percent"),size=document.getElementById("short-upload-size"),status=document.getElementById("short-upload-status");
   uploadInProgress=true;btn.disabled=true;btn.textContent="Uploading…";form.querySelectorAll("input,textarea").forEach(el=>el.disabled=true);prog.hidden=false;status.textContent="Preparing secure upload…";
   try{
    const session=(await db.auth.getSession()).data.session;if(!session)throw new Error("Session expired. Sign in again.");
    const ext=file.type==="video/webm"||/\.webm$/i.test(file.name)?"webm":file.type==="video/quicktime"||/\.mov$/i.test(file.name)?"mov":/\.m4v$/i.test(file.name)?"m4v":"mp4",path=S.session.user.id+"/"+crypto.randomUUID()+"."+ext;
    await new Promise((resolve,reject)=>{const xhr=new XMLHttpRequest(),url=cfg.supabaseUrl+"/storage/v1/object/morrow-shorts/"+path.split("/").map(encodeURIComponent).join("/");xhr.open("POST",url);xhr.setRequestHeader("apikey",cfg.supabaseAnonKey);xhr.setRequestHeader("Authorization","Bearer "+session.access_token);xhr.setRequestHeader("Content-Type",file.type);xhr.setRequestHeader("x-upsert","false");xhr.upload.onprogress=e=>{if(e.lengthComputable){const n=Math.round(e.loaded/e.total*100);bar.value=n;percent.textContent=n+"%";size.textContent=(e.loaded/1048576).toFixed(2)+" MB / "+(e.total/1048576).toFixed(2)+" MB";status.textContent="Uploading video…"}};xhr.onload=()=>xhr.status>=200&&xhr.status<300?resolve():reject(new Error("Upload failed ("+xhr.status+"): "+xhr.responseText));xhr.onerror=()=>reject(new Error("Network error during upload."));xhr.send(file)});
    const url=db.storage.from("morrow-shorts").getPublicUrl(path).data.publicUrl;
    const {error}=await db.from("shorts_videos").insert({user_id:S.session.user.id,title,description,hashtags:tags,storage_path:path,video_url:url});if(error)throw error;
    $("#modal").innerHTML="";toast("Your Short is published.");await loadShorts();
   }catch(err){console.error("Short upload:",err);status.textContent=err.message||String(err);uploadInProgress=false;btn.disabled=false;btn.textContent="Try upload again";form.querySelectorAll("input,textarea").forEach(el=>el.disabled=false)}
  };
 }
 async function shortsComments(id){
  const row=shortsRows.find(x=>x.id===id);if(!row)return;
  const {data,error}=await db.from("shorts_comments").select("id,user_id,body,created_at").eq("video_id",id).order("created_at",{ascending:true}).limit(100);if(error)return toast(error.message);
  const uids=[...new Set((data||[]).map(x=>x.user_id))],pr=uids.length?await db.from("profiles").select("id,display_name,username").in("id",uids):{data:[]},pm=Object.fromEntries((pr.data||[]).map(x=>[x.id,x]));
  modal('<div class="short-comments"><small class="eyebrow">MORROW SHORTS</small><h2>Comments</h2><div class="short-comment-list">'+(data||[]).map(x=>'<article><b>'+esc(displayName(pm[x.user_id]||{}))+'</b><p>'+esc(x.body)+'</p><small>'+new Date(x.created_at).toLocaleString()+'</small>'+(x.user_id===S.session.user.id?'<button data-short-comment-delete="'+x.id+'">Delete</button>':"")+'</article>').join("")+'</div><form id="short-comment-form"><input id="short-comment-input" maxlength="500" placeholder="Add a comment…" required><button class="primary">Post</button></form></div>');
  $("#short-comment-form").onsubmit=async e=>{e.preventDefault();const body=$("#short-comment-input").value.trim();if(!body)return;const r=await db.from("shorts_comments").insert({video_id:id,user_id:S.session.user.id,body});if(r.error)return toast(r.error.message);await shortsComments(id)};
  document.querySelectorAll("[data-short-comment-delete]").forEach(b=>b.onclick=async()=>{const r=await db.from("shorts_comments").delete().eq("id",b.dataset.shortCommentDelete).eq("user_id",S.session.user.id);if(r.error)return toast(r.error.message);await shortsComments(id)});
 }
 async function shortsShare(id){
  const row=shortsRows.find(x=>x.id===id);if(!row)return;
  const {data:dms}=await db.from("dm_conversations").select("id,user_a,user_b").or("user_a.eq."+S.session.user.id+",user_b.eq."+S.session.user.id);
  const ids=[...new Set((dms||[]).map(x=>x.user_a===S.session.user.id?x.user_b:x.user_a))],pr=ids.length?await db.from("profiles").select("id,username,display_name").in("id",ids):{data:[]};
  modal('<small class="eyebrow">SHARE SHORT</small><h2>Send to</h2><div class="short-share-list"><button id="short-share-general"># General</button>'+ (pr.data||[]).map(p=>'<button data-short-share-user="'+p.id+'">'+esc(displayName(p))+'</button>').join("")+'</div>');
  $("#short-share-general").onclick=async()=>{const r=await db.from("messages").insert({room_id:S.room?.id||window.__morrowGeneralRoom?.id,user_id:S.session.user.id,body:"Shared a Morrow Short: "+(row.title||"Watch this video"),attachment_url:row.video_url,attachment_name:"MORROW_SHORT:"+row.id,attachment_type:"video/mp4"});if(r.error)return toast(r.error.message);$("#modal").innerHTML="";toast("Shared to General.")};
  document.querySelectorAll("[data-short-share-user]").forEach(btn=>btn.onclick=async()=>{const peer=btn.dataset.shortShareUser,conv=(dms||[]).find(x=>[x.user_a,x.user_b].includes(peer));if(!conv)return toast("Open a direct chat with this member first.");const r=await db.from("dm_messages").insert({conversation_id:conv.id,sender_id:S.session.user.id,body:"Shared a Morrow Short: "+(row.title||"Watch this video"),attachment_url:row.video_url,attachment_name:"MORROW_SHORT:"+row.id,attachment_type:"video/mp4"});if(r.error)return toast(r.error.message);$("#modal").innerHTML="";toast("Shared to direct messages.")});
 }
async function shortsProfile(id){
  const {data:p,error}=await db.from("profiles").select("*").eq("id",id).single();if(error)return toast(error.message);
  const [followers,following,posts,likes]=await Promise.all([
   db.from("shorts_follows").select("follower_id",{count:"exact",head:true}).eq("following_id",id),
   db.from("shorts_follows").select("following_id",{count:"exact",head:true}).eq("follower_id",id),
   db.from("shorts_videos").select("id",{count:"exact",head:true}).eq("user_id",id),
   db.from("shorts_likes").select("video_id,shorts_videos!inner(user_id)",{count:"exact",head:true}).eq("shorts_videos.user_id",id)
  ]);
  const postIds=await db.from("shorts_videos").select("id").eq("user_id",id),postKeys=(postIds.data||[]).map(x=>x.id),[likeAdjust,followAdjust,profileAdjust]=await Promise.all([postKeys.length?db.from("shorts_counter_adjustments").select("likes_delta").in("video_id",postKeys):Promise.resolve({data:[]}),db.from("shorts_follow_counter_adjustments").select("followers_delta").eq("user_id",id).maybeSingle(),db.from("shorts_profile_counter_adjustments").select("likes_delta").eq("user_id",id).maybeSingle()]);const fcount=Math.max(0,(followers.count||0)+Number(followAdjust.data?.followers_delta||0)),icount=following.count||0,postCount=posts.count||0,likeCount=Math.max(0,(likes.count||0)+(likeAdjust.data||[]).reduce((n,x)=>n+Number(x.likes_delta||0),0)+Number(profileAdjust.data?.likes_delta||0));
  const {data:follow}=id===S.session.user.id?{data:null}:await db.from("shorts_follows").select("follower_id").eq("follower_id",S.session.user.id).eq("following_id",id).maybeSingle();
  const {data:lastPresence}=await db.from("online_presence").select("last_seen").eq("user_id",id).maybeSingle();const seenLabel=morrowLastSeenLabel(lastPresence?.last_seen,p.is_ai);modal('<div class="short-profile"><div class="short-profile-head">'+avatar(p)+'<div><h2>'+esc(displayName(p))+badges(p)+'</h2><small>@'+esc(p.username)+'</small><small class="morrow-last-seen">'+esc(seenLabel)+'</small></div></div><div class="short-profile-stats"><button data-short-list="followers"><b>'+(p.hide_followers&&id!==S.session.user.id?'Hidden':fmt(fcount))+'</b><small>Followers</small></button><button data-short-list="following"><b>'+(p.hide_following&&id!==S.session.user.id?'Hidden':fmt(icount))+'</b><small>Following</small></button><div><b>'+fmt(likeCount)+'</b><small>Likes received</small></div><div><b>'+fmt(postCount)+'</b><small>Posts</small></div></div>'+(id!==S.session.user.id?'<button id="short-profile-follow" class="short-follow '+(follow?'following':'')+'">'+(follow?'Following':'Follow')+'</button>':'<button id="short-profile-upload" class="primary">＋ Upload video</button>')+'<div class="short-profile-grid" id="short-profile-grid">Loading videos…</div></div>');
  if(id!==S.session.user.id)$("#short-profile-follow").onclick=async()=>{await toggleShortFollow(id,$("#short-profile-follow"))};else $("#short-profile-upload").onclick=shortsUploadModal;
  document.querySelectorAll("[data-short-list]").forEach(b=>b.onclick=()=>shortsFollowList(id,b.dataset.shortList,p));
  const {data:videos}=await db.from("shorts_videos").select("id,title,video_url,created_at").eq("user_id",id).order("created_at",{ascending:false});
  $("#short-profile-grid").innerHTML=(videos||[]).map(v=>'<button data-short-open="'+v.id+'"><video src="'+esc(v.video_url)+'" muted playsinline preload="metadata"></video><b>'+esc(v.title||"Short")+'</b></button>').join("")||'<p class="muted">No Shorts yet.</p>';
  document.querySelectorAll("[data-short-open]").forEach(b=>b.onclick=()=>{$("#modal").innerHTML="";openShorts()});
 }
 async function shortsFollowList(id,kind,p){
  const hidden=kind==="followers"?p.hide_followers:p.hide_following;if(hidden&&id!==S.session.user.id)return toast("This list is hidden by the user.");
  const field=kind==="followers"?"follower_id":"following_id",target=kind==="followers"?"following_id":"follower_id";
  const {data,error}=await db.from("shorts_follows").select(field).eq(target,id);if(error)return toast(error.message);
  const ids=(data||[]).map(x=>x[field]),pr=ids.length?await db.from("profiles").select("id,display_name,username,is_verified,is_ai").in("id",ids):{data:[]};
  modal('<div class="short-follow-list"><small class="eyebrow">MORROW SHORTS</small><h2>'+(kind==="followers"?"Followers":"Following")+'</h2>'+(pr.data||[]).map(x=>'<button data-short-person="'+x.id+'">'+esc(x.is_ai?"Anonymous":displayName(x))+(x.is_verified?check:"")+(x.is_ai?"":'<small>@'+esc(x.username)+'</small>')+'</button>').join("")||'<p class="muted">No members to show.</p>'+'</div>');
  document.querySelectorAll("[data-short-person]").forEach(b=>b.onclick=()=>shortsProfile(b.dataset.shortPerson));
 }
 const originalProfileModal=profileModal;
 profileModal=function(){originalProfileModal();const host=document.querySelector(".settings-profile");if(!host||document.getElementById("shorts-privacy-settings"))return;const section=document.createElement("section");section.id="shorts-privacy-settings";section.innerHTML='<div class="settings-section-title">MORROW SHORTS PRIVACY</div><label class="short-privacy-option"><input id="short-hide-followers" type="checkbox"> Hide my followers list</label><label class="short-privacy-option"><input id="short-hide-following" type="checkbox"> Hide my following list</label><div class="settings-section-title">DISPLAY</div><label class="short-privacy-option">Message size <input id="morrow-message-scale" type="range" min="0.85" max="1.25" step="0.05"></label><label class="short-privacy-option">Theme <select id="morrow-theme-select"><option value="dark">Dark</option><option value="light">Light</option></select></label>';host.insertBefore(section,host.querySelector("#logout")||null);
  const a=$("#short-hide-followers"),b=$("#short-hide-following"),scale=$("#morrow-message-scale"),theme=$("#morrow-theme-select");a.checked=!!S.me.hide_followers;b.checked=!!S.me.hide_following;scale.value=localStorage.getItem("morrow-message-scale")||"1";theme.value=localStorage.getItem("morrow-theme")||"dark";applyDisplayPrefs();
  const savePrivacy=async()=>{const r=await db.from("profiles").update({hide_followers:a.checked,hide_following:b.checked}).eq("id",S.session.user.id);if(r.error)return toast(r.error.message);S.me.hide_followers=a.checked;S.me.hide_following=b.checked;toast("Privacy settings saved.")};a.onchange=savePrivacy;b.onchange=savePrivacy;scale.oninput=()=>{localStorage.setItem("morrow-message-scale",scale.value);applyDisplayPrefs()};theme.onchange=()=>{localStorage.setItem("morrow-theme",theme.value);applyDisplayPrefs()};
 };
 function applyDisplayPrefs(){document.documentElement.style.setProperty("--morrow-message-scale",localStorage.getItem("morrow-message-scale")||"1");document.body.classList.toggle("morrow-light",localStorage.getItem("morrow-theme")==="light")}
 const originalPublicProfile=publicProfile;
 publicProfile=async function(id){await originalPublicProfile(id);const host=document.querySelector(".tg-profile");if(!host)return;const [f,ing,posts,likes]=await Promise.all([db.from("shorts_follows").select("follower_id",{count:"exact",head:true}).eq("following_id",id),db.from("shorts_follows").select("following_id",{count:"exact",head:true}).eq("follower_id",id),db.from("shorts_videos").select("id",{count:"exact",head:true}).eq("user_id",id),db.from("shorts_likes").select("video_id,shorts_videos!inner(user_id)",{count:"exact",head:true}).eq("shorts_videos.user_id",id)]);const [postIds,followAdj,profileAdj]=await Promise.all([db.from("shorts_videos").select("id").eq("user_id",id),db.from("shorts_follow_counter_adjustments").select("followers_delta").eq("user_id",id).maybeSingle(),db.from("shorts_profile_counter_adjustments").select("likes_delta").eq("user_id",id).maybeSingle()]);const ids=(postIds.data||[]).map(x=>x.id),likeAdj=ids.length?await db.from("shorts_counter_adjustments").select("likes_delta").in("video_id",ids):{data:[]};const followerTotal=Math.max(0,(f.count||0)+Number(followAdj.data?.followers_delta||0)),likesTotal=Math.max(0,(likes.count||0)+(likeAdj.data||[]).reduce((n,x)=>n+Number(x.likes_delta||0),0)+Number(profileAdj.data?.likes_delta||0));const p=await db.from("profiles").select("hide_followers,hide_following").eq("id",id).single();const stats=document.createElement("div");stats.className="morrow-profile-social-stats";stats.innerHTML='<button data-short-list="followers"><b>'+(p.data?.hide_followers&&id!==S.session.user.id?"Hidden":fmt(followerTotal))+'</b><small>Followers</small></button><button data-short-list="following"><b>'+(p.data?.hide_following&&id!==S.session.user.id?"Hidden":fmt(ing.count||0))+'</b><small>Following</small></button><div><b>'+fmt(likesTotal)+'</b><small>Likes</small></div><div><b>'+fmt(posts.count||0)+'</b><small>Posts</small></div>';host.querySelector(".tg-profile-actions")?.before(stats);if(id!==S.session.user.id){const followButton=document.createElement("button");followButton.className="short-follow profile-follow-action";followButton.textContent="Follow";stats.after(followButton);db.from("shorts_follows").select("follower_id").eq("follower_id",S.session.user.id).eq("following_id",id).maybeSingle().then(({data})=>{followButton.textContent=data?"Following":"Follow";followButton.classList.toggle("following",!!data)});followButton.onclick=()=>toggleShortFollow(id,followButton)}stats.querySelectorAll("[data-short-list]").forEach(b=>b.onclick=()=>shortsFollowList(id,b.dataset.shortList,p.data||{}));const postTab=host.querySelector('[data-profile-tab="posts"]');postTab?.addEventListener("click",async()=>{const box=document.getElementById("tg-profile-other");const {data}=await db.from("shorts_videos").select("id,title,video_url,created_at").eq("user_id",id).order("created_at",{ascending:false});box.classList.remove("tg-empty-tab");box.innerHTML='<div class="short-profile-grid">'+(data||[]).map(v=>'<div class="profile-short-tile"><button class="profile-short-open" data-profile-short="'+v.id+'"><video src="'+esc(v.video_url)+'" muted playsinline preload="metadata"></video><b>'+esc(v.title||"Short")+'</b></button>'+(id===S.session.user.id||morrowIsOwner()?'<div class="short-post-controls">'+(id===S.session.user.id?'<button data-short-edit="'+v.id+'">Edit</button>':"")+'<button data-short-delete="'+v.id+'">Delete</button></div>':"")+'</div>').join("")+'</div>'||'<p class="muted">No Shorts yet.</p>';box.querySelectorAll("[data-profile-short]").forEach(x=>x.onclick=e=>{if(e.target.closest("[data-short-edit],[data-short-delete]"))return;$("#modal").innerHTML="";openShorts()});box.querySelectorAll("[data-short-edit]").forEach(x=>x.onclick=e=>{e.stopPropagation();shortsEdit(x.dataset.shortEdit)});box.querySelectorAll("[data-short-delete]").forEach(x=>x.onclick=e=>{e.stopPropagation();shortsDelete(x.dataset.shortDelete)});});postTab?.click();};
 async function shortsEdit(id){const {data:v,error}=await db.from("shorts_videos").select("*").eq("id",id).eq("user_id",S.session.user.id).single();if(error)return toast(error.message);modal('<small class="eyebrow">EDIT SHORT</small><h2>Edit details</h2><form id="short-edit-form"><label>Title<input id="short-edit-title" maxlength="90" value="'+esc(v.title)+'"></label><label>Description<textarea id="short-edit-description" maxlength="500">'+esc(v.description)+'</textarea></label><label>Hashtags<input id="short-edit-tags" value="'+esc((v.hashtags||[]).map(t=>"#"+t).join(" "))+'"></label><button class="primary">Save changes</button></form>');$("#short-edit-form").onsubmit=async e=>{e.preventDefault();const tags=[...new Set($("#short-edit-tags").value.split(/[\s,]+/).map(safeTag).filter(Boolean))].slice(0,5),r=await db.from("shorts_videos").update({title:$("#short-edit-title").value.trim(),description:$("#short-edit-description").value.trim(),hashtags:tags}).eq("id",id).eq("user_id",S.session.user.id);if(r.error)return toast(r.error.message);toast("Short updated.");publicProfile(S.me.id)}}
 async function shortsDelete(id){
  if(!await morrowConfirm("Delete this Short permanently?"))return;
  let q=db.from("shorts_videos").select("id,user_id,storage_path").eq("id",id);
  if(!morrowIsOwner())q=q.eq("user_id",S.session.user.id);
  const {data:v,error}=await q.single();if(error)return toast(error.message);
  const del=await db.storage.from("morrow-shorts").remove([v.storage_path]);if(del.error)return toast(del.error.message);
  let remove=db.from("shorts_videos").delete().eq("id",id);if(!morrowIsOwner())remove=remove.eq("user_id",S.session.user.id);
  const r=await remove;if(r.error)return toast(r.error.message);
  toast("Short deleted.");
  if(document.getElementById("shorts-feed"))await loadShorts();
  if(document.querySelector(".short-profile"))shortsProfile(v.user_id);
 }
 applyDisplayPrefs();
 // Mount the Shorts navigation whenever the authenticated app shell is created.
 // The app shell is rendered asynchronously after Supabase session/profile loading.
 const shortsMountObserver=new MutationObserver(()=>{
  if(document.querySelector(".layout")){
   shortsNav();
   if(document.getElementById("morrow-bottom-nav"))shortsMountObserver.disconnect();
  }
 });
 shortsMountObserver.observe(document.getElementById("app")||document.body,{childList:true,subtree:true});
 if(document.querySelector(".layout"))shortsNav();
})();

document.addEventListener("contextmenu",e=>{if(!e.target.closest("input,textarea,select,[contenteditable=" + '"true"' + "]"))e.preventDefault()});
document.addEventListener("dragstart",e=>{if(!e.target.closest("input,textarea,[contenteditable=" + '"true"' + "]"))e.preventDefault()});
document.addEventListener("copy",e=>{if(!e.target.closest("input,textarea,[contenteditable=" + '"true"' + "]"))e.preventDefault()});
document.addEventListener("cut",e=>{if(!e.target.closest("input,textarea,[contenteditable=" + '"true"' + "]"))e.preventDefault()});
